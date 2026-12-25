import { describe, expect, it } from 'vitest';
import { ZONES, type ZoneKey } from '../../../data/maps/zones';
import { musicFor } from './musicFor';

describe('musicFor (#77)', () => {
  it('gives each kind of zone its own track by day', () => {
    expect(musicFor('outdoor', 10)).toBe('theme');
    expect(musicFor('woods', 10)).toBe('woods');
    expect(musicFor('fields', 10)).toBe('fields');
    expect(musicFor('classroom', 10)).toBe('indoors');
  });

  it('plays the night outdoors only, across midnight', () => {
    for (const hour of [20, 23.9, 0, 5]) {
      expect(musicFor('outdoor', hour), `${hour}`).toBe('night');
      expect(musicFor('woods', hour), `${hour}`).toBe('night');
      expect(musicFor('house', hour), `${hour}`).toBe('indoors');
    }
    expect(musicFor('outdoor', 5.5)).toBe('theme');
    expect(musicFor('outdoor', 19.9)).toBe('theme');
  });

  it('suits the zones that keep their hour: dusk at the port, night at the shrine', () => {
    expect(musicFor('port', ZONES.port.fixedHour)).toBe('theme');
    expect(musicFor('shrine', ZONES.shrine.fixedHour)).toBe('night');
    expect(musicFor('dream', ZONES.dream.fixedHour)).toBe('dream');
  });

  it('has a track for every zone', () => {
    for (const zone of Object.keys(ZONES) as ZoneKey[]) expect(musicFor(zone, 12)).toBeTruthy();
  });
});
