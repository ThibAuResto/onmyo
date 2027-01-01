import Phaser from 'phaser';
import { fighterArt, SHEETS, sheetSize, type SheetKey } from '../../data/characters';
import { SMALL_FACE, TEAM_FACES } from '../../data/ui/teamFaces';
import { CAPTURE_RULES, MET_BEFORE, SPELLS } from '../../data/combat/capture';
import {
  allyOf,
  climaxesOf,
  climaxFoe,
  climaxSpecies,
  YIELDS_AT,
  type ClimaxId,
} from '../../data/climax';
import {
  ASKING,
  MACHIYOI,
  machiyoiFor,
  QUESTIONS,
  TELLS,
  truthOf,
  type Question,
} from '../../data/machiyoi';
import {
  DUELS,
  duelAlly,
  duelists,
  fieldOf,
  leaningOf,
  type DuelDef,
  type DuelId,
  type Leaning,
} from '../../data/duels';
import { EXAMS, firstExamWay, type ExamCare, type ExamDef, type ExamId } from '../../data/exams';
import { keepsBond } from '../core/story/exam';
import {
  type AttackId,
  ATTACKS,
  COMBAT_RULES,
  SPECIES,
  TEAM_SIZE,
  type SpeciesId,
} from '../../data/combat/creatures';
import { teamOf } from '../core/combat/team';
import { WILD_RULES } from '../../data/combat/wild';
import type { ZoneKey } from '../../data/maps/zones';
import { keepAfterFight } from '../core/world/wildState';
import { TYPE_CHART } from '../../data/combat/types';
import {
  ACCENTS,
  BATTLE_BAND,
  BATTLE_CARD,
  battleBandStyle,
  battleCardStyle,
  WASHI_COLORS,
  type BadgeStyle,
  type BattleBandStyle,
} from '../../data/ui/washi';
import { Battle, type Cast, type Fighter, type Hit } from '../core/combat/Battle';
import {
  castLines,
  healLines,
  shieldLines,
  slowLines,
  noHealLine,
  forbiddenLine,
  hitLines,
  joinLines,
  matchupLine,
  spellLine,
  spellReady,
  type Line,
} from '../core/combat/battleMessages';
import { matchupOf, type Matchup } from '../core/combat/damage';
import { guardDabs, stillDabs, spellFrame, type SpellLook } from '../core/combat/spellEffect';
import { rollGesture, type GestureTune } from '../core/combat/gestureRoll';
import { GestureRun, type GestureResult } from '../core/combat/GestureRun';
import { ART_PALETTE as P } from '../../data/palette';
import { hexNumber } from '../core/art/pixels';
import { DARK_TINT, ownSpecies } from '../../data/combat/darkness';
import { assailant, type NightDef } from '../../data/vigil';
import { assaultAt, echoOf, type Watch } from '../story/vigilNow';
import type { PostId } from '../core/vigil/vigil';
import type {
  CaptureMethod,
  AttackDef,
  BattleSpell,
  SpeciesDef,
  CareSpell,
  Rank,
  StoryRules,
} from '../core/combat/model';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import type { Locale } from '../core/i18n/locale';
import { metricsOf } from '../core/text/fontMetrics';
import { measureText, wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import {
  byFamily,
  buttonName,
  familyName,
  type FamilyGroup,
  stepInMenu,
  TEAM_SLOTS,
  type SideItem,
  trustBoxes,
} from '../core/ui/battleMenu';
import {
  battleLayout,
  faceOf,
  slideBand,
  type BattleLayout,
  type CardLayout,
  type PictureCell,
  type TextArea,
} from '../core/ui/battleLayout';
import type { UiRect } from '../core/ui/dialogueBand';
import { textsOf } from '../i18n/installI18n';
import { tipBefore, type TipMoment } from '../core/help/tips';
import { actionsOf, controlNameOf } from '../input/installInput';
import { preferencesOf } from '../preferences/installPreferences';
import { progressOf, type Progress } from '../progress/installProgress';
import { emitBattleEnd } from './gameEvents';
import { ATTACK_EFFECTS, GESTURE_PAUSE_MS } from '../../data/effects';
import { SPELL_EFFECT } from '../../data/combat/spellEffects';
import { ARENA_ART, ARENA_FILES, arenaOf, type ArenaId } from '../../data/combat/arenas';
import { NIGHT_STEPS } from '../../data/story';
import { dayClockOf } from '../lighting/installDayClock';
import { eveningAt, seasonNow, skyHour, stepOf } from '../story/storyNow';
import { playSfx } from '../audio/playSfx';
import { SFX_RULES } from '../../data/audio/sfx';
import { WORLD_SCENE } from './keys';
import { wantsStill } from './motion';
import { showText } from './pixelText';
import { BASE, fitUiCamera, fitWorldCamera, layoutOf, onScreenResize, snapToArt } from './screen';
import { addEffectSprite, playEffect, preloadEffects } from './effects';
import { SHEET_COLUMN } from './sheets';
import { drawActionIcon, paintDabs } from './spellArt';
import {
  centred,
  cssColor,
  dottedFrame,
  dottedLine,
  drawBadge,
  drawChosen,
  drawCursor,
  drawOfudaColumn,
  drawPaper,
  drawSeal,
  frame,
  INK,
  preloadWashi,
  washiText,
  type BadgeTexts,
} from './washi';
import { pointingOf } from '../input/pointing';
import { aimOn, crossBox, crossed } from './taps';

export const BATTLE_SCENE = 'Battle';

/**
 * A wild creature of the map, as the fight needs it (#115): who it is, the HP
 * it kept from an earlier fight, where it hides now, and where it will flee.
 */
interface WildFoe {
  readonly species: SpeciesId;
  readonly zone: ZoneKey;
  /** Its name in the map's `wilds` layer. */
  readonly name: string;
  /** Its HP now, with fractions; full HP when unhurt. */
  readonly hp: number;
  /** Its hideout now, or null at its usual place. */
  readonly hideout: string | null;
  /** Where it goes if it flees at 0 HP: a hideout, or null for its usual place. */
  readonly fleeTo: string | null;
}

/**
 * What the world passes to `scene.launch(BATTLE_SCENE, …)`: a wild creature,
 * a duel of the data (data/duels.ts), whose team the scene puts together, or
 * a year's exam (data/exams.ts): the examiner's creature, to tame or bind,
 * or a year's climax (data/climax.ts): its creature, to fight until it gives in,
 * or the one behind the door, who asks (data/machiyoi.ts),
 * or a post of the vigils (data/vigil.ts): one of the bound, the same, beside whoever watches there.
 */
export type BattleStart =
  | { readonly kind: 'wild'; readonly wild: WildFoe }
  | { readonly kind: 'duel'; readonly duel: DuelId }
  | { readonly kind: 'exam'; readonly exam: ExamId; readonly species: SpeciesId }
  | { readonly kind: 'climax'; readonly climax: ClimaxId }
  | { readonly kind: 'asked' }
  | {
      readonly kind: 'vigil';
      readonly post: PostId;
      readonly watcher: Pick<Watch, 'species' | 'method' | 'dark'>;
    };

/** A fight, and the zone it breaks out in: the place behind it. */
export type BattleLaunch = BattleStart & { readonly zone: ZoneKey };

/**
 * What the world gets back on `RESUME` once the fight is over. A wild creature
 * is never beaten: at 0 HP it flees (GAME_DESIGN.md §6).
 */
export interface BattleEnd {
  readonly outcome: 'won' | 'lost' | 'fled' | 'captured' | 'soothed' | 'yielded';
  /** How the creature was taken, if it was. */
  readonly method?: CaptureMethod;
  /** Whoever watches over the post has acted. */
  readonly watched?: boolean;
}

/** The room a creature takes, in world px. A larger one rises over it, from the same ground. */
const CREATURE_SIZE = 96;
/** From the bottom of its frame up to its feet. */
const FEET_MARGIN = 4;
/** The two frames of a fighter's drawing: facing us, and its back to us. */
const FRAME_FRONT = 0;
const FRAME_BACK = 1;
/** Fade in from black when the fight opens, and out to black when it ends, in ms. */
const FADE_MS = 250;
/** The red trail of an HP bar drains at this pace, once the hit has landed. */
const HP_PER_SECOND = 30;
/** A bound creature darkens as it gives in. */
const BOUND_TINT = 0x5a4a7a;

/** Under each creature, in world pixels. */
const SHADOW_SIZE = { w: 112, h: 24 };
/** Text colours. */
const STONE = cssColor(WASHI_COLORS.stone);

/** The spells of the menu, in its order; a duel has only those that capture nothing. */
const METHODS: readonly BattleSpell[] = ['tame', 'bind', 'heal', 'shield', 'slow'];
const CARES: readonly BattleSpell[] = ['heal', 'shield', 'slow'];

/** One item of the menu: an attack, a family to open, or what one holds (#604). */
type MenuEntry =
  { kind: 'attack'; index: number; def: AttackDef } | { kind: 'family'; index: number } | SideItem;

const iconOf = (item: SideItem) => (item.kind === 'spell' ? item.method : item.kind);
const FAMILY_ICONS = { capture: 'tame', support: 'shield', team: 'switch' } as const;
/** A family that holds one spell shows that spell. */
const familyIcon = ({ family, items }: FamilyGroup) => {
  const [only] = items;
  return items.length === 1 && only !== undefined ? iconOf(only) : FAMILY_ICONS[family];
};

type Stage =
  /** `holdMs`: it stays at least that long, for what plays meanwhile. */
  | { kind: 'message'; lines: readonly Line[]; next: () => void; holdMs?: number }
  /** `open`: the family whose spells are in the attacks' place. */
  | { kind: 'menu'; open: number | null }
  /**
   * Picking who comes out (#159), in the grid: by choice, at the cost of the
   * turn, or `forced` once the creature out is down, with no way back.
   */
  | { kind: 'team'; forced: boolean; cursor: number }
  /** She asked: the truth, or sparing her. */
  | { kind: 'ask'; cursor: number }
  | { kind: 'attack'; run: GestureRun; lingerMs: number }
  | { kind: 'cast'; method: BattleSpell; run: GestureRun; lingerMs: number }
  | { kind: 'parry'; run: GestureRun; lingerMs: number };

type MenuStage = Extract<Stage, { kind: 'menu' }>;

/** A stage that plays a gesture on the timing bar. */
type GestureStage = Extract<Stage, { run: GestureRun }>;

interface CardTexts {
  name: Phaser.GameObjects.Text;
  badge: BadgeTexts;
  /** The HP of the creature out, or the wild creature's trust count. */
  numbers: Phaser.GameObjects.Text;
  /** « Confiance », on the wild creature's card. */
  label: Phaser.GameObjects.Text;
}

interface CellTexts {
  name: Phaser.GameObjects.Text;
  badge: BadgeTexts;
  tag: Phaser.GameObjects.Text;
}

const ATTACK_IDS = new Map<AttackDef, AttackId>(
  (Object.keys(ATTACKS) as AttackId[]).map((id) => [ATTACKS[id], id]),
);
/** From the cast to the moment its star is whole, in ms. */
const SPELL_PEAK_MS = SPELL_EFFECT.tame.traceMs;
const FOE_FADE_MS = 600;
/** A creature of the team that cannot come out. */
const FACE_GREYED = 0.45;
/** Until a creature that a spell takes is gone. */
const FOE_LEAVES_MS = SPELL_PEAK_MS + FOE_FADE_MS;

const arenaKey = (id: ArenaId): string => `arena-${id}`;

/**
 * The player's team against a wild creature or a duel's team (GAME_DESIGN.md §7),
 * drawn in washi (§9.1, layout A of #134). The rules live in the pure
 * `Battle`; this scene shows it, and times each gesture on the key events'
 * clock. The world is paused underneath and resumed with the outcome.
 */
export class BattleScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private battle!: Battle;
  private start!: BattleStart;
  /** Who stands across, in fighting order: the wild creature, or the duel's team. */
  private foes: SpeciesId[] = [];
  /** The spells the menu offers. */
  private methods: readonly BattleSpell[] = METHODS;
  /** The player's team: the shiki, the young of their house's guardian, then the bonds. */
  private teamIds: SpeciesId[] = [];
  /** Someone else's shiki, last of the team for this fight only (data/climax.ts). */
  private ally: (NonNullable<ReturnType<typeof allyOf>> & { readonly species: SpeciesId }) | null =
    null;
  /** Right of the attacks: the spells, then the team. */
  private families: readonly FamilyGroup[] = [];
  private accent!: Accent;
  private stage: Stage = { kind: 'menu', open: null };
  private cursor = 0;
  /** The same in an open family. Both stay on the last choice, turn after turn. */
  private sideCursor = 0;
  /** The last choice in each family. */
  private lastIn: number[] = [];
  /** The family it was made in: where a turn not taken leads back. */
  private opened: number | null = null;
  /**
   * True while the fight fades in or out: input is ignored, so the confirm
   * that started the fight does not also act in it, nor one pressed while it ends.
   */
  private fading = true;
  /** This frame's time: a rAF timestamp, on the same clock as the key events (#55). */
  private now = 0;
  /** The band's height right now, sliding between its message and menu heights. */
  private bandHeight: number = BATTLE_BAND.messageHeight;
  /** The band's style for this screen: compact at the largest text size (#137). */
  private band: BattleBandStyle = BATTLE_BAND;
  /** A confirm pressed while the band slid to a menu: it acts once the menu shows (#164). */
  private earlyConfirm = false;
  /** HP the red trails show, catching up with the real HP. */
  private shownHp = { player: 0, foe: 0 };

  private screen!: ScreenLayout;
  private layout!: BattleLayout;
  /** The language it was laid out in: the buttons are as wide as their names. */
  private laidIn: Locale | null = null;
  /** Where each creature stands, in world pixels: the middle of its sprite. */
  private homes = { foe: { x: 0, y: 0 }, player: { x: 0, y: 0 }, lunge: { x: 0, y: 0 } };

  private arena!: Phaser.GameObjects.Image;
  private shadows!: Phaser.GameObjects.Graphics;
  private arenaId: ArenaId = 'academy';
  /** A capture spell's effect (#182): behind the creature, and in front of it. */
  private spellBehind!: Phaser.GameObjects.Graphics;
  private spellFront!: Phaser.GameObjects.Graphics;
  /** The spell whose effect plays; null when none does. */
  private casting: { readonly look: SpellLook; ms: number } | null = null;
  private paper!: Phaser.GameObjects.Graphics;
  private foeSprite!: Phaser.GameObjects.Sprite;
  /** On it, when its owner bound it. */
  private foePaper!: Phaser.GameObjects.Graphics;
  /** An attack's effect on its target, and over it what a gesture or a spell adds (#326). */
  private blowSprite!: Phaser.GameObjects.Sprite;
  private overSprite!: Phaser.GameObjects.Sprite;
  /** Each sprite's running shake and the x it rests on: a new shake starts from there. */
  private readonly shakes = new Map<
    Phaser.GameObjects.Sprite,
    { tween: Phaser.Tweens.Tween; rest: number }
  >();
  private playerSprite!: Phaser.GameObjects.Sprite;
  private foeCard!: CardTexts;
  private playerCard!: CardTexts;
  /** One text per line of the band's message: the line pitch is ours, not the font's. */
  private rows: Phaser.GameObjects.Text[] = [];
  /** The message as last wrapped, to wrap it again only when it changes. */
  private wrapped = { text: '', width: 0 };
  private cells: CellTexts[] = [];
  /** What `draw` last drew. */
  private drawn: { looks: string; layout: BattleLayout | null } = { looks: '', layout: null };
  /** Names of the families, then names and gestures of what the open one holds. */
  private familyNames: Phaser.GameObjects.Text[] = [];
  private itemTexts: { name: Phaser.GameObjects.Text; tag: Phaser.GameObjects.Text }[] = [];
  /** The team's creatures, one a cell (#606). */
  private faces: Phaser.GameObjects.Image[] = [];
  /** On the team's family: who could come out. */
  private nextFace: Phaser.GameObjects.Image | null = null;
  /** The cursor, over the edge of a face. */
  private overFaces!: Phaser.GameObjects.Graphics;
  /** Every interface text, made sharp again on each resize. */
  private uiTexts: Phaser.GameObjects.Text[] = [];
  /** Which way the player leans, as the fight begins: who the challenger brings hangs on it. */
  private leaning: Leaning = 'light';

  constructor() {
    super(BATTLE_SCENE);
  }

  init(data: BattleLaunch): void {
    this.drawn = { looks: '', layout: null };
    this.shakes.clear();
    const progress = progressOf(this.game);
    const { house, shiki } = progress;
    this.leaning = leaningOf(progress.morale.value);
    // Fights only happen after the ceremony, which hands the shiki over.
    if (house === null || shiki === null) {
      throw new Error('A fight needs a shiki: no house joined yet');
    }
    this.start = data;
    const lent =
      data.kind === 'climax'
        ? allyOf(data.climax)
        : data.kind === 'duel'
          ? duelAlly(data.duel)
          : null;
    const [young] = lent === null ? [] : fieldOf(lent.duel, house);
    this.ally = lent === null || young === undefined ? null : { ...lent, species: young };
    this.teamIds =
      this.ally === null
        ? teamOf(shiki, progress.teamBonds, TEAM_SIZE)
        : [...teamOf(shiki, progress.teamBonds, TEAM_SIZE - 1), this.ally.species];
    this.foes =
      data.kind === 'wild'
        ? [data.wild.species]
        : data.kind === 'exam'
          ? [data.species]
          : data.kind === 'climax'
            ? [climaxSpecies(data.climax, house)]
            : data.kind === 'vigil'
              ? [this.assault(data.post).kind]
              : data.kind === 'asked'
                ? []
                : fieldOf(data.duel, house, this.leaning);
    // Only the spells learned in class, in menu order; none before the first lesson, no capture in a duel.
    this.methods = METHODS.filter(
      (m) =>
        progress.knows(m) &&
        (data.kind === 'wild' || data.kind === 'exam' || CARES.includes(m)) &&
        (this.care === null || this.care.spells.includes(m)),
    );
    this.families = byFamily([
      ...(data.kind === 'vigil' && data.watcher.method === 'bind'
        ? [{ kind: 'order' } as const]
        : []),
      ...this.methods.map((method): SideItem => ({ kind: 'spell', method })),
      ...(this.teamIds.length > 1 ? [{ kind: 'switch' } as const] : []),
    ]);
    const step = stepOf(progress);
    const night = step !== null && NIGHT_STEPS.has(step);
    this.arenaId = arenaOf(
      data.kind,
      data.zone,
      night,
      eveningAt(step)?.hour ?? skyHour(dayClockOf(this).hour, progress),
      seasonNow(progress),
    );
    this.fading = true;
    this.casting = null;
    this.earlyConfirm = false;
    this.cursor = 0;
    this.sideCursor = 0;
    this.lastIn = [];
    this.opened = null;
    this.band = battleBandStyle(layoutOf(this).ui);
    this.bandHeight = this.band.messageHeight;
    this.rows = [];
    this.cells = [];
    this.familyNames = [];
    this.itemTexts = [];
    this.faces = [];
    this.uiTexts = [];
    this.wrapped = { text: '', width: 0 };
  }

  preload(): void {
    preloadWashi(this);
    const place = arenaKey(this.arenaId);
    if (!this.textures.exists(place)) this.load.image(place, ARENA_FILES[this.arenaId]);
    const { start } = this;
    const beside = start.kind === 'vigil' ? [start.watcher.species] : [];
    const fighting = [...this.teamIds, ...this.foes, ...beside];
    const { house } = progressOf(this.game);
    const boss =
      start.kind === 'climax' && house !== null
        ? [climaxFoe(start.climax, house).sheet]
        : start.kind === 'asked'
          ? [MACHIYOI.sheet]
          : [];
    for (const sheet of [...fighting.map((id) => SPECIES[id].sheet), ...boss]) {
      const { key, url, size } = fighterArt(sheet);
      if (!this.textures.exists(key)) {
        this.load.spritesheet(key, url, { frameWidth: size, frameHeight: size });
      }
    }
    // As they walk on the map: the team's own cells show them.
    for (const { sheet } of this.teamIds.map((id) => SPECIES[id])) {
      if (this.textures.exists(sheet) || TEAM_FACES[sheet]?.shrunk !== undefined) continue;
      const size = sheetSize(sheet);
      this.load.spritesheet(sheet, SHEETS[sheet], { frameWidth: size, frameHeight: size });
    }
    const attacks = fighting.flatMap((id): readonly AttackId[] => SPECIES[id].attacks);
    const hers = start.kind === 'asked' ? MACHIYOI.attacks : [];
    preloadEffects(this, [...attacks, ...hers, 'strong', 'parried', 'freed', 'sealed']);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    const { start, ally } = this;
    // The exam's creature is fought like a wild one, at full HP: it may be tamed or bound.
    const wild =
      start.kind === 'wild'
        ? start.wild
        : start.kind === 'exam'
          ? { species: start.species, hp: SPECIES[start.species].hp }
          : null;
    // Unless it is to be cared for (#423): no capture then.
    const care = this.care;
    // A climax starts over at full HP each time: a loss keeps nothing (docs/story.md).
    const { house } = progressOf(this);
    const boss =
      start.kind === 'climax' && house !== null
        ? { id: climaxSpecies(start.climax, house), species: climaxFoe(start.climax, house) }
        : start.kind === 'vigil'
          ? {
              id: this.assault(start.post).kind,
              species: this.assailantAt(start.post),
            }
          : start.kind === 'asked'
            ? { id: 'machiyoi', species: machiyoiFor(this.teamIds.length), asks: ASKING }
            : null;
    const bonds = progressOf(this).teamBonds;
    this.battle = new Battle({
      team: [
        // The shiki, then the bonds in the same order.
        ...(ally === null ? this.teamIds : this.teamIds.slice(0, -1)).map((species, i) =>
          ownSpecies(bonds[i - 1] ?? { species }),
        ),
        ...(ally === null ? [] : [{ ...SPECIES[ally.species], ...ally.strength }]),
      ],
      // The shiki first, always loyal.
      // Whoever is lent fights for their own.
      loyalty: [
        ...[1, ...progressOf(this.game).teamBonds.map((bond) => bond.loyalty)].slice(
          0,
          this.teamIds.length - (ally === null ? 0 : 1),
        ),
        ...(ally === null ? [] : [1]),
      ],
      opponent:
        start.kind === 'exam' && care !== null
          ? {
              kind: 'story',
              species: SPECIES[start.species],
              id: start.species,
              rules: care.rules,
              ...(care.hurtTo === undefined ? {} : { hurtTo: care.hurtTo }),
            }
          : wild !== null
            ? {
                kind: 'wild',
                species: SPECIES[wild.species],
                id: wild.species,
                rank: rankOf(wild.species),
                // A creature heals with fractions: the fight counts whole HP.
                hp: Math.max(1, Math.floor(wild.hp)),
                ...metBefore(wild.species, progressOf(this.game)),
              }
            : boss !== null
              ? {
                  kind: 'boss',
                  species: boss.species,
                  id: boss.id,
                  yieldsAt: YIELDS_AT,
                  ...('asks' in boss ? { asks: boss.asks } : {}),
                }
              : {
                  kind: 'duel',
                  team:
                    start.kind === 'duel'
                      ? duelists(
                          DUELS[start.duel],
                          this.foes,
                          this.leaning,
                          firstExamWay((beat) => progressOf(this.game).has(beat)),
                        )
                      : [],
                },
      ...(start.kind === 'vigil'
        ? {
            watcher: {
              species: ownSpecies(start.watcher),
              method: start.watcher.method,
            },
          }
        : {}),
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      year: progressOf(this.game).year,
      random: Math.random,
    });
    this.shownHp = { player: this.battle.player.hp, foe: this.battle.foe.hp };

    // The arena, in world pixels, under the world camera; placed by `place`.
    this.arena = this.add
      .image(0, 0, arenaKey(this.arenaId))
      .setOrigin(0, ARENA_ART.horizon / ARENA_ART.height);
    this.shadows = this.add.graphics();
    this.spellBehind = this.add.graphics();
    this.foeSprite = this.creature(this.battle.foe, FRAME_FRONT);
    this.foePaper = this.ofuda();
    this.playerSprite = this.creature(this.battle.player, FRAME_BACK);
    this.blowSprite = addEffectSprite(this);
    this.overSprite = addEffectSprite(this);
    this.spellFront = this.add.graphics();
    const arena: Phaser.GameObjects.GameObject[] = [
      this.arena,
      this.shadows,
      this.spellBehind,
      this.foeSprite,
      this.foePaper,
      this.playerSprite,
      this.blowSprite,
      this.overSprite,
      this.spellFront,
    ];

    // The rest, in interface pixels, under the interface camera.
    this.paper = this.add.graphics();
    this.foeCard = this.cardTexts(false);
    this.playerCard = this.cardTexts(true);
    const { attack, badge, gestureTag, spells } = BATTLE_BAND;
    this.cells = Array.from({ length: TEAM_SLOTS }, () => ({
      name: this.text(attack.font, attack.size),
      badge: this.badgeTexts(badge),
      tag: this.text(gestureTag.font, gestureTag.size).setColor(STONE),
    }));
    this.familyNames = this.families.map(() => this.text(spells.font, spells.size));
    const most = Math.max(0, ...this.families.map(({ items }) => items.length));
    this.itemTexts = Array.from({ length: most }, () => ({
      name: this.text(spells.font, spells.size),
      tag: this.text(gestureTag.font, gestureTag.size).setColor(STONE),
    }));
    this.faces = this.battle.team.map(() => this.add.image(0, 0, '__DEFAULT').setOrigin(0));
    this.nextFace = this.add.image(0, 0, '__DEFAULT').setOrigin(0);
    this.overFaces = this.add.graphics();
    this.rows = Array.from({ length: this.band.messageLines }, () =>
      this.text(BATTLE_BAND.text.font, BATTLE_BAND.text.size),
    );

    const world = this.cameras.main;
    const ui = this.cameras.add();
    const panel = this.children.list.filter((object) => !arena.includes(object));
    world.ignore(panel);
    ui.ignore(arena);
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitWorldCamera(world, layout);
      // World pixel (0, 0) at the frame's top-left corner, like the interface.
      world.setOrigin(0, 0).setScroll(0, 0);
      fitUiCamera(ui, layout);
      for (const text of this.uiTexts) text.setResolution(layout.uiZoom);
      this.place();
    });

    const foeName = this.battle.foe.species.name;
    this.stage = {
      kind: 'message',
      lines: [
        start.kind === 'wild'
          ? (t) => t.t('battle.appears', { name: foeName })
          : start.kind === 'exam'
            ? (t) =>
                t.t(care?.comes ?? 'battle.exam.sends', {
                  examiner: t.t(EXAMS[start.exam].examiner),
                  name: foeName,
                })
            : start.kind === 'climax'
              ? (t) => t.t('battle.climax.appears', { name: foeName })
              : start.kind === 'vigil'
                ? (t) => t.t('battle.vigil.appears', { name: foeName })
                : start.kind === 'asked'
                  ? (t) => t.t('machiyoi.appears')
                  : this.sendsLine(start.duel, foeName),
        ...(ally === null ? [] : [this.lentLine(ally)]),
      ],
      next: () =>
        start.kind === 'climax' || start.kind === 'vigil' || start.kind === 'asked'
          ? this.tellWays(foeName)
          : start.kind === 'duel'
            ? this.banter(start.duel, 0)
            : this.toMenu(),
    };
    this.draw();

    world.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => (this.fading = false));
    for (const camera of this.cameras.cameras) camera.fadeIn(FADE_MS);
  }

  /** What a climax asks, said from the start: no spell takes it, and it is not fought to the end. */
  private tellWays(name: string): void {
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t(this.asked ? 'machiyoi.goal' : 'battle.climax.goal', { name })],
      next: () => this.tellWatcher(),
    };
  }

  /** Who fights beside the team tonight, and how: by itself, or on an order. */
  private tellWatcher(): void {
    const { watcher } = this.battle;
    if (watcher === null) {
      this.toMenu();
      return;
    }
    const { name } = watcher.species;
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t(`battle.vigil.${watcher.method}`, { name })],
      next: () => this.toMenu(),
    };
  }

  /**
   * Lays the screen out for the current interface: the band, the cards, and
   * the creatures around them, converted to world pixels for the arena.
   */
  private place(): void {
    const { ui } = this.screen;
    const perWorld = ui.width / BASE.width;
    const band = battleBandStyle(ui);
    if (band !== this.band) {
      this.band = band;
      this.bandHeight = this.bandTarget();
    }
    this.relayout();
    const { wild, player, lunge, groundTop } = this.layout;
    const home = (at: { x: number; feet: number }): { x: number; y: number } => ({
      x: snapToArt(at.x / perWorld),
      y: snapToArt(at.feet / perWorld - CREATURE_SIZE / 2),
    });
    this.homes = { foe: home(wild), player: home(player), lunge: home(lunge) };
    this.foeSprite.setPosition(this.homes.foe.x, this.homes.foe.y);
    this.playerSprite.setPosition(this.homes.player.x, this.homes.player.y);

    this.arena.setY(snapToArt(groundTop / perWorld));
    const g = this.shadows.clear().fillStyle(0x121018, 0.35);
    for (const side of ['foe', 'player'] as const) {
      const at = this.feet(side);
      g.fillEllipse(at.x, at.y, SHADOW_SIZE.w, SHADOW_SIZE.h);
    }
    this.wrapped = { text: '', width: 0 };
  }

  /** Lays the interface out for the screen and the band's current height. */
  private relayout(): void {
    const { ui } = this.screen;
    const { spells } = this.band;
    this.laidIn = this.texts.locale;
    this.layout = battleLayout(ui, {
      trust: this.battle.trust > 0,
      creatureSize: (CREATURE_SIZE * ui.width) / BASE.width,
      attacks: this.battle.playerAttacks.length,
      families: this.families.map((group) => ({
        name: measureText(this.texts.t(familyName(group)), metricsOf(spells.font), spells.size),
        // One spell alone is its own cell: nothing to open.
        holds: group.items.length === 1 ? 0 : group.items.length,
      })),
      bandHeight: this.bandHeight,
    });
  }

  override update(time: number, delta: number): void {
    this.now = time;
    if (!this.fading) this.step(delta);
    this.offerTip();
    this.drainHp(delta);
    this.slideBand(delta);
    this.drawSpell(delta);
    const { x, y, alpha } = this.foeSprite;
    this.foePaper
      .setPosition(x, y)
      .setAlpha(alpha)
      .setVisible(this.battle.foe.species.bound === true);
    this.draw();
  }

  /** Before the first menu, gesture of a kind or parry, a message says how it works (#50). */
  private offerTip(): void {
    const { stage } = this;
    if (stage.kind === 'message' || stage.kind === 'team' || stage.kind === 'ask') return;
    const moment: TipMoment =
      stage.kind === 'attack' || stage.kind === 'cast'
        ? { kind: 'gesture', gesture: stage.run.def.kind }
        : stage.kind === 'menu'
          ? { kind: 'menu', wild: this.start.kind === 'wild' && this.bindMark() !== null }
          : { kind: stage.kind };
    const preferences = preferencesOf(this);
    const { tipsRead } = preferences.values;
    const tip = tipBefore(moment, tipsRead);
    if (tip === null) return;
    preferences.set({ tipsRead: [...tipsRead, tip] });
    this.stage = {
      kind: 'message',
      lines: [
        (t) =>
          t.t(`battle.tip.${tip}`, {
            key: controlNameOf(this, t, 'confirm'),
            move: controlNameOf(this, t, 'move'),
          }),
      ],
      next: () => {
        // The gesture's clock starts now that its bar shows.
        if ('run' in stage) stage.run = this.freshRun(stage.run);
        this.stage = stage;
      },
    };
  }

  /** The same gesture, its clock starting now. */
  private freshRun(run: GestureRun): GestureRun {
    return new GestureRun(run.def, {
      startMs: this.now,
      heldAtStart: this.actions.isDown('confirm'),
    });
  }

  /** The band's height for the stage: tall for a menu, as the dialogue's for the rest. */
  private bandTarget(): number {
    const { height, menuHeight, messageHeight } = this.band;
    const { kind } = this.stage;
    return kind === 'menu' ? menuHeight : ['team', 'ask'].includes(kind) ? height : messageHeight;
  }

  /** Slides the band towards its height for the stage; only the band moves. */
  private slideBand(delta: number): void {
    const target = this.bandTarget();
    const next = slideBand(this.band, this.bandHeight, target, delta);
    if (next === this.bandHeight) return;
    this.bandHeight = next;
    this.relayout();
    // A gesture's clock starts once its bar shows: the slide hid it until now.
    const stage = this.stage;
    if (next === target && 'run' in stage) {
      stage.run = this.freshRun(stage.run);
    }
  }

  /** Advances the current stage by one frame of input and time. */
  private step(delta: number): void {
    const stage = this.stage;
    // While the band slides, its content is hidden: nothing is chosen, but the
    // menu's cursor still follows the arrows, so no press is lost (#107).
    // A confirm waits for the end of the slide (#164): from then on, the cursor stays put.
    if (this.bandHeight !== this.bandTarget()) {
      // An answer is weighed: no press from before it shows takes one.
      if (stage.kind !== 'menu' && stage.kind !== 'team') return;
      if (!this.earlyConfirm) {
        if (stage.kind === 'menu') this.moveCursor(stage);
        else this.moveTeamCursor(stage);
        this.earlyConfirm = this.actions.justPressed('confirm');
      }
      return;
    }
    const confirm = this.earlyConfirm || this.actions.justPressed('confirm') || this.tapped(stage);
    this.earlyConfirm = false;
    switch (stage.kind) {
      case 'message':
        if (stage.holdMs !== undefined) stage.holdMs -= delta;
        if (confirm && (stage.holdMs ?? 0) <= 0) {
          playSfx(this, 'page');
          stage.next();
        }
        return;
      case 'team':
        this.stepTeam(stage, confirm);
        return;
      case 'ask':
        this.stepAnswer(stage, confirm);
        return;
      case 'menu': {
        this.moveCursor(stage);
        if (stage.open !== null && this.turnsBack()) {
          playSfx(this, 'cancel');
          this.toMenu();
          return;
        }
        const entry = this.chosenNow(stage);
        if (!confirm || entry === undefined) return;
        playSfx(this, 'confirm');
        if (entry.kind === 'family') {
          // Chosen again, an open one closes.
          this.toMenu(entry.index === stage.open ? null : entry.index);
          return;
        }
        if (entry.kind === 'switch') {
          // The rest of the team down: nobody to call, and the turn is not lost.
          if (this.anyReady()) this.openTeam(false);
          else {
            const line: Line = (t) => t.t('battle.team.nobody');
            this.stage = { kind: 'message', lines: [line], next: () => this.toMenu(this.opened) };
          }
          return;
        }
        if (entry.kind === 'order') {
          this.giveOrder();
          return;
        }
        if (entry.kind === 'spell') {
          const { care } = this;
          if (care !== null && this.waitsFirst(care, entry.method)) this.refuse(care.notYet);
          else if (care?.calms === entry.method) this.stage = this.castStage(entry.method);
          else if (entry.method === 'heal') this.stage = this.healStage();
          else if (entry.method === 'shield') this.stage = this.shieldStage();
          else if (entry.method === 'slow') this.stage = this.slowStage();
          else if (this.battle.mayCast) this.stage = this.castStage(entry.method);
          else this.forbidCast();
          return;
        }
        if (this.care !== null) {
          this.refuse(this.care.struck);
          return;
        }
        if (this.battle.disobeys()) {
          const { name } = this.battle.player.species;
          playSfx(this, 'cancel');
          this.stage = {
            kind: 'message',
            lines: [(t) => t.t('battle.disobeys', { name })],
            next: () => {
              this.foeStrikes();
            },
          };
          return;
        }
        const attack = this.battle.choose(entry.index);
        this.stage = {
          kind: 'attack',
          // Drawn once here; the slide that shows the bar keeps it (#116).
          run: new GestureRun(
            rollGesture(
              attack.gesture,
              this.tune(attack, 'player'),
              Math.random,
              COMBAT_RULES.holdBarSpan,
            ),
            {
              startMs: this.now,
              heldAtStart: this.actions.isDown('confirm'),
            },
          ),
          lingerMs: 0,
        };
        return;
      }
      case 'attack':
      case 'cast':
      case 'parry': {
        const result = stage.run.update(this.now, this.actions.edges('confirm'));
        if (result !== null) stage.lingerMs += delta;
        if (stage.kind === 'parry') this.lunge(stage.run, stage.lingerMs);
        if (result === null) return;
        if (stage.kind !== 'cast') this.strike(stage.kind, stage.lingerMs - delta, stage.lingerMs);
        if (stage.lingerMs < GESTURE_PAUSE_MS) return;
        if (stage.kind === 'attack') this.afterHit(this.battle.resolveAttack(result));
        else if (stage.kind === 'cast') {
          const { method } = stage;
          if (this.care?.calms === method) {
            this.afterCare(this.care, method, result);
            return;
          }
          if (method === 'heal') {
            this.afterHeal(result);
            return;
          }
          if (method === 'shield') {
            this.afterShield(result);
            return;
          }
          if (method === 'slow') {
            this.battle.slow(result);
            this.cared('slow', result, slowLines(SPELLS.slow, result === 'success'));
            return;
          }
          const cast = this.battle.cast(method, result);
          const landed = result === 'success';
          this.soundCast(cast, landed);
          this.casting = { look: { method: cast.method, landed, held: cast.held }, ms: 0 };
          this.afterCast(cast);
        } else this.afterHit(this.battle.resolveDefense(result));
      }
    }
  }

  /**
   * A finger on an attack, a spell or one of the team takes it, on a message goes
   * on (#486); so does a click, and the mouse over one puts the cursor there (#534).
   * Never a gesture: those are the button's, whose press is dated.
   */
  private tapped(stage: Stage): boolean {
    const { band } = this.layout;
    if (stage.kind === 'message') return aimOn(this, this.screen, [band])?.takes === true;
    if (stage.kind === 'team') {
      const mate = aimOn(this, this.screen, this.mates());
      if (mate === null) return false;
      if (mate.at !== stage.cursor && !mate.takes) playSfx(this, 'menuMove');
      stage.cursor = mate.at;
      return mate.takes;
    }
    if (stage.kind === 'ask') {
      const answer = aimOn(this, this.screen, this.layout.answers);
      if (answer === null) return false;
      if (answer.at !== stage.cursor && !answer.takes) playSfx(this, 'menuMove');
      stage.cursor = answer.at;
      return answer.takes;
    }
    if (stage.kind !== 'menu') return false;
    const aim = aimOn(this, this.screen, this.menuBoxes(stage));
    if (aim === null) return false;
    const at = stage.open !== null ? this.sideCursor : this.cursor;
    if (aim.at !== at && !aim.takes) playSfx(this, 'menuMove');
    this.moveTo(stage, aim.at);
    return aim.takes;
  }

  /** To the attacks, or to what the family `open` holds. */
  private toMenu(open: number | null = null): void {
    this.stage = { kind: 'menu', open };
    this.opened = open;
    if (open !== null) {
      this.cursor = this.attackCount + open;
      this.sideCursor = this.lastIn[open] ?? 0;
    }
    this.relayout();
  }

  private get attackCount(): number {
    return this.battle.playerAttacks.length;
  }

  /** The families, one that holds a single thing being that thing. */
  private tabs(): MenuEntry[] {
    return this.families.map(({ items: [only, ...others] }, index) =>
      only !== undefined && others.length === 0 ? only : { kind: 'family', index },
    );
  }

  /** What the menu offers: the attacks, or what the open family holds; then the families. */
  private entries({ open }: MenuStage): readonly MenuEntry[] {
    const attacks = this.battle.playerAttacks.map((def, index): MenuEntry => ({
      kind: 'attack',
      index,
      def,
    }));
    return [...(open === null ? attacks : (this.families[open]?.items ?? [])), ...this.tabs()];
  }

  /** What the cursor of the menu is on. */
  private chosenNow(stage: MenuStage): MenuEntry | undefined {
    return this.entries(stage)[stage.open === null ? this.cursor : this.sideCursor];
  }

  /** Where each entry of the menu is. */
  private menuBoxes({ open }: MenuStage): readonly UiRect[] {
    const { attacks, families, pages } = this.layout;
    const first = open === null ? attacks : (pages[open] ?? []).map(({ rect }) => rect);
    return [...first, ...families.map(({ rect }) => rect)];
  }

  private moveTo({ open }: MenuStage, at: number): void {
    if (open === null) {
      this.cursor = at;
      return;
    }
    this.sideCursor = at;
    if (at < (this.families[open]?.items.length ?? 0)) this.lastIn[open] = at;
  }

  /** Where each of the team is, when one is picked. */
  private mates(): readonly UiRect[] {
    return this.layout.mates.slice(0, this.battle.team.length);
  }

  /** From one entry of the menu to the next. */
  private moveCursor(stage: MenuStage): void {
    const at = stage.open !== null ? this.sideCursor : this.cursor;
    this.moveTo(stage, this.stepped(at, this.menuBoxes(stage)));
  }

  /** Cancel, or the cross of the band: back to what was there before. */
  private turnsBack(): boolean {
    return this.actions.justPressed('cancel') || crossed(this, this.screen, this.layout.band);
  }

  /** Where this frame's arrows lead from `at`, heard even when they cancel out. */
  private stepped(at: number, boxes: readonly UiRect[]): number {
    // One step per press: a slow frame may hold several (#107).
    let moved = false;
    let to = at;
    for (const move of gridMoves(this.actions)) {
      const next = stepInMenu(to, move, boxes);
      if (next !== to) moved = true;
      to = next;
    }
    if (moved) playSfx(this, 'menuMove');
    return to;
  }

  /** True if another of the team may come out now. */
  private anyReady(): boolean {
    return this.battle.team.some((_, i) => this.battle.maySwitchTo(i));
  }

  /**
   * Who comes out next (#159), the team in the grid. By choice, the cursor
   * starts on the first that may come out; once one is down, too, unless a
   * single one still stands: it comes out at once.
   */
  private openTeam(forced: boolean): void {
    const ready = this.battle.team.flatMap((_, i) => (this.battle.maySwitchTo(i) ? [i] : []));
    const [first] = ready;
    if (first === undefined) throw new Error('Nobody of the team may come out');
    if (forced && ready.length === 1) {
      this.sendIn(first);
      return;
    }
    this.stage = { kind: 'team', forced, cursor: first };
    this.relayout();
  }

  private moveTeamCursor(stage: Extract<Stage, { kind: 'team' }>): void {
    stage.cursor = this.stepped(stage.cursor, this.mates());
  }

  /** The team grid: back to the menu, unless one is down; or the chosen one comes out. */
  private stepTeam(stage: Extract<Stage, { kind: 'team' }>, confirm: boolean): void {
    this.moveTeamCursor(stage);
    if (!stage.forced && this.turnsBack()) {
      playSfx(this, 'cancel');
      this.toMenu(this.opened);
      return;
    }
    if (!confirm) return;
    playSfx(this, 'confirm');
    const mate = this.battle.team[stage.cursor];
    if (mate === undefined) return;
    if (!this.battle.maySwitchTo(stage.cursor)) {
      // Said, then back to the same grid: the press was heard.
      const name = mate.species.name;
      const key = mate.hp === 0 ? 'battle.team.down' : 'battle.team.alreadyOut';
      this.stage = {
        kind: 'message',
        lines: [(t) => t.t(key, { name })],
        next: () => {
          this.stage = { ...stage };
          this.relayout();
        },
      };
      return;
    }
    if (stage.forced) {
      this.sendIn(stage.cursor);
      return;
    }
    const from = this.battle.player.species.name;
    const out = this.showOut(this.battle.switchTo(stage.cursor));
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t('battle.team.switch', { back: from, name: out })],
      // Calling another in costs the turn: the foe strikes the newcomer.
      next: () => {
        this.foeStrikes();
      },
    };
  }

  /** She who asks is across. */
  private get asked(): boolean {
    return this.start.kind === 'asked';
  }

  /** What the player may answer now: the truth first. */
  private answersNow(): readonly [string, string] {
    const question = this.questionNow();
    return [truthOf(question, progressOf(this).endingOf('year6')), question.spare];
  }

  private questionNow(): Question {
    const question = QUESTIONS[this.battle.question];
    if (question === undefined) throw new Error(`No question #${this.battle.question}`);
    return question;
  }

  /** She stops, and asks. */
  private ask(): void {
    const { asks } = this.questionNow();
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t(asks)],
      next: () => {
        this.stage = { kind: 'ask', cursor: 0 };
        this.relayout();
      },
    };
  }

  /** The answer is given, she hears it, and strikes. */
  private stepAnswer(stage: Extract<Stage, { kind: 'ask' }>, confirm: boolean): void {
    if (gridMoves(this.actions).filter((move) => move === 'up' || move === 'down').length % 2) {
      stage.cursor = 1 - stage.cursor;
      playSfx(this, 'menuMove');
    }
    if (!confirm) return;
    playSfx(this, 'confirm');
    const truth = stage.cursor === 0;
    const { toldTrue, spared } = this.questionNow();
    this.battle.answer(truth);
    this.strikesAfter((t) => t.t(truth ? toldTrue : spared));
  }

  /** What she says or does, then her blow. */
  private strikesAfter(line: Line): void {
    this.stage = {
      kind: 'message',
      lines: [line],
      next: () => {
        this.foeStrikes();
      },
    };
  }

  /** The creature out is down: the chosen one comes out, and the player chooses. */
  private sendIn(index: number): void {
    const name = this.showOut(this.battle.sendIn(index));
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t('battle.team.sendIn', { name })],
      next: () => this.toMenu(),
    };
  }

  /** Shows the creature now out: its sprite, its card, its attacks. Returns its name. */
  private showOut(out: Fighter): string {
    this.shownHp.player = out.hp;
    // Stops a hit's fade and shake too, wherever they are: the newcomer stands on its own spot.
    this.tweens.killTweensOf(this.playerSprite);
    this.shakes.get(this.playerSprite)?.tween.stop();
    this.shakes.delete(this.playerSprite);
    this.dress(this.playerSprite, out, FRAME_BACK).setPosition(
      this.homes.player.x,
      this.homes.player.y,
    );
    this.tweens.add({ targets: this.playerSprite, alpha: { from: 0, to: 1 }, duration: 300 });
    this.cursor = 0;
    return out.species.name;
  }

  /**
   * The school forbids this capture (GAME_DESIGN.md §3.2): the message says why,
   * then back to the menu. No spell is cast, the turn is not lost.
   */
  private forbidCast(): void {
    const { foeRank, year } = this.battle;
    if (foeRank === null) throw new Error('No capture spell in a duel');
    const line = forbiddenLine(this.battle.foe.species.name, foeRank, year);
    this.stage = { kind: 'message', lines: [line], next: () => this.toMenu(this.opened) };
  }

  /**
   * A capture spell's gesture, before it takes effect (#58): it varies with
   * the spell, its speed with the creature aimed at.
   */
  private castStage(method: BattleSpell): GestureStage {
    const { gesture, variance } = SPELLS[method];
    const tune = {
      variance,
      tempo: this.battle.foe.species.tempo,
      slowness: this.battle.slowness,
    };
    return {
      kind: 'cast',
      method,
      // Drawn once here; the slide that shows the bar keeps it (#116).
      run: new GestureRun(rollGesture(gesture, tune, Math.random, COMBAT_RULES.holdBarSpan), {
        startMs: this.now,
        heldAtStart: this.actions.isDown('confirm'),
      }),
      lingerMs: 0,
    };
  }

  /** An exam where the creature is cared for (#423), or null. */
  private get care(): ExamCare | null {
    const { start } = this;
    const def: ExamDef | null = start.kind === 'exam' ? EXAMS[start.exam] : null;
    return def?.care ?? null;
  }

  /** The guard comes first, and the spell is another one. */
  private waitsFirst({ first, calms }: ExamCare, method: BattleSpell): boolean {
    return first !== undefined && method === calms && this.battle.mayShield;
  }

  /** What the exam does not allow, or not yet: the turn is not lost. */
  private refuse(key = 'battle.shield.spent'): void {
    const { name } = this.battle.foe.species;
    playSfx(this, 'cancel');
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t(key, { name })],
      next: () => this.toMenu(this.opened),
    };
  }

  /** The spell that calms the creature across: whole again and at ease, the exam is passed. */
  private afterCare(care: ExamCare, method: 'heal' | 'tame', result: GestureResult): void {
    const { name } = this.battle.foe.species;
    const spell = SPELLS[method];
    const cast = this.battle.cast('tame', result);
    const landed = result === 'success';
    if (method === 'heal') playSfx(this, 'heal', landed ? 1 : SFX_RULES.missedVolume);
    else this.soundCast(cast, landed);
    // Itawari falls on whoever is cared for: across, here.
    this.casting = { look: { method: 'tame', landed, held: true }, ms: 0 };
    const over = this.battle.phase === 'soothed';
    this.place();
    this.stage = {
      kind: 'message',
      lines: [
        (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
        (t) => t.t(over ? care.calm : care.calmer, { name }),
      ],
      next: () => {
        if (over) this.finish('soothed');
        else this.foeStrikes();
      },
    };
  }

  /** Itawari's gesture, or why it is not cast now: the turn is not lost then. */
  private healStage(): Stage {
    const why = this.battle.noHeal;
    if (why === null) return this.castStage('heal');
    const line = noHealLine(why, this.battle.player.species.name);
    return { kind: 'message', lines: [line], next: () => this.toMenu(this.opened) };
  }

  /** The creature out gets HP back, and the foe answers. */
  private afterHeal(result: GestureResult): void {
    const hp = this.battle.heal(result);
    this.cared('heal', result, healLines(SPELLS.heal, this.battle.player.species.name, hp));
  }

  /** Kabai's gesture, or that it was cast already: the turn is not lost then. */
  private shieldStage(): Stage {
    if (this.battle.mayShield) return this.castStage('shield');
    const line: Line = (t) => t.t('battle.shield.spent');
    return { kind: 'message', lines: [line], next: () => this.toMenu(this.opened) };
  }

  /** Yodomi's gesture, or that it was cast already: the turn is not lost then. */
  private slowStage(): Stage {
    if (this.battle.maySlow) return this.castStage('slow');
    const line: Line = (t) => t.t('battle.slow.spent');
    return { kind: 'message', lines: [line], next: () => this.toMenu(this.opened) };
  }

  /** Whoever is out stands guard, and the foe strikes it. */
  private afterShield(result: GestureResult): void {
    this.battle.shield(result);
    const { name } = this.battle.player.species;
    this.cared('shield', result, shieldLines(SPELLS.shield, name, result === 'success'));
  }

  /** A spell cast on one's own side is seen, heard and told; then the foe strikes. */
  private cared(method: CareSpell, result: GestureResult, lines: readonly Line[]): void {
    const landed = result === 'success';
    playSfx(this, method, landed ? 1 : SFX_RULES.missedVolume);
    this.casting = { look: { method, landed, held: true }, ms: 0 };
    this.stage = {
      kind: 'message',
      lines,
      next: () => {
        this.foeStrikes();
      },
    };
  }

  /** The effect of the spell just cast, over the fight that goes on. */
  private drawSpell(delta: number): void {
    const { casting, homes } = this;
    if (casting === null) {
      // The guard and the still water stay in sight as long as they last.
      const slowed = this.battle.slowness > 1;
      paintDabs(this.spellBehind, slowed ? stillDabs(this.now, homes.foe) : []);
      paintDabs(this.spellFront, this.battle.guarded ? guardDabs(this.now, homes.player) : []);
      return;
    }
    const frame = spellFrame(casting.look, casting.ms, homes.player, homes.foe);
    paintDabs(this.spellBehind, frame?.behind ?? []);
    paintDabs(this.spellFront, frame?.front ?? []);
    casting.ms += delta;
    if (frame === null) this.casting = null;
  }

  /** What a capture spell did, by ear: the bond opens, the seal closes, or it slips off. */
  private soundCast(cast: Cast, landed: boolean): void {
    const { phase } = this.battle;
    const over = phase === 'captured' || phase === 'soothed' || phase === 'repelled';
    if (cast.method === 'bind') playSfx(this, cast.held ? 'bound' : 'bindFails');
    else if (over) playSfx(this, 'tamed');
    else playSfx(this, 'tame', landed ? 1 : SFX_RULES.missedVolume);
  }

  /** Shows what a capture spell did, then the wild creature's answer or the end of the fight. */
  private afterCast(cast: Cast): void {
    const { start } = this;
    const bond = this.battle.bond;
    const examiner = start.kind === 'exam' ? EXAMS[start.exam].examiner : undefined;
    const foeName = this.battle.foe.species.name;
    const lines = castLines(cast, bond !== null, SPELLS[cast.method], foeName, examiner);
    // The trust row shows from the first taming on: the card grows.
    this.place();
    if (bond !== null) {
      // An exam is an exercise: the examiner takes the creature back, the morale stays (docs/story.md).
      const kept = keepsBond(start.kind) ? progressOf(this).record(bond) : null;
      this.foeLeaves(bond.method === 'bind' ? 'sealed' : 'freed');
      const done = (): void => this.finish('captured');
      if (kept === null) {
        this.stage = { kind: 'message', lines, next: done, holdMs: FOE_LEAVES_MS };
        return;
      }
      // Then where it goes: with the player, or to the walled garden (§5.4).
      const where = kept ? 'battle.joinsTeam' : 'battle.goesToGarden';
      const line: Line = (t) => t.t(where, { name: foeName });
      this.stage = {
        kind: 'message',
        holdMs: FOE_LEAVES_MS,
        lines,
        next: () => {
          this.stage = { kind: 'message', lines: [line], next: done };
        },
      };
      return;
    }
    this.stage = {
      kind: 'message',
      lines,
      next: () => {
        this.foeStrikes();
      },
    };
  }

  /** A spell ends the fight: once its star is drawn, the creature goes in light, or into the seal. */
  private foeLeaves(how: 'freed' | 'sealed'): void {
    if (how === 'sealed') this.foeSprite.setTint(BOUND_TINT);
    this.time.delayedCall(SPELL_PEAK_MS, () => {
      playEffect(this.overSprite, how, { at: this.feet('foe') });
      this.tweens.add({ targets: this.foeSprite, alpha: 0, duration: FOE_FADE_MS });
    });
  }

  /** The foe's blow comes, and the player parries: unless it knows them, and looks first. */
  private foeStrikes(): void {
    const how = this.battle.knows;
    if (how === null) {
      this.stage = { kind: 'parry', run: this.parryRun(), lingerMs: 0 };
      return;
    }
    const { name } = this.battle.foe.species;
    this.battle.recognise();
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t(`battle.knows.${how}`, { name })],
      next: () => (how === 'tame' ? this.toMenu() : this.foeStrikes()),
    };
  }

  /** The parry against the foe's attack: it varies with that attack and the foe (#116). */
  private parryRun(): GestureRun {
    const tune = this.tune(this.battle.foeAttack, 'foe');
    return new GestureRun(
      rollGesture(COMBAT_RULES.parryGesture, tune, Math.random, COMBAT_RULES.holdBarSpan),
      {
        startMs: this.now,
      },
    );
  }

  /** What makes a gesture vary: the attack, and the tempo of the creature throwing it. */
  private tune(attack: AttackDef, side: 'player' | 'foe'): GestureTune {
    const { species } = side === 'player' ? this.battle.player : this.battle.foe;
    return {
      variance: attack.variance,
      tempo: species.tempo,
      slowness: this.battle.slowness,
    };
  }

  /** The blow's effect starts in the pause after the gesture, so as to land as that pause ends. */
  private strike(stage: 'attack' | 'parry', beforeMs: number, nowMs: number): void {
    const mine = stage === 'attack';
    const attack = mine ? this.battle.playerAttack : this.battle.foeAttack;
    const id = ATTACK_IDS.get(attack);
    if (id === undefined) return;
    const startMs = GESTURE_PAUSE_MS - ATTACK_EFFECTS[id].hitMs;
    if (beforeMs >= startMs || nowMs < startMs) return;
    playEffect(this.blowSprite, id, { at: this.feet(mine ? 'foe' : 'player'), toLeft: !mine });
  }

  /** Where a creature touches the ground, in world pixels. */
  private feet(side: 'player' | 'foe'): { x: number; y: number } {
    const { x, y } = this.homes[side];
    return { x, y: y + CREATURE_SIZE / 2 - FEET_MARGIN };
  }

  /** The one bound to the post strikes, told to; the player's turn is not over. */
  private giveOrder(): void {
    const { name } = this.battle.watcher?.species ?? this.battle.player.species;
    if (this.battle.watcherSpent) {
      playSfx(this, 'cancel');
      this.stage = {
        kind: 'message',
        lines: [(t) => t.t('battle.vigil.spent', { name })],
        next: () => this.toMenu(this.opened),
      };
      return;
    }
    const hit = this.battle.order();
    this.watcherActs([(t) => t.t('battle.vigil.ordered', { name })], hit);
  }

  /** Whoever watches over the post stands where the team's own does, the time of a blow. */
  private watcherActs(lines: readonly Line[], hit: Hit): void {
    const { watcher, player, foe } = this.battle;
    if (watcher === null) return;
    this.foeSprite.setPosition(this.homes.foe.x, this.homes.foe.y);
    this.dress(this.playerSprite, watcher, FRAME_BACK);
    playSfx(this, 'shield');
    this.stage = {
      kind: 'message',
      lines,
      next: () => {
        const id = ATTACK_IDS.get(hit.attack);
        if (id !== undefined) playEffect(this.blowSprite, id, { at: this.feet('foe') });
        this.shake(this.foeSprite);
        playSfx(this, 'hitStrong');
        const said = hitLines(hit, watcher.species.name, foe.species.name);
        this.stage = {
          kind: 'message',
          // It has no gesture, landed or missed: the attack, then what it did.
          lines: said.filter((_, i) => i !== 1),
          next: () => {
            this.dress(this.playerSprite, player, FRAME_BACK);
            this.afterMessage(foe);
          },
        };
      },
    };
  }

  /** Shows what a hit did, then moves on to the next phase of the fight. */
  private afterHit(hit: Hit): void {
    if (hit.answered !== undefined) {
      const { watcher, player } = this.battle;
      const name = watcher?.species.name ?? '';
      const friend = player.species.name;
      this.watcherActs([(t) => t.t('battle.vigil.comes', { name, friend })], hit.answered);
      return;
    }
    const target = hit.target === 'foe' ? this.battle.foe : this.battle.player;
    const sprite = hit.target === 'foe' ? this.foeSprite : this.playerSprite;
    this.foeSprite.setPosition(this.homes.foe.x, this.homes.foe.y);
    this.shake(sprite);
    if (hit.parried || hit.amplified) {
      const play = { at: this.feet(hit.target), toLeft: hit.attacker === 'foe' };
      playEffect(this.overSprite, hit.parried ? 'parried' : 'strong', play);
    }
    if (hit.parried) playSfx(this, 'parry');
    if (hit.attacker === 'player') playSfx(this, hit.amplified ? 'hitStrong' : 'hit');
    else playSfx(this, 'hurt', hit.parried ? SFX_RULES.missedVolume : 1);
    const attacker = hit.attacker === 'foe' ? this.battle.foe : this.battle.player;
    const lines = hitLines(hit, attacker.species.name, target.species.name);
    this.stage = { kind: 'message', lines, next: () => this.afterMessage(target) };
  }

  /** After a hit's message: the next gesture, the next of a team, or the end of the fight. */
  private afterMessage(target: Fighter): void {
    const phase = this.battle.phase;
    const { start } = this;
    if (phase === 'won' || phase === 'lost' || phase === 'next' || phase === 'down') {
      playSfx(this, 'faint');
    }
    const name = target.species.name;
    if (phase === 'yielded') {
      this.stage = {
        kind: 'message',
        lines: [(t) => t.t(this.asked ? 'machiyoi.yields' : 'battle.climax.yields', { name })],
        next: () => this.finish('yielded'),
      };
    } else if (phase === 'fled') {
      // The wild creature runs off the screen: it hides somewhere else in the zone.
      this.tweens.add({
        targets: this.foeSprite,
        x: this.foeSprite.x + CREATURE_SIZE * 2,
        alpha: 0,
        duration: 400,
      });
      const line: Line = (t) => t.t('battle.fled', { name });
      this.stage = { kind: 'message', lines: [line], next: () => this.finish('fled') };
    } else if (phase === 'won' || phase === 'lost') {
      const down = phase === 'won' ? this.foeSprite : this.playerSprite;
      this.tweens.add({ targets: down, alpha: 0, duration: 300 });
      let line: Line = (t) => t.t('battle.lost', { name });
      if (phase === 'won' && start.kind === 'duel') {
        // Kept before the world hears of it: the auto-save on the fight's end records it.
        const progress = progressOf(this);
        if (!progress.hasWon(start.duel)) progress.winDuel(start.duel);
        const rival = DUELS[start.duel].name;
        line = (t) => t.t('battle.duel.won', { name, rival: t.t(rival) });
      }
      this.stage = { kind: 'message', lines: [line], next: () => this.finish(phase) };
    } else if (phase === 'next' && start.kind === 'duel') {
      this.tweens.add({ targets: this.foeSprite, alpha: 0, duration: 300 });
      this.stage = {
        kind: 'message',
        lines: [(t) => t.t('battle.duel.down', { name })],
        next: () => this.sendNext(start.duel),
      };
    } else if (phase === 'down') {
      // Another of the team must come out: no turn is lost for it.
      this.tweens.add({ targets: this.playerSprite, alpha: 0, duration: 300 });
      this.stage = {
        kind: 'message',
        lines: [(t) => t.t('battle.team.down', { name })],
        next: () => this.openTeam(true),
      };
    } else if (phase === 'ask') {
      this.ask();
    } else if (this.battle.tells) {
      this.strikesAfter((t) => t.t(TELLS));
    } else if (phase === 'defend') {
      this.foeStrikes();
    } else {
      this.toMenu();
    }
  }

  /** The next of the duel's team steps in, at full HP; then the player chooses. */
  private sendNext(duel: DuelId): void {
    const next = this.battle.nextFoe();
    this.shownHp.foe = next.hp;
    this.dress(this.foeSprite, next, FRAME_FRONT);
    // Stops a hit's shake too, wherever it is: the newcomer stands on its own spot.
    this.tweens.killTweensOf(this.foeSprite);
    this.foeSprite.setPosition(this.homes.foe.x, this.homes.foe.y);
    this.tweens.add({ targets: this.foeSprite, alpha: { from: 0, to: 1 }, duration: 300 });
    this.stage = {
      kind: 'message',
      lines: [this.sendsLine(duel, next.species.name)],
      next: () => this.banter(duel, this.battle.foeIndex),
    };
  }

  /** What the challenger says of the one that just came in, if anything; then the player chooses. */
  private banter(duel: DuelId, index: number): void {
    const { banter, name }: DuelDef = DUELS[duel];
    const says = banter?.[this.leaning][index];
    if (says === undefined) {
      this.toMenu();
      return;
    }
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t('battle.duel.says', { rival: t.t(name), words: t.t(says) })],
      next: () => this.toMenu(),
    };
  }

  /** « Ren's shiki fights beside yours », for this fight only. */
  private lentLine({ duel, species }: { duel: DuelId; species: SpeciesId }): Line {
    const { name } = SPECIES[species];
    const key = this.start.kind === 'duel' ? 'battle.duel.ally' : 'battle.climax.ally';
    return (t) => t.t(key, { friend: t.t(DUELS[duel].name), name });
  }

  /** « The rival sends out his creature »: the duel's challenger in the current language. */
  private sendsLine(duel: DuelId, name: string): Line {
    const rival = DUELS[duel].name;
    return (t) => t.t('battle.duel.sends', { rival: t.t(rival), name });
  }

  /**
   * What a wild creature keeps of the fight (#115), before the world hears of
   * it: the auto-save on the fight's end records it. A captured one leaves the
   * map for good (#174); a fled one hides elsewhere, low on HP; after a loss it keeps its HP.
   */
  private keepWild(outcome: BattleEnd['outcome']): void {
    const { start } = this;
    if (start.kind !== 'wild' || outcome === 'yielded') return;
    const { wild } = start;
    const fought = { ...wild, maxHp: SPECIES[wild.species].hp, hp: this.battle.foe.hp };
    keepAfterFight(progressOf(this).wilds, outcome, fought, WILD_RULES);
  }

  /** Fades to black, then hands the world its outcome. */
  private finish(outcome: BattleEnd['outcome']): void {
    this.keepWild(outcome);
    this.fading = true;
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const method = this.battle.bond?.method;
      const end: BattleEnd = {
        outcome,
        watched: this.battle.watcherSpent,
        ...(method === undefined ? {} : { method }),
      };
      this.scene.resume(WORLD_SCENE, end);
      emitBattleEnd(this.game, end);
      this.scene.stop();
    });
    for (const camera of this.cameras.cameras) camera.fade(FADE_MS, 0, 0, 0, true);
  }

  /**
   * The wild creature closes in as its hit draws near: the parry cue.
   * Once the parry is judged, it keeps going (time spent lingering) to its full reach.
   */
  private lunge(run: GestureRun, lingerMs: number): void {
    const def = run.def;
    if (def.kind !== 'tap') return;
    const k = Math.min(1, (run.elapsedMs + lingerMs) / def.targetMs);
    const { foe, lunge } = this.homes;
    this.foeSprite.setPosition(
      snapToArt(foe.x + (lunge.x - foe.x) * k),
      snapToArt(foe.y + (lunge.y - foe.y) * k),
    );
  }

  private shake(sprite: Phaser.GameObjects.Sprite): void {
    if (wantsStill()) return;
    // A shake still running is cut short: the new one shakes around the same rest x.
    const running = this.shakes.get(sprite);
    if (running !== undefined) {
      running.tween.stop();
      sprite.setX(running.rest);
    }
    // On whole world pixels: a scaled sprite is not rounded by the renderer.
    const rest = sprite.x;
    const tween = this.tweens.addCounter({
      from: 0,
      to: 6,
      duration: 40,
      yoyo: true,
      repeat: 2,
      onUpdate: (counter) => sprite.setX(rest + snapToArt(counter.getValue() ?? 0)),
      onComplete: () => {
        sprite.setX(rest);
        this.shakes.delete(sprite);
      },
    });
    this.shakes.set(sprite, { tween, rest });
  }

  private drainHp(delta: number): void {
    const step = (HP_PER_SECOND * delta) / 1000;
    for (const side of ['player', 'foe'] as const) {
      const hp = this.battle[side].hp;
      this.shownHp[side] = Math.max(hp, this.shownHp[side] - step);
    }
  }

  /** All that `draw` shows, but for a gesture, which never stops: while it is the same, nothing is drawn again (#539). */
  private looksNow(): string {
    const { battle, stage, shownHp, texts } = this;
    const { foe, player, trust, trustGoal, active, foeIndex } = battle;
    return JSON.stringify([
      stage.kind,
      stage.kind === 'team' ? [stage.cursor, stage.forced] : null,
      stage.kind === 'menu' ? stage.open : null,
      stage.kind === 'ask' ? stage.cursor : null,
      stage.kind === 'message' ? joinLines(stage.lines, texts) : null,
      [this.cursor, this.sideCursor, this.bandHeight, texts.locale, pointingOf(this)],
      [shownHp, foe.hp, player.hp, trust, trustGoal, active, foeIndex],
      battle.team.map(({ hp }) => hp),
      [foe.species.name, player.species.name],
    ]);
  }

  /** Redraws the paper and sets every text in the current language, if anything changed. */
  private draw(): void {
    if (this.laidIn !== this.texts.locale) this.relayout();
    const { kind } = this.stage;
    const looks = kind === 'attack' || kind === 'cast' || kind === 'parry' ? '' : this.looksNow();
    const { drawn } = this;
    if (looks !== '' && drawn.looks === looks && drawn.layout === this.layout) return;
    this.drawn = { looks, layout: this.layout };
    const g = this.paper.clear();
    this.overFaces.clear();
    const t = this.texts;
    const { battle, layout } = this;
    this.drawCard(g, layout.wildCard, this.foeCard, battle.foe, this.shownHp.foe, false);
    this.drawCard(g, layout.playerCard, this.playerCard, battle.player, this.shownHp.player, true);

    drawPaper(g, layout.band, this.accent);
    drawOfudaColumn(g, layout.column, this.accent);

    const stage = this.stage;
    // While the band slides, it is empty paper: its content shows once it is in place.
    const settled = this.bandHeight === this.bandTarget();
    const open = stage.kind === 'menu' && stage.open !== null;
    const inCells = ['menu', 'team', 'ask'].includes(stage.kind) && !open;
    for (const cell of this.cells) setVisible(cell, settled && inCells);
    const inMenu = settled && stage.kind === 'menu';
    for (const name of this.familyNames) name.setVisible(inMenu);
    for (const { name, tag } of this.itemTexts) {
      name.setVisible(false);
      tag.setVisible(false);
    }
    for (const face of this.faces) face.setVisible(settled && stage.kind === 'team');
    this.nextFace?.setVisible(false);
    for (const row of this.rows) row.setVisible(settled);
    if (!settled) return;
    switch (stage.kind) {
      case 'message':
        this.showMessage(joinLines(stage.lines, t), layout.message);
        break;
      case 'menu':
        this.showMessage(this.menuLine(stage), layout.menuLine);
        if (stage.open === null) this.drawAttacks(g);
        else this.drawItems(g, stage.open);
        this.drawFamilies(g, stage);
        break;
      case 'team': {
        const name = this.battle.player.species.name;
        const prompt = stage.forced ? 'battle.team.chooseDown' : 'battle.team.choose';
        this.showMessage(t.t(prompt, { name }), layout.prompt);
        this.drawTeam(g, stage.cursor);
        break;
      }
      case 'ask':
        this.showMessage(t.t('machiyoi.answer'), layout.prompt);
        this.drawAnswers(g, stage.cursor);
        break;
      case 'attack':
      case 'cast':
      case 'parry': {
        // A landed gesture says so while its zone bursts (GAME_DESIGN.md §9.1).
        const landed = stage.run.result === 'success';
        const gesture = `battle.gesture.${stage.run.def.kind}`;
        const key = controlNameOf(this, t, 'confirm');
        const instruction =
          stage.kind === 'attack'
            ? t.t(landed ? 'battle.amplified' : gesture, { key })
            : stage.kind === 'cast'
              ? t.t(landed ? 'battle.strengthened' : gesture, { key })
              : t.t(landed ? 'battle.parried' : 'battle.parry', {
                  name: battle.foe.species.name,
                  key,
                });
        this.showMessage(instruction, layout.gesture.text);
        this.drawGesture(g, stage.run, stage.lingerMs);
      }
    }
  }

  /** The menu's line: the effectiveness of the attack under the cursor, what the spell does, or the question. */
  private menuLine(stage: MenuStage): string {
    const t = this.texts;
    const entry = this.chosenNow(stage);
    const foe = this.battle.foe.species;
    if (entry?.kind === 'attack') {
      const line = matchupLine(entry.def.name, this.matchup(entry.def), foe.name);
      if (line !== null) return line(t);
    }
    if (entry?.kind === 'spell') {
      const { care } = this;
      if (care?.notYet !== undefined && this.waitsFirst(care, entry.method)) {
        return t.t(care.notYet);
      }
      // In an exam of care, it is the creature faced that it soothes.
      if (care?.calms === entry.method) return t.t('battle.spell.calm', { name: foe.name });
      return spellLine(entry.method, this.battle)(t);
    }
    if (entry?.kind === 'switch') {
      return t.t('battle.team.line');
    }
    if (entry?.kind === 'family') {
      const { items = [] } = this.families[entry.index] ?? {};
      return `${items.map((item) => t.t(buttonName(item))).join(', ')}.`;
    }
    return t.t('battle.choose', { name: this.battle.player.species.name });
  }

  /** Where the wild creature's HP let it be bound, once the player knows how (#588). */
  private bindMark(): number | null {
    return this.methods.includes('bind') ? this.battle.bindAt : null;
  }

  private matchup(attack: AttackDef): Matchup {
    return matchupOf(attack.type, this.battle.foe.species.type, TYPE_CHART);
  }

  /** Wraps `text` in `area` and shows it, one line per row. */
  private showMessage(text: string, area: TextArea): void {
    const { font, size } = BATTLE_BAND.text;
    if (this.wrapped.text !== text || this.wrapped.width !== area.width) {
      const lines = wrapText(text, metricsOf(font), size, area.width);
      if (lines.length > area.maxLines) {
        // The overflow test guards the data; a text it does not know is shown whole, not cut.
        console.warn(`Battle message needs ${lines.length} lines, its area holds ${area.maxLines}`);
      }
      while (this.rows.length < lines.length) {
        // Made after the cameras split the scene: the world camera must not draw it too.
        const row = this.text(font, size).setResolution(this.screen.uiZoom);
        this.cameras.main.ignore(row);
        this.rows.push(row);
      }
      this.rows.forEach((row, i) => showText(row, lines[i] ?? ''));
      this.wrapped = { text, width: area.width };
    }
    this.rows.forEach((row, i) => {
      row.setPosition(
        area.x,
        area.y + i * area.lineHeight + Math.round((area.lineHeight - row.height) / 2),
      );
    });
  }

  /** What a cell holds, off its edges: closer to them in a low one. */
  private innerOf(cell: UiRect): { x: number; top: number; badge: number } {
    const { attack, badge, grid } = this.band;
    const room = Math.floor((cell.height - attack.lineHeight - badge.height) / 2);
    const pad = Math.min(grid.padY, room);
    return {
      x: cell.x + grid.padX,
      top: cell.y + pad,
      badge: cell.y + cell.height - pad - badge.height,
    };
  }

  /** The attacks; the cursor on the current one. */
  private drawAttacks(g: Phaser.GameObjects.Graphics): void {
    const t = this.texts;
    const { attacks } = this.layout;
    const B = this.band;
    const entries = this.entries({ kind: 'menu', open: null });
    this.cells.forEach((texts, i) => {
      const rect = attacks[i];
      const entry = entries[i];
      if (rect === undefined || entry?.kind !== 'attack') {
        setVisible(texts, false);
        return;
      }
      const chosen = this.cursor === i;
      if (chosen) drawChosen(g, rect);
      else frame(g, rect, WASHI_COLORS.ink, 1);
      const inner = this.innerOf(rect);
      showText(texts.name, t.t(entry.def.name));
      inkOf(texts.name, INK);
      texts.name.setPosition(inner.x, centred(inner.top, B.attack.lineHeight, texts.name));
      this.drawMatchupIcon(g, this.matchup(entry.def), rect, inner.top);

      const badgeY = inner.badge;
      const badgeEnd = drawBadge(
        g,
        texts.badge,
        B.badge,
        entry.def.type,
        this.texts,
        inner.x,
        badgeY,
      );
      showText(texts.tag, t.t(`battle.gestureTag.${entry.def.gesture.kind}`));
      texts.tag.setPosition(
        badgeEnd + B.gestureTag.gap,
        centred(badgeY, B.badge.height, texts.tag),
      );
      if (chosen) drawCursor(g, rect.x, rect.y + rect.height / 2, B.cursor, this.accent);
    });
  }

  /** False for what would do nothing now: a spell already cast, an order already given. */
  private readyNow(item: SideItem): boolean {
    if (item.kind === 'spell') return spellReady(item.method, this.battle);
    return item.kind === 'switch' || !this.battle.watcherSpent;
  }

  /** A cell and its drawing, greyed when it does nothing now; none where a creature shows. */
  private drawPicture(
    g: Phaser.GameObjects.Graphics,
    { rect, tile, beside }: PictureCell,
    action: Parameters<typeof drawActionIcon>[1] | null,
    chosen: boolean,
    ready: boolean,
  ): void {
    if (chosen) drawChosen(g, rect);
    g.fillStyle(WASHI_COLORS.rail, 1).fillRect(tile.x, tile.y, tile.width, tile.height);
    if (action !== null) drawActionIcon(g, action, tile, ready ? 1 : this.band.spells.greyed);
    g.fillStyle(WASHI_COLORS.ink, 1);
    if (beside) g.fillRect(tile.x + tile.width, rect.y, 1, rect.height);
    else g.fillRect(rect.x, tile.y + tile.height, rect.width, 1);
    frame(g, rect, WASHI_COLORS.ink, 1);
  }

  /** The families right of the attacks; the open one marked, its name on the accent. */
  private drawFamilies(g: Phaser.GameObjects.Graphics, stage: MenuStage): void {
    const { families, divider, attacks, pages } = this.layout;
    const { dash, cursor, families: style } = this.band;
    const first = stage.open === null ? attacks.length : (pages[stage.open] ?? []).length;
    const at = (stage.open === null ? this.cursor : this.sideCursor) - first;
    if (divider !== null) dottedLine(g, divider.x, divider.y, divider.height, false, dash);
    families.forEach((cell, i) => {
      const name = this.familyNames[i];
      const group = this.families[i];
      if (name === undefined || group === undefined) return;
      const { rect, text } = cell;
      const ready = group.items.some((item) => this.readyNow(item));
      const open = stage.open === i;
      // Whoever could come out stands for the team (#606).
      const mate = group.family === 'team' ? this.nextOut() : null;
      this.drawPicture(g, cell, mate === null ? familyIcon(group) : null, at === i, ready);
      if (mate !== null && this.nextFace !== null)
        this.showFace(this.nextFace.setVisible(true), cell.tile, mate, ready);
      showText(name, this.texts.t(familyName(group)));
      inkOf(name, open ? cssColor(this.accent.moon) : ready ? INK : STONE);
      if (open) {
        g.fillStyle(this.accent.color, 1);
        g.fillRect(text.x + 1, text.y + 1, text.width - 2, text.height - 2);
        if (divider !== null) this.drawTip(g, divider.x, rect.y + rect.height / 2, style.tip);
      }
      name.setPosition(
        text.x + Math.round((text.width - name.width) / 2),
        centred(text.y, text.height, name),
      );
      if (at === i)
        drawCursor(this.overFaces, rect.x, rect.y + rect.height / 2, cursor, this.accent);
    });
  }

  /** The first of the team that could come out, else the first beside the one fighting; null alone. */
  private nextOut(): number | null {
    const { team, player } = this.battle;
    const ready = team.findIndex((_, i) => this.battle.maySwitchTo(i));
    const next = ready >= 0 ? ready : team.findIndex((mate) => mate !== player);
    return next < 0 ? null : next;
  }

  /** What the open family holds: each its drawing, its name, and its gesture where there is room. */
  private drawItems(g: Phaser.GameObjects.Graphics, open: number): void {
    const t = this.texts;
    const B = this.band;
    if (pointingOf(this) !== 'keys') drawSeal(g, crossBox(this.layout.band), this.accent, 'cross');
    (this.layout.pages[open] ?? []).forEach((cell, i) => {
      const item = this.families[open]?.items[i];
      const texts = this.itemTexts[i];
      if (item === undefined || texts === undefined) return;
      const { rect, text, beside } = cell;
      const ready = this.readyNow(item);
      const chosen = i === this.sideCursor;
      this.drawPicture(g, cell, iconOf(item), chosen, ready);
      const { name, tag } = texts;
      showText(name.setVisible(true), t.t(buttonName(item)));
      inkOf(name, ready ? INK : STONE);
      const tagged = item.kind === 'spell' && beside;
      if (tagged) {
        showText(
          tag.setVisible(true),
          t.t(`battle.gestureTag.${SPELLS[item.method].gesture.kind}`),
        );
      }
      const left = text.x + B.grid.padX;
      if (!beside) {
        name.setPosition(
          text.x + Math.round((text.width - name.width) / 2),
          centred(text.y, text.height, name),
        );
      } else if (tagged && text.height >= 2 * B.attack.lineHeight) {
        const inner = this.innerOf(rect);
        name.setPosition(left, centred(inner.top, B.attack.lineHeight, name));
        tag.setPosition(left, centred(inner.badge, B.badge.height, tag));
      } else {
        name.setPosition(left, centred(text.y, text.height, name));
        tag.setPosition(
          text.x + text.width - B.grid.padX - tag.width,
          centred(text.y, text.height, tag),
        );
      }
      if (chosen) drawCursor(g, rect.x, rect.y + rect.height / 2, B.cursor, this.accent);
    });
  }

  /** A triangle of the accent pointing left, its middle on a line. */
  private drawTip(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number): void {
    const left = x - Math.floor(width / 2);
    g.fillStyle(this.accent.color, 1);
    g.fillTriangle(left + width, y - width, left + width, y + width, left, y);
  }

  /**
   * The team in the grid (#159): each one's name, type and HP. The one out
   * and those down are greyed: they cannot come out.
   */
  private drawAnswers(g: Phaser.GameObjects.Graphics, cursor: number): void {
    const B = this.band;
    for (const cell of this.cells) setVisible(cell, false);
    this.layout.answers.forEach((rect, i) => {
      const name = this.cells[i]?.name;
      const answer = this.answersNow()[i];
      if (name === undefined || answer === undefined) return;
      if (i === cursor) drawChosen(g, rect);
      else frame(g, rect, WASHI_COLORS.ink, 1);
      showText(name.setVisible(true), this.texts.t(answer));
      inkOf(name, INK);
      name.setPosition(rect.x + B.grid.padX, centred(rect.y, rect.height, name));
      if (i === cursor) drawCursor(g, rect.x, rect.y + rect.height / 2, B.cursor, this.accent);
    });
  }

  private drawTeam(g: Phaser.GameObjects.Graphics, cursor: number): void {
    const t = this.texts;
    const B = this.band;
    if (this.stage.kind === 'team' && !this.stage.forced && pointingOf(this) !== 'keys') {
      drawSeal(g, crossBox(this.layout.band), this.accent, 'cross');
    }
    this.layout.mates.forEach((rect, i) => {
      const texts = this.cells[i];
      if (texts === undefined) return;
      const mate = this.battle.team[i];
      if (mate === undefined) {
        dottedFrame(g, rect, B.dash);
        setVisible(texts, false);
        return;
      }
      const chosen = i === cursor;
      const ready = this.battle.maySwitchTo(i);
      if (chosen) drawChosen(g, rect);
      else frame(g, rect, ready ? WASHI_COLORS.ink : WASHI_COLORS.stone, 1);
      const face = this.drawFace(g, rect, i, ready);
      const text = { ...rect, x: face.x + face.width, width: rect.width - face.width - 1 };
      const inner = this.innerOf(text);
      showText(texts.name, mate.species.name);
      inkOf(texts.name, ready ? INK : STONE);
      texts.name.setPosition(inner.x, centred(inner.top, B.attack.lineHeight, texts.name));
      const badgeY = inner.badge;
      const badgeEnd = drawBadge(
        g,
        texts.badge,
        B.badge,
        mate.species.type,
        this.texts,
        inner.x,
        badgeY,
        B.face.named,
      );
      // The one out may be down: it is K.O. first, whoever it is.
      const state =
        mate.hp === 0
          ? t.t('battle.team.ko')
          : i === this.battle.active
            ? t.t('battle.team.out')
            : t.t('battle.hp', { hp: mate.hp, max: mate.maxHp });
      showText(texts.tag, state);
      texts.tag.setPosition(
        badgeEnd + B.gestureTag.gap,
        centred(badgeY, B.badge.height, texts.tag),
      );
      if (chosen)
        drawCursor(this.overFaces, rect.x, rect.y + rect.height / 2, B.cursor, this.accent);
    });
  }

  /** The creature of a cell of the team, on its tile: greyed when it cannot come out. */
  private drawFace(
    g: Phaser.GameObjects.Graphics,
    cell: UiRect,
    index: number,
    ready: boolean,
  ): UiRect {
    const tile = faceOf(cell, this.band);
    const line = ready ? WASHI_COLORS.ink : WASHI_COLORS.stone;
    g.fillStyle(WASHI_COLORS.rail, 1).fillRect(tile.x, tile.y, tile.width, tile.height);
    g.fillStyle(line, 1).fillRect(tile.x + tile.width, tile.y, 1, tile.height);
    const image = this.faces[index];
    if (image !== undefined) this.showFace(image, tile, index, ready);
    return tile;
  }

  /** As much of a creature of the team as `tile` holds. */
  private showFace(
    image: Phaser.GameObjects.Image,
    tile: UiRect,
    index: number,
    ready: boolean,
  ): void {
    const mate = this.battle.team[index];
    if (mate === undefined) return;
    const sheet = mate.species.sheet as SheetKey;
    const { x, y, shrunk = 1 } = TEAM_FACES[sheet] ?? SMALL_FACE;
    if (shrunk === 1) image.setTexture(sheet, SHEET_COLUMN.down);
    else image.setTexture(fighterArt(sheet).key, FRAME_FRONT);
    const size = shrunk === 1 ? sheetSize(sheet) : fighterArt(sheet).size;
    // What the tile holds of the frame: a tile may be wider than a small one.
    const width = tile.width * shrunk;
    const height = tile.height * shrunk;
    const from = { x: x - Math.floor(width / 2), y: y - Math.floor(height / 2) };
    const left = Math.max(0, from.x);
    const top = Math.max(0, from.y);
    image
      .setScale(1 / shrunk)
      .setCrop(
        left,
        top,
        Math.min(size, from.x + width) - left,
        Math.min(size, from.y + height) - top,
      )
      .setPosition(tile.x - from.x / shrunk, tile.y - from.y / shrunk)
      .setAlpha(ready ? 1 : FACE_GREYED);
  }

  /** The effectiveness icon at the right of a cell's name: nothing when neutral. */
  private drawMatchupIcon(
    g: Phaser.GameObjects.Graphics,
    matchup: Matchup,
    cell: UiRect,
    nameTop: number,
  ): void {
    if (matchup === 'neutral') return;
    const { icon, attack, grid } = this.band;
    const box = {
      x: cell.x + cell.width - grid.padX - icon.size,
      y: nameTop + Math.round((attack.lineHeight - icon.size) / 2),
      width: icon.size,
      height: icon.size,
    };
    const strong = matchup === 'strong';
    const mark = strong ? WASHI_COLORS.ink : WASHI_COLORS.stone;
    g.fillStyle(strong ? WASHI_COLORS.gold : WASHI_COLORS.rail, 1);
    g.fillRect(box.x, box.y, box.width, box.height);
    frame(g, box, mark, 1);
    const { width, height } = icon.triangle;
    const left = box.x + (box.width - width) / 2;
    const top = box.y + (box.height - height) / 2;
    g.fillStyle(mark, 1);
    if (strong)
      g.fillTriangle(left, top + height, left + width, top + height, left + width / 2, top);
    else g.fillTriangle(left, top, left + width, top, left + width / 2, top + height);
  }

  /** A creature's card: name, badge, HP bar with its red trail, and trust or HP numbers. */
  private drawCard(
    g: Phaser.GameObjects.Graphics,
    card: CardLayout,
    texts: CardTexts,
    fighter: Fighter,
    shownHp: number,
    player: boolean,
  ): void {
    const t = this.texts;
    const C = battleCardStyle(this.screen.ui);
    drawPaper(g, card.rect, this.accent, { seal: 'plain' });
    const { nameRow, hpRow, trustRow } = card;
    showText(texts.name, fighter.species.name);
    texts.name.setPosition(nameRow.x, centred(nameRow.y, nameRow.height, texts.name));
    const badgeX = nameRow.x + Math.ceil(texts.name.width) + C.nameGap;
    drawBadge(g, texts.badge, C.badge, fighter.species.type, this.texts, badgeX, nameRow.y);

    let barWidth = hpRow.width;
    if (player) {
      showText(texts.numbers, t.t('battle.hp', { hp: fighter.hp, max: fighter.maxHp }));
      const x = hpRow.x + hpRow.width - Math.ceil(texts.numbers.width);
      texts.numbers.setPosition(x, centred(hpRow.y, hpRow.height, texts.numbers));
      barWidth = x - C.hp.textGap - hpRow.x;
    }
    const bar = {
      x: hpRow.x,
      y: hpRow.y + Math.round((hpRow.height - C.hp.barHeight) / 2),
      width: barWidth,
      height: C.hp.barHeight,
    };
    g.fillStyle(WASHI_COLORS.ink, 1);
    g.fillRect(bar.x, bar.y, bar.width, bar.height);
    const inner = bar.width - 2;
    const fill = (share: number, color: number): void => {
      g.fillStyle(color, 1);
      g.fillRect(bar.x + 1, bar.y + 1, Math.round(inner * share), bar.height - 2);
    };
    fill(shownHp / fighter.maxHp, WASHI_COLORS.hpTrail);
    fill(fighter.hp / fighter.maxHp, WASHI_COLORS.hp);
    // Where a climax's creature gives in, or a wild one can be bound.
    const mark = this.battle.yieldsAt ?? this.bindMark();
    if (!player && mark !== null) {
      const x = bar.x + 1 + Math.round(inner * mark);
      g.fillStyle(WASHI_COLORS.ink, 1).fillRect(x - 1, bar.y - 3, 4, bar.height + 6);
      g.fillStyle(WASHI_COLORS.gold, 1).fillRect(x, bar.y - 2, 2, bar.height + 4);
    }

    texts.label.setVisible(trustRow !== null);
    if (player) return;
    texts.numbers.setVisible(trustRow !== null);
    if (trustRow === null) return;
    this.drawTrust(g, texts, trustRow);
  }

  /** « Confiance », the boxes of moon gold, and « 1/3 ». In an exam of care, one long gauge: every cast shows (#421). */
  private drawTrust(g: Phaser.GameObjects.Graphics, texts: CardTexts, row: UiRect): void {
    const { trust } = battleCardStyle(this.screen.ui);
    const { trust: value, trustGoal } = this.battle;
    const filled = trustBoxes(value, trustGoal, trust.boxes);
    const { isStory } = this.battle;
    const share = Math.min(1, value / trustGoal);
    showText(texts.label, this.texts.t(isStory ? 'capture.calmLabel' : 'capture.trustLabel'));
    texts.label.setPosition(row.x, centred(row.y, row.height, texts.label));
    let x = row.x + Math.ceil(texts.label.width) + trust.textGap;
    const y = row.y + Math.round((row.height - trust.box.height) / 2);
    const boxes = isStory ? 1 : trust.boxes;
    const width = isStory
      ? trust.boxes * (trust.box.width + trust.box.gap) - trust.box.gap
      : trust.box.width;
    for (let i = 0; i < boxes; i++) {
      const box = { x, y, width, height: trust.box.height };
      const full = isStory ? share : i < filled ? 1 : 0;
      g.fillStyle(WASHI_COLORS.rail, 1).fillRect(box.x, box.y, box.width, box.height);
      g.fillStyle(WASHI_COLORS.gold, 1).fillRect(box.x, box.y, box.width * full, box.height);
      frame(g, box, WASHI_COLORS.ink, 1);
      x += width + trust.box.gap;
    }
    showText(texts.numbers, isStory ? `${Math.floor(share * 100)}%` : `${filled}/${trust.boxes}`);
    texts.numbers.setPosition(
      x - trust.box.gap + trust.textGap,
      centred(row.y, row.height, texts.numbers),
    );
  }

  /**
   * The timing bar: a cream rail, the zone of the accent bordered in ink, and
   * an ink cursor (tap) or the hold so far. A landed gesture makes the zone
   * burst in moon gold, fading while the result lingers; a missed one does not.
   */
  private drawGesture(g: Phaser.GameObjects.Graphics, run: GestureRun, lingerMs: number): void {
    const bar = this.layout.gesture.bar;
    const B = this.band.gestureBar;
    g.fillStyle(WASHI_COLORS.rail, 1);
    g.fillRect(bar.x, bar.y, bar.width, bar.height);
    frame(g, bar, WASHI_COLORS.ink, 1);

    const def = run.def;
    // A rolled hold always has its bar; the fallback only guards an unrolled one.
    const span =
      def.kind === 'tap' ? def.durationMs : (def.barMs ?? def.maxMs * COMBAT_RULES.holdBarSpan);
    const from = def.kind === 'tap' ? def.targetMs - def.toleranceMs : def.minMs;
    const to = def.kind === 'tap' ? def.targetMs + def.toleranceMs : def.maxMs;
    const inner = { x: bar.x + 1, width: bar.width - 2 };
    const px = (ms: number): number =>
      inner.x + Math.round((inner.width * Math.min(ms, span)) / span);
    const zone = { x: px(from), y: bar.y, width: px(to) - px(from), height: bar.height };
    if (run.result === 'success') {
      const fade = 1 - Math.min(1, lingerMs / GESTURE_PAUSE_MS);
      const burst = B.burst;
      g.fillStyle(ACCENTS.light, B.burstAlpha * fade);
      g.fillRect(zone.x - burst, zone.y - burst, zone.width + 2 * burst, zone.height + 2 * burst);
      g.fillStyle(ACCENTS.light, 1);
    } else {
      g.fillStyle(this.accent.color, 1);
    }
    g.fillRect(zone.x, zone.y, zone.width, zone.height);
    frame(g, zone, WASHI_COLORS.ink, 1);

    g.fillStyle(WASHI_COLORS.ink, 1);
    const half = Math.floor(B.cursorWidth / 2);
    if (def.kind === 'tap') {
      const x = px(run.elapsedMs) - half;
      g.fillRect(x, bar.y - B.cursorOver, B.cursorWidth, bar.height + 2 * B.cursorOver);
    } else {
      const end = px(run.holdMs);
      g.fillRect(inner.x, bar.y + 6, end - inner.x, bar.height - 12);
      if (run.holdMs > 0) {
        g.fillRect(end - half, bar.y - B.cursorOver, B.cursorWidth, bar.height + 2 * B.cursorOver);
      }
    }
  }

  /** The ofuda of the one who bound the creature opposite, over it. */
  private ofuda(): Phaser.GameObjects.Graphics {
    const { ink, washi, vermilion } = P;
    return this.add
      .graphics()
      .fillStyle(hexNumber(ink))
      .fillRect(-5, -9, 10, 18)
      .fillStyle(hexNumber(washi[0]))
      .fillRect(-4, -8, 8, 16)
      .fillStyle(hexNumber(vermilion[1]))
      .fillRect(-1, -6, 2, 4)
      .fillRect(-1, 0, 2, 6);
  }

  private creature(fighter: Fighter, frameIndex: number): Phaser.GameObjects.Sprite {
    const sprite = this.add.sprite(0, 0, fighterArt(fighter.species.sheet).key);
    return this.dress(sprite, fighter, frameIndex);
  }

  /** Puts a fighter's drawing on a sprite, its feet where every fighter has theirs. */
  private dress(
    sprite: Phaser.GameObjects.Sprite,
    fighter: Pick<Fighter, 'species'>,
    frameIndex: number,
  ): Phaser.GameObjects.Sprite {
    const { key, size } = fighterArt(fighter.species.sheet);
    if (fighter.species.dark === true) sprite.setTint(DARK_TINT);
    else sprite.clearTint();
    return sprite.setTexture(key, frameIndex).setOrigin(0.5, 1 - CREATURE_SIZE / 2 / size);
  }

  /** What comes at the post tonight. */
  private assault(post: PostId): NightDef {
    const assault = assaultAt(post, progressOf(this));
    if (assault === null) throw new Error(`Nothing comes at the post "${post}"`);
    return assault;
  }

  private assailantAt(post: PostId): SpeciesDef {
    const progress = progressOf(this);
    const assault = this.assault(post);
    const helped = echoOf(assault, progress) !== null;
    return assailant(assault, this.teamIds.length, progress.vigil.lost, helped);
  }

  /** An interface text, kept sharp on resize. */
  private text(font: Parameters<typeof washiText>[1], size: number): Phaser.GameObjects.Text {
    const text = washiText(this, font, size, 1);
    this.uiTexts.push(text);
    return text;
  }

  private badgeTexts(style: BadgeStyle): BadgeTexts {
    return {
      kanji: this.text('title', style.kanjiSize),
      name: this.text('strong', style.nameSize).setColor(INK),
    };
  }

  /** The card of the creature out shows its HP numbers; the wild one's, its trust count. */
  private cardTexts(player: boolean): CardTexts {
    const C = BATTLE_CARD;
    const numbers = player ? C.hp.text : C.trust.text;
    return {
      name: this.text(C.name.font, C.name.size),
      badge: this.badgeTexts(C.badge),
      numbers: this.text(numbers.font, numbers.size),
      label: this.text(C.trust.text.font, C.trust.text.size),
    };
  }
}

/** Sets a text's colour; `setColor` redraws the text, so only when it changes. */
function inkOf(text: Phaser.GameObjects.Text, color: string): void {
  if (text.style.color !== color) text.setColor(color);
}

function setVisible(texts: CellTexts, visible: boolean): void {
  texts.name.setVisible(visible);
  texts.badge.kanji.setVisible(visible);
  texts.badge.name.setVisible(visible);
  texts.tag.setVisible(visible);
}

/** Both spells' own tuning, against one the player already soothed or repelled (data/combat/capture.ts). */
function metBefore(species: SpeciesId, progress: Progress): { rules?: StoryRules } {
  const met = MET_BEFORE[species];
  const climax = met === undefined ? undefined : climaxesOf(met.year)[0];
  const ending = climax === undefined ? null : progress.endingOf(climax);
  return met === undefined || ending === null ? {} : { rules: met.rules[ending] };
}

/** A wild species' danger rank. A house species is never met wild: a data error. */
function rankOf(id: SpeciesId): Rank {
  const { origin } = SPECIES[id];
  if (origin.kind !== 'wild') throw new Error(`${id} is a house species, never met wild`);
  return origin.rank;
}
