import {
  ACTIONS,
  type Action,
  type ActionEdge,
  type ActionReader,
  type ActionSink,
} from './actions';

interface Slot {
  /** Controls holding the action right now. */
  controls: Set<string>;
  /** Start of the current hold, or null when up. */
  pressedAt: number | null;
  /** Edges seen since the last `update`, not yet visible to scenes. */
  pendingPress: boolean;
  pendingRelease: boolean;
  pendingHoldMs: number;
  /** Every edge since the last `update`, in order. Swapped with `frameEdges`, never reallocated. */
  pendingEdges: ActionEdge[];
  /** Edges visible to scenes during the current frame. */
  framePress: boolean;
  frameRelease: boolean;
  frameHoldMs: number;
  frameEdges: ActionEdge[];
}

/**
 * Pure action state, fed by input sources and read by scenes.
 * Sources write at any time; `update` is called once per frame and makes
 * the edges seen since the last frame visible for exactly one frame.
 */
export class ActionState implements ActionReader, ActionSink {
  private readonly slots = new Map<Action, Slot>(
    ACTIONS.map((action) => [
      action,
      {
        controls: new Set<string>(),
        pressedAt: null,
        pendingPress: false,
        pendingRelease: false,
        pendingHoldMs: 0,
        pendingEdges: [],
        framePress: false,
        frameRelease: false,
        frameHoldMs: 0,
        frameEdges: [],
      },
    ]),
  );

  press(action: Action, control: string, timeMs: number): void {
    const slot = this.slot(action);
    if (slot.controls.has(control)) return;
    slot.controls.add(control);
    if (slot.controls.size === 1) {
      slot.pressedAt = timeMs;
      slot.pendingPress = true;
      slot.pendingEdges.push({ kind: 'press', atMs: timeMs });
    }
  }

  release(action: Action, control: string, timeMs: number): void {
    const slot = this.slot(action);
    if (!slot.controls.delete(control)) return;
    if (slot.controls.size === 0) {
      slot.pendingRelease = true;
      slot.pendingHoldMs = Math.max(0, timeMs - (slot.pressedAt ?? timeMs));
      slot.pressedAt = null;
      slot.pendingEdges.push({ kind: 'release', atMs: timeMs });
    }
  }

  releaseAll(prefix: string, timeMs: number): void {
    for (const [action, slot] of this.slots) {
      for (const control of [...slot.controls]) {
        if (control.startsWith(prefix)) this.release(action, control, timeMs);
      }
    }
  }

  /** Call once per frame, before scenes read the state. */
  update(): void {
    for (const slot of this.slots.values()) {
      slot.framePress = slot.pendingPress;
      slot.frameRelease = slot.pendingRelease;
      slot.frameHoldMs = slot.pendingRelease ? slot.pendingHoldMs : 0;
      const shown = slot.frameEdges;
      slot.frameEdges = slot.pendingEdges;
      shown.length = 0;
      slot.pendingEdges = shown;
      slot.pendingPress = false;
      slot.pendingRelease = false;
      slot.pendingHoldMs = 0;
    }
  }

  justPressed(action: Action): boolean {
    return this.slot(action).framePress;
  }

  justReleased(action: Action): boolean {
    return this.slot(action).frameRelease;
  }

  isDown(action: Action): boolean {
    return this.slot(action).controls.size > 0;
  }

  pressedAt(action: Action): number | null {
    return this.slot(action).pressedAt;
  }

  heldMs(action: Action, now: number): number {
    const { pressedAt } = this.slot(action);
    return pressedAt === null ? 0 : Math.max(0, now - pressedAt);
  }

  releasedHoldMs(action: Action): number {
    return this.slot(action).frameHoldMs;
  }

  edges(action: Action): readonly ActionEdge[] {
    return this.slot(action).frameEdges;
  }

  private slot(action: Action): Slot {
    const slot = this.slots.get(action);
    if (!slot) throw new Error(`Unknown action: ${action}`);
    return slot;
  }
}
