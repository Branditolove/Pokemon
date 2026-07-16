import { PokemonType } from './PokemonType';

export interface PokemonSummary {
  id: number;
  name: string;
  imageUrl: string;
}

export interface PokemonStat {
  name: string;
  baseValue: number;
}

export interface PokemonDetail {
  id: number;
  name: string;
  imageUrl: string;
  shinyImageUrl: string;
  types: PokemonType[];
  abilities: string[];
  stats: PokemonStat[];
  heightDecimeters: number;
  weightHectograms: number;
  baseExperience: number;
}
