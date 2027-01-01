import { describe, expect, it } from 'vitest';
import { PageScroll } from './pageScroll';

const VIEW = { x: 100, y: 50, width: 200, height: 100 };

function opened(long: number): PageScroll {
  const scroll = new PageScroll();
  scroll.fit(VIEW, long);
  return scroll;
}

describe('a page longer than its place', () => {
  it('stays still and shows no bar when everything holds', () => {
    const scroll = opened(100);
    expect(scroll.bar(3, 3)).toBeNull();
    expect(scroll.by(20)).toBe(false);
    expect(scroll.turn(1, 15)).toBe(false);
    expect(scroll.grab({ x: 150, y: 80 }, VIEW, 3, true)).toBe(false);
  });

  it('goes to both ends and no further', () => {
    const scroll = opened(250);
    expect(scroll.by(-10)).toBe(false);
    expect(scroll.by(1000)).toBe(true);
    expect(scroll.top).toBe(150);
    expect(scroll.by(1)).toBe(false);
  });

  it('skips no line when an arrow turns it', () => {
    const scroll = opened(250);
    scroll.turn(1, 15);
    expect(scroll.top).toBeLessThanOrEqual(VIEW.height - 15);
    scroll.turn(1, 15);
    scroll.turn(1, 15);
    expect(scroll.top).toBe(scroll.end);
  });

  it('comes back within its text when the window grows', () => {
    const scroll = opened(250);
    scroll.by(1000);
    scroll.fit({ ...VIEW, height: 300 }, 250);
    expect(scroll.top).toBe(0);
  });

  it('moves just enough to show a row', () => {
    const scroll = opened(250);
    expect(scroll.reveal({ y: 60, height: 40 })).toBe(false);
    scroll.reveal({ y: 180, height: 40 });
    expect(scroll.top).toBe(70);
    scroll.reveal({ y: 60, height: 40 });
    expect(scroll.top).toBe(10);
  });

  it('says where a row is now, as far as it shows', () => {
    const scroll = opened(250);
    const row = { x: 100, y: 130, width: 200, height: 40 };
    expect(scroll.shown(row)).toEqual({ ...row, height: 20 });
    scroll.by(100);
    expect(scroll.shown(row)).toEqual({ ...row, y: 50, height: 20 });
    scroll.by(50);
    expect(scroll.shown(row)).toBeUndefined();
  });

  it('draws its bar beside the page, the thumb at each end of it', () => {
    const scroll = opened(200);
    const { track, thumb } = scroll.bar(3, 3) ?? {};
    expect(track).toEqual({ x: 303, y: 50, width: 3, height: 100 });
    expect(thumb).toEqual({ x: 303, y: 50, width: 3, height: 50 });
    scroll.by(1000);
    expect(scroll.bar(3, 3)?.thumb.y).toBe(100);
  });

  it('follows the thumb, the track, and a finger on the page', () => {
    const scroll = opened(200);
    const track = scroll.bar(3, 3)?.track ?? VIEW;
    expect(scroll.grab({ x: 304, y: 60 }, track, 3, false)).toBe(true);
    expect(scroll.held).toBe('bar');
    scroll.drag({ x: 304, y: 85 });
    expect(scroll.top).toBe(50);
    scroll.drop();
    expect(scroll.drag({ x: 304, y: 60 })).toBe(false);
    // Beside the thumb: it comes under the mouse.
    scroll.grab({ x: 304, y: 149 }, track, 3, false);
    expect(scroll.top).toBe(100);
    scroll.drop();
    // The mouse drags the bar only, a finger the page too: up, to read on.
    expect(scroll.grab({ x: 200, y: 100 }, track, 3, false)).toBe(false);
    expect(scroll.grab({ x: 200, y: 60 }, track, 3, true)).toBe(true);
    expect(scroll.held).toBe('page');
    scroll.drag({ x: 200, y: 90 });
    expect(scroll.top).toBe(70);
  });
});
