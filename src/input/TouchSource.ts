import type { Action, ActionSink, InputSource } from '../core/input/actions';
import { padWay, type PadWay } from '../core/input/touchPad';

const PREFIX = 'touch:';

/** What the buttons need from the page they are on. */
interface TouchPart {
  readonly element: EventTarget;
  /** A button's action, or the four ways together. */
  readonly does: Action | 'pad';
  /** Another action the same button holds: B goes back in a menu, and runs on the map. */
  readonly also?: Action;
  /** Shows it pressed, and which way for the four. */
  readonly shows: (pressed: boolean, way: PadWay | null) => void;
  /** The centre of the four ways, in the events' pixels. */
  readonly centre?: () => { readonly x: number; readonly y: number };
}

const actionsOf = (does: Action, also?: Action): readonly Action[] =>
  also === undefined ? [does] : [does, also];

/**
 * Turns the fingers on the buttons (src/input/installTouch.ts) into actions.
 * Each part follows its own finger, so one thumb walks while the other presses.
 */
export class TouchSource implements InputSource {
  private sink: ActionSink | null = null;
  private stop = new AbortController();
  private readonly fingers = new Map<TouchPart, number>();
  private way: PadWay | null = null;

  constructor(
    private readonly parts: readonly TouchPart[],
    private readonly page: EventTarget,
  ) {}

  attach(sink: ActionSink): void {
    this.detach();
    this.sink = sink;
    this.stop = new AbortController();
    const { signal } = this.stop;
    for (const part of this.parts) {
      const on = (type: string, does: (event: PointerEvent) => void): void =>
        part.element.addEventListener(type, (event) => does(event as PointerEvent), { signal });
      on('pointerdown', (event) => {
        event.preventDefault();
        if (this.fingers.has(part)) return;
        this.fingers.set(part, event.pointerId);
        this.touch(part, event);
      });
      on('pointermove', (event) => {
        if (part.does === 'pad' && this.fingers.get(part) === event.pointerId)
          this.touch(part, event);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
        on(type, (event) => {
          if (this.fingers.get(part) === event.pointerId) this.leave(part, event.timeStamp);
        });
    }
    // Fingers lifted while the page is away never say so.
    this.page.addEventListener('blur', (event) => this.leaveAll(event.timeStamp), { signal });
  }

  detach(): void {
    if (this.sink === null) return;
    this.leaveAll(performance.now());
    this.stop.abort();
    this.sink = null;
  }

  /** Every finger is off: the buttons go away, or the page does. */
  leaveAll(timeMs: number): void {
    for (const part of [...this.fingers.keys()]) this.leave(part, timeMs);
    this.sink?.releaseAll(PREFIX, timeMs);
  }

  private touch(part: TouchPart, event: PointerEvent): void {
    if (part.does !== 'pad') {
      for (const action of actionsOf(part.does, part.also)) {
        this.sink?.press(action, PREFIX + action, event.timeStamp);
      }
      part.shows(true, null);
      return;
    }
    const centre = part.centre?.();
    if (centre === undefined) return;
    this.go(
      part,
      padWay(event.clientX - centre.x, event.clientY - centre.y, this.way),
      event.timeStamp,
    );
  }

  private leave(part: TouchPart, timeMs: number): void {
    this.fingers.delete(part);
    if (part.does === 'pad') {
      this.go(part, null, timeMs);
      return;
    }
    for (const action of actionsOf(part.does, part.also)) {
      this.sink?.release(action, PREFIX + action, timeMs);
    }
    part.shows(false, null);
  }

  private go(part: TouchPart, way: PadWay | null, timeMs: number): void {
    const was = this.way;
    if (was === way) return;
    this.way = way;
    if (was !== null) this.sink?.release(was, PREFIX + was, timeMs);
    if (way !== null) this.sink?.press(way, PREFIX + way, timeMs);
    part.shows(way !== null, way);
  }
}
