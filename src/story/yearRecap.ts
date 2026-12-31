import { climaxesOf, climaxFoe } from '../../data/climax';
import { SPECIES } from '../../data/combat/creatures';
import { HOUSES } from '../../data/houses';
import type { TextLine } from '../core/i18n/textLine';
import type { Progress } from '../progress/installProgress';

/** The year in a few lines, shown once it is over (#278): who, with whom, what was caught and chosen. */
export function yearRecap(progress: Progress): readonly TextLine[] {
  const { house, shiki, bonds, avatar, year } = progress;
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
    ...climaxesOf(year).flatMap((id) => {
      const ending = progress.endingOf(id);
      return ending === null || house === null
        ? []
        : [{ key: `exam.recap.${ending}`, params: { name: climaxFoe(id, house).name } }];
    }),
  ];
}
