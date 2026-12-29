import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOUCH } from '../../data/ui/touch';
import { ActionState } from '../core/input/ActionState';
import { TouchSource } from './TouchSource';

/** Node has Event but not PointerEvent. */
function finger(type: string, pointerId: number, timeStamp: number, x = 0, y = 0): Event {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(event, {
    pointerId: { value: pointerId },
    timeStamp: { value: timeStamp },
    clientX: { value: x },
    clientY: { value: y },
  });
  return event;
}

describe('TouchSource (#486)', () => {
  let state: ActionState;
  let confirm: EventTarget;
  let pad: EventTarget;
  let page: EventTarget;
  let source: TouchSource;
  const shows = vi.fn();

  beforeEach(() => {
    state = new ActionState();
    [confirm, pad, page] = [new EventTarget(), new EventTarget(), new EventTarget()];
    source = new TouchSource(
      [
        { element: confirm, does: 'confirm', shows },
        { element: pad, does: 'pad', shows, centre: () => ({ x: 100, y: 100 }) },
      ],
      page,
    );
    source.attach(state);
  });

  it('dates a press and its release by their events, for the gestures', () => {
    confirm.dispatchEvent(finger('pointerdown', 1, 1000));
    confirm.dispatchEvent(finger('pointerup', 1, 1420));
    state.update();
    expect(state.edges('confirm').map(({ kind, atMs }) => [kind, atMs])).toEqual([
      ['press', 1000],
      ['release', 1420],
    ]);
    expect(state.releasedHoldMs('confirm')).toBe(420);
  });

  it('walks with one thumb while the other presses', () => {
    pad.dispatchEvent(finger('pointerdown', 1, 10, 130, 100));
    confirm.dispatchEvent(finger('pointerdown', 2, 20));
    confirm.dispatchEvent(finger('pointerup', 2, 30));
    state.update();
    expect(state.isDown('right')).toBe(true);
    expect(state.isDown('confirm')).toBe(false);
  });

  it('changes way without lifting, and runs at the edge', () => {
    pad.dispatchEvent(finger('pointerdown', 1, 10, 130, 100));
    pad.dispatchEvent(finger('pointermove', 1, 20, 100, 100 - TOUCH.pad.run));
    state.update();
    expect([state.isDown('right'), state.isDown('up'), state.isDown('run')]).toEqual([
      false,
      true,
      true,
    ]);
    pad.dispatchEvent(finger('pointerup', 1, 30));
    state.update();
    expect([state.isDown('up'), state.isDown('run')]).toEqual([false, false]);
  });

  it('ignores a second finger on the same button, and lets go when the page goes away', () => {
    confirm.dispatchEvent(finger('pointerdown', 1, 10));
    confirm.dispatchEvent(finger('pointerdown', 2, 11));
    confirm.dispatchEvent(finger('pointerup', 2, 12));
    state.update();
    expect(state.isDown('confirm')).toBe(true);
    page.dispatchEvent(new Event('blur'));
    state.update();
    expect(state.isDown('confirm')).toBe(false);
  });

  it('hears nothing once unplugged', () => {
    source.detach();
    confirm.dispatchEvent(finger('pointerdown', 1, 10));
    state.update();
    expect(state.isDown('confirm')).toBe(false);
  });
});
