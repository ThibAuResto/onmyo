import { TYPES, type TypeId } from '../../../data/combat/types';
import type { Translator } from '../i18n/Translator';
import { relationsOf } from './typePanel';

/** « Fire beats Forest and Rock and fears… »: what the board says of a type. */
export function typeLine(type: TypeId, t: Translator): string {
  const { beats, fears } = relationsOf(type);
  const list = (types: readonly TypeId[]): string =>
    types.map((id) => t.t(TYPES[id].name)).join(t.t('types.and'));
  return t.t('types.says', {
    name: t.t(TYPES[type].name),
    beats: list(beats),
    fears: list(fears),
  });
}
