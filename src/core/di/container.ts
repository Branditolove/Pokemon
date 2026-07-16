import { PokemonFileCacheDataSource } from '../../data/datasources/PokemonLocalDataSource';
import { PokemonRemoteDataSource } from '../../data/datasources/PokemonRemoteDataSource';
import { PokemonRepository } from '../../data/repositories/PokemonRepository';
import { GetPokemonByFiltersUseCase } from '../../domain/usecases/GetPokemonByFiltersUseCase';
import { GetPokemonDetailUseCase } from '../../domain/usecases/GetPokemonDetailUseCase';
import { GetPokemonListUseCase } from '../../domain/usecases/GetPokemonListUseCase';
import { FetchHttpClient } from '../network/HttpClient';

const httpClient = new FetchHttpClient();
const remoteDataSource = new PokemonRemoteDataSource(httpClient);
const localDataSource = new PokemonFileCacheDataSource();
const pokemonRepository = new PokemonRepository(remoteDataSource, localDataSource);

export const container = {
  getPokemonListUseCase: new GetPokemonListUseCase(pokemonRepository),
  getPokemonDetailUseCase: new GetPokemonDetailUseCase(pokemonRepository),
  getPokemonByFiltersUseCase: new GetPokemonByFiltersUseCase(pokemonRepository),
};
