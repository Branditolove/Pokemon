# Pokedex RN

App móvil (React Native + Expo + TypeScript) que consume [PokéAPI](https://pokeapi.co/) para mostrar un listado de los primeros 20 Pokémon y una pantalla de detalle por cada uno.

## Requisitos previos

- Node.js 18+
- App **Expo Go** en tu teléfono (Android/iOS), o un emulador Android / simulador iOS configurado.

## Instalación y ejecución

```bash
npm install
npm start
```

Esto abre Metro Bundler. Escanea el QR con Expo Go, o presiona `a` (Android) / `i` (iOS) si tienes un emulador/simulador disponible.

### Tests

```bash
npm test
```

Cubre el mapper (`PokemonMapper`, incluyendo la prioridad de sprites y el parseo de tipos) y el repositorio (`PokemonRepository`, incluyendo el fallback a caché cuando falla la red), que es donde vive la lógica de negocio real. `jest`/`jest-expo` se agregaron como **devDependencies** — no viajan en el bundle de la app, así que no rompen el requisito de "sin librerías externas" en el código de producción.

## Decisiones técnicas

### Sin librerías de terceros

Por requisito del challenge, no se usa ninguna librería externa (ni React Navigation, ni Axios, ni gestores de estado como Redux/Zustand). Todo está resuelto con APIs nativas de React Native/JS:

- **Red**: `fetch` nativo, envuelto en `FetchHttpClient` (`src/core/network`) para no acoplar la UI a la implementación de red.
- **Navegación**: stack propio implementado con `React.Context` + `useState` (`src/presentation/navigation`), sin React Navigation. Soporta ir a detalle y volver, con una transición simple de fade usando `Animated` (API nativa de RN).
- **Listas**: `FlatList` nativo con `numColumns`, `initialNumToRender` y `windowSize` ajustados para rendimiento.
- **Persistencia**: `expo-file-system` (API `File`/`Directory`/`Paths`). Se usa porque el proyecto está construido con Expo (el propio documento del challenge permite Expo o CLI) y es el mecanismo de almacenamiento nativo que ofrece ese framework, sin añadir un paquete de terceros ajeno a él — no existe ya un `AsyncStorage` incluido en el core de React Native (se extrajo a un paquete comunitario aparte hace varias versiones), por lo que esta es la opción más cercana a "lo que provee la plataforma elegida".
  - Estrategia: **network-first con fallback a caché**. Cada petición exitosa a la API (listado y detalle) se guarda como JSON en el directorio de documentos de la app. Si la petición de red falla (sin conexión, error de servidor), se intenta servir la última respuesta cacheada antes de mostrar el estado de error. Esto da una experiencia offline parcial: puedes reabrir la app sin conexión y seguir viendo Pokémon ya consultados antes.
  - Trade-off: no hay invalidación de caché por tiempo (los datos de Pokémon casi no cambian, así que no se justificó esa complejidad extra).

### Arquitectura (Clean Architecture)

```
src/
  domain/          # Reglas de negocio puras, sin dependencias de React ni de red
    models/        # Entidades (PokemonSummary, PokemonDetail), enum PokemonType
    repositories/  # Interfaces (contratos) que la capa data debe implementar
    usecases/      # Casos de uso: GetPokemonListUseCase, GetPokemonDetailUseCase
  data/            # Implementación concreta de acceso a datos
    datasources/   # Remoto (fetch a PokéAPI) y local (caché en archivo JSON)
    mappers/       # DTOs de la API -> modelos de dominio
    repositories/  # Implementa IPokemonRepository orquestando remoto + local
  core/            # Utilidades transversales
    network/       # Cliente HTTP (interfaz + implementación fetch)
    errors/        # AppError tipado (Network, NotFound, Server, Unknown)
    di/            # "Contenedor" de inyección de dependencias manual (sin librería)
  presentation/    # UI
    navigation/    # Stack propio (Context + estado)
    screens/       # PokemonListScreen, PokemonDetailScreen
    components/    # PokemonListItem, LoadingView, ErrorView, EmptyView, StatBar
    hooks/         # usePokemonList, usePokemonDetail (usan los casos de uso)
```

**Flujo de dependencias**: `presentation` → `domain` (interfaces/casos de uso) ← `data` (implementaciones). La UI nunca importa `fetch` ni `expo-file-system` directamente; solo conoce los casos de uso del dominio. Esto cumple el requisito de no acoplar la capa visual a la implementación de red y facilita reemplazar el origen de datos (por ejemplo, en tests) sin tocar pantallas.

**SOLID**:
- *S*: cada clase tiene una responsabilidad (mapper solo mapea, datasource solo llama a la API o al filesystem, repository solo orquesta).
- *O/D*: `PokemonRepository` depende de las interfaces `IPokemonRemoteDataSource`/`IPokemonLocalDataSource`, no de sus implementaciones concretas — se puede sustituir el origen de datos sin modificar el repositorio.
- *I*: interfaces pequeñas y específicas (`IHttpClient`, `IPokemonRepository`) en vez de una interfaz "todo en uno".
- *DI*: `src/core/di/container.ts` construye e inyecta las dependencias manualmente (sin librería de DI), exponiendo únicamente los casos de uso listos para usar desde los hooks.

### UI

- Estados explícitos de **carga**, **error** (con botón reintentar) y **vacío** en ambas pantallas.
- El listado usa la ilustración oficial de PokéAPI (`official-artwork`), obtenida por convención a partir del id extraído de la URL del endpoint de listado — evita hacer 20 peticiones extra solo para conseguir la imagen.
- Colores de tipo de Pokémon centralizados en `POKEMON_TYPE_COLOR` para la pantalla de detalle.
- **Toggle Shiny** en el detalle: alterna entre el sprite normal y el shiny con un crossfade animado y un pequeño estallido de destellos (`Animated`, sin librerías de partículas).
- **Sprite animado**: la imagen principal del detalle usa el GIF animado de PokéAPI (`versions.generation-v.black-white.animated`), que `Image`/`Animated.Image` de React Native reproduce de forma nativa sin ninguna librería adicional. Si el Pokémon no tiene sprite animado (fuera del rango Gen 1-5), se usa automáticamente el `official-artwork` estático como respaldo.
- **Buscador** en el listado: filtro client-side por nombre (los 20 Pokémon ya están en memoria, así que no se justifica debounce ni una llamada extra a la API).
- **Scroll infinito**: `usePokemonList` pagina de 20 en 20 (`offset = data.length`) y `onEndReached` del `FlatList` pide la siguiente página. `hasMore` se infiere de si la última página vino completa (heurística simple, sin depender de `count`/`next` de la API). Se desactiva mientras hay una búsqueda o un filtro activo.
- **Filtros por generación, tipo y región**: combinables entre sí (intersección por id de Pokémon). Usan los endpoints `/generation/{id}`, `/type/{name}` y `/pokedex/{slug}` de PokéAPI (cada región mapea a su Pokédex regional principal; Kalos no tiene una única Pokédex unificada en la API, así que se usa `kalos-central` como subconjunto representativo — documentado en `src/domain/models/Region.ts`). Al activarse cualquier filtro se desactiva la paginación por scroll (el resultado ya viene completo en una sola llamada, tamaño manejable con virtualización de `FlatList`).
  - Cuando **solo** el filtro de región está activo, se conserva el orden propio de esa Pokédex regional (ej. Grookey es el #1 de Galar) en vez de reordenar por id nacional — es lo que se espera al filtrar por región. Al combinar región con generación/tipo no hay un único orden natural, así que ese caso sí se ordena por id nacional.
- Animaciones con la API `Animated` nativa: entrada escalonada de las tarjetas del listado, feedback de escala al presionar, barras de estadísticas que se llenan progresivamente, badges de tipo con "bounce" y transición de fade entre pantallas.

## Librerías utilizadas

| Paquete | Motivo |
|---|---|
| `expo` (SDK 54) | Framework/runtime elegido para el proyecto (permitido explícitamente por el challenge). Se fija en SDK 54 para que coincida con la versión de la app Expo Go instalada. |
| `expo-file-system` | Único mecanismo de persistencia disponible dentro del framework Expo elegido; ver justificación arriba. |
| `react`, `react-native` | Base del proyecto. |
| `typescript` | Tipado estricto requerido por el challenge. |
| `jest`, `jest-expo` *(dev)* | Runner y preset de test para RN/Expo. Solo se usan en desarrollo/CI, no se incluyen en el bundle de la app. |

No se agregó ninguna librería de navegación, networking, manejo de estado ni UI kit en el código de producción.

## Pendientes / mejoras futuras

- Filtro por tipo en el listado (implicaría pedir el detalle de cada Pokémon, ya que el listado solo trae nombre+imagen por diseño).
- Skeleton loaders en vez de spinner simple.
- Invalidación/expiración de caché local.
- Accesibilidad más profunda (contraste verificado, soporte completo de lector de pantalla) y CI básico (lint + typecheck + test en cada push).
