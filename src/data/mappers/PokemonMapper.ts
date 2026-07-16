import { PokemonDetail, PokemonSummary } from '../../domain/models/Pokemon';
import { parsePokemonType } from '../../domain/models/PokemonType';
import { PokemonDetailDto, PokemonListItemDto } from '../datasources/PokeApiDtos';

function extractIdFromUrl(url: string): number {
  const match = url.match(/\/pokemon(?:-species)?\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

function officialArtworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function officialArtworkShinyUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
}

export function mapListItemToSummary(dto: PokemonListItemDto): PokemonSummary {
  const id = extractIdFromUrl(dto.url);
  return {
    id,
    name: dto.name,
    imageUrl: officialArtworkUrl(id),
  };
}

export function mapDtoToDetail(dto: PokemonDetailDto): PokemonDetail {
  const animated = dto.sprites.versions?.['generation-v']?.['black-white']?.animated;
  const artwork = dto.sprites.other?.['official-artwork']?.front_default;
  const shinyArtwork = dto.sprites.other?.['official-artwork']?.front_shiny;
  return {
    id: dto.id,
    name: dto.name,
    imageUrl: animated?.front_default ?? artwork ?? dto.sprites.front_default ?? officialArtworkUrl(dto.id),
    shinyImageUrl:
      animated?.front_shiny ?? shinyArtwork ?? dto.sprites.front_shiny ?? officialArtworkShinyUrl(dto.id),
    types: dto.types
      .sort((a, b) => a.slot - b.slot)
      .map((t) => parsePokemonType(t.type.name)),
    abilities: dto.abilities.map((a) => a.ability.name),
    stats: dto.stats.map((s) => ({ name: s.stat.name, baseValue: s.base_stat })),
    heightDecimeters: dto.height,
    weightHectograms: dto.weight,
    baseExperience: dto.base_experience,
  };
}
