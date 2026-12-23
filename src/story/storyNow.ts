import type { DialogueId } from '../../data/dialogues';
import { DUELS } from '../../data/duels';
import { examRequired } from '../../data/exams';
import { LESSONS } from '../../data/lessons';
import type { SheetKey } from '../../data/characters';
import { SPECIES } from '../../data/combat/creatures';
import type { ZoneKey } from '../../data/maps/zones';
import {
  ABSENT,
  CAST,
  CLUES,
  LINES,
  SCENES,
  SPOTS,
  STEPS,
  STORY_DUEL,
  type CastDef,
  type SpotDef,
  type StepId,
  type StoryState,
} from '../../data/story';
import type { TilePoint } from '../core/movement/Walker';
import { currentStep, during } from '../core/story/steps';
import { climaxesOf } from '../../data/climax';
import { inArea, type Npc, type TileArea } from '../core/world/zone';
import type { Progress } from '../progress/installProgress';

type StoryNpc = Npc<SheetKey, DialogueId>;

const YEAR = 1;

function storyState(progress: Progress): StoryState {
  const { lessons, species } = examRequired(YEAR);
  return {
    year: progress.year,
    joined: progress.house !== null,
    taught: lessons.every((id) => LESSONS[id].teaches.every((spell) => progress.knows(spell))),
    caught: progress.bonds.map((bond) => bond.species),
    wanted: species,
    duelWon: progress.hasWon(STORY_DUEL.duel),
    climaxOver: climaxesOf(YEAR).every((id) => progress.endingOf(id) !== null),
    has: (beat) => progress.has(beat),
  };
}

/** The step of the story the player is on; null once year 1 is over. */
export function stepOf(progress: Progress): StepId | null {
  return progress.year > YEAR ? null : currentStep<StepId, StoryState>(STEPS, storyState(progress));
}

const isCast = (cast: CastDef, step: StepId | null): boolean =>
  step !== null && cast.steps.includes(step);

/** Who stands in the zone during the story's step: its NPCs, less those elsewhere, plus the cast. */
export function castIn(
  zone: ZoneKey,
  npcs: readonly StoryNpc[],
  places: ReadonlyMap<string, TileArea>,
  progress: Progress,
): StoryNpc[] {
  const step = stepOf(progress);
  const usual = npcs.filter(
    (npc) =>
      !CAST.some((cast) => cast.npc === npc.name && isCast(cast, step)) &&
      !ABSENT.some(
        (a) => a.zone === zone && a.npc === npc.name && step !== null && a.steps.includes(step),
      ),
  );
  const cast = CAST.filter(
    (c) => c.zone === zone && isCast(c, step) && (c.until === undefined || !progress.has(c.until)),
  ).map((c): StoryNpc => {
    const place = places.get(c.point);
    if (place === undefined) throw new Error(`Zone "${zone}" has no story point "${c.point}"`);
    const { npc: name, facing, sheet, dialogue } = c;
    return { name, tile: { x: place.x, y: place.y }, facing, sheet, dialogue };
  });
  return [...usual, ...cast];
}

/** The tint of someone's sheet, if the story or a duel gives them one. */
export function tintOf(name: string): number | null {
  return (
    CAST.find((c) => c.npc === name)?.tint ??
    Object.values(DUELS).find((duel) => duel.npc === name)?.tint ??
    null
  );
}

/** What someone says during the step whatever else they do, or null. */
export function lineOf(zone: ZoneKey, npc: string, step: StepId | null): DialogueId | null {
  const here = (entry: { zone: ZoneKey; npc: string }): boolean =>
    entry.zone === zone && entry.npc === npc;
  return (
    during(LINES.filter(here), step)?.dialogue ?? during(CAST.filter(here), step)?.dialogue ?? null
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
      SPOTS.filter((s) => s.zone === zone && s.area === name),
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

/** The scene that plays by itself in the zone now, or null. */
export function sceneIn(zone: ZoneKey, progress: Progress): (typeof SCENES)[number] | null {
  const step = stepOf(progress);
  return SCENES.find((s) => s.zone === zone && s.step === step && !progress.has(s.beat)) ?? null;
}

/** What to do next, as a text key and its values; null when the story asks for nothing. */
export function objectiveOf(
  progress: Progress,
): { readonly key: string; readonly params: Readonly<Record<string, string | number>> } | null {
  const step = stepOf(progress);
  if (step === null) return null;
  const missing = examRequired(YEAR).species.filter(
    (id) => !progress.bonds.some((bond) => bond.species === id),
  );
  return {
    key: `objective.${step}`,
    params: {
      found: CLUES.filter((clue) => progress.has(clue)).length,
      total: CLUES.length,
      names: missing.map((id) => SPECIES[id].name).join(', '),
    },
  };
}
