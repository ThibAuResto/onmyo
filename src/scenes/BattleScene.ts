import Phaser from 'phaser';
import { SHEETS } from '../../data/characters';
import { CAPTURE_RULES, SPELLS } from '../../data/combat/capture';
import {
  ATTACKS,
  COMBAT_RULES,
  FAMILIAR,
  SPECIES,
  type SpeciesId,
} from '../../data/combat/creatures';
import { TYPE_CHART, TYPES, type TypeId } from '../../data/combat/types';
import { Battle, type Cast, type Fighter, type Hit } from '../core/combat/Battle';
import { GestureRun } from '../core/combat/GestureRun';
import type { AttackDef, CaptureMethod, GestureDef } from '../core/combat/model';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { moveInGrid, sameCell, type GridCell, type GridMove } from '../core/menu/grid';
import { progressOf } from '../progress/installProgress';
import { emitBattleEnd } from './gameEvents';
import { playSfx } from '../audio/playSfx';
import { SFX_RULES } from '../../data/audio/sfx';
import { WORLD_SCENE } from './keys';
import type { ScreenLayout } from '../core/scale';
import {
  BOX,
  boxAt,
  GLYPHS,
  LINE_SPACING,
  preloadPixelUi,
  showText,
  TEXT_STYLE,
} from './pixelText';
import { FONTS } from '../../data/ui/washi';
import { preloadWashi } from './washi';
import { BASE, fitUiCamera, fitWorldCamera, onScreenResize } from './screen';

export const BATTLE_SCENE = 'Battle';

const MOVES: readonly GridMove[] = ['up', 'down', 'left', 'right'];

/** What the world passes to `scene.launch(BATTLE_SCENE, …)`. */
export interface BattleStart {
  readonly wild: SpeciesId;
}

/** What the world gets back on `RESUME` once the fight is over. */
export interface BattleEnd {
  readonly outcome: 'won' | 'lost' | 'captured';
}

const TILE = 16;
/** Creatures drawn 3× their sheet size: a whole number keeps pixels square. */
const CREATURE_SCALE = 3;
/** Down (facing us) and up (its back to us) columns of a Ninja Adventure sheet. */
const FRAME_FRONT = 0;
const FRAME_BACK = 1;
const WILD_HOME = { x: 236, y: 50 };
const PLAYER_HOME = { x: 84, y: 90 };
/** Share of the way to the familiar the wild creature lunges before its hit lands. */
const LUNGE = 0.6;
const PAD = 8;
/** Fade in from black when the fight opens, and out to black when it ends, in ms. */
const FADE_MS = 250;
/** How long a finished gesture stays on screen, showing how it went. */
const LINGER_MS = 450;
/** HP bars drain at this pace instead of jumping. */
const HP_PER_SECOND = 30;
const HP_BAR = { width: 80, height: 4 };
/** The HP bar sits one pixel under the descenders of the name above it. */
const BAR_BELOW_NAME = GLYPHS.bottom + 1;
/** A text beside a bar starts this far above it, so its capitals centre on the bar. */
const TEXT_ABOVE_BAR = Math.round((GLYPHS.top + GLYPHS.baseline) / 2) - HP_BAR.height / 2;
/** Under the wild creature's HP bar, once taming has begun. */
const TRUST_BAR = { gap: 3, height: 3 };
/** Spells sit in a second menu column, this far into the box. */
const SPELL_COLUMN_X = 168;
const MENU_ROW = 13;
/** A type badge's band, from the top of the text beside it: around the letters, not their line box. */
const BADGE = { top: GLYPHS.top - 2, height: GLYPHS.bottom - GLYPHS.top + 3 };
/** A bound creature darkens as it gives in. */
const BOUND_TINT = 0x5a4a7a;
/** In the message box, from its top-left corner, in interface pixels. */
const GESTURE_BAR = { x: 28, y: 30, width: 260, height: 8 };
/** Top of the grass band, in world pixels: the creatures stand on it. */
const GROUND_TOP = 78;
/** The hold bar spans this share past the end of its window. */
const HOLD_BAR_SPAN = 1.3;

const COLORS = {
  ground: 0x77a85f,
  sky: 0xa7d08a,
  shadow: 0x4f7a43,
  barBack: 0x3e2731,
  hp: 0x58c25b,
  hpLow: 0xd9502b,
  zone: 0xe8c547,
  success: 0xfff3a0,
  miss: 0x8c8c8c,
  cursor: 0xffffff,
  trust: 0xf2a7c3,
};
const LIGHT_TEXT = '#fdf6e3';
/**
 * Kanji are in Shippori Mincho, whose subset carries the type kanji (#56): rendered at the
 * interface zoom (`place` sets the resolution), so they are not blown up into blurry blocks.
 */
const KANJI_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: FONTS.title.key,
  fontSize: '10px',
  color: LIGHT_TEXT,
};

/** The type badge each capture spell wears: its alignment (GAME_DESIGN.md §6). */
const SPELL_TYPE: Readonly<Record<CaptureMethod, TypeId>> = { tame: 'light', bind: 'darkness' };
const METHODS: readonly CaptureMethod[] = ['tame', 'bind'];
const COLUMNS = [0, 1] as const;

/** One line of the menu: attacks in the left column, capture spells in the right one. */
type MenuEntry =
  | { kind: 'attack'; index: number; def: AttackDef; column: 0; row: number }
  | { kind: 'spell'; method: CaptureMethod; column: 1; row: number };

/** A line of the message box, looked up in the current language each frame. */
type Line = (t: Translator) => string;

type Stage =
  | { kind: 'message'; lines: readonly Line[]; next: () => void }
  | { kind: 'menu' }
  | { kind: 'attack'; run: GestureRun; lingerMs: number }
  | { kind: 'parry'; run: GestureRun; lingerMs: number };

/**
 * The familiar against one wild creature (GAME_DESIGN.md §7). The rules live
 * in the pure `Battle`; this scene shows it, and times each gesture on the key events' clock.
 * The world is paused underneath and resumed with the outcome.
 */
export class BattleScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private battle!: Battle;
  private wildId!: SpeciesId;
  private stage: Stage = { kind: 'menu' };
  private cursor = 0;
  /**
   * True while the fight fades in or out: input is ignored, so the confirm
   * that started the fight does not also act in it, nor one pressed while it ends.
   */
  private fading = true;
  /** This frame's time: a rAF timestamp, on the same clock as the key events (#55). */
  private now = 0;
  /** HP as the bars show them, catching up with the real HP. */
  private shownHp = { player: 0, wild: 0 };

  private hud!: Phaser.GameObjects.Graphics;
  /** Drawn over the message box: the gesture bar and the menu badges. */
  private boxHud!: Phaser.GameObjects.Graphics;
  private wildSprite!: Phaser.GameObjects.Sprite;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private wildInfo!: InfoTexts;
  private playerInfo!: InfoTexts;
  private message!: Phaser.GameObjects.Text;
  private options: { name: Phaser.GameObjects.Text; type: BadgeTexts }[] = [];
  /** The familiar's attacks then the capture spells, in menu order: fixed for the whole fight. */
  private entries: readonly MenuEntry[] = [];
  /** Where each column's badges start, for one language and cursor position. */
  private badgeX: { key: string; x: readonly [number, number] } | null = null;
  private trustLabel!: Phaser.GameObjects.Text;
  private box!: Phaser.GameObjects.Image;
  /** Top-left corner of the message box, in interface pixels. */
  private boxCorner = { left: 0, top: 0 };

  constructor() {
    super(BATTLE_SCENE);
  }

  init(data: BattleStart): void {
    this.wildId = data.wild;
    this.fading = true;
    this.cursor = 0;
    this.options = [];
    this.badgeX = null;
  }

  preload(): void {
    preloadPixelUi(this);
    preloadWashi(this);
    for (const id of [FAMILIAR, this.wildId]) {
      const sheet = SPECIES[id].sheet;
      if (!this.textures.exists(sheet)) {
        this.load.spritesheet(sheet, SHEETS[sheet], { frameWidth: TILE, frameHeight: TILE });
      }
    }
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.battle = new Battle({
      player: SPECIES[FAMILIAR],
      wild: SPECIES[this.wildId],
      wildId: this.wildId,
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      random: Math.random,
    });
    this.shownHp = { player: this.battle.player.hp, wild: this.battle.wild.hp };

    // The arena, in world pixels, under the world camera.
    const { width, height } = BASE;
    const scene = this.add.graphics();
    scene.fillStyle(COLORS.sky).fillRect(0, 0, width, GROUND_TOP);
    scene.fillStyle(COLORS.ground).fillRect(0, GROUND_TOP, width, height - GROUND_TOP);
    scene.fillStyle(COLORS.shadow);
    scene.fillEllipse(WILD_HOME.x, WILD_HOME.y + 22, 56, 12);
    scene.fillEllipse(PLAYER_HOME.x, PLAYER_HOME.y + 22, 56, 12);
    this.wildSprite = this.creature(this.battle.wild, WILD_HOME, FRAME_FRONT);
    this.playerSprite = this.creature(this.battle.player, PLAYER_HOME, FRAME_BACK);
    const arena: Phaser.GameObjects.GameObject[] = [scene, this.wildSprite, this.playerSprite];

    // The rest, in interface pixels, under the interface camera; placed by `place`.
    // Bars and badges, under their texts.
    this.hud = this.add.graphics();
    this.wildInfo = this.info();
    this.playerInfo = this.info();
    this.trustLabel = this.add.text(0, 0, '', TEXT_STYLE).setVisible(false);

    this.box = this.add.image(0, 0, BOX.key).setOrigin(0);
    this.boxHud = this.add.graphics();
    this.message = this.add
      .text(0, 0, '', { ...TEXT_STYLE, wordWrap: { width: BOX.width - 2 * PAD } })
      .setLineSpacing(LINE_SPACING);
    this.entries = [
      ...this.battle.playerAttacks.map((def, index): MenuEntry => ({
        kind: 'attack',
        index,
        def,
        column: 0,
        row: index,
      })),
      ...METHODS.map((method, row): MenuEntry => ({ kind: 'spell', method, column: 1, row })),
    ];
    this.options = this.entries.map(() => ({
      name: this.add.text(0, 0, '', TEXT_STYLE),
      type: this.badgeTexts(),
    }));

    const world = this.cameras.main;
    const ui = this.cameras.add();
    const panel = this.children.list.filter((object) => !arena.includes(object));
    world.ignore(panel);
    ui.ignore(arena);
    onScreenResize(this, (layout) => {
      fitWorldCamera(world, layout);
      // World pixel (0, 0) at the frame's top-left corner, like the interface.
      world.setOrigin(0, 0).setScroll(0, 0);
      fitUiCamera(ui, layout);
      this.place(layout);
    });

    const wildName = this.battle.wild.species.name;
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t('battle.appears', { name: wildName })],
      next: () => this.toMenu(),
    };
    this.draw();

    world.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => (this.fading = false));
    for (const camera of this.cameras.cameras) camera.fadeIn(FADE_MS);
  }

  /**
   * Puts the panel in interface pixels: the box at the bottom, the wild
   * creature's info top-left, the familiar's beside it (its world height, converted).
   */
  private place(layout: ScreenLayout): void {
    const { left, top } = boxAt(layout.ui);
    this.boxCorner = { left, top };
    this.box.setPosition(left, top);
    this.message.setPosition(left + PAD, top + PAD - 2);
    this.entries.forEach((entry, i) => {
      const option = this.options[i];
      if (option === undefined) return;
      const x = left + PAD + 10 + entry.column * SPELL_COLUMN_X;
      const y = top + PAD + 14 + entry.row * MENU_ROW;
      // Badges follow their names: `draw` places them.
      option.name.setPosition(x, y);
    });
    this.badgeX = null;
    // Kanji drawn at the screen's own resolution: smooth, but sharp.
    for (const { type } of [...this.options, this.wildInfo, this.playerInfo]) {
      type.kanji.setResolution(layout.uiZoom);
    }
    this.wildInfo.name.setPosition(12, 8);
    const playerY = Math.round((PLAYER_HOME.y * layout.worldZoom) / layout.uiZoom);
    this.playerInfo.name.setPosition(Math.round(layout.ui.width) - HP_BAR.width - 60, playerY);
  }

  override update(time: number, delta: number): void {
    this.now = time;
    if (!this.fading) this.step(delta);
    this.drainHp(delta);
    this.draw();
  }

  /** Advances the current stage by one frame of input and time. */
  private step(delta: number): void {
    const stage = this.stage;
    const confirm = this.actions.justPressed('confirm');
    switch (stage.kind) {
      case 'message':
        if (confirm) stage.next();
        return;
      case 'menu': {
        this.moveCursor();
        const entry = this.entries[this.cursor];
        if (!confirm || entry === undefined) return;
        if (entry.kind === 'spell') {
          this.afterCast(this.battle.cast(entry.method));
          return;
        }
        const attack = this.battle.choose(entry.index);
        this.stage = {
          kind: 'attack',
          run: new GestureRun(attack.gesture, {
            startMs: this.now,
            heldAtStart: this.actions.isDown('confirm'),
          }),
          lingerMs: 0,
        };
        return;
      }
      case 'attack':
      case 'parry': {
        const result = stage.run.update(this.now, this.actions.edges('confirm'));
        if (result !== null) stage.lingerMs += delta;
        if (stage.kind === 'parry') this.lunge(stage.run, stage.lingerMs);
        if (result === null) return;
        if (stage.lingerMs < LINGER_MS) return;
        if (stage.kind === 'attack') this.afterHit(this.battle.resolveAttack(result));
        else this.afterHit(this.battle.resolveDefense(result));
      }
    }
  }

  private toMenu(): void {
    this.stage = { kind: 'menu' };
  }

  /** Up and down within a column, left and right across, wrapping around. */
  private moveCursor(): void {
    const current = this.entries[this.cursor];
    if (current === undefined) return;
    const sizes = [0, 1].map((c) => this.entries.filter((e) => e.column === c).length);
    let cell: GridCell = current;
    for (const move of MOVES) {
      if (this.actions.justPressed(move)) cell = moveInGrid(cell, move, sizes);
    }
    if (sameCell(cell, current)) return;
    const index = this.entries.findIndex((e) => sameCell(e, cell));
    if (index === -1) return;
    this.cursor = index;
    playSfx(this, 'menuMove');
  }

  /** Shows what a capture spell did, then the wild creature's answer or the end of the fight. */
  private afterCast(cast: Cast): void {
    const name = this.battle.wild.species.name;
    const spell = SPELLS[cast.method];
    const lines: Line[] = [
      (t) => t.t('capture.casts', { spell: t.t(spell.name), incantation: spell.incantation }),
    ];
    const bond = this.battle.bond;
    if (cast.method === 'tame') {
      lines.push((t) => t.t(bond !== null ? 'capture.tamed' : 'capture.trust', { name }));
    } else {
      lines.push((t) => t.t(cast.held ? 'capture.bound' : 'capture.resists', { name }));
    }
    if (bond !== null) {
      playSfx(this, 'capture');
      progressOf(this).record(bond);
      if (bond.method === 'bind') this.wildSprite.setTint(BOUND_TINT);
      this.tweens.add({ targets: this.wildSprite, alpha: 0, duration: 600 });
      this.stage = { kind: 'message', lines, next: () => this.finish('captured') };
      return;
    }
    this.stage = {
      kind: 'message',
      lines,
      next: () => {
        this.stage = {
          kind: 'parry',
          run: new GestureRun(COMBAT_RULES.parryGesture, { startMs: this.now }),
          lingerMs: 0,
        };
      },
    };
  }

  /** Shows what a hit did, then moves on to the next phase of the fight. */
  private afterHit(hit: Hit): void {
    const target = hit.target === 'wild' ? this.battle.wild : this.battle.player;
    const sprite = hit.target === 'wild' ? this.wildSprite : this.playerSprite;
    this.wildSprite.setPosition(WILD_HOME.x, WILD_HOME.y);
    this.shake(sprite);
    // The player's attack lands: full when the gesture landed too, softer when it missed.
    if (hit.attacker === 'player') {
      playSfx(this, 'hit', hit.amplified ? 1 : SFX_RULES.missedHitVolume);
    }

    const attacker = hit.attacker === 'wild' ? this.battle.wild : this.battle.player;
    const lines: Line[] = [
      (t) => t.t('battle.uses', { name: attacker.species.name, attack: t.t(hit.attack.name) }),
    ];
    if (hit.attacker === 'player') {
      lines.push((t) => t.t(hit.amplified ? 'battle.amplified' : 'battle.missed'));
    } else if (hit.parried) {
      lines.push((t) => t.t('battle.parried'));
    }
    if (hit.effectiveness > 1) lines.push((t) => t.t('battle.strong'));
    if (hit.effectiveness < 1) lines.push((t) => t.t('battle.weak'));
    lines.push((t) => t.t('battle.damage', { name: target.species.name, damage: hit.damage }));

    this.stage = { kind: 'message', lines, next: () => this.afterMessage(target) };
  }

  /** After a hit's message: the next gesture, or the end of the fight. */
  private afterMessage(target: Fighter): void {
    const phase = this.battle.phase;
    if (phase === 'won' || phase === 'lost') {
      const name = target.species.name;
      const down = phase === 'won' ? this.wildSprite : this.playerSprite;
      this.tweens.add({ targets: down, alpha: 0, duration: 300 });
      this.stage = {
        kind: 'message',
        lines: [(t) => t.t(phase === 'won' ? 'battle.won' : 'battle.lost', { name })],
        next: () => this.finish(phase),
      };
    } else if (phase === 'defend') {
      this.stage = {
        kind: 'parry',
        run: new GestureRun(COMBAT_RULES.parryGesture, { startMs: this.now }),
        lingerMs: 0,
      };
    } else {
      this.toMenu();
    }
  }

  /** Fades to black, then hands the world its outcome. */
  private finish(outcome: BattleEnd['outcome']): void {
    this.fading = true;
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const end: BattleEnd = { outcome };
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
    const k = LUNGE * Math.min(1, (run.elapsedMs + lingerMs) / def.targetMs);
    this.wildSprite.setPosition(
      Math.round(WILD_HOME.x + (PLAYER_HOME.x - WILD_HOME.x) * k),
      Math.round(WILD_HOME.y + (PLAYER_HOME.y - WILD_HOME.y) * k),
    );
  }

  private shake(sprite: Phaser.GameObjects.Sprite): void {
    this.tweens.add({ targets: sprite, x: sprite.x + 3, duration: 40, yoyo: true, repeat: 2 });
  }

  private drainHp(delta: number): void {
    const step = (HP_PER_SECOND * delta) / 1000;
    for (const side of ['player', 'wild'] as const) {
      const hp = this.battle[side].hp;
      this.shownHp[side] = Math.max(hp, this.shownHp[side] - step);
    }
  }

  /** Redraws the bars and sets every text in the current language. */
  private draw(): void {
    const t = this.texts;
    this.hud.clear();
    const boxHud = this.boxHud.clear();
    this.drawInfo(this.wildInfo, this.battle.wild, this.shownHp.wild);
    this.drawInfo(this.playerInfo, this.battle.player, this.shownHp.player);
    this.drawTrust();

    const stage = this.stage;
    const inMenu = stage.kind === 'menu';
    let text: string;
    switch (stage.kind) {
      case 'message':
        text = stage.lines.map((line) => line(t)).join(' ');
        break;
      case 'menu':
        text = t.t('battle.choose', { name: this.battle.player.species.name });
        break;
      case 'attack':
        text = t.t(`battle.gesture.${stage.run.def.kind}`);
        this.drawGesture(stage.run);
        break;
      case 'parry':
        text = t.t('battle.parry', { name: this.battle.wild.species.name });
        this.drawGesture(stage.run);
    }
    showText(this.message, text);

    this.entries.forEach((entry, i) => {
      const option = this.options[i];
      if (option === undefined) return;
      const marker = i === this.cursor ? '> ' : '  ';
      const label = entry.kind === 'attack' ? entry.def.name : SPELLS[entry.method].name;
      showText(option.name, `${marker}${t.t(label)}`);
      option.name.setVisible(inMenu);
      option.type.kanji.setVisible(inMenu);
      option.type.name.setVisible(inMenu);
    });
    if (!inMenu) return;
    const badgeX = this.measureBadgeX();
    this.entries.forEach((entry, i) => {
      const option = this.options[i];
      if (option === undefined) return;
      const x = badgeX[entry.column];
      // A spell wears its alignment's kanji alone: the box has no room for the name.
      if (entry.kind === 'attack') {
        this.badge(boxHud, option.type, entry.def.type, x, option.name.y);
      } else {
        this.badge(boxHud, option.type, SPELL_TYPE[entry.method], x, option.name.y, true);
      }
    });
  }

  /**
   * In each column, badges line up after the widest name, whatever the language.
   * The names only change with the language or the cursor's marker: measured again only then.
   */
  private measureBadgeX(): readonly [number, number] {
    const key = `${this.texts.locale}:${this.cursor}`;
    if (this.badgeX?.key === key) return this.badgeX.x;
    const [left, right] = COLUMNS.map((column) => {
      const widths = this.entries.flatMap((entry, i) => {
        const name = this.options[i]?.name;
        return entry.column === column && name !== undefined
          ? [name.x + Math.ceil(name.width)]
          : [];
      });
      return Math.max(...widths) + 6;
    });
    const x: readonly [number, number] = [left ?? 0, right ?? 0];
    this.badgeX = { key, x };
    return x;
  }

  /** The wild creature's trust, under its HP bar, once taming has begun. */
  private drawTrust(): void {
    const { trust, trustGoal } = this.battle;
    const label = this.trustLabel.setVisible(trust > 0);
    if (trust === 0) return;
    const x = this.wildInfo.name.x;
    const y = this.wildInfo.name.y + BAR_BELOW_NAME + HP_BAR.height + TRUST_BAR.gap;
    this.hud.fillStyle(COLORS.barBack).fillRect(x, y, HP_BAR.width, TRUST_BAR.height);
    this.hud
      .fillStyle(COLORS.trust)
      .fillRect(x, y, Math.round((HP_BAR.width * trust) / trustGoal), TRUST_BAR.height);
    showText(label, this.texts.t('capture.trustLabel'));
    // 2 px lower than the HP text beside its bar, so the two lines do not touch.
    label.setPosition(x + HP_BAR.width + 4, y - TEXT_ABOVE_BAR + 2);
  }

  private drawInfo(info: InfoTexts, fighter: Fighter, shownHp: number): void {
    const t = this.texts;
    showText(info.name, fighter.species.name);
    const hpText = t.t('battle.hp', { hp: fighter.hp, max: fighter.maxHp });
    showText(info.hp, hpText);
    const typeX = info.name.x + info.name.width + 6;
    this.badge(this.hud, info.type, fighter.species.type, typeX, info.name.y);

    const share = shownHp / fighter.maxHp;
    const x = info.name.x;
    const y = info.name.y + BAR_BELOW_NAME;
    this.hud.fillStyle(COLORS.barBack).fillRect(x, y, HP_BAR.width, HP_BAR.height);
    this.hud
      .fillStyle(share > 0.3 ? COLORS.hp : COLORS.hpLow)
      .fillRect(x, y, Math.round(HP_BAR.width * share), HP_BAR.height);
    info.hp.setPosition(x + HP_BAR.width + 4, y - TEXT_ABOVE_BAR);
  }

  /** A type badge: its colour, its kanji and, unless `kanjiOnly`, its name in the current language. */
  private badge(
    hud: Phaser.GameObjects.Graphics,
    badge: BadgeTexts,
    type: string,
    x: number,
    y: number,
    kanjiOnly = false,
  ): void {
    const def = TYPES[type as TypeId];
    showText(badge.kanji, def.kanji);
    badge.kanji.setPosition(x + 3, y + BADGE.top + 1);
    const kanjiEnd = x + 3 + Math.ceil(badge.kanji.width);
    showText(badge.name, kanjiOnly ? '' : this.texts.t(def.name));
    badge.name.setPosition(kanjiEnd + 3, y);
    const width = kanjiOnly ? kanjiEnd + 3 - x : kanjiEnd + 6 + Math.ceil(badge.name.width) - x;
    hud.fillStyle(def.color).fillRect(x, y + BADGE.top, width, BADGE.height);
  }

  /** The gesture bar: its target zone, and the cursor (tap) or the hold so far. */
  private drawGesture(run: GestureRun): void {
    const { width, height } = GESTURE_BAR;
    const x = this.boxCorner.left + GESTURE_BAR.x;
    const y = this.boxCorner.top + GESTURE_BAR.y;
    const def: GestureDef = run.def;
    const zoneColor =
      run.result === null ? COLORS.zone : run.result === 'success' ? COLORS.success : COLORS.miss;
    const hud = this.boxHud;
    hud.fillStyle(COLORS.barBack).fillRect(x - 1, y - 1, width + 2, height + 2);

    const span = def.kind === 'tap' ? def.durationMs : def.maxMs * HOLD_BAR_SPAN;
    const from = def.kind === 'tap' ? def.targetMs - def.toleranceMs : def.minMs;
    const to = def.kind === 'tap' ? def.targetMs + def.toleranceMs : def.maxMs;
    const px = (ms: number): number => x + Math.round((width * Math.min(ms, span)) / span);
    hud.fillStyle(zoneColor).fillRect(px(from), y, px(to) - px(from), height);

    hud.fillStyle(COLORS.cursor);
    if (def.kind === 'tap') {
      hud.fillRect(px(run.elapsedMs) - 1, y - 3, 2, height + 6);
    } else {
      hud.fillRect(x, y + 2, px(run.holdMs) - x, height - 4);
    }
  }

  private creature(
    fighter: Fighter,
    at: { x: number; y: number },
    frame: number,
  ): Phaser.GameObjects.Sprite {
    return this.add.sprite(at.x, at.y, fighter.species.sheet, frame).setScale(CREATURE_SCALE);
  }

  private info(): InfoTexts {
    return {
      name: this.add.text(0, 0, '', TEXT_STYLE),
      type: this.badgeTexts(),
      hp: this.add.text(0, 0, '', TEXT_STYLE),
    };
  }

  private badgeTexts(): BadgeTexts {
    return {
      kanji: this.add.text(0, 0, '', KANJI_STYLE),
      name: this.add.text(0, 0, '', { ...TEXT_STYLE, color: LIGHT_TEXT }),
    };
  }
}

/** A badge's kanji (Shippori Mincho) and name (pixel font until #134). */
interface BadgeTexts {
  kanji: Phaser.GameObjects.Text;
  name: Phaser.GameObjects.Text;
}

interface InfoTexts {
  name: Phaser.GameObjects.Text;
  type: BadgeTexts;
  hp: Phaser.GameObjects.Text;
}
