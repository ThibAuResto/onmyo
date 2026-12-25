const HOURS = 24;

/** The light of one hour of the day; the hours between blend from one keyframe to the next. */
export interface DayKeyframe {
  /** Hour of the day, 0 ≤ hour < 24. */
  readonly hour: number;
  /** Ambient light colour, 0xRRGGBB: white leaves the art as drawn, darker dims it. */
  readonly ambient: number;
  /** How bright lanterns burn, 0 (off) to 1 (full). */
  readonly lanterns: number;
}

/** Hours of the clock and the hours of the light they have, from 0 to 24, both going up. */
export type SunHours = readonly (readonly [clock: number, sun: number])[];

/** The hour the light has when the clock says `hour`: in between, it slides from one to the next. */
export function sunHour(hour: number, hours: SunHours): number {
  const next = hours.findIndex(([clock]) => clock > hour);
  const [from, to] = [hours[next - 1], hours[next]];
  if (from === undefined || to === undefined) throw new Error(`No sun at ${hour}`);
  return from[1] + ((hour - from[0]) * (to[1] - from[1])) / (to[0] - from[0]);
}

export interface DayLight {
  readonly ambient: number;
  readonly lanterns: number;
}

export interface DayClockOptions {
  /** Real seconds for one full day at speed 1. */
  readonly dayLengthSeconds: number;
  readonly startHour: number;
}

/** Game time of day, driven by real time (delta), so it runs the same at any frame rate. */
export class DayClock {
  /** Multiplies the flow of time; above 1 to fast-forward in debug. */
  speed = 1;
  private current: number;
  private readonly hoursPerSecond: number;

  constructor({ dayLengthSeconds, startHour }: DayClockOptions) {
    if (!(dayLengthSeconds > 0)) throw new Error('A day must last more than 0 s');
    if (!(startHour >= 0 && startHour < HOURS)) {
      throw new Error(`Start hour ${startHour} is not within 0–24`);
    }
    this.current = startHour;
    this.hoursPerSecond = HOURS / dayLengthSeconds;
  }

  /** Hour of the day, 0 ≤ hour < 24, with fractions. */
  get hour(): number {
    return this.current;
  }

  /** Jumps to an hour: a scene cut to the next morning. */
  set(hour: number): void {
    if (!(hour >= 0 && hour < HOURS)) throw new Error(`Hour ${hour} is not within 0–24`);
    this.current = hour;
  }

  update(seconds: number): void {
    this.current = mod(this.current + seconds * this.hoursPerSecond * this.speed, HOURS);
  }
}

/** The light at `hour`, blended between the keyframes around it (wrapping past midnight). */
export function lightAt(hour: number, keyframes: readonly DayKeyframe[]): DayLight {
  const sorted = [...keyframes].sort((a, b) => a.hour - b.hour);
  const h = mod(hour, HOURS);

  // The last keyframe at or before h; before the first one, yesterday's last.
  const after = sorted.findIndex((k) => k.hour > h);
  const index = (after === -1 ? sorted.length : after) - 1;
  const from = sorted.at(index);
  const to = sorted[(index + 1) % sorted.length];
  if (from === undefined || to === undefined) {
    throw new Error('A day cycle needs at least one keyframe');
  }

  const span = mod(to.hour - from.hour, HOURS) || HOURS;
  const t = mod(h - from.hour, HOURS) / span;
  return {
    ambient: blendColor(from.ambient, to.ambient, t),
    lanterns: from.lanterns + (to.lanterns - from.lanterns) * t,
  };
}

/** Broad daylight: the art shows as drawn, and nothing needs lighting. */
export function isPlainDay({ ambient, lanterns }: DayLight): boolean {
  return ambient === 0xffffff && lanterns === 0;
}

/** The light under a coloured sky, clouds say: `share` of it, from 0 to 1. */
export function under(sky: number, light: DayLight, share: number): DayLight {
  let ambient = 0;
  for (const shift of [16, 8, 0]) {
    const through = 1 - (1 - ((sky >> shift) & 0xff) / 0xff) * share;
    ambient |= Math.round(((light.ambient >> shift) & 0xff) * through) << shift;
  }
  return { ...light, ambient };
}

function blendColor(a: number, b: number, t: number): number {
  let out = 0;
  for (const shift of [16, 8, 0]) {
    const ca = (a >> shift) & 0xff;
    const cb = (b >> shift) & 0xff;
    out |= Math.round(ca + (cb - ca) * t) << shift;
  }
  return out;
}

function mod(value: number, by: number): number {
  return ((value % by) + by) % by;
}
