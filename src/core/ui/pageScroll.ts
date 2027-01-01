import type { UiRect } from './dialogueBand';
import type { Point } from './tap';

/** A page longer than its place (#594): what shows of it, and how far down it is. */
export class PageScroll {
  /** Interface pixels hidden above. */
  top = 0;
  /** Its place on the screen. */
  view: UiRect = { x: 0, y: 0, width: 0, height: 0 };
  private long = 0;
  private grip: {
    readonly on: 'bar' | 'page';
    readonly from: number;
    readonly top: number;
    readonly perPx: number;
  } | null = null;

  /** The place, and how high all there is to read is. */
  fit(view: UiRect, long: number): void {
    this.view = view;
    this.long = long;
    this.top = this.within(this.top);
  }

  /** How far down it goes. */
  get end(): number {
    return Math.max(0, this.long - this.view.height);
  }

  /** What the pointer has hold of. */
  get held(): 'bar' | 'page' | null {
    return this.grip?.on ?? null;
  }

  /** Down by `px`, up below 0; false if it was already at that end. */
  by(px: number): boolean {
    return this.to(this.top + px);
  }

  /** What the arrows turn: nearly a whole place, so that no line is missed. */
  turn(way: 1 | -1, line: number): boolean {
    return this.by(way * Math.max(line, this.view.height - 2 * line));
  }

  /** Just far enough for all of `box`, placed as if nothing had moved, to show. */
  reveal({ y, height }: Pick<UiRect, 'y' | 'height'>): boolean {
    const from = y - this.view.y;
    return this.to(Math.max(Math.min(this.top, from), from + height - this.view.height));
  }

  /** Where a row of it is now on the screen, cut to the place; undefined, it does not show. */
  shown(box: UiRect): UiRect | undefined {
    const from = Math.max(box.y - this.top, this.view.y);
    const to = Math.min(box.y - this.top + box.height, this.view.y + this.view.height);
    return to > from ? { ...box, y: from, height: to - from } : undefined;
  }

  /** The bar at the right of the place, `gap` from it, and the part of it that stands for what shows. */
  bar(gap: number, width: number): { readonly track: UiRect; readonly thumb: UiRect } | null {
    if (this.end === 0) return null;
    const { x, y, width: across, height } = this.view;
    const track = { x: x + across + gap, y, width, height };
    const size = Math.round((height * height) / this.long);
    const thumb = { ...track, y: y + ((height - size) * this.top) / this.end, height: size };
    return { track, thumb };
  }

  /**
   * Pressed there: on the bar, the page follows the thumb; on the page, and only
   * if `finger`, it follows the finger. False if neither.
   */
  grab(at: Point, bar: UiRect, slack: number, finger: boolean): boolean {
    if (this.end === 0) return false;
    const inside = (box: UiRect, more: number): boolean =>
      at.x >= box.x - more &&
      at.x <= box.x + box.width + more &&
      at.y >= box.y &&
      at.y <= box.y + box.height;
    const { height } = this.view;
    if (inside(bar, slack)) {
      const size = (height * height) / this.long;
      const perPx = this.end / (height - size);
      const above = (this.top * (height - size)) / this.end;
      const on = at.y - bar.y;
      // Beside the thumb, its middle comes there first.
      if (on < above || on > above + size) this.top = this.within((on - size / 2) * perPx);
      this.grip = { on: 'bar', from: at.y, top: this.top, perPx };
      return true;
    }
    if (!finger || !inside(this.view, 0)) return false;
    this.grip = { on: 'page', from: at.y, top: this.top, perPx: -1 };
    return true;
  }

  drag({ y }: Point): boolean {
    if (this.grip === null) return false;
    const { from, top, perPx } = this.grip;
    return this.to(top + (y - from) * perPx);
  }

  drop(): void {
    this.grip = null;
  }

  private within(top: number): number {
    return Math.max(0, Math.min(top, this.end));
  }

  private to(top: number): boolean {
    const next = this.within(top);
    if (next === this.top) return false;
    this.top = next;
    return true;
  }
}
