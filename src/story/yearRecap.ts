import { climaxesOf, climaxFoe } from '../../data/climax';
import { SPECIES } from '../../data/combat/creatures';
import { HOUSES } from '../../data/houses';
import type { TextLine } from '../core/i18n/textLine';
import { LAST_YEAR } from '../core/save/saveFormat';
import type { GameEndId } from '../../data/gameEnd';
import type { Progress } from '../progress/installProgress';

/** What each year asked at its end, and what the player made of it: only what a save remembers. */
const choices = (progress: Progress, year: number): readonly TextLine[] => {
  const { house } = progress;
  return climaxesOf(year).flatMap((id) => {
    const ending = progress.endingOf(id);
    return ending === null || house === null
      ? []
      : [{ key: `exam.recap.${ending}`, params: { name: climaxFoe(id, house).name } }];
  });
};

/** The seven years, in two pages (docs/year-7.md): who and with whom, then the seven nights. Never the morale. */
export function gameRecap(progress: Progress, end: GameEndId): readonly (readonly TextLine[])[] {
  const nights = Array.from({ length: LAST_YEAR }, (_, i) => choices(progress, i + 1)).flat();
  return [
    whoAndHow(progress),
    [{ key: 'exam.recap.nights', params: {} }, ...nights, { key: `exam.recap.${end}`, params: {} }],
  ];
}

/** The year in a few lines, shown once it is over (#278): who, with whom, what was caught and chosen. */
export const yearRecap = (progress: Progress): readonly TextLine[] => [
  ...whoAndHow(progress),
  ...choices(progress, progress.year),
];

/** Who they are, who walks with them, and how many were tamed, how many bound. */
function whoAndHow({ house, shiki, bonds, avatar }: Progress): readonly TextLine[] {
  const caught = (method: 'tame' | 'bind'): number =>
    bonds.filter((bond) => bond.method === method).length;
  return [
    ...(house === null || shiki === null
      ? []
      : [
          { key: 'exam.recap.who', params: { name: avatar.name, house: HOUSES[house].name } },
          { key: 'exam.recap.shiki', params: { shiki: SPECIES[shiki].name } },
        ]),
    { key: 'exam.recap.tamed', params: { count: caught('tame') } },
    { key: 'exam.recap.bound', params: { count: caught('bind') } },
  ];
}
