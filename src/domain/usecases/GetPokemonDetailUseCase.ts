import { PokemonDetail } from '../models/Pokemon';
import { IPokemonRepository } from '../repositories/IPokemonRepository';

export class GetPokemonDetailUseCase {
  constructor(private readonly repository: IPokemonRepository) {}

  execute(idOrName: string | number): Promise<PokemonDetail> {
    return this.repository.getPokemonDetail(idOrName);
  }
}
