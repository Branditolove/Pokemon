import { PokemonDetailDto, PokemonListItemDto } from '../datasources/PokeApiDtos';
import { mapDtoToDetail, mapListItemToSummary } from './PokemonMapper';

function buildDetailDto(overrides: Partial<PokemonDetailDto> = {}): PokemonDetailDto {
  return {
    id: 25,
    name: 'pikachu',
    height: 4,
    weight: 60,
    base_experience: 112,
    sprites: {
      front_default: 'https://example.com/front.png',
      front_shiny: 'https://example.com/front-shiny.png',
    },
    types: [
      { slot: 2, type: { name: 'flying', url: '' } },
      { slot: 1, type: { name: 'electric', url: '' } },
    ],
    abilities: [{ ability: { name: 'static', url: '' }, is_hidden: false }],
    stats: [{ base_stat: 35, stat: { name: 'hp' } }],
    ...overrides,
  };
}

describe('mapListItemToSummary', () => {
  it('extracts the numeric id from the PokeAPI detail url', () => {
    const dto: PokemonListItemDto = { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' };

    const summary = mapListItemToSummary(dto);

    expect(summary).toEqual({
      id: 1,
      name: 'bulbasaur',
      imageUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
    });
  });

  it('also accepts pokemon-species urls, used by generation/region filters', () => {
    const dto: PokemonListItemDto = { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' };

    expect(mapListItemToSummary(dto).id).toBe(1);
  });

  it('falls back to id 0 when the url has an unexpected shape', () => {
    const dto: PokemonListItemDto = { name: 'mystery', url: 'https://pokeapi.co/api/v2/pokemon-form/1/' };

    expect(mapListItemToSummary(dto).id).toBe(0);
  });
});

describe('mapDtoToDetail', () => {
  it('sorts types by slot and maps unknown type names to Unknown', () => {
    const dto = buildDetailDto();

    const detail = mapDtoToDetail(dto);

    expect(detail.types).toEqual(['electric', 'flying']);
  });

  it('prefers the animated sprite over official artwork and static sprites', () => {
    const dto = buildDetailDto({
      sprites: {
        front_default: 'https://example.com/front.png',
        front_shiny: 'https://example.com/front-shiny.png',
        other: {
          'official-artwork': {
            front_default: 'https://example.com/artwork.png',
            front_shiny: 'https://example.com/artwork-shiny.png',
          },
        },
        versions: {
          'generation-v': {
            'black-white': {
              animated: {
                front_default: 'https://example.com/animated.gif',
                front_shiny: 'https://example.com/animated-shiny.gif',
              },
            },
          },
        },
      },
    });

    const detail = mapDtoToDetail(dto);

    expect(detail.imageUrl).toBe('https://example.com/animated.gif');
    expect(detail.shinyImageUrl).toBe('https://example.com/animated-shiny.gif');
  });

  it('falls back to a constructed official-artwork url when the API gives nothing usable', () => {
    const dto = buildDetailDto({
      sprites: { front_default: null, front_shiny: null },
    });

    const detail = mapDtoToDetail(dto);

    expect(detail.imageUrl).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png'
    );
    expect(detail.shinyImageUrl).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png'
    );
  });
});
