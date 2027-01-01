import type Phaser from 'phaser';
import { MORALE_LIMIT } from '../../data/combat/capture';
import { CLIMAXES, type ClimaxId } from '../../data/climax';
import { isSpeciesId, SPECIES, TEAM_SIZE, type SpeciesId } from '../../data/combat/creatures';
import { WILD_RULES } from '../../data/combat/wild';
import { isZoneKey, type ZoneKey } from '../../data/maps/zones';
import type { DuelId } from '../../data/duels';
import type { BeatId } from '../../data/story';
import { ENDS_SEEN, GAME_END_IDS, THE_EVE, type GameEndId } from '../../data/gameEnd';
import { shikiOf, type HouseId } from '../../data/houses';
import type { Bond, SpellId, StoryEnding } from '../core/combat/model';
import { DEFAULT_AVATAR, type Avatar } from '../../data/player';
import { avatarOf } from '../core/ui/avatar';
import { firstOf, toggled } from '../core/combat/team';
import { NO_VIGIL, watching, type Vigil } from '../core/vigil/vigil';
import { Morale } from '../core/morale/Morale';
import {
  LAST_YEAR,
  type SavedCapture,
  type SavedClimax,
  type SavedWild,
} from '../core/save/saveFormat';
import { WildRoster } from '../core/world/wildState';
import type { GameSave } from '../save/gameSave';

const REGISTRY_KEY = 'progress';

/** A bond whose species is known to the game's data. */
export type SpeciesBond = Bond & { readonly species: SpeciesId };

/** What the player has done so far: what the save keeps, with the place. */
export class Progress {
  readonly morale: Morale;
  /** Every captured creature, oldest first. */
  readonly bonds: SpeciesBond[];
  /** The wild creatures still hurt from a fight, in every zone (#115). */
  readonly wilds: WildRoster;
  /** The bonds in the team, by their place in `bonds`, in the order they fight. */
  private party: number[];
  private joined: HouseId | null;
  private won: DuelId[];
  private readonly learned: SpellId[];
  private schoolYear: number;
  private readonly climaxesEnded: SavedClimax<ClimaxId>[];
  private lived: BeatId[];
  /** Akari burns, from one zone to the next. Not saved: a game taken up starts without. */
  lit = false;

  constructor(
    morale = 0,
    bonds: readonly SpeciesBond[] = [],
    house: HouseId | null = null,
    duels: readonly DuelId[] = [],
    spells: readonly SpellId[] = [],
    wilds: readonly SavedWild<ZoneKey, SpeciesId>[] = [],
    year = 1,
    climaxes: readonly SavedClimax<ClimaxId>[] = [],
    captured: readonly SavedCapture<ZoneKey>[] = [],
    beats: readonly BeatId[] = [],
    team: readonly number[] = firstOf(bonds.length, TEAM_SIZE),
    /** The player's own character, chosen on the title screen. */
    public avatar: Avatar = DEFAULT_AVATAR,
    /** Who watches over the posts of year 6 (docs/year-6.md). */
    public vigil: Vigil = NO_VIGIL,
  ) {
    this.party = [...team];
    this.lived = [...beats];
    this.morale = new Morale(MORALE_LIMIT, morale);
    this.bonds = bonds.map((bond) => ({ ...bond }));
    this.joined = house;
    this.won = [...duels];
    this.learned = [...spells];
    this.wilds = new WildRoster(WILD_RULES, maxHpOf, wilds, captured);
    this.schoolYear = year;
    this.climaxesEnded = climaxes.map((climax) => ({ ...climax }));
  }

  /**
   * The progress a save holds: its morale, its bonds, its house, the duels won,
   * the spells known, the hurt wild creatures, the school year, the climaxes
   * ended, the wild creatures captured, the beats of the story.
   */
  static restore(
    save: Pick<
      GameSave,
      | 'morale'
      | 'bonds'
      | 'house'
      | 'duels'
      | 'spells'
      | 'wilds'
      | 'year'
      | 'climaxes'
      | 'captured'
      | 'beats'
      | 'team'
      | 'avatar'
      | 'vigil'
    >,
  ): Progress {
    return new Progress(
      save.morale,
      save.bonds,
      save.house,
      save.duels,
      save.spells,
      save.wilds,
      save.year,
      save.climaxes,
      save.captured,
      save.beats,
      save.team,
      avatarOf(save.avatar) ?? DEFAULT_AVATAR,
      save.vigil,
    );
  }

  /**
   * The school year (1 to 7): it sets which ranks may be captured (§3.2) and
   * the interface's accent. It moves on after each year's exam (docs/story.md).
   */
  get year(): number {
    return this.schoolYear;
  }

  /** The year's exam is passed: the time skip leads to the next year. */
  nextYear(): void {
    if (this.schoolYear >= LAST_YEAR) throw new Error(`No year after year ${LAST_YEAR}`);
    this.schoolYear += 1;
  }

  /** The hurt wild creatures as a save keeps them. */
  get hurtWilds(): SavedWild<ZoneKey, SpeciesId>[] {
    return this.wilds.entries.flatMap(({ zone, name, species, hp, hideout }) =>
      isZoneKey(zone) && isSpeciesId(species) ? [{ zone, name, species, hp, hideout }] : [],
    );
  }

  /** The captured wild creatures as a save keeps them (#174). */
  get capturedWilds(): SavedCapture<ZoneKey>[] {
    return this.wilds.captured.flatMap(({ zone, name }) =>
      isZoneKey(zone) ? [{ zone, name }] : [],
    );
  }

  /** The moments of the story lived, in order (data/story.ts). */
  get beats(): readonly BeatId[] {
    return this.lived;
  }

  has(beat: BeatId): boolean {
    return this.lived.includes(beat);
  }

  /** A moment of the story is past: living it again changes nothing. */
  live(beat: BeatId): void {
    if (!this.has(beat)) this.lived.push(beat);
  }

  /** The story is over, that way: the evening before comes back, and nothing but what followed is undone. */
  endStory(end: GameEndId): void {
    const seen = ENDS_SEEN[end];
    this.lived = this.lived.filter(
      (beat) => beat !== seen && !THE_EVE.undone.some((undone) => undone === beat),
    );
    this.lived.push(seen);
    this.won = this.won.filter((duel) => !THE_EVE.duels.includes(duel));
  }

  /** The last ending seen, or null: the title shows it. */
  get lastEnd(): GameEndId | null {
    return (
      this.lived.flatMap((beat) => GAME_END_IDS.filter((end) => ENDS_SEEN[end] === beat)).at(-1) ??
      null
    );
  }

  /** The duels won, in the order they were won. */
  get duels(): readonly DuelId[] {
    return this.won;
  }

  hasWon(duel: DuelId): boolean {
    return this.won.includes(duel);
  }

  /** The player beat the challenger: the duel is over for good. */
  winDuel(duel: DuelId): void {
    if (this.hasWon(duel)) throw new Error(`Duel "${duel}" is already won`);
    this.won.push(duel);
  }

  /** The climaxes ended, in the order they were ended (#188). */
  get climaxes(): readonly SavedClimax<ClimaxId>[] {
    return this.climaxesEnded;
  }

  /** How the climax ended, or null while it waits. */
  endingOf(climax: ClimaxId): StoryEnding | null {
    return this.climaxesEnded.find((c) => c.id === climax)?.ending ?? null;
  }

  /**
   * The climax is over, once and for all: its ending moves the morale, more
   * than a capture does (docs/story.md). A loss ends nothing.
   */
  endClimax(climax: ClimaxId, ending: StoryEnding): void {
    if (this.endingOf(climax) !== null) throw new Error(`Climax "${climax}" is already over`);
    this.climaxesEnded.push({ id: climax, ending });
    this.morale.shift(CLIMAXES[climax].morale[ending]);
  }

  /** The spells learned in class, in the order they were learned. */
  get spells(): readonly SpellId[] {
    return this.learned;
  }

  knows(spell: SpellId): boolean {
    return this.learned.includes(spell);
  }

  /** A lesson taught these spells: the ones already known stay as they were. */
  learn(spells: readonly SpellId[]): void {
    for (const spell of spells) if (!this.knows(spell)) this.learned.push(spell);
  }

  /** The house joined at the ceremony, or null before it. */
  get house(): HouseId | null {
    return this.joined;
  }

  /** The shiki its guardian handed over, or null before the ceremony. */
  get shiki(): SpeciesId | null {
    return this.joined === null ? null : shikiOf(this.joined);
  }

  /** The player walked to a guardian: once, at the ceremony. */
  join(house: HouseId): void {
    if (this.joined !== null) throw new Error(`Already of house "${this.joined}"`);
    this.joined = house;
  }

  /** Who of the bonds is in the team; the shiki, always there, is not listed. */
  get team(): readonly number[] {
    return this.party;
  }

  /** The bonds of the team, in the order they fight: less those at a post. */
  get teamBonds(): SpeciesBond[] {
    const away = watching(this.vigil);
    return this.party.flatMap((i) => (away.includes(i) ? [] : (this.bonds[i] ?? [])));
  }

  /**
   * One of the bound goes over to darkness (#57): the first the player bound, once and for all.
   * It never refuses again. Its place in the bonds, or null if there is none.
   */
  turnDark(): number | null {
    const already = this.bonds.findIndex(({ dark }) => dark);
    if (already >= 0) return already;
    const first = this.bonds.findIndex(({ mayTurnDark }) => mayTurnDark);
    const bond = this.bonds[first];
    if (bond === undefined) return null;
    this.bonds[first] = { ...bond, dark: true, loyalty: 1 };
    return first;
  }

  /** Sends a bond from the team to the walled garden or back, if there is room (§5.4). */
  toggleTeam(bond: number): 'joins' | 'leaves' | 'full' {
    if (this.bonds[bond] === undefined) throw new RangeError(`No bond ${bond}`);
    const next = toggled(this.party, bond, TEAM_SIZE);
    if (next === null) return 'full';
    const joins = next.length > this.party.length;
    this.party = next;
    return joins ? 'joins' : 'leaves';
  }

  /**
   * Keeps a captured creature and moves the morale its way. True if it joins
   * the team, false if the team is full: it waits in the walled garden.
   */
  record(bond: Bond): boolean {
    const { species } = bond;
    if (!isSpeciesId(species)) throw new Error(`Bond with unknown species "${species}"`);
    this.bonds.push({ ...bond, species });
    this.morale.shift(bond.morale);
    return this.toggleTeam(this.bonds.length - 1) === 'joins';
  }
}

/**
 * One progress for the whole game, shared by the world, the fight, the save
 * and the debug overlay: the loaded one, or a new game.
 */
/** Full HP of a species; 1 for an unknown one, which the save never lets in. */
function maxHpOf(species: string): number {
  return isSpeciesId(species) ? SPECIES[species].hp : 1;
}

export function installProgress(game: Phaser.Game, progress = new Progress()): void {
  game.registry.set(REGISTRY_KEY, progress);
}

export function progressOf(owner: { readonly registry: Phaser.Data.DataManager }): Progress {
  const progress: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(progress instanceof Progress)) {
    throw new Error('Progress missing: call installProgress(game) first');
  }
  return progress;
}
