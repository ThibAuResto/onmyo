import Phaser from 'phaser';
import { SHEETS } from '../../data/characters';
import {
  ATTACKS,
  COMBAT_RULES,
  FAMILIAR,
  SPECIES,
  type SpeciesId,
} from '../../data/combat/creatures';
import { TYPE_CHART, TYPES, type TypeId } from '../../data/combat/types';
import { Battle, type Fighter, type Hit } from '../core/combat/Battle';
import { GestureRun } from '../core/combat/GestureRun';
import type { AttackDef, GestureDef } from '../core/combat/model';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { WORLD_SCENE } from './keys';
import { BOX, preloadPixelUi, showText, TEXT_STYLE, widenSpaces } from './pixelText';

export const BATTLE_SCENE = 'Battle';

/** What the world passes to `scene.launch(BATTLE_SCENE, …)`. */
export interface BattleStart {
  readonly wild: SpeciesId;
}

/** What the world gets back on `RESUME` once the fight is over. */
export interface BattleEnd {
  readonly outcome: 'won' | 'lost';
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
const GESTURE_BAR = { x: 30, y: 148, width: 260, height: 8 };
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
};
const LIGHT_TEXT = '#fdf6e3';

/** A line of the message box, looked up in the current language each frame. */
type Line = (t: Translator) => string;

type Stage =
  | { kind: 'message'; lines: readonly Line[]; next: () => void }
  | { kind: 'menu' }
  | { kind: 'attack'; run: GestureRun; lingerMs: number }
  | { kind: 'parry'; run: GestureRun; lingerMs: number };

/**
 * The familiar against one wild creature (GAME_DESIGN.md §7). The rules live
 * in the pure `Battle`; this scene shows it, and times each gesture on delta time.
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
  private options: { name: Phaser.GameObjects.Text; type: Phaser.GameObjects.Text }[] = [];
  /** The familiar's attacks, in menu order: fixed for the whole fight. */
  private attacks: readonly AttackDef[] = [];

  constructor() {
    super(BATTLE_SCENE);
  }

  init(data: BattleStart): void {
    this.wildId = data.wild;
    this.fading = true;
    this.cursor = 0;
    this.options = [];
  }

  preload(): void {
    preloadPixelUi(this);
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
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      random: Math.random,
    });
    this.shownHp = { player: this.battle.player.hp, wild: this.battle.wild.hp };

    const { width, height } = this.scale.gameSize;
    const boxTop = height - BOX.height - 2;
    const scene = this.add.graphics();
    scene.fillStyle(COLORS.sky).fillRect(0, 0, width, boxTop);
    scene.fillStyle(COLORS.ground).fillRect(0, boxTop - 40, width, 40);
    scene.fillStyle(COLORS.shadow);
    scene.fillEllipse(WILD_HOME.x, WILD_HOME.y + 22, 56, 12);
    scene.fillEllipse(PLAYER_HOME.x, PLAYER_HOME.y + 22, 56, 12);

    this.wildSprite = this.creature(this.battle.wild, WILD_HOME, FRAME_FRONT);
    this.playerSprite = this.creature(this.battle.player, PLAYER_HOME, FRAME_BACK);
    // Bars and badges, under their texts.
    this.hud = this.add.graphics();
    this.wildInfo = this.info(12, 8);
    this.playerInfo = this.info(width - HP_BAR.width - 60, PLAYER_HOME.y);

    const left = Math.round((width - BOX.width) / 2);
    this.add.image(left, boxTop, BOX.key).setOrigin(0);
    this.boxHud = this.add.graphics();
    this.message = this.add.text(left + PAD, boxTop + PAD - 2, '', {
      ...TEXT_STYLE,
      wordWrap: { width: BOX.width - 2 * PAD },
    });
    this.attacks = this.battle.playerAttacks;
    this.options = this.attacks.map((_, i) => ({
      name: this.add.text(left + PAD + 10, boxTop + PAD + 14 + i * 12, '', TEXT_STYLE),
      type: this.add.text(0, boxTop + PAD + 14 + i * 12, '', { ...TEXT_STYLE, color: LIGHT_TEXT }),
    }));

    const wildName = this.battle.wild.species.name;
    this.stage = {
      kind: 'message',
      lines: [(t) => t.t('battle.appears', { name: wildName })],
      next: () => this.toMenu(),
    };
    this.draw();

    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => (this.fading = false));
    camera.fadeIn(FADE_MS);
  }

  override update(_time: number, delta: number): void {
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
        const count = this.options.length;
        if (this.actions.justPressed('up')) this.cursor = (this.cursor + count - 1) % count;
        if (this.actions.justPressed('down')) this.cursor = (this.cursor + 1) % count;
        if (confirm) {
          const attack = this.battle.choose(this.cursor);
          this.stage = {
            kind: 'attack',
            run: new GestureRun(attack.gesture, {
              heldAtStart: this.actions.isDown('confirm'),
            }),
            lingerMs: 0,
          };
        }
        return;
      }
      case 'attack':
      case 'parry': {
        const result = stage.run.update(delta, {
          pressed: confirm,
          released: this.actions.justReleased('confirm'),
        });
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

  /** Shows what a hit did, then moves on to the next phase of the fight. */
  private afterHit(hit: Hit): void {
    const target = hit.target === 'wild' ? this.battle.wild : this.battle.player;
    const sprite = hit.target === 'wild' ? this.wildSprite : this.playerSprite;
    this.wildSprite.setPosition(WILD_HOME.x, WILD_HOME.y);
    this.shake(sprite);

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
      this.stage = { kind: 'parry', run: new GestureRun(COMBAT_RULES.parryGesture), lingerMs: 0 };
    } else {
      this.toMenu();
    }
  }

  /** Fades to black, then hands the world its outcome. */
  private finish(outcome: BattleEnd['outcome']): void {
    this.fading = true;
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const end: BattleEnd = { outcome };
      this.scene.resume(WORLD_SCENE, end);
      this.scene.stop();
    });
    camera.fade(FADE_MS, 0, 0, 0, true);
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
    showText(this.message, widenSpaces(text));

    this.attacks.forEach((attack, i) => {
      const option = this.options[i];
      if (option === undefined) return;
      const marker = i === this.cursor ? '> ' : '  ';
      showText(option.name, widenSpaces(`${marker}${t.t(attack.name)}`));
      option.name.setVisible(inMenu);
      option.type.setVisible(inMenu);
    });
    // Badges line up after the widest name, whatever the language.
    const badgeX = Math.max(...this.options.map((o) => o.name.x + Math.ceil(o.name.width))) + 8;
    this.attacks.forEach((attack, i) => {
      const option = this.options[i];
      if (inMenu && option !== undefined) {
        this.badge(boxHud, option.type, attack.type, badgeX, option.name.y);
      }
    });
  }

  private drawInfo(info: InfoTexts, fighter: Fighter, shownHp: number): void {
    const t = this.texts;
    showText(info.name, fighter.species.name);
    const hpText = t.t('battle.hp', { hp: fighter.hp, max: fighter.maxHp });
    showText(info.hp, widenSpaces(hpText));
    const typeX = info.name.x + info.name.width + 6;
    this.badge(this.hud, info.type, fighter.species.type, typeX, info.name.y);

    const share = shownHp / fighter.maxHp;
    const x = info.name.x;
    const y = info.name.y + 12;
    this.hud.fillStyle(COLORS.barBack).fillRect(x, y, HP_BAR.width, HP_BAR.height);
    this.hud
      .fillStyle(share > 0.3 ? COLORS.hp : COLORS.hpLow)
      .fillRect(x, y, Math.round(HP_BAR.width * share), HP_BAR.height);
    info.hp.setPosition(x + HP_BAR.width + 4, y - 3);
  }

  /** A type badge: its colour, its kanji and its name in the current language. */
  private badge(
    hud: Phaser.GameObjects.Graphics,
    text: Phaser.GameObjects.Text,
    type: string,
    x: number,
    y: number,
  ): void {
    const def = TYPES[type as TypeId];
    showText(text, widenSpaces(`${def.kanji} ${this.texts.t(def.name)}`));
    text.setPosition(x + 3, y);
    hud.fillStyle(def.color).fillRect(x, y, Math.ceil(text.width) + 6, 11);
  }

  /** The gesture bar: its target zone, and the cursor (tap) or the hold so far. */
  private drawGesture(run: GestureRun): void {
    const { x, y, width, height } = GESTURE_BAR;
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

  private info(x: number, y: number): InfoTexts {
    return {
      name: this.add.text(x, y, '', TEXT_STYLE),
      type: this.add.text(0, 0, '', { ...TEXT_STYLE, color: LIGHT_TEXT }),
      hp: this.add.text(0, 0, '', TEXT_STYLE),
    };
  }
}

interface InfoTexts {
  name: Phaser.GameObjects.Text;
  type: Phaser.GameObjects.Text;
  hp: Phaser.GameObjects.Text;
}
