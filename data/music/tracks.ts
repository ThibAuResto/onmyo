import type { MusicLoop } from '../../src/core/audio/musicLoop';
import generated from './generated.json';
import type { ScoreId } from './scores';

export interface MusicTrack extends MusicLoop {
  readonly key: string;
  readonly url: string;
  /** Length of the file in seconds. Checked against the decoded sound at load. */
  readonly duration: number;
  /**
   * 0 to 1. Generated tracks come mastered loud (peaks at 0 dBFS). Each is
   * set from its measured loudness, so no zone is louder than the next:
   * about -28 LUFS once in the game, -26 in a fight.
   */
  readonly volume: number;
}

/** A piece written in code (data/music/scores.ts, `bun run music:gen`). */
function fromScore(id: ScoreId, volume: number): MusicTrack {
  return {
    key: `music-${id}`,
    url: `assets/gen/music/${id}.mp3`,
    ...generated.tracks[id],
    // It loops on itself: both voices of the crossfade play the same samples.
    seamless: true,
    volume,
  };
}

/** One track per zone or situation (#77), each loaded the first time it is wanted. */
export const TRACKS = {
  /**
   * The game's theme, chosen in spike #13 (docs/spikes/13-chiptune-theme.md).
   * Generated with Gemini from a text prompt; commercial use checked by the user.
   * Loop points measured on the file: the full section starts at 12.11 s, the tune
   * fades out after 59 s. Tune them by ear if the cut is heard.
   */
  theme: {
    key: 'music-hidden-shrine',
    url: 'assets/music/path-of-the-hidden-shrine.mp3',
    duration: 62.8,
    loopStart: 12.11,
    loopEnd: 53.27,
    fade: 1.5,
    // Background: well under the sound effects (#14).
    volume: 0.15,
  },
  // Provisional, until Gemini pieces replace them (GAME_DESIGN.md §9.3).
  indoors: fromScore('indoors', 0.25),
  woods: fromScore('woods', 0.34),
  fields: fromScore('fields', 0.3),
  coast: fromScore('coast', 0.3),
  night: fromScore('night', 0.3),
  battle: fromScore('battle', 0.26),
  climax: fromScore('climax', 0.32),
  // The winter of year 4: see ERAS.
  themeWinter: fromScore('themeWinter', 0.4),
  indoorsWinter: fromScore('indoorsWinter', 0.25),
  woodsWinter: fromScore('woodsWinter', 0.31),
  fieldsWinter: fromScore('fieldsWinter', 0.3),
  coastWinter: fromScore('coastWinter', 0.3),
  nightWinter: fromScore('nightWinter', 0.25),
  // The pass, that opens with year 4.
  pass: fromScore('pass', 0.3),
  // The shiki's dreams, in year 4.
  dream: fromScore('dream', 0.3),
  // Year 5 (docs/year-5.md): in blossom, then once the guardian has died.
  themeSpring: fromScore('themeSpring', 0.3),
  // The valley, less and less of it towards the rope: the three keep time together.
  valley: fromScore('valley', 0.26),
  valleyThin: fromScore('valleyThin', 0.23),
  valleyLast: fromScore('valleyLast', 0.26),
  themeRain: fromScore('themeRain', 0.35),
  indoorsRain: fromScore('indoorsRain', 0.25),
  woodsRain: fromScore('woodsRain', 0.29),
  fieldsRain: fromScore('fieldsRain', 0.23),
  coastRain: fromScore('coastRain', 0.25),
  nightRain: fromScore('nightRain', 0.29),
  battleRain: fromScore('battleRain', 0.25),
  // The guardian goes.
  farewell: fromScore('farewell', 0.23),
  // The parade: its drum far off, brought nearer by the scene, then Miagero.
  paradeFar: fromScore('paradeFar', 0.54),
  parade: fromScore('parade', 0.27),
  // The last note, behind the sealed door.
  door: fromScore('door', 0.29),
  // Year 6 (docs/year-6.md): no moon, a sea that has stopped.
  themeStill: fromScore('themeStill', 0.39),
  themeBare: fromScore('themeBare', 0.36),
  indoorsStill: fromScore('indoorsStill', 0.3),
  nightStill: fromScore('nightStill', 0.31),
  seabed: fromScore('seabed', 0.26),
  wishes: fromScore('wishes', 0.34),
  vigil: fromScore('vigil', 0.44),
  battleStill: fromScore('battleStill', 0.26),
  lastGuardian: fromScore('lastGuardian', 0.28),
  tomorrow: fromScore('tomorrow', 0.15),
  // Year 7 (docs/year-7.md): what is left of them all, then the two endings.
  themeLast: fromScore('themeLast', 0.44),
  indoorsLast: fromScore('indoorsLast', 0.26),
  nightLast: fromScore('nightLast', 0.3),
  coastLast: fromScore('coastLast', 0.27),
  coastBare: fromScore('coastBare', 0.42),
  lesson: fromScore('lesson', 0.26),
  eve: fromScore('eve', 0.34),
  sevenYears: fromScore('sevenYears', 0.31),
  lullaby: fromScore('lullaby', 0.3),
  battleLast: fromScore('battleLast', 0.28),
  machiyoi: fromScore('machiyoi', 0.29),
  released: fromScore('released', 0.38),
  stayed: fromScore('stayed', 0.34),
} as const satisfies Record<string, MusicTrack>;

export type TrackId = keyof typeof TRACKS;

export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];

type Era = Readonly<Partial<Record<TrackId, TrackId>>>;

/**
 * The music darkens with the years (docs/year-4.md): what a track becomes from
 * a school year on, until a later one says otherwise. The scenes and the story
 * only name the first years' tracks.
 */
const ERAS: Readonly<Partial<Record<number, Era>>> = {
  4: {
    theme: 'themeWinter',
    indoors: 'indoorsWinter',
    woods: 'woodsWinter',
    fields: 'fieldsWinter',
    coast: 'coastWinter',
    night: 'nightWinter',
  },
  // Some light comes back, for a while.
  5: { theme: 'themeSpring' },
  // The woods and the fields are out of reach: the road is held.
  6: {
    theme: 'themeStill',
    indoors: 'indoorsStill',
    coast: 'seabed',
    night: 'nightStill',
    battle: 'battleStill',
  },
  7: {
    theme: 'themeLast',
    indoors: 'indoorsLast',
    coast: 'coastLast',
    night: 'nightLast',
    battle: 'battleLast',
  },
};

/** What they become within a year, once it has turned (`YearDef.turn`, data/story.ts). */
const TURNS: Readonly<Partial<Record<number, Era>>> = {
  5: {
    theme: 'themeRain',
    indoors: 'indoorsRain',
    woods: 'woodsRain',
    fields: 'fieldsRain',
    coast: 'coastRain',
    night: 'nightRain',
    battle: 'battleRain',
    // Without the bells first, then without the flute.
    valley: 'valleyThin',
    valleyThin: 'valleyLast',
  },
  // Once the third house's guardian has not woken up.
  6: { theme: 'themeBare' },
  // Once the headmaster has gone across too.
  7: { coast: 'coastBare' },
};

/** The track as it sounds that school year, before or after the year has turned. */
export function trackIn(year: number, track: TrackId, turned = false): TrackId {
  for (let from = year; from > 0; from--) {
    // A year behind has turned for good.
    const became =
      (turned || from < year ? TURNS[from]?.[track] : undefined) ?? ERAS[from]?.[track];
    if (became !== undefined) return became;
  }
  return track;
}

/** How long one track takes to give way to another, in seconds. */
export const SWITCH_FADE = 0.9;

/** Outdoors, the night's track plays from the first of these hours to the second. */
export const NIGHT_MUSIC = { from: 20, to: 5.5 } as const;

/** Tracks that keep time together: one takes over from another where that one is (data/valley.ts). */
export const IN_STEP: ReadonlySet<TrackId> = new Set<TrackId>([
  'valley',
  'valleyThin',
  'valleyLast',
]);

/** Tracks that start over each time; the others pick up where they were left. */
export const FROM_THE_TOP: ReadonlySet<TrackId> = new Set<TrackId>([
  'battle',
  'climax',
  'battleRain',
  'farewell',
  'paradeFar',
  'parade',
  'door',
  'battleStill',
  'lastGuardian',
  'tomorrow',
  'battleLast',
  'machiyoi',
  'released',
  'stayed',
]);
