/** A line of text by its key, with the values it holds. */
export interface TextLine {
  readonly key: string;
  readonly params?: Readonly<Record<string, string | number>>;
}
