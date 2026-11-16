import type { ActionSink, InputSource } from '../core/input/actions';
import type { ControlMapping } from '../core/input/mapping';

const PREFIX = 'keyboard:';

/**
 * Turns DOM keyboard events into actions, using `KeyboardEvent.code`
 * (the physical key, so WASD stays WASD on an AZERTY layout).
 */
export class KeyboardSource implements InputSource {
  private sink: ActionSink | null = null;

  constructor(
    private readonly target: EventTarget,
    private readonly mapping: ControlMapping,
  ) {}

  attach(sink: ActionSink): void {
    this.detach();
    this.sink = sink;
    this.target.addEventListener('keydown', this.onKeyDown);
    this.target.addEventListener('keyup', this.onKeyUp);
    this.target.addEventListener('blur', this.onBlur);
  }

  detach(): void {
    if (!this.sink) return;
    this.target.removeEventListener('keydown', this.onKeyDown);
    this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('blur', this.onBlur);
    this.sink.releaseAll(PREFIX, performance.now());
    this.sink = null;
  }

  private readonly onKeyDown = (event: Event): void => {
    const key = event as KeyboardEvent;
    const action = this.mapping.get(key.code);
    if (!action || !this.sink) return;
    key.preventDefault(); // no page scroll on arrows, no focus jump on Tab
    if (key.repeat) return;
    this.sink.press(action, PREFIX + key.code, key.timeStamp);
  };

  private readonly onKeyUp = (event: Event): void => {
    const key = event as KeyboardEvent;
    const action = this.mapping.get(key.code);
    if (!action || !this.sink) return;
    key.preventDefault();
    this.sink.release(action, PREFIX + key.code, key.timeStamp);
  };

  /** Keys released while the window has no focus never send keyup. */
  private readonly onBlur = (event: Event): void => {
    this.sink?.releaseAll(PREFIX, event.timeStamp);
  };
}
