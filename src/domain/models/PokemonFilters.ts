import { PokemonType } from './PokemonType';

export interface PokemonFilters {
  generationId?: number;
  type?: PokemonType;
  regionId?: string;
}

export function hasActiveFilters(filters: PokemonFilters): boolean {
  return filters.generationId !== undefined || filters.type !== undefined || filters.regionId !== undefined;
}
