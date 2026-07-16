export const theme = {
  colors: {
    primary: '#DC0A2D',
    background: '#FFFFFF',
    plate: '#FFF6F6',
    text: '#222222',
    textMuted: '#8A8A8A',
    border: '#F0E4E4',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
};

const CARD_ACCENTS = ['#FFF1F1', '#FFF8E8', '#EEF7FF', '#EFFCEF', '#F5F0FF'];

export function cardAccentFor(id: number): string {
  return CARD_ACCENTS[id % CARD_ACCENTS.length];
}
