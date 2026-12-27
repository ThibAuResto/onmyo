import type { Translator } from '../i18n/Translator';
import type { Cast, Hit, NoHeal } from './Battle';
import type { Matchup } from './damage';
import type { Rank, StoryEnding } from './model';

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

/** What a taming cast has reached, in words. */
const calmKey = (share: number): string =>
  share < 0.4 ? 'capture.calm' : share < 0.75 ? 'capture.calmHalf' : 'capture.calmNear';

/**
 * What a spell did in a story encounter (#188): no capture. Taming calms the
 * creature, and soothes it once the calm is full; binding repels it once it holds.
 */
export function storyCastLines(
  cast: Cast,
  ending: StoryEnding | null,
  spell: SpellName,
  name: string,
  /** How far the calm is, from 0 to 1, and whether the creature is too hurt to calm down well (#421). */
  { share, hurt }: { readonly share: number; readonly hurt: boolean },
): Line[] {
  const lines: Line[] = [
    (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
  ];
  if (cast.method === 'tame') {
    const calm = hurt ? 'capture.calmHurt' : calmKey(share);
    lines.push((t) => t.t(ending === 'soothed' ? 'capture.soothed' : calm, { name }));
  } else {
    lines.push((t) =>
      t.t(ending === 'repelled' ? 'capture.repelled' : 'capture.climaxResists', { name }),
    );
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

/** Why it is not cast: the turn is not lost. */
export function noHealLine(why: NoHeal, name: string): Line {
  return (t) => t.t(`battle.heal.${why}`, { name });
}

/** The story creature down to its last HP holds on: only a spell ends the fight. */
export function holdsLine(name: string): Line {
  return (t) => t.t('battle.climax.holds', { name });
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

/** A message's lines, joined into one text. */
export function joinLines(lines: readonly Line[], t: Translator): string {
  return lines.map((line) => line(t)).join(' ');
}
