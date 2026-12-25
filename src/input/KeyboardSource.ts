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
    // Ctrl/Cmd/Alt + key is a browser shortcut (Ctrl+F, Ctrl+L…): leave it.
    if (key.ctrlKey || key.metaKey || key.altKey) return;
    const action = this.mapping.get(key.code);
    if (!action || !this.sink) return;
    key.preventDefault(); // no page scroll on arrows, no focus jump on Tab
    // No `repeat` check: a key still held when focus comes back only sends
    // repeats, and the sink ignores a press on a control already down.
    this.sink.press(action, PREFIX + key.code, key.timeStamp);
  };

  private readonly onKeyUp = (event: Event): void => {
    const key = event as KeyboardEvent;
    // macOS sends no keyup for a key let go while Cmd is held: let go of all of
    // them with Cmd. One still held sends repeats, which press it again.
    if (key.key === 'Meta') this.sink?.releaseAll(PREFIX, key.timeStamp);
    // Windows says nothing of the first of two Shift keys let go: either one lets go of the left.
    const code = key.key === 'Shift' ? 'ShiftLeft' : key.code;
    const action = this.mapping.get(code);
    if (!action || !this.sink) return;
    key.preventDefault();
    this.sink.release(action, PREFIX + code, key.timeStamp);
  };

  /** Keys released while the window has no focus never send keyup. */
  private readonly onBlur = (event: Event): void => {
    this.sink?.releaseAll(PREFIX, event.timeStamp);
  };
}
