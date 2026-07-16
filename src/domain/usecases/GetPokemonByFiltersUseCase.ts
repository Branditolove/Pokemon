import { PokemonSummary } from '../models/Pokemon';
import { PokemonFilters } from '../models/PokemonFilters';
import { IPokemonRepository } from '../repositories/IPokemonRepository';

export class GetPokemonByFiltersUseCase {
  constructor(private readonly repository: IPokemonRepository) {}

  execute(filters: PokemonFilters): Promise<PokemonSummary[]> {
    return this.repository.getPokemonByFilters(filters);
  }
}
