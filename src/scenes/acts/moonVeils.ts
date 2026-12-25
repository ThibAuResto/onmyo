import { PARTY } from '../../../data/year1';
import type { Act } from './stage';

/** The moon veils itself: the lanterns falter, and stay low. */
export const moonVeils: Act = async (stage) => {
  for (const level of [0.5, 0.9, 0.3, 0.6, 0.15, PARTY.veiled]) {
    stage.dimLanterns(level);
    await stage.wait(140);
  }
};
