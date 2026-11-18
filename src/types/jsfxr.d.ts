// jsfxr ships no types: only what onmyo uses.
declare module 'jsfxr' {
  /** sfxr.me's sound settings. Defaults fill the fields left out. */
  interface Params {
    fromJSON(struct: object): Params;
  }

  interface RawBuffer {
    /** Samples in [-1, 1], volume applied. */
    readonly normalized: number[];
    readonly clipped: number;
  }

  interface SoundEffect {
    readonly sampleRate: number;
    getRawBuffer(): RawBuffer;
  }

  const jsfxr: {
    readonly Params: new () => Params;
    readonly SoundEffect: new (params: Params) => SoundEffect;
  };
  export default jsfxr;
}
