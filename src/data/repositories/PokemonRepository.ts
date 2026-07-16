import { AppError, AppErrorType } from '../../core/errors/AppError';
import { PokemonDetail, PokemonSummary } from '../../domain/models/Pokemon';
import { PokemonFilters } from '../../domain/models/PokemonFilters';
import { IPokemonRepository } from '../../domain/repositories/IPokemonRepository';
import { IPokemonLocalDataSource } from '../datasources/PokemonLocalDataSource';
import { IPokemonRemoteDataSource } from '../datasources/PokemonRemoteDataSource';
import { mapDtoToDetail, mapListItemToSummary } from '../mappers/PokemonMapper';

// Bumped whenever the cached payload shape changes, so old on-device cache
// entries (which persist across reloads/app restarts, unlike Metro's cache)
// are ignored instead of being served as silently stale/wrong data.
const CACHE_VERSION = 'v2';

export class PokemonRepository implements IPokemonRepository {
  constructor(
    private readonly remote: IPokemonRemoteDataSource,
    private readonly local: IPokemonLocalDataSource
  ) {}

  async getPokemonList(limit: number, offset: number): Promise<PokemonSummary[]> {
    const response = await this.fetchWithCacheFallback(`${CACHE_VERSION}_list_${offset}`, () =>
      this.remote.fetchList(limit, offset)
    );
    return response.results.map(mapListItemToSummary);
  }

  async getPokemonDetail(idOrName: string | number): Promise<PokemonDetail> {
    const dto = await this.fetchWithCacheFallback(`${CACHE_VERSION}_detail_${idOrName}`, () =>
      this.remote.fetchDetail(idOrName)
    );
    return mapDtoToDetail(dto);
  }

  async getPokemonByFilters(filters: PokemonFilters): Promise<PokemonSummary[]> {
    const resultsPerFilter: PokemonSummary[][] = [];

    if (filters.generationId !== undefined) {
      const dto = await this.fetchWithCacheFallback(`${CACHE_VERSION}_generation_${filters.generationId}`, () =>
        this.remote.fetchByGeneration(filters.generationId!)
      );
      resultsPerFilter.push(dto.pokemon_species.map(mapListItemToSummary));
    }

    if (filters.type !== undefined) {
      const dto = await this.fetchWithCacheFallback(`${CACHE_VERSION}_type_${filters.type}`, () =>
        this.remote.fetchByType(filters.type!)
      );
      resultsPerFilter.push(dto.pokemon.map((entry) => mapListItemToSummary(entry.pokemon)));
    }

    if (filters.regionId !== undefined) {
      const dto = await this.fetchWithCacheFallback(`${CACHE_VERSION}_region_${filters.regionId}`, () =>
        this.remote.fetchByPokedex(filters.regionId!)
      );
      resultsPerFilter.push(dto.pokemon_entries.map((entry) => mapListItemToSummary(entry.pokemon_species)));
    }

    if (resultsPerFilter.length === 0) {
      return [];
    }

    const [first, ...rest] = resultsPerFilter;
    const matchingIds = rest.reduce((ids, list) => {
      const listIds = new Set(list.map((p) => p.id));
      return new Set([...ids].filter((id) => listIds.has(id)));
    }, new Set(first.map((p) => p.id)));

    const matched = first.filter((p) => matchingIds.has(p.id));

    // A lone region filter keeps PokéAPI's own regional Pokédex order (e.g. Grookey
    // is Galar's #1) instead of national id order, which is what users expect from
    // a "region" filter. Combined filters have no single natural order, so those
    // fall back to sorting by national id for a stable, predictable result.
    const isRegionOnly = filters.regionId !== undefined && resultsPerFilter.length === 1;
    return isRegionOnly ? matched : matched.sort((a, b) => a.id - b.id);
  }

  private async fetchWithCacheFallback<T>(cacheKey: string, fetchRemote: () => Promise<T>): Promise<T> {
    try {
      const data = await fetchRemote();
      await this.local.save(cacheKey, data);
      return data;
    } catch (error) {
      const cached = await this.local.read<T>(cacheKey);
      if (cached) {
        return cached;
      }
      throw error instanceof AppError
        ? error
        : new AppError(AppErrorType.Unknown, 'No se pudo obtener la información solicitada.');
    }
  }
}
