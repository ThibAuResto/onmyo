/** What the generator uses of pixelfx: the one file here that is ours (see README.md). */
export interface Frame {
  readonly w: number;
  readonly h: number;
  readonly color: Uint32Array;
  readonly light: Uint32Array;
}
export interface Fx {
  update(dt: number): void;
  draw(frame: Frame): void;
  /** Fades it out; asked again, it goes on fading. */
  stop(): void;
}
export function createFrame(w: number, h: number, ox?: number, oy?: number): Frame;
export function clearFrame(frame: Frame): Frame;
export function createFx(effect: object, options: object): Fx;
export function composite(frame: Frame, out: Uint8ClampedArray, background: null): Uint8ClampedArray;
