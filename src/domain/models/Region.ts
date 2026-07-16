export interface Region {
  /** Slug of the PokéAPI pokedex used to fetch this region's Pokémon. */
  pokedexId: string;
  label: string;
}

// Each main-series region maps to its primary regional Pokédex in PokéAPI.
// Kalos has no single unified dex (it's split by area), so "kalos-central" is
// used as a representative subset rather than the full regional roster.
export const REGIONS: Region[] = [
  { pokedexId: 'kanto', label: 'Kanto' },
  { pokedexId: 'original-johto', label: 'Johto' },
  { pokedexId: 'hoenn', label: 'Hoenn' },
  { pokedexId: 'original-sinnoh', label: 'Sinnoh' },
  { pokedexId: 'original-unova', label: 'Unova' },
  { pokedexId: 'kalos-central', label: 'Kalos' },
  { pokedexId: 'original-alola', label: 'Alola' },
  { pokedexId: 'galar', label: 'Galar' },
  { pokedexId: 'hisui', label: 'Hisui' },
  { pokedexId: 'paldea', label: 'Paldea' },
];
