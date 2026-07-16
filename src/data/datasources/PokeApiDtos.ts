export interface PokemonListItemDto {
  name: string;
  url: string;
}

export interface GenerationResponseDto {
  pokemon_species: PokemonListItemDto[];
}

export interface TypeResponseDto {
  pokemon: Array<{ pokemon: PokemonListItemDto; slot: number }>;
}

export interface PokedexResponseDto {
  pokemon_entries: Array<{ entry_number: number; pokemon_species: PokemonListItemDto }>;
}

export interface PokemonListResponseDto {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItemDto[];
}

export interface PokemonDetailDto {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
    versions?: {
      'generation-v'?: {
        'black-white'?: {
          animated?: {
            front_default: string | null;
            front_shiny: string | null;
          };
        };
      };
    };
  };
  types: Array<{ slot: number; type: { name: string; url: string } }>;
  abilities: Array<{ ability: { name: string; url: string }; is_hidden: boolean }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
}
