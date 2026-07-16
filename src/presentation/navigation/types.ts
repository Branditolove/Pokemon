export enum Screen {
  PokemonList = 'PokemonList',
  PokemonDetail = 'PokemonDetail',
}

export type Route =
  | { screen: Screen.PokemonList }
  | { screen: Screen.PokemonDetail; pokemonId: number; pokemonName: string };
