/** A conversation: who speaks, and the text key of each line, in order. */
export interface DialogueDef {
  /** Text key of the speaker's name. */
  readonly speaker: string;
  readonly lines: readonly string[];
  /** Text keys of the words its lines leave open, by the name they have there. */
  readonly words?: Readonly<Record<string, string>>;
  /**
   * Text keys of the answers offered once the last line is read, in the order
   * shown. The dialogue then ends on the one picked; without them, on the last line.
   */
  readonly choices?: readonly string[];
  /** `cancel` ends it at once, and the screen says so: for a long speech, heard again after a reload. */
  readonly skippable?: true;
}

/** The lines of a dialogue, under `dialogue.<id>.<n>` in the texts. */
export const lines = (id: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `dialogue.${id}.${i + 1}`);

/** The answers of a dialogue, under `answer.<id>.<n>` in the texts. */
export const answers = (id: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `answer.${id}.${i + 1}`);

/** What the words a dialogue leaves open stand for, in the language read now. */
export const wordsOf = (
  t: { readonly t: (key: string) => string },
  { words = {} }: Pick<DialogueDef, 'words'>,
): Record<string, string> =>
  Object.fromEntries(Object.entries(words).map(([word, key]) => [word, t.t(key)]));
