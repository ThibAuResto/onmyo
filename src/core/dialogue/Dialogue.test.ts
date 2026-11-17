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
  });
});
