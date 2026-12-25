import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/**
 * The founder's screen, seen from near (docs/year-4.md, step 9): Arawa brings the
 * older ink up, and what was painted over it as a moon comes off. In px, from its middle.
 */
export const SCREEN_MOON = {
  width: 400,
  height: 216,
  /** Up from the middle of the picture: whoever speaks stands below. */
  up: 58,
  leaves: 3,
  frame: [P.lines.vermilion, P.vermilion[0], P.vermilion[1]],
  /** Gold leaf, laid in squares that never quite match. */
  sky: { tones: [P.gold[2], P.gold[1], P.gold[0]], square: 26 },
  hill: { tones: [P.green[3], P.green[2], P.green[1]], top: 72, rise: 26 },
  moon: { x: 133, y: -34, radius: 56, tones: [P.white, P.washi[0], P.washi[1]] },
  /** The founder, a stone in his arms: his feet, from the middle of the screen; then robe, face, hair and stone. */
  man: {
    x: 0,
    y: 58,
    robe: [P.stone[2], P.washi[0], P.white],
    skin: P.skinTan[2],
    hair: P.ink,
    stone: [P.stone[0], P.stone[1], P.stone[2]],
  },
  /** Its lids, half as high as it is wide; its iris, then the slit that looks out. */
  eye: {
    half: 53,
    high: 31,
    white: P.snow[1],
    shade: P.snow[0],
    iris: [P.indigo[1], P.indigo[2], P.indigo[3]],
    irisRadius: 25,
    pupil: 10,
    light: P.white,
    ink: P.ink,
    /** Behind the lids, the hill's own night: what the gold hid. */
    night: P.indigo[0],
  },
  veil: 0.62,
  openMs: 900,
  looksMs: 1200,
  /** The ink climbs, then the moon comes off, in so many steps. */
  comesOffMs: 3600,
  steps: 30,
  says: { under: 'y4MoonUnder', eye: 'y4MoonEye' },
} as const satisfies { says: Readonly<Record<string, DialogueId>>; [key: string]: unknown };
