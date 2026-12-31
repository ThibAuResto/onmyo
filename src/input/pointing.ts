import type Phaser from 'phaser';
import { isTouched } from './installInput';
import { mouseOf } from './installMouse';

/** What the player holds now: the helps speak of it, and a panel shows the cross that a pointer closes (#539). */
export type Pointing = 'keys' | 'mouse' | 'touch';

export const pointingOf = (owner: { readonly registry: Phaser.Data.DataManager }): Pointing =>
  mouseOf(owner).used ? 'mouse' : isTouched(owner) ? 'touch' : 'keys';
