import { SPECIES } from '../../../data/combat/creatures';
import { examRequired } from '../../../data/exams';
import fr from '../../../data/i18n/fr.json';
import whereabouts from '../../../data/maps/whereabouts.json';
import { ZONES, type ZoneKey } from '../../../data/maps/zones';
import { PLACE_NAMES } from '../../../data/places';
import type { Translator } from '../i18n/Translator';
import { objectiveText } from './objectiveText';

/** For the tests: each objective that names creatures, as long as it gets, with none captured yet. */
export function wantedTexts(t: Translator): string[] {
  const objectives = Object.entries(fr.objective).filter(([, text]) => text.includes('{{names}}'));
  return objectives.map(([step]) => {
    const year = Number(/^y(\d)/.exec(step)?.[1] ?? 1);
    const wanted = examRequired(year).species.map((id) => ({
      name: SPECIES[id].name,
      place: (Object.keys(ZONES) as ZoneKey[])
        .filter((zone) => whereabouts.wilds.some((w) => w.species === id && w.zone === zone))
        .map((zone) => PLACE_NAMES[zone])
        .reduce((a, b) => (t.t(b).length > t.t(a).length ? b : a)),
    }));
    return objectiveText(t, { key: `objective.${step}`, params: {}, wanted });
  });
}
