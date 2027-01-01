import { RECAP } from '../../data/recap';
import { STORY } from '../../data/story';
import type { Progress } from '../progress/installProgress';
import { stepOf } from './storyNow';

/** What the player lived in a year so far, as text keys, in order (#586): nothing of a year to come. */
export function recapOf(progress: Progress, year: number): readonly string[] {
  if (year > progress.year) return [];
  const steps = (STORY[year]?.steps ?? []).map(({ id }) => id);
  const step = year < progress.year ? null : stepOf(progress);
  const reached = step === null ? steps.length : steps.indexOf(step);
  return (RECAP[year] ?? [])
    .filter(({ past }) => past === null || steps.indexOf(past) < reached)
    .map(({ text }) => text);
}
