import type { Origin } from '../combat/model';

/** Something the player still has to do before the year's exam (docs/story.md). */
export type ExamGap<Lesson extends string, Species extends string, Climax extends string = string> =
  | { readonly kind: 'lesson'; readonly lesson: Lesson }
  | { readonly kind: 'species'; readonly species: Species }
  | { readonly kind: 'climax'; readonly climax: Climax };

/** What the exam asks for: the year's lessons, its wild species and its climax. */
export interface ExamRequired<
  Lesson extends string,
  Species extends string,
  Climax extends string = string,
> {
  readonly lessons: readonly Lesson[];
  readonly species: readonly Species[];
  readonly climaxes: readonly Climax[];
}

/** What the player has done: which lessons are taught, which species caught, which climaxes over. */
export interface ExamProgress<
  Lesson extends string,
  Species extends string,
  Climax extends string = string,
> {
  taught(lesson: Lesson): boolean;
  readonly caught: readonly Species[];
  ended(climax: Climax): boolean;
}

/**
 * What is still missing before the exam: lessons first, then species, then
 * the climax, each in the data order. Empty: the player may sit it.
 */
export function examGaps<Lesson extends string, Species extends string, Climax extends string>(
  required: ExamRequired<Lesson, Species, Climax>,
  done: ExamProgress<Lesson, Species, Climax>,
): ExamGap<Lesson, Species, Climax>[] {
  return [
    ...required.lessons
      .filter((lesson) => !done.taught(lesson))
      .map((lesson) => ({ kind: 'lesson' as const, lesson })),
    ...required.species
      .filter((species) => !done.caught.includes(species))
      .map((species) => ({ kind: 'species' as const, species })),
    ...required.climaxes
      .filter((climax) => !done.ended(climax))
      .map((climax) => ({ kind: 'climax' as const, climax })),
  ];
}

/**
 * Whether a capture in this kind of fight keeps the creature and moves the
 * morale. Not in an exam: it is an exercise, the examiner takes it back (docs/story.md).
 */
export function keepsBond(fight: 'wild' | 'duel' | 'exam' | 'climax' | 'vigil' | 'asked'): boolean {
  return fight !== 'exam';
}

/** The wild species of a rank, in the data order: the ones a year's exam asks for. */
export function wildOfRank<Id extends string>(
  species: Readonly<Record<Id, { readonly origin: Origin }>>,
  rank: number,
): Id[] {
  return (Object.keys(species) as Id[]).filter((id) => {
    const { origin } = species[id];
    return origin.kind === 'wild' && origin.rank === rank;
  });
}
