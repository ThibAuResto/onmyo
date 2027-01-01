import type { TextParams, Translator } from '../i18n/Translator';

/** A creature still to capture, and where it lives: a text key, or null. */
export interface Wanted {
  readonly name: string;
  readonly place: string | null;
}

/** What to do next: a text key and its values. */
export interface Objective {
  readonly key: string;
  /** Why it is asked for, under it: a text key. */
  readonly why?: string;
  readonly params: TextParams;
  /** The creatures its text names, as `{{names}}`. */
  readonly wanted?: readonly Wanted[];
}

/** « Hanobu, Madeka (the valley), Iwabe (the forest) »: each place once, after all who live there. */
export function wantedText(t: Pick<Translator, 't'>, wanted: readonly Wanted[]): string {
  const places = [...new Set(wanted.map(({ place }) => place))];
  return places
    .map((place) => {
      const names = wanted.filter((w) => w.place === place).map(({ name }) => name);
      return place === null ? names.join(', ') : `${names.join(', ')} (${t.t(place)})`;
    })
    .join(', ');
}

/** The objective, as every screen writes it. */
export const objectiveText = (
  t: Pick<Translator, 't'>,
  { key, params, wanted = [] }: Objective,
): string => t.t(key, { ...params, names: wantedText(t, wanted) });
