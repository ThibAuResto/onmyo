import { describe, expect, it } from 'vitest';
import { ActionState } from './ActionState';

describe('ActionState', () => {
  it('starts with every action up', () => {
    const state = new ActionState();
    state.update();
    expect(state.isDown('confirm')).toBe(false);
    expect(state.justPressed('confirm')).toBe(false);
    expect(state.justReleased('confirm')).toBe(false);
    expect(state.pressedAt('confirm')).toBeNull();
  });

  it('shows a press for exactly one frame', () => {
    const state = new ActionState();
    state.press('confirm', 'keyboard:KeyZ', 100);
    expect(state.justPressed('confirm')).toBe(false); // not before the frame starts
    state.update();
    expect(state.justPressed('confirm')).toBe(true);
    expect(state.isDown('confirm')).toBe(true);
    state.update();
    expect(state.justPressed('confirm')).toBe(false);
    expect(state.isDown('confirm')).toBe(true);
  });

  it('shows a release for exactly one frame, with the hold length', () => {
    const state = new ActionState();
    state.press('confirm', 'keyboard:KeyZ', 100);
    state.update();
    state.release('confirm', 'keyboard:KeyZ', 450);
    state.update();
    expect(state.justReleased('confirm')).toBe(true);
    expect(state.releasedHoldMs('confirm')).toBe(350);
    expect(state.isDown('confirm')).toBe(false);
    state.update();
    expect(state.justReleased('confirm')).toBe(false);
    expect(state.releasedHoldMs('confirm')).toBe(0);
  });

  it('keeps a tap shorter than a frame', () => {
    const state = new ActionState();
    state.press('confirm', 'keyboard:KeyZ', 100);
    state.release('confirm', 'keyboard:KeyZ', 105);
    state.update();
    expect(state.justPressed('confirm')).toBe(true);
    expect(state.justReleased('confirm')).toBe(true);
    expect(state.isDown('confirm')).toBe(false);
  });

  it('measures the hold from the event time, not the frame time', () => {
    const state = new ActionState();
    state.press('up', 'keyboard:ArrowUp', 1000);
    state.update();
    expect(state.pressedAt('up')).toBe(1000);
    expect(state.heldMs('up', 1250)).toBe(250);
    expect(state.heldMs('down', 1250)).toBe(0);
  });

  it('stays down while another control still holds the action', () => {
    const state = new ActionState();
    state.press('up', 'keyboard:ArrowUp', 0);
    state.press('up', 'gamepad:dpad-up', 50);
    state.update();
    state.release('up', 'keyboard:ArrowUp', 100);
    state.update();
    expect(state.isDown('up')).toBe(true);
    expect(state.justReleased('up')).toBe(false);
    expect(state.pressedAt('up')).toBe(0);
    state.release('up', 'gamepad:dpad-up', 200);
    state.update();
    expect(state.justReleased('up')).toBe(true);
    expect(state.releasedHoldMs('up')).toBe(200);
  });

  it('ignores a repeated press and a release of a control that is not down', () => {
    const state = new ActionState();
    state.release('cancel', 'keyboard:KeyX', 10);
    state.press('cancel', 'keyboard:KeyX', 20);
    state.update();
    state.press('cancel', 'keyboard:KeyX', 30);
    state.update();
    expect(state.justPressed('cancel')).toBe(false);
    expect(state.pressedAt('cancel')).toBe(20);
  });

  it('lists the frame edges with their event time, for one frame', () => {
    const state = new ActionState();
    state.press('confirm', 'keyboard:KeyZ', 1000);
    state.update();
    expect(state.edges('confirm')).toEqual([{ kind: 'press', atMs: 1000 }]);
    expect(state.edges('cancel')).toEqual([]);
    state.update();
    expect(state.edges('confirm')).toEqual([]);
  });

  it('keeps every edge of a busy frame, in order', () => {
    const state = new ActionState();
    state.press('confirm', 'keyboard:KeyZ', 990);
    state.update();
    state.release('confirm', 'keyboard:KeyZ', 1005);
    state.press('confirm', 'keyboard:KeyZ', 1010);
    state.release('confirm', 'keyboard:KeyZ', 1020);
    state.update();
    expect(state.edges('confirm')).toEqual([
      { kind: 'release', atMs: 1005 },
      { kind: 'press', atMs: 1010 },
      { kind: 'release', atMs: 1020 },
    ]);
  });

  it('lists no edge for a control that changes nothing', () => {
    const state = new ActionState();
    state.press('up', 'keyboard:ArrowUp', 0);
    state.update();
    state.press('up', 'gamepad:dpad-up', 50);
    state.release('up', 'keyboard:ArrowUp', 60);
    state.update();
    expect(state.edges('up')).toEqual([]);
  });

  it('releases every control of one source', () => {
    const state = new ActionState();
    state.press('up', 'keyboard:ArrowUp', 0);
    state.press('confirm', 'keyboard:KeyZ', 0);
    state.press('left', 'gamepad:dpad-left', 0);
    state.update();
    state.releaseAll('keyboard:', 100);
    state.update();
    expect(state.isDown('up')).toBe(false);
    expect(state.isDown('confirm')).toBe(false);
    expect(state.justReleased('confirm')).toBe(true);
    expect(state.isDown('left')).toBe(true);
  });
});
