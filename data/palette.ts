/**
 * Provisional palette for the AI art spike (#12): ENDESGA 32, a free public palette from
 * Lospec (lospec.com/palette-list/endesga-32). Not the master palette: that one is chosen
 * with the final art at the end of Jalon 0 (GAME_DESIGN.md §9.2).
 */
export const SPIKE_PALETTE = [
  '#be4a2f',
  '#d77643',
  '#ead4aa',
  '#e4a672',
  '#b86f50',
  '#733e39',
  '#3e2731',
  '#a22633',
  '#e43b44',
  '#f77622',
  '#feae34',
  '#fee761',
  '#63c74d',
  '#3e8948',
  '#265c42',
  '#193c3e',
  '#124e89',
  '#0099db',
  '#2ce8f5',
  '#ffffff',
  '#c0cbdc',
  '#8b9bb4',
  '#5a6988',
  '#3a4466',
  '#262b44',
  '#181425',
  '#ff0044',
  '#68386c',
  '#b55088',
  '#f6757a',
  '#e8b796',
  '#c28569',
] as const;

/** The game's own palette (docs/art-direction.md), darkest first: what the code-drawn creatures use (#220). */
export const ART_PALETTE = {
  indigo: ['#1b1f3b', '#2a3160', '#3d4a8a', '#6474b8'],
  vermilion: ['#8c1c13', '#c23b22', '#e2553a', '#f08a5d'],
  /** Paper, lightest first. */
  washi: ['#f4ead5', '#e6d6b3', '#c9b48a'],
  /** The moon, lightest first. */
  gold: ['#f6d77a', '#e0b04a', '#a87a2c'],
  green: ['#1f3a2b', '#2f5a3a', '#4f8a4b', '#8cbf5f', '#c4e08a'],
  stone: ['#2b2b30', '#4a4a52', '#75757f', '#a8a8b0'],
  wood: ['#3b2418', '#6b4226', '#9c6b3f', '#c99a64'],
  water: ['#2d6f8e', '#5fa8c8', '#a9dcec'],
  /** Three skins, each darkest first: line, shade, body, light. */
  skinPale: ['#a4583c', '#dc9a70', '#f6cda4', '#fde4c4'],
  skinTan: ['#7d4428', '#b97a4c', '#dca372', '#efc194'],
  skinDeep: ['#4a2a1c', '#7c4a30', '#a56a45', '#c48a60'],
  /** Hair, darkest first. */
  hairInk: ['#121018', '#1f1d2b', '#33304a', '#565273'],
  hairCopper: ['#3b1c14', '#6e3420', '#9c4f2c', '#c9743f'],
  hairAuburn: ['#4a1410', '#8c1c13', '#b0452e', '#ef8a5b'],
  hairSilver: ['#75757f', '#a8a8b0', '#d5d5da', '#fbf8f0'],
  /** Cloth no other ramp covers. */
  plum: ['#3a1c3c', '#5e2f5c', '#8a4a80', '#b777a8'],
  rose: ['#7a2f3c', '#b85a62', '#e08a86', '#f4b8a8'],
  tea: ['#3f4020', '#66682f', '#94964a', '#bfc072'],
  /** The outdoors (#235), darkest first. */
  meadow: ['#47803f', '#5f9a4a', '#74ad54', '#8cbf5f'],
  earth: ['#8a6a48', '#b39061', '#c2a070', '#d8bb8c'],
  paving: ['#5f6270', '#83869a', '#a3a6b5', '#c0c3cc'],
  sea: ['#1b4a63', '#24607e', '#2d6f8e', '#4a93b3'],
  blossom: ['#a8506e', '#d97f98', '#f2adbc', '#fbd5da', '#fdeef0'],
  autumn: ['#7a2416', '#b23a1e', '#d9612c', '#f0933f', '#f6c05a'],
  cedar: ['#152a26', '#1f4034', '#2f5a3a', '#47803f', '#6fa653'],
  /** The darkest line of the ramps whose own darkest colour is too light for one. */
  lines: {
    wood: '#2a1710',
    vermilion: '#5a1410',
    water: '#1b4a63',
    gold: '#6e4a1a',
    washi: '#8f7a52',
  },
  ink: '#121018',
  white: '#fbf8f0',
} as const;
