import type { Action } from '../src/core/input/actions';
import type { SpellId } from '../src/core/combat/model';

/** What the keys do on the island (#586): the actions to name, and a text key. */
export interface IslandHelp {
  readonly actions: readonly (Action | 'move')[];
  /** These too, but not on a touch screen. */
  readonly alsoKeys?: readonly Action[];
  readonly text: string;
  /** Told once this spell is learned. */
  readonly spell?: SpellId;
}

export const ISLAND_HELP: readonly IslandHelp[] = [
  { actions: ['move'], text: 'menu.do.move' },
  { actions: ['run'], text: 'menu.do.run' },
  { actions: ['confirm'], text: 'menu.do.confirm' },
  { actions: ['menu'], alsoKeys: ['cancel'], text: 'menu.do.menu' },
  { actions: ['cancel'], text: 'menu.do.cancel' },
  { actions: ['reveal'], text: 'menu.do.reveal', spell: 'reveal' },
  { actions: ['light'], text: 'menu.do.light', spell: 'light' },
];

/** How a fight goes: a name and a text, by key; `{{key}}` is the one that confirms. */
export interface FightHelp {
  readonly name: string;
  readonly text: string;
  readonly spell?: SpellId;
}

export const FIGHT_HELP: readonly FightHelp[] = [
  { name: 'battle.gestureTag.tap', text: 'menu.fight.tap' },
  { name: 'battle.gestureTag.hold', text: 'menu.fight.hold' },
  { name: 'menu.fight.parry', text: 'menu.fight.parryHow' },
  { name: 'spell.tame', text: 'menu.fight.tame', spell: 'tame' },
  { name: 'spell.bind', text: 'menu.fight.bind', spell: 'bind' },
  { name: 'menu.fight.ko', text: 'menu.fight.koHow' },
];
