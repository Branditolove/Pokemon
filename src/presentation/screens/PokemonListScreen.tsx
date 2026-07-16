import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PokemonSummary } from '../../domain/models/Pokemon';
import { PokemonFilters } from '../../domain/models/PokemonFilters';
import { EmptyView } from '../components/EmptyView';
import { ErrorView } from '../components/ErrorView';
import { FilterBar } from '../components/FilterBar';
import { LoadingView } from '../components/LoadingView';
import { PokemonListItem } from '../components/PokemonListItem';
import { usePokemonFilters } from '../hooks/usePokemonFilters';
import { usePokemonList } from '../hooks/usePokemonList';
import { useNavigation } from '../navigation/NavigationContext';
import { theme } from '../theme/theme';

export function PokemonListScreen() {
  const paginated = usePokemonList();
  const [filters, setFilters] = useState<PokemonFilters>({});
  const filtered = usePokemonFilters(filters);
  const { navigateToDetail } = useNavigation();
  const [query, setQuery] = useState('');

  const usingFilters = filtered.isActive;
  const data = usingFilters ? filtered.data : paginated.data;
  const isLoading = usingFilters ? filtered.isLoading : paginated.isLoading;
  const error = usingFilters ? filtered.error : paginated.error;
  const retry = usingFilters ? filtered.retry : paginated.retry;

  const handlePress = useCallback(
    (pokemon: PokemonSummary) => navigateToDetail(pokemon.id, pokemon.name),
    [navigateToDetail]
  );

  const isSearching = query.trim().length > 0;
  const suppressPagination = isSearching || usingFilters;

  const filteredData = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return data;
    }
    return data.filter((pokemon) => pokemon.name.toLowerCase().includes(normalized));
  }, [data, query]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />
      <View style={styles.header}>
        <Text style={styles.title}>Pokédex</Text>
        <Text style={styles.subtitle}>
          {data.length > 0
            ? `${data.length} Pokémon ${usingFilters ? 'encontrados' : 'cargados'}`
            : 'Explora la Pokédex'}
        </Text>
      </View>

      <View style={styles.body}>
        <TextInput
          style={styles.search}
          placeholder="Buscar Pokémon por nombre…"
          placeholderTextColor={theme.colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          accessibilityLabel="Buscar Pokémon por nombre"
        />

        <FilterBar filters={filters} onChange={setFilters} />

        {isLoading && <LoadingView label="Cargando Pokémon…" />}

        {!isLoading && error && <ErrorView message={error} onRetry={retry} />}

        {!isLoading && !error && data.length === 0 && (
          <EmptyView
            message={
              usingFilters ? 'No hay Pokémon que coincidan con los filtros seleccionados.' : 'No hay Pokémon para mostrar.'
            }
          />
        )}

        {!isLoading && !error && data.length > 0 && filteredData.length === 0 && (
          <EmptyView message={`Sin resultados para "${query}".`} />
        )}

        {!isLoading && !error && filteredData.length > 0 && (
          <FlatList
            style={styles.list}
            data={filteredData}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            renderItem={({ item, index }) => (
              <PokemonListItem pokemon={item} index={index} onPress={handlePress} />
            )}
            initialNumToRender={20}
            windowSize={5}
            keyboardShouldPersistTaps="handled"
            onEndReachedThreshold={0.4}
            onEndReached={suppressPagination ? undefined : paginated.loadMore}
            ListFooterComponent={
              suppressPagination ? null : paginated.isLoadingMore ? (
                <ActivityIndicator style={styles.footerLoader} size="small" color={theme.colors.primary} />
              ) : !paginated.hasMore ? (
                <Text style={styles.endOfList}>Has visto todos los Pokémon disponibles ✓</Text>
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.primary },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  title: { fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  body: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  search: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: theme.colors.plate,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text,
  },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 8, paddingTop: 12, paddingBottom: 24 },
  footerLoader: { marginVertical: 16 },
  endOfList: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    fontSize: 12,
    paddingBottom: 12,
  },
});
