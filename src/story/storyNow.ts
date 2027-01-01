import { trackIn, type TrackId } from '../../data/music/tracks';
import type { PropKey } from '../../data/maps/props';
import type { DialogueId } from '../../data/dialogues';
import type { DuelId } from '../../data/duels';
import { examRequired } from '../../data/exams';
import { LESSONS } from '../../data/lessons';
import type { SheetKey } from '../../data/characters';
import { SPECIES, type SpeciesId } from '../../data/combat/creatures';
import { TYPE_CHART } from '../../data/combat/types';
import { HOUSE_TYPES, type HouseId } from '../../data/houses';
import { rivalHouse } from '../core/ceremony/ceremony';
import type { CrowdDef } from '../../data/crowds';
import type { MistDef } from '../../data/mist';
import { GARDEN } from '../../data/garden';
import type { ZoneKey } from '../../data/maps/zones';
import {
  ABSENT,
  CAST,
  type EveningDef,
  type Kept,
  COMPANIONS,
  CROWDS,
  DECOR,
  EVENINGS,
  LINES,
  SCENES,
  HELD_WAYS,
  MISTS,
  SOUGHT,
  SPOTS,
  STORY_DUELS,
  USUAL,
  STORY,
  GARDEN_MOODS,
  type GardenMood,
  type BeatId,
  type CastDef,
  type HeldWayDef,
  type CompanionDef,
  type LineDef,
  type SceneDef,
  type StoryDuel,
  type SpotDef,
  type StepId,
  type StoryState,
  type Told,
  type YearDef,
} from '../../data/story';
import { TRACES, type TraceDef } from '../../data/traces';
import type { TilePoint } from '../core/movement/Walker';
import type { StoryEnding } from '../core/combat/model';
import { currentStep, during } from '../core/story/steps';
import { climaxesOf, type ClimaxId } from '../../data/climax';
import { inArea, type Npc, type TileArea } from '../core/world/zone';
import type { Look } from '../../data/seasons';
import { LATE_SPRING_SUN, WINTER_SUN } from '../../data/lighting';
import { sunHour } from '../core/lighting/dayCycle';
import type { Wanted } from '../core/ui/objectiveText';
import { homeName } from './whereabouts';
import type { Progress } from '../progress/installProgress';

export type StoryNpc = Npc<SheetKey, DialogueId>;

export function storyState(progress: Progress): StoryState {
  const { lessons, species } = examRequired(progress.year);
  return {
    joined: progress.house !== null,
    taught: lessons.every((id) => LESSONS[id].teaches.every((spell) => progress.knows(spell))),
    caught: progress.bonds.map((bond) => bond.species),
    wanted: species,
    climaxOver: climaxesOf(progress.year).every((id) => progress.endingOf(id) !== null),
    knows: (spell) => progress.knows(spell),
    has: (beat) => progress.has(beat),
  };
}

/** The step of the story the player is on, in their school year; null in a year without a story. */
export function stepOf(progress: Progress): StepId | null {
  const steps = STORY[progress.year]?.steps;
  return steps === undefined ? null : currentStep<StepId, StoryState>(steps, storyState(progress));
}

/**
 * The season outside: the year's, but for the days the story has it snow. A year
 * whose story is not made yet keeps the look of the maps.
 */
export function seasonNow(progress: Progress): Look {
  const step = stepOf(progress);
  const year = STORY[progress.year];
  const evening = step === null ? undefined : EVENINGS[step]?.season;
  return evening ?? (hasTurned(progress) ? year?.turn?.season : year?.season) ?? 'spring';
}

/** The year has changed colour (`YearDef.turn`). */
export function hasTurned(progress: Progress): boolean {
  const turn = STORY[progress.year]?.turn;
  return turn !== undefined && progress.has(turn.beat);
}

/** It rains, since then. */
export const rainsSince = (progress: Progress): boolean =>
  hasTurned(progress) && STORY[progress.year]?.turn?.rains === true;

/** How far behind the player the shiki gets left this year, and how soon it lies down; null in a year it keeps up. */
export const lagsNow = (progress: Progress): NonNullable<YearDef['lags']> | null =>
  STORY[progress.year]?.lags ?? null;

/** The shiki did not come along, for now: it is not behind the player. */
export function hasStrayed(progress: Progress): boolean {
  const strays = STORY[progress.year]?.strays;
  return strays !== undefined && progress.has(strays.after) && !progress.has(strays.until);
}

/** The track as it sounds now: it darkens with the years, and within one that has turned. */
export function trackNow(track: TrackId, progress: Progress): TrackId {
  return trackIn(progress.year, track, hasTurned(progress));
}

/** The hour of the light when the clock says `hour`: winter has short days, and so has a spring that turned. */
export function skyHour(hour: number, progress: Progress): number {
  if (seasonNow(progress) === 'lateSpring') return sunHour(hour, LATE_SPRING_SUN);
  return STORY[progress.year]?.season === 'winter' ? sunHour(hour, WINTER_SUN) : hour;
}

/** The duel the story brings now, from that challenger, or null. */
export function storyDuelOf(duel: DuelId | null, progress: Progress): StoryDuel | null {
  const step = stepOf(progress);
  return STORY_DUELS.find((d) => d.step === step && d.duel === duel) ?? null;
}

/** How the last climax ended, or null before any. */
export const endingNow = (progress: Progress): StoryEnding | null =>
  // The last one lived: a year remembers the one before until its own.
  Array.from({ length: progress.year }, (_, i) => progress.year - i)
    .flatMap((year) => climaxesOf(year))
    .map((id) => progress.endingOf(id))
    .find((ending) => ending !== null) ?? null;

/** What is said, given how the climax ended. Before it, nothing that depends on it is ever said. */
export function toldNow(told: Told, progress: Progress): DialogueId {
  if (typeof told === 'string' || 'beat' in told) return keptNow(told, progress);
  return told[endingNow(progress) ?? 'soothed'];
}

/** The one of the two that fits what was lived. */
export function keptNow<T extends string>(kept: Kept<T>, progress: Progress): T {
  if (typeof kept === 'string') return kept;
  return progress.has(kept.beat) ? kept.yes : kept.no;
}

/** Whether an entry of the story holds during the step. */
const holds = (entry: { readonly steps: readonly StepId[] }, step: StepId | null): boolean =>
  step !== null && entry.steps.includes(step);

/** Whether the player has one of these. */
export const hasCaught = (species: SpeciesId, progress: Progress): boolean =>
  progress.bonds.some((bond) => bond.species === species);

/** The one of its kind is elsewhere during the step, not at its usual place. */
export function isAway(species: string, progress: Progress): boolean {
  const step = stepOf(progress);
  return (STORY[progress.year]?.away ?? []).some((a) => a.species === species && holds(a, step));
}

/** Whether the last climax, or the one it names, ended the way this one needs, if it needs any. */
export const endedSo = (
  {
    ending,
    of,
    unlessCaught,
  }: {
    readonly ending?: StoryEnding;
    readonly of?: ClimaxId;
    readonly unlessCaught?: SpeciesId | undefined;
  },
  progress: Progress,
): boolean =>
  (ending === undefined ||
    (of === undefined ? endingNow(progress) : progress.endingOf(of)) === ending) &&
  (unlessCaught === undefined || !hasCaught(unlessCaught, progress));

/** Whether it is still, or already, time for it, by what was lived. */
export const inTime = (
  { until, after }: { readonly until?: BeatId; readonly after?: BeatId },
  progress: Progress,
): boolean =>
  (until === undefined || !progress.has(until)) && (after === undefined || progress.has(after));

/** Whether this is about the rival's house, if it asks for one. */
export const ofHis = ({ rivalOf }: { readonly rivalOf?: HouseId }, { house }: Progress): boolean =>
  rivalOf === undefined ||
  (house !== null && rivalHouse(house, HOUSE_TYPES, TYPE_CHART) === rivalOf);

/** Who stands in the zone during the story's step: its NPCs, less those elsewhere, plus the cast. */
export function castIn(
  zone: ZoneKey,
  npcs: readonly StoryNpc[],
  places: ReadonlyMap<string, TileArea>,
  progress: Progress,
): StoryNpc[] {
  const step = stepOf(progress);
  const isGone = (cast: CastDef): boolean =>
    holds(cast, step) &&
    !(cast.backAfter === true && cast.until !== undefined && progress.has(cast.until));
  const usual = npcs.filter(
    (npc) =>
      !CAST.some((cast) => cast.npc === npc.name && isGone(cast)) &&
      !ABSENT.some((a) => a.zone === zone && a.npc === npc.name && holds(a, step)),
  );
  const cast = CAST.filter(
    (c) =>
      c.zone === zone &&
      holds(c, step) &&
      endedSo(c, progress) &&
      ofHis(c, progress) &&
      inTime(c, progress),
  ).map((c): StoryNpc => {
    const place = places.get(c.point);
    if (place === undefined) throw new Error(`Zone "${zone}" has no story point "${c.point}"`);
    const { npc: name, facing } = c;
    const sheet = keptNow(c.sheet, progress);
    const dialogue = toldNow(c.dialogue, progress);
    return { name, tile: { x: place.x, y: place.y }, facing, sheet, dialogue };
  });
  return [...usual, ...cast];
}

/** What is laid out in the zone during the step, on top of its plan. */
export function decorIn(zone: ZoneKey, progress: Progress): (typeof DECOR)[number]['props'] {
  const step = stepOf(progress);
  return DECOR.filter(
    (d) =>
      d.zone === zone &&
      holds(d, step) &&
      endedSo(d, progress) &&
      ofHis(d, progress) &&
      inTime(d, progress),
  ).flatMap((d) => d.props);
}

/** What of its plan is put away during the step. */
export function putAwayIn(zone: ZoneKey, progress: Progress): readonly PropKey[] {
  const step = stepOf(progress);
  return DECOR.flatMap(({ zone: at, steps, without }) =>
    at === zone && without !== undefined && step !== null && steps.includes(step) ? [without] : [],
  );
}

/** Those of them that shut a way, and go as soon as the story opens it. */
export function barriersIn(zone: ZoneKey, progress: Progress): (typeof DECOR)[number]['props'] {
  const step = stepOf(progress);
  return DECOR.filter(
    (d) =>
      d.barrier && d.zone === zone && holds(d, step) && endedSo(d, progress) && inTime(d, progress),
  ).flatMap((d) => d.props);
}

/** The mist that lies on the zone during the step, or null. */
export function mistIn(zone: ZoneKey, progress: Progress): MistDef | null {
  return during(
    MISTS.filter((mist) => mist.zone === zone),
    stepOf(progress),
  );
}

/** The crowd that lies over the zone now, or null. */
export const crowdIn = (zone: ZoneKey, progress: Progress): CrowdDef | null =>
  during(
    CROWDS.filter(
      (crowd) => crowd.zone === zone && endedSo(crowd, progress) && inTime(crowd, progress),
    ),
    stepOf(progress),
  );

/** How the walled garden is now: its usual self, or as the step has it. */
export function gardenNow(progress: Progress): GardenMood {
  const step = stepOf(progress);
  const mood = step === null ? undefined : GARDEN_MOODS[step];
  if (mood?.until === undefined) return mood ?? {};
  const { until, students, ...rest } = mood;
  const holds = !progress.has(until.beat) && endingNow(progress) === until.ending;
  return holds && students !== undefined ? { ...rest, students } : rest;
}

/** Where the creatures out of the team are, with their keeper. */
export const gardenZone = (progress: Progress): ZoneKey => gardenNow(progress).at ?? GARDEN.zone;

/** Who walks with the player during the step, or null. */
export function companionOf(progress: Progress): CompanionDef | null {
  return during(
    COMPANIONS.filter((c) => c.behind !== true && inTime(c, progress)),
    stepOf(progress),
  );
}

/** Who else walks in file behind them, in order. */
export function filedBehind(progress: Progress): readonly CompanionDef[] {
  const step = stepOf(progress);
  return COMPANIONS.filter((c) => c.behind === true && holds(c, step) && inTime(c, progress));
}

/** The ways of the zone the player is held back from now. */
const heldNow = (zone: ZoneKey, progress: Progress): readonly HeldWayDef[] =>
  HELD_WAYS.filter(
    (w) =>
      w.zone === zone &&
      holds(w, stepOf(progress)) &&
      (w.until === undefined || !progress.has(w.until)),
  );

/** What is said to hold the player back from the way to that zone, or null: it is open. */
export function heldBack(zone: ZoneKey, to: string, progress: Progress): DialogueId | null {
  return heldNow(zone, progress).find((way) => way.to === to)?.dialogue ?? null;
}

/** The same for a way inside the zone, from the tile the player steps on. */
export function heldAt(
  zone: ZoneKey,
  places: ReadonlyMap<string, TileArea>,
  tile: TilePoint,
  progress: Progress,
): DialogueId | null {
  const way = heldNow(zone, progress).find(({ to }) => {
    const area = typeof to === 'object' ? places.get(to.area) : undefined;
    return area !== undefined && inArea(area, tile);
  });
  return way?.dialogue ?? null;
}

/** The places of the zone the player is held back from now. */
export const heldAreas = (
  zone: ZoneKey,
  places: ReadonlyMap<string, TileArea>,
  progress: Progress,
): readonly TileArea[] =>
  heldNow(zone, progress).flatMap(({ to }) => {
    const area = typeof to === 'object' ? places.get(to.area) : undefined;
    return area === undefined ? [] : [area];
  });

/** What someone says during the step whatever else they do, or null. */
export function lineOf(zone: ZoneKey, npc: string, progress: Progress): DialogueId | null {
  const telling = tellingOf(zone, npc, progress);
  return telling === null ? null : toldNow(telling.dialogue, progress);
}

/** The same, with what they ask next and what is kept of it. */
export function tellingOf(
  zone: ZoneKey,
  npc: string,
  progress: Progress,
): Pick<LineDef, 'dialogue' | 'chat' | 'beat'> | null {
  const step = stepOf(progress);
  const here = (entry: { zone: ZoneKey; npc: string; until?: BeatId }): boolean =>
    entry.zone === zone &&
    entry.npc === npc &&
    (entry.until === undefined || !progress.has(entry.until));
  return (
    during(LINES.filter(here), step) ??
    during(
      CAST.filter((c) => here(c) && c.works === undefined && ofHis(c, progress)),
      step,
    ) ??
    during(USUAL.filter(here), step)
  );
}

/** The spots of the zone during the step that were not read yet, with where each is. */
export function spotsIn(
  zone: ZoneKey,
  places: ReadonlyMap<string, TileArea>,
  progress: Progress,
): { readonly spot: SpotDef; readonly area: TileArea }[] {
  const step = stepOf(progress);
  const areas = new Set(SPOTS.filter((s) => s.zone === zone).map((s) => s.area));
  return [...areas].flatMap((name) => {
    const spot = during(
      SPOTS.filter(
        (s) => s.zone === zone && s.area === name && ofHis(s, progress) && endedSo(s, progress),
      ),
      step,
    );
    if (spot === null || (spot.beat !== undefined && progress.has(spot.beat))) return [];
    const area = places.get(name);
    if (area === undefined) throw new Error(`Zone "${zone}" has no story area "${name}"`);
    return [{ spot, area }];
  });
}

/** The spot on the first of these tiles that has one, or null. */
export function spotAt(
  spots: readonly { readonly spot: SpotDef; readonly area: TileArea }[],
  tiles: readonly TilePoint[],
): SpotDef | null {
  for (const tile of tiles) {
    const found = spots.find(({ area }) => inArea(area, tile));
    if (found !== undefined) return found.spot;
  }
  return null;
}

/** What sets a scene off: coming in, stepping on its area, Arawa, or Akari put out or lit. */
export type SceneCue = 'enter' | 'step' | 'reveal' | 'dark' | 'lit' | 'talk';

const cueOf = ({ revealed, dark, lit, asked, area }: SceneDef): SceneCue => {
  if (revealed !== undefined) return 'reveal';
  if (dark !== undefined) return 'dark';
  if (lit !== undefined) return 'lit';
  if (asked !== undefined) return 'talk';
  return area !== undefined ? 'step' : 'enter';
};

/** The scenes that wait in the zone now, on that cue or any. */
export function scenesIn(zone: ZoneKey, progress: Progress, cue?: SceneCue): readonly SceneDef[] {
  const step = stepOf(progress);
  if (step === null) return [];
  return SCENES.filter(
    (s) =>
      s.zone === zone &&
      holds(s, step) &&
      !progress.has(s.beat) &&
      (s.leaning === undefined || s.leaning === progress.morale.side) &&
      (cue === undefined || cueOf(s) === cue) &&
      // Told by an ending an old save may not have: then not at all.
      !(typeof s.dialogue === 'object' && 'soothed' in s.dialogue && endingNow(progress) === null),
  );
}

/** The first scene that waits in the zone now, on that cue or any, or null. */
export const sceneIn = (zone: ZoneKey, progress: Progress, cue?: SceneCue): SceneDef | null =>
  scenesIn(zone, progress, cue)[0] ?? null;

/** The scene that waits on this tile: several may wait in one zone, each on its own area. */
export const sceneOn = (
  zone: ZoneKey,
  places: ReadonlyMap<string, TileArea>,
  tile: TilePoint,
  progress: Progress,
): SceneDef | null =>
  scenesIn(zone, progress, 'step').find(({ area }) => {
    const place = places.get(area ?? '');
    return place !== undefined && inArea(place, tile);
  }) ?? null;

/** The scene that waits for Akari to burn on this tile, or null. */
export const sceneLit = (
  zone: ZoneKey,
  places: ReadonlyMap<string, TileArea>,
  tile: TilePoint,
  progress: Progress,
): SceneDef | null =>
  (progress.lit ? scenesIn(zone, progress, 'lit') : []).find(({ lit }) => {
    const place = places.get(lit ?? '');
    return place !== undefined && inArea(place, tile);
  }) ?? null;

/** The scene that waits for the player to talk to them, or null. */
export const sceneAsked = (zone: ZoneKey, npc: string, progress: Progress): SceneDef | null =>
  scenesIn(zone, progress, 'talk').find(({ asked }) => asked === npc) ?? null;

/** The scene that waits for the player to join them, by talking to them or by its area, or null. */
export const sceneMet = (zone: ZoneKey, npc: string, progress: Progress): SceneDef | null =>
  scenesIn(zone, progress, 'step').find(({ met }) => met?.includes(npc)) ?? null;

/** What Arawa would show in the zone now. */
export function tracesIn(zone: ZoneKey, progress: Progress): readonly TraceDef[] {
  const step = stepOf(progress);
  return TRACES.filter((t) => t.zone === zone && holds(t, step) && inTime(t, progress));
}

/** What to do next, as a text key and its values; null when the story asks for nothing. */
export function objectiveOf(progress: Progress): {
  readonly key: string;
  /** Why the story asks for it, as a text key. */
  readonly why: string;
  readonly params: Readonly<Record<string, string | number>>;
  /** What the exam still asks to capture, and where it lives (#599). */
  readonly wanted: readonly Wanted[];
} | null {
  const step = stepOf(progress);
  if (step === null) return null;
  const missing = examRequired(progress.year).species.filter(
    (id) => !progress.bonds.some((bond) => bond.species === id),
  );
  const { beats: sought = [], inOrder = false } = SOUGHT[step] ?? {};
  const next = inOrder ? sought.find((beat) => !progress.has(beat)) : undefined;
  return {
    key: `objective.${next ?? step}`,
    why: `why.${step}`,
    params: {
      found: sought.filter((beat) => progress.has(beat)).length,
      total: sought.length,
    },
    wanted: missing.map((id) => ({ name: SPECIES[id].name, place: homeName(id, progress) })),
  };
}

/** The hour and music a step has of its own, if any (data/story.ts). */
export const eveningAt = (step: StepId | null): EveningDef | null =>
  step === null ? null : (EVENINGS[step] ?? null);
