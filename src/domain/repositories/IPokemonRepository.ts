import { PokemonDetail, PokemonSummary } from '../models/Pokemon';
import { PokemonFilters } from '../models/PokemonFilters';

export interface IPokemonRepository {
  getPokemonList(limit: number, offset: number): Promise<PokemonSummary[]>;
  getPokemonDetail(idOrName: string | number): Promise<PokemonDetail>;
  getPokemonByFilters(filters: PokemonFilters): Promise<PokemonSummary[]>;
}
