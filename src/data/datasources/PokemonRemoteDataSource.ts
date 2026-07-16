import { IHttpClient } from '../../core/network/HttpClient';
import {
  GenerationResponseDto,
  PokedexResponseDto,
  PokemonDetailDto,
  PokemonListResponseDto,
  TypeResponseDto,
} from './PokeApiDtos';

const BASE_URL = 'https://pokeapi.co/api/v2';

export interface IPokemonRemoteDataSource {
  fetchList(limit: number, offset: number): Promise<PokemonListResponseDto>;
  fetchDetail(idOrName: string | number): Promise<PokemonDetailDto>;
  fetchByGeneration(id: number): Promise<GenerationResponseDto>;
  fetchByType(type: string): Promise<TypeResponseDto>;
  fetchByPokedex(pokedexId: string): Promise<PokedexResponseDto>;
}

export class PokemonRemoteDataSource implements IPokemonRemoteDataSource {
  constructor(private readonly httpClient: IHttpClient) {}

  fetchList(limit: number, offset: number): Promise<PokemonListResponseDto> {
    return this.httpClient.getJson<PokemonListResponseDto>(
      `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
    );
  }

  fetchDetail(idOrName: string | number): Promise<PokemonDetailDto> {
    return this.httpClient.getJson<PokemonDetailDto>(`${BASE_URL}/pokemon/${idOrName}`);
  }

  fetchByGeneration(id: number): Promise<GenerationResponseDto> {
    return this.httpClient.getJson<GenerationResponseDto>(`${BASE_URL}/generation/${id}`);
  }

  fetchByType(type: string): Promise<TypeResponseDto> {
    return this.httpClient.getJson<TypeResponseDto>(`${BASE_URL}/type/${type}`);
  }

  fetchByPokedex(pokedexId: string): Promise<PokedexResponseDto> {
    return this.httpClient.getJson<PokedexResponseDto>(`${BASE_URL}/pokedex/${pokedexId}`);
  }
}
