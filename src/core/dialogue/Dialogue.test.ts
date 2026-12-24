import { describe, expect, it } from 'vitest';
import { Dialogue } from './Dialogue';

describe('Dialogue', () => {
  it('types a line out over time, by delta', () => {
    const dialogue = new Dialogue(['a'], 10);
    expect(dialogue.visibleChars(20)).toBe(0);
    dialogue.update(0.5, 20);
    expect(dialogue.visibleChars(20)).toBe(5);
    dialogue.update(0.5, 20);
    expect(dialogue.visibleChars(20)).toBe(10);
    expect(dialogue.complete).toBe(false);
    dialogue.update(5, 20);
    expect(dialogue.visibleChars(20)).toBe(20);
    expect(dialogue.complete).toBe(true);
  });

  it('gives the same result whatever the frame rate', () => {
    const fast = new Dialogue(['a'], 30);
    const slow = new Dialogue(['a'], 30);
    for (let i = 0; i < 60; i++) fast.update(1 / 120, 40);
    for (let i = 0; i < 15; i++) slow.update(1 / 30, 40);
    expect(fast.visibleChars(40)).toBe(slow.visibleChars(40));
  });

  it('on confirm, first shows the whole line, then moves on, then ends', () => {
    const dialogue = new Dialogue(['one', 'two'], 10);
    dialogue.update(0.1, 30);

    expect(dialogue.confirm()).toBe('revealed');
    expect(dialogue.visibleChars(30)).toBe(30);
    expect(dialogue.lineKey).toBe('one');

    expect(dialogue.confirm()).toBe('next');
    expect(dialogue.lineKey).toBe('two');
    expect(dialogue.visibleChars(30)).toBe(0);

    dialogue.update(10, 30);
    expect(dialogue.confirm()).toBe('end');
    expect(dialogue.ended).toBe(true);
    expect(dialogue.lineKey).toBeNull();
    expect(dialogue.confirm()).toBe('end');
  });

  it('keeps the same share of the line when its length changes (language switch)', () => {
    const dialogue = new Dialogue(['a'], 10);
    dialogue.update(1, 40); // 10 of 40: a quarter
    expect(dialogue.visibleChars(40)).toBe(10);
    // The same line in another language, 60 characters long.
    expect(dialogue.visibleChars(60)).toBe(15);
    dialogue.update(1, 60); // ten more characters
    expect(dialogue.visibleChars(60)).toBe(25);
  });

  it('shows an empty line at once', () => {
    const dialogue = new Dialogue(['a'], 10);
    dialogue.update(0, 0);
    expect(dialogue.complete).toBe(true);
  });

  it('rejects no lines or a speed that is not positive', () => {
    expect(() => new Dialogue([], 10)).toThrow();
    expect(() => new Dialogue(['a'], 0)).toThrow();
    expect(() => new Dialogue(['a'], Number.NaN)).toThrow();
    expect(() => new Dialogue(['a'], 10, -1)).toThrow();
  });
});

describe('Dialogue with answers', () => {
  it('offers the answers once the last line is whole, not before', () => {
    const dialogue = new Dialogue(['a', 'b'], 10, 3);
    dialogue.update(10, 5);
    expect(dialogue.choosing).toBe(false);
    dialogue.confirm();
    expect(dialogue.choosing).toBe(false);
    dialogue.update(10, 5);
    expect(dialogue.choosing).toBe(true);
  });

  it('moves the cursor round the answers', () => {
    const dialogue = new Dialogue(['a'], 10, 3);
    dialogue.update(10, 5);
    expect(dialogue.choice).toBe(0);
    dialogue.move('up');
    expect(dialogue.choice).toBe(2);
    dialogue.move('down');
    dialogue.move('down');
    expect(dialogue.choice).toBe(1);
  });

  it('keeps the cursor still while the line is typing', () => {
    const dialogue = new Dialogue(['a'], 10, 3);
    dialogue.move('down');
    expect(dialogue.choice).toBe(0);
  });

  it('ends on confirm, with the answer under the cursor', () => {
    const dialogue = new Dialogue(['a'], 10, 2);
    dialogue.update(10, 5);
    dialogue.move('down');
    expect(dialogue.confirm()).toBe('end');
    expect(dialogue.ended).toBe(true);
    expect(dialogue.choice).toBe(1);
    expect(dialogue.choosing).toBe(false);
  });

  it('offers nothing without answers', () => {
    const dialogue = new Dialogue(['a'], 10);
    dialogue.update(10, 5);
    expect(dialogue.choosing).toBe(false);
  });

  it('reads a long line page by page, and offers the answers on the last one (#137)', () => {
    const dialogue = new Dialogue(['long'], 10, 2);
    dialogue.setPages(2);
    dialogue.update(10, 30);
    expect(dialogue.choosing).toBe(false);
    expect(dialogue.confirm()).toBe('next');
    expect([dialogue.lineKey, dialogue.pageIndex, dialogue.visibleChars(30)]).toEqual([
      'long',
      1,
      0,
    ]);
    expect(dialogue.confirm()).toBe('revealed');
    expect(dialogue.choosing).toBe(true);
    expect(dialogue.confirm()).toBe('end');
  });

  it('starts the next line on its first page', () => {
    const dialogue = new Dialogue(['long', 'short'], 10);
    dialogue.setPages(2);
    dialogue.confirm();
    dialogue.confirm();
    dialogue.confirm();
    expect(dialogue.confirm()).toBe('next');
    expect([dialogue.lineKey, dialogue.pageIndex]).toEqual(['short', 0]);
    dialogue.confirm();
    expect(dialogue.confirm()).toBe('end');
  });

  it('keeps about its place when the pages change with the screen', () => {
    const dialogue = new Dialogue(['long'], 10);
    dialogue.setPages(4);
    for (let i = 0; i < 4; i++) dialogue.confirm();
    expect(dialogue.pageIndex).toBe(2);
    dialogue.setPages(2);
    expect(dialogue.pageIndex).toBe(1);
    dialogue.setPages(1);
    expect(dialogue.pageIndex).toBe(0);
  });
});
