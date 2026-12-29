import type { Action, ActionSink, InputSource } from '../core/input/actions';
import { NO_PUSH, padPush, type PadPush } from '../core/input/touchPad';

const PREFIX = 'touch:';

/** What the buttons need from the page they are on. */
interface TouchPart {
  readonly element: EventTarget;
  /** A button's action, or the cross. */
  readonly does: Action | 'pad';
  /** Shows it pressed, or where the cross is pushed. */
  readonly shows: (pressed: boolean, push: PadPush) => void;
  /** The cross's centre, in the events' pixels. */
  readonly centre?: () => { readonly x: number; readonly y: number };
}

/**
 * Turns the fingers on the buttons (src/input/installTouch.ts) into actions.
 * Each part follows its own finger, so one thumb walks while the other presses.
 */
export class TouchSource implements InputSource {
  private sink: ActionSink | null = null;
  private stop = new AbortController();
  private readonly fingers = new Map<TouchPart, number>();
  private push: PadPush = NO_PUSH;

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
      this.sink?.press(part.does, PREFIX + part.does, event.timeStamp);
      part.shows(true, NO_PUSH);
      return;
    }
    const centre = part.centre?.();
    if (centre === undefined) return;
    this.pushTo(
      part,
      padPush(event.clientX - centre.x, event.clientY - centre.y, this.push.way),
      event.timeStamp,
    );
  }

  private leave(part: TouchPart, timeMs: number): void {
    this.fingers.delete(part);
    if (part.does === 'pad') {
      this.pushTo(part, NO_PUSH, timeMs);
      return;
    }
    this.sink?.release(part.does, PREFIX + part.does, timeMs);
    part.shows(false, NO_PUSH);
  }

  private pushTo(part: TouchPart, push: PadPush, timeMs: number): void {
    const { push: was, sink } = this;
    if (was.way === push.way && was.run === push.run) return;
    this.push = push;
    if (was.way !== push.way) {
      if (was.way !== null) sink?.release(was.way, PREFIX + was.way, timeMs);
      if (push.way !== null) sink?.press(push.way, PREFIX + push.way, timeMs);
    }
    if (was.run !== push.run) {
      if (push.run) sink?.press('run', `${PREFIX}run`, timeMs);
      else sink?.release('run', `${PREFIX}run`, timeMs);
    }
    part.shows(push.way !== null, push);
  }
}
