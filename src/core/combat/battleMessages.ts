import type { Translator } from '../i18n/Translator';
import type { Battle, Cast, Fighter, Hit, NoHeal } from './Battle';
import type { Matchup } from './damage';
import type { BattleSpell, Rank } from './model';

/**
 * A line of the battle's message, looked up in the current language each
 * time it is shown: a language switch mid-message changes it at once.
 */
export type Line = (t: Translator) => string;

/** A capture spell as the message names it. */
export interface SpellName {
  /** Text key of its name. */
  readonly name: string;
  /** The same in every language. */
  readonly incantation: string;
}

/** What a hit did, line by line: the attack, the gesture, the matchup, the damage. */
export function hitLines(hit: Hit, attackerName: string, targetName: string): Line[] {
  const lines: Line[] = [
    (t) => t.t('battle.uses', { name: attackerName, attack: t.t(hit.attack.name) }),
  ];
  if (hit.attacker === 'player') {
    lines.push((t) => t.t(hit.amplified ? 'battle.amplified' : 'battle.missed'));
  } else if (hit.parried) {
    lines.push((t) => t.t('battle.parried'));
  }
  if (hit.guarded) lines.push((t) => t.t('battle.shield.takes'));
  const { matchup } = hit;
  if (matchup !== 'neutral') lines.push((t) => t.t(`battle.${matchup}`));
  lines.push((t) => t.t('battle.damage', { name: targetName, damage: hit.damage }));
  return lines;
}

/** What a capture spell did; `captured` once taming reached its goal or the binding held. */
export function castLines(
  cast: Cast,
  captured: boolean,
  spell: SpellName,
  wildName: string,
  /** In an exam, the examiner's name key: they take a captured creature back (docs/story.md). */
  examiner?: string,
): Line[] {
  const name = wildName;
  const lines: Line[] = [
    (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
  ];
  if (captured && examiner !== undefined) {
    lines.push((t) => t.t('battle.exam.passed', { examiner: t.t(examiner), name }));
  } else if (cast.method === 'tame') {
    lines.push((t) => t.t(captured ? 'capture.tamed' : 'capture.trust', { name }));
  } else {
    lines.push((t) => t.t(cast.held ? 'capture.bound' : 'capture.resists', { name }));
  }
  return lines;
}

/** What Itawari gave back to the creature out. */
export function healLines(spell: SpellName, name: string, hp: number): Line[] {
  return [
    (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
    (t) => t.t('battle.heal.done', { name, hp }),
  ];
}

/** Whoever is out stands guard: once, or twice on a landed gesture. */
export function shieldLines(spell: SpellName, name: string, landed: boolean): Line[] {
  return [
    (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
    (t) => t.t(landed ? 'battle.shield.strong' : 'battle.shield.done', { name }),
  ];
}

/** The still water spreads under both: gestures run slower. */
export function slowLines(spell: SpellName, landed: boolean): Line[] {
  return [
    (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
    (t) => t.t(landed ? 'battle.slow.strong' : 'battle.slow.done'),
  ];
}

/** Why it is not cast: the turn is not lost. */
export function noHealLine(why: NoHeal, name: string): Line {
  return (t) => t.t(`battle.heal.${why}`, { name });
}

/**
 * Why a capture spell is refused: the creature's rank is above the school
 * year (GAME_DESIGN.md §3.2). The spell is not cast, the turn is not lost.
 */
export function forbiddenLine(wildName: string, rank: Rank, year: number): Line {
  return (t) => t.t('capture.forbidden', { name: wildName, rank, year });
}

/**
 * The menu's line for the attack under the cursor: its effectiveness against
 * the wild creature, or null when neutral (the question stays).
 */
export function matchupLine(attackName: string, matchup: Matchup, wildName: string): Line | null {
  if (matchup === 'neutral') return null;
  return (t) => t.t(`battle.matchup.${matchup}`, { attack: t.t(attackName), name: wildName });
}

/** What the line of a spell depends on, in a `Battle`. */
type SpellState = Pick<
  Battle,
  'mayCast' | 'foeRank' | 'bindAt' | 'noHeal' | 'mayShield' | 'maySlow'
> & {
  readonly foe: Pick<Fighter, 'hp' | 'maxHp'>;
  readonly player: { readonly species: { readonly name: string } };
};

/** The menu's line for the spell under the cursor (#588): what it does, or why not now. */
export function spellLine(method: BattleSpell, battle: SpellState): Line {
  const { foe, foeRank: rank, bindAt } = battle;
  const { name } = battle.player.species;
  const said = (key: string): Line => {
    return (t) => t.t(`battle.spell.${key}`, { name, rank: rank ?? 0 });
  };
  switch (method) {
    case 'tame':
    case 'bind':
      if (!battle.mayCast) return said('rank');
      if (method === 'tame') return said('tame');
      return said(bindAt !== null && foe.hp <= foe.maxHp * bindAt ? 'bindNow' : 'bind');
    case 'heal':
      if (battle.noHeal === 'full') return noHealLine('full', name);
      return said(battle.noHeal === null ? 'heal' : 'spent');
    case 'shield':
      return said(battle.mayShield ? 'shield' : 'spent');
    case 'slow':
      return said(battle.maySlow ? 'slow' : 'spent');
  }
}

/** True when this spell would do something now: its button is greyed otherwise (#604). */
export function spellReady(
  method: BattleSpell,
  battle: Pick<SpellState, 'mayCast' | 'noHeal' | 'mayShield' | 'maySlow'>,
): boolean {
  switch (method) {
    case 'tame':
    case 'bind':
      return battle.mayCast;
    case 'heal':
      return battle.noHeal === null;
    case 'shield':
      return battle.mayShield;
    case 'slow':
      return battle.maySlow;
  }
}

/** A message's lines, joined into one text. */
export function joinLines(lines: readonly Line[], t: Translator): string {
  return lines.map((line) => line(t)).join(' ');
}
