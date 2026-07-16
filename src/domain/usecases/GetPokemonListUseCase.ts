import { PokemonSummary } from '../models/Pokemon';
import { IPokemonRepository } from '../repositories/IPokemonRepository';

export class GetPokemonListUseCase {
  constructor(private readonly repository: IPokemonRepository) {}

  execute(limit: number, offset: number): Promise<PokemonSummary[]> {
    return this.repository.getPokemonList(limit, offset);
  }
}
