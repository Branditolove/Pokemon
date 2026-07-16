import { AppError, AppErrorType } from '../../core/errors/AppError';
import { IPokemonLocalDataSource } from '../datasources/PokemonLocalDataSource';
import {
  GenerationResponseDto,
  PokedexResponseDto,
  PokemonDetailDto,
  PokemonListResponseDto,
  TypeResponseDto,
} from '../datasources/PokeApiDtos';
import { IPokemonRemoteDataSource } from '../datasources/PokemonRemoteDataSource';
import { PokemonRepository } from './PokemonRepository';

function buildListResponse(): PokemonListResponseDto {
  return {
    count: 1,
    next: null,
    previous: null,
    results: [{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }],
  };
}

function buildDetailDto(): PokemonDetailDto {
  return {
    id: 1,
    name: 'bulbasaur',
    height: 7,
    weight: 69,
    base_experience: 64,
    sprites: { front_default: null, front_shiny: null },
    types: [{ slot: 1, type: { name: 'grass', url: '' } }],
    abilities: [],
    stats: [],
  };
}

function buildFakeDataSources() {
  const remote: jest.Mocked<IPokemonRemoteDataSource> = {
    fetchList: jest.fn(),
    fetchDetail: jest.fn(),
    fetchByGeneration: jest.fn(),
    fetchByType: jest.fn(),
    fetchByPokedex: jest.fn(),
  };
  const store = new Map<string, unknown>();
  const local: jest.Mocked<IPokemonLocalDataSource> = {
    save: jest.fn(async (key, data) => {
      store.set(key, data);
    }),
    read: jest.fn(async (key) => (store.has(key) ? (store.get(key) as never) : null)),
  };
  return { remote, local };
}

describe('PokemonRepository.getPokemonList', () => {
  it('returns remote data and writes it to the local cache on success', async () => {
    const { remote, local } = buildFakeDataSources();
    remote.fetchList.mockResolvedValue(buildListResponse());
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonList(20, 0);

    expect(result).toEqual([
      {
        id: 1,
        name: 'bulbasaur',
        imageUrl:
          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
      },
    ]);
    expect(local.save).toHaveBeenCalledWith('v2_list_0', buildListResponse());
  });

  it('falls back to the cached list when the network call fails', async () => {
    const { remote, local } = buildFakeDataSources();
    await local.save('v2_list_0', buildListResponse());
    remote.fetchList.mockRejectedValue(new AppError(AppErrorType.Network, 'offline'));
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonList(20, 0);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('bulbasaur');
  });

  it('rethrows the original error when the network fails and there is no cache', async () => {
    const { remote, local } = buildFakeDataSources();
    remote.fetchList.mockRejectedValue(new AppError(AppErrorType.Network, 'offline'));
    const repository = new PokemonRepository(remote, local);

    await expect(repository.getPokemonList(20, 0)).rejects.toThrow('offline');
  });
});

describe('PokemonRepository.getPokemonDetail', () => {
  it('returns remote detail and caches it on success', async () => {
    const { remote, local } = buildFakeDataSources();
    remote.fetchDetail.mockResolvedValue(buildDetailDto());
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonDetail(1);

    expect(result.name).toBe('bulbasaur');
    expect(local.save).toHaveBeenCalledWith('v2_detail_1', buildDetailDto());
  });

  it('falls back to the cached detail when the network call fails', async () => {
    const { remote, local } = buildFakeDataSources();
    await local.save('v2_detail_1', buildDetailDto());
    remote.fetchDetail.mockRejectedValue(new AppError(AppErrorType.Server, 'down'));
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonDetail(1);

    expect(result.name).toBe('bulbasaur');
  });
});

describe('PokemonRepository.getPokemonByFilters', () => {
  it('returns an empty list when no filter is active', async () => {
    const { remote, local } = buildFakeDataSources();
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonByFilters({});

    expect(result).toEqual([]);
    expect(remote.fetchByGeneration).not.toHaveBeenCalled();
  });

  it('intersects generation, type and region results by Pokémon id', async () => {
    const { remote, local } = buildFakeDataSources();
    const generation: GenerationResponseDto = {
      pokemon_species: [
        { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' },
        { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon-species/4/' },
      ],
    };
    const type: TypeResponseDto = {
      pokemon: [
        { slot: 1, pokemon: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' } },
        { slot: 1, pokemon: { name: 'squirtle', url: 'https://pokeapi.co/api/v2/pokemon/7/' } },
      ],
    };
    const region: PokedexResponseDto = {
      pokemon_entries: [
        { entry_number: 1, pokemon_species: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' } },
      ],
    };
    remote.fetchByGeneration.mockResolvedValue(generation);
    remote.fetchByType.mockResolvedValue(type);
    remote.fetchByPokedex.mockResolvedValue(region);
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonByFilters({
      generationId: 1,
      type: 'grass' as never,
      regionId: 'kanto',
    });

    expect(result).toEqual([
      expect.objectContaining({ id: 1, name: 'bulbasaur' }),
    ]);
  });

  it('keeps the regional Pokédex order (not national id order) when region is the only filter', async () => {
    const { remote, local } = buildFakeDataSources();
    const region: PokedexResponseDto = {
      pokemon_entries: [
        { entry_number: 1, pokemon_species: { name: 'grookey', url: 'https://pokeapi.co/api/v2/pokemon-species/810/' } },
        { entry_number: 2, pokemon_species: { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon-species/4/' } },
      ],
    };
    remote.fetchByPokedex.mockResolvedValue(region);
    const repository = new PokemonRepository(remote, local);

    const result = await repository.getPokemonByFilters({ regionId: 'galar' });

    expect(result.map((p) => p.name)).toEqual(['grookey', 'charmander']);
  });
});
