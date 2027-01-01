import { describe, expect, it } from 'vitest';
import { arenaOf } from '../../../data/combat/arenas';

describe('arenaOf (#49)', () => {
  it('has no moon in the dry summer, the shrine included (#496)', () => {
    expect(arenaOf('vigil', 'outdoor', true, 22, 'drought')).toBe('academyDryNight');
    expect(arenaOf('wild', 'coast', false, 12, 'drought')).toBe('coastDry');
    expect(arenaOf('wild', 'hearth', false, 12, 'drought')).toBe('woodsDry');
    expect(arenaOf('climax', 'shrine', true, 22, 'drought')).toBe('shrineDry');
    expect(arenaOf('duel', 'outdoor', true, 22, 'drought')).toBe('shrineDry');
    expect(arenaOf('climax', 'pass', false, 12, 'drought')).toBe('lake');
    expect(arenaOf('wild', 'coast', false, 22, 'heldAutumn')).toBe('coastHeldNight');
    expect(arenaOf('duel', 'outdoor', true, 22, 'heldAutumn')).toBe('shrineHeld');
  });

  it('is the zone the fight breaks out in, at that hour', () => {
    expect(arenaOf('wild', 'woods', false, 12)).toBe('woods');
    expect(arenaOf('wild', 'woods', false, 22)).toBe('woodsNight');
    expect(arenaOf('wild', 'outdoor', false, 12)).toBe('academy');
    expect(arenaOf('duel', 'outdoor', false, 3)).toBe('academyNight');
    expect(arenaOf('exam', 'outdoor', false, 12)).toBe('academy');
  });

  it('goes behind the door, then up the hill (#557)', () => {
    expect(arenaOf('duel', 'threshold', false, 7.2, 'heldAutumn')).toBe('threshold');
    expect(arenaOf('asked', 'threshold', false, 7.2, 'heldAutumn')).toBe('whiteHill');
  });

  it('has the great hall, whatever the season (#556)', () => {
    expect(arenaOf('duel', 'hall', false, 7.2, 'heldAutumn')).toBe('hall');
  });

  it('has its own autumn', () => {
    expect(arenaOf('wild', 'woods', false, 12, 'autumn')).toBe('woodsAutumn');
    expect(arenaOf('wild', 'outdoor', false, 22, 'autumn')).toBe('academyAutumnNight');
  });

  it('has the school in summer; the wood keeps its own (#351)', () => {
    expect(arenaOf('exam', 'outdoor', false, 12, 'summer')).toBe('academySummer');
    expect(arenaOf('exam', 'outdoor', false, 22, 'summer')).toBe('academySummerNight');
    expect(arenaOf('wild', 'woods', false, 12, 'summer')).toBe('woods');
  });

  it('has the school once the spring of year 5 has turned (#448)', () => {
    expect(arenaOf('duel', 'outdoor', false, 12, 'lateSpring')).toBe('academyLate');
    expect(arenaOf('wild', 'outdoor', false, 22, 'lateSpring')).toBe('academyLateNight');
    expect(arenaOf('wild', 'woods', false, 12, 'lateSpring')).toBe('woods');
  });

  it('has the rice fields, day and night (#295)', () => {
    expect(arenaOf('wild', 'fields', false, 12, 'autumn')).toBe('fields');
    expect(arenaOf('wild', 'fields', false, 22, 'autumn')).toBe('fieldsNight');
  });

  it('has the coast of Asanagi, day and night (#355)', () => {
    expect(arenaOf('wild', 'coast', false, 12, 'summer')).toBe('coast');
    expect(arenaOf('wild', 'coast', false, 22, 'summer')).toBe('coastNight');
    expect(arenaOf('climax', 'strand', false, 12, 'summer')).toBe('strand');
    expect(arenaOf('duel', 'village', false, 20.4, 'summer')).toBe('coastNight');
  });

  it('has the pass, always under the snow (#394)', () => {
    expect(arenaOf('wild', 'pass', false, 12, 'winter')).toBe('pass');
    expect(arenaOf('wild', 'pass', false, 22, 'spring')).toBe('passNight');
    // Out on the ice, by night.
    expect(arenaOf('climax', 'pass', false, 12, 'winter')).toBe('lake');
  });

  it('has the valley in blossom, then under the rain (#454)', () => {
    expect(arenaOf('wild', 'valley', false, 12, 'spring')).toBe('valley');
    expect(arenaOf('duel', 'valley', false, 22, 'lateSpring')).toBe('valleyLateNight');
  });

  it('has the winter of year 4; under the first snow, autumn lasts (#386)', () => {
    expect(arenaOf('duel', 'outdoor', false, 12, 'winter')).toBe('academyWinter');
    expect(arenaOf('wild', 'fields', false, 22, 'winter')).toBe('fieldsWinterNight');
    expect(arenaOf('wild', 'village', false, 12, 'winter')).toBe('coastWinter');
    expect(arenaOf('wild', 'woods', false, 12, 'firstSnow')).toBe('woodsAutumn');
  });

  it('has the bottom of the sea, day and night (#501)', () => {
    expect(arenaOf('wild', 'seabed', false, 12, 'drought')).toBe('seabed');
    expect(arenaOf('wild', 'seabed', false, 22, 'drought')).toBe('seabedNight');
  });

  it('is dark on the nights of the story, whatever the clock says', () => {
    expect(arenaOf('wild', 'woods', true, 12)).toBe('woodsNight');
  });

  it('is the shrine for the climax, and for the duel at its gate', () => {
    expect(arenaOf('climax', 'shrine', true, 12)).toBe('shrine');
    expect(arenaOf('duel', 'outdoor', true, 12)).toBe('shrine');
    // Year 2's is fought in the fields.
    expect(arenaOf('duel', 'fields', true, 12)).toBe('fieldsNight');
  });
});
