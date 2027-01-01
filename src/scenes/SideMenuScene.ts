import Phaser from 'phaser';
import { HOUSES } from '../../data/houses';
import { DEFAULT_AVATAR, playerSheet } from '../../data/player';
import { EDGE_FILES, NOTEBOOK, NOTEBOOK_EDGE } from '../../data/ui/notebookArt';
import { SIDE_MENU, sideMenuStyle, TAB_COLORS, WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import { toFileText } from '../core/save/saveFormat';
import type { ScreenLayout } from '../core/scale';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { houseCover } from '../core/ui/notebooks';
import { sideEntries, sideMenuLayout, sideWords, type SideEntry } from '../core/ui/sideMenu';
import { shrunkSize } from '../core/ui/titleLayout';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { downloadText } from '../save/fileTransfer';
import { autoSaveOf, type AutoSave } from '../save/installSave';
import { reloadIntoGame } from '../save/resume';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { SETTINGS_SCENE } from './SettingsScene';
import { aimOn, closingSeal, crossBox, crossed } from './taps';
import { TEAM_PAGE_SCENE, type TeamPageCall } from './TeamPageScene';
import {
  centred,
  cssColor,
  drawChosen,
  drawCursor,
  drawSeal,
  frame,
  INK,
  preloadWashi,
  washiText,
} from './washi';

export const SIDE_MENU_SCENE = 'SideMenu';

const STONE = cssColor(WASHI_COLORS.stone);
const DAMAGED = cssColor(WASHI_COLORS.damaged);
/** With everything in it. */
const MOST_ENTRIES = sideEntries(false, true).length;

/** What the story asks now: text keys, and the values of the first. */
export interface SideMenuCall {
  readonly objective: {
    readonly key: string;
    readonly why?: string;
    readonly params: Readonly<Record<string, string | number>>;
  } | null;
}

/** The entries that ask first: a first confirm asks, a second one acts. */
const QUESTIONS = { home: 'save.leaveConfirm', take: 'save.takeConfirm' } as const;

/**
 * The menu of the map (#584, GAME_DESIGN.md §9.1), opened with `menu` or
 * Escape: the edge of the player's notebook, pulled out on the right. It tells
 * what to do next and leads to the team, the settings and the title. The games
 * themselves are kept in « My notebooks », on the title.
 */
export class SideMenuScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private auto!: AutoSave;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private call!: SideMenuCall;
  /** The entry under the cursor: others may come before it, once a write fails. */
  private chosen: SideEntry = 'resume';
  /** What an action answered, as a text key. */
  private status: string | null = null;
  /** The entry whose question is asked: its next confirm acts. */
  private asked: keyof typeof QUESTIONS | null = null;
  /** While a write is pending, or the page reloads: input is ignored. */
  private busy = false;

  private page!: Phaser.GameObjects.Image;
  private bust!: Phaser.GameObjects.Image;
  private paper!: Phaser.GameObjects.Graphics;
  private name!: Phaser.GameObjects.Text;
  private detail!: Phaser.GameObjects.Text;
  private objective!: Phaser.GameObjects.Text;
  private why!: Phaser.GameObjects.Text;
  private labels: Phaser.GameObjects.Text[] = [];

  constructor() {
    super(SIDE_MENU_SCENE);
  }

  init(call: SideMenuCall): void {
    this.call = call;
    this.chosen = 'resume';
    this.status = null;
    this.asked = null;
    this.busy = false;
  }

  preload(): void {
    preloadWashi(this);
    const cover = houseCover(progressOf(this.game).house);
    this.load.image(`notebook-edge-${cover}`, EDGE_FILES[cover]);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.auto = autoSaveOf(this);
    const { avatar, house, year } = progressOf(this.game);
    this.accent = accentOf(year);
    const { head, objective, why, row } = SIDE_MENU;
    this.page = this.add.image(0, 0, `notebook-edge-${houseCover(house)}`).setOrigin(0);
    this.bust = this.add.image(0, 0, playerSheet(avatar ?? DEFAULT_AVATAR), 0).setOrigin(0);
    this.paper = this.add.graphics();
    this.name = washiText(this, head.name.font, head.name.size, 1);
    this.detail = washiText(this, head.detail.font, head.detail.size, 1).setColor(STONE);
    this.objective = washiText(this, objective.font, objective.size, 1);
    this.why = washiText(this, why.font, why.size, 1).setColor(STONE);
    this.labels = Array.from({ length: MOST_ENTRIES }, () =>
      washiText(this, row.label.font, row.label.size, 1),
    );
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of [this.name, this.detail, this.objective, this.why, ...this.labels]) {
        text.setResolution(layout.uiZoom);
      }
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
    // The game as it is now; what goes wrong is said in the menu.
    void this.auto.save().finally(() => {
      if (this.scene.isActive()) this.layout();
    });
  }

  private entries(): readonly SideEntry[] {
    return sideEntries(this.auto.warning() === null, this.auto.saves.locked === 'taken');
  }

  override update(): void {
    if (this.busy) return;
    const entries = this.entries();
    if (this.actions.justPressed('cancel') && this.asked !== null) {
      playSfx(this, 'cancel');
      this.disarm();
      this.layout();
      return;
    }
    const at = sideMenuLayout(this.screen.ui, entries.length);
    const { width, height } = this.screen.ui;
    // The cross, or the map beside it: back to the game.
    const beside = { x: 0, y: 0, width: width - at.panel.width, height };
    if (
      this.actions.justPressed('cancel') ||
      this.actions.justPressed('menu') ||
      crossed(this, this.screen, at.panel) ||
      aimOn(this, this.screen, [beside])?.takes === true
    ) {
      this.close();
      return;
    }
    const from = this.chosen;
    for (const move of gridMoves(this.actions)) {
      if (move !== 'up' && move !== 'down') continue;
      const next = entries.indexOf(this.chosen) + (move === 'down' ? 1 : -1);
      this.chosen = entries.at(next % entries.length) ?? 'resume';
    }
    const aim = aimOn(
      this,
      this.screen,
      at.rows.map(({ rect }) => rect),
    );
    if (aim !== null) this.chosen = entries[aim.at] ?? 'resume';
    if (from !== this.chosen) {
      playSfx(this, 'menuMove');
      this.disarm();
      this.layout();
    }
    if (this.actions.justPressed('confirm') || aim?.takes === true) {
      this.pick(this.chosen);
    }
  }

  private close(): void {
    playSfx(this, 'cancel');
    this.scene.stop();
  }

  private pick(entry: SideEntry): void {
    if (entry === 'resume') {
      this.close();
      return;
    }
    playSfx(this, 'confirm');
    switch (entry) {
      case 'team': {
        const call: TeamPageCall = {
          done: (all) => {
            this.back();
            if (all) this.scene.stop();
          },
        };
        this.scene.launch(TEAM_PAGE_SCENE, call);
        this.scene.sleep();
        return;
      }
      case 'settings':
        // Asleep, not stopped: the world waits for this menu's end, and it comes back as it was.
        this.scene
          .get(SETTINGS_SCENE)
          .events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.back());
        this.scene.launch(SETTINGS_SCENE);
        this.scene.sleep();
        return;
      case 'export':
        this.exportFile();
        return;
      case 'take':
        if (this.ask('take')) this.run(() => this.take());
        return;
      case 'home':
        if (this.asked === 'home') this.leave(() => window.location.reload());
        else this.run(() => this.quit());
    }
  }

  /** Awake again, as things are now: a write may have failed meanwhile. */
  private back(): void {
    this.scene.wake();
    this.layout();
  }

  /** True on the second confirm: it may act. On the first, asks. */
  private ask(entry: keyof typeof QUESTIONS): boolean {
    if (this.asked === entry) return true;
    this.asked = entry;
    this.show(QUESTIONS[entry]);
    return false;
  }

  private disarm(): void {
    this.asked = null;
    this.status = null;
  }

  private show(status: string): void {
    this.status = status;
    this.layout();
  }

  private run(action: () => Promise<void>): void {
    this.busy = true;
    action().catch((error: unknown) => {
      console.error(error);
      this.busy = false;
      this.show('save.failed');
    });
  }

  /** Input stays off until the page is gone. */
  private leave(reload: () => void): void {
    this.busy = true;
    reload();
  }

  /** Saves the game, then opens the title: the page starts again on it. Not saved, it asks first. */
  private async quit(): Promise<void> {
    await this.auto.save();
    if (this.auto.warning() === null) {
      this.leave(() => window.location.reload());
      return;
    }
    this.busy = false;
    this.ask('home');
  }

  /** Plays on here the game another tab took (#162), as that tab left it. */
  private async take(): Promise<void> {
    const { saves } = this.auto;
    await saves.choose(saves.slot);
    this.leave(reloadIntoGame);
  }

  /** The game as played: what is not kept can at least be carried away. */
  private exportFile(): void {
    const save = this.auto.current();
    const day = save.savedAt.slice(0, 10);
    downloadText(`onmyo-slot${this.auto.saves.slot}-${day}.json`, toFileText(save));
    this.show('save.exported');
  }

  /** Writes and draws everything. Only on a change: never once a frame. */
  private layout(): void {
    const { ui } = this.screen;
    const entries = this.entries();
    // What it was on may be gone: the game is kept again.
    if (!entries.includes(this.chosen)) this.chosen = 'resume';
    const at = sideMenuLayout(ui, entries.length);
    const style = sideMenuStyle(ui);
    const t = this.texts;
    const g = this.paper.clear();

    // On a screen higher than the picture, its pixels grow; never under one each.
    const zoom = Math.max(1, ui.height / NOTEBOOK_EDGE.height);
    this.page.setPosition(at.panel.x, 0).setScale(zoom);
    drawSeal(g, crossBox(at.panel), this.accent, closingSeal(this));

    const { avatar, year, house } = progressOf(this.game);
    const { bust } = NOTEBOOK;
    this.bust.setVisible(at.bust !== null);
    if (at.bust !== null) {
      const height = Math.min(bust.height, at.bust.height);
      this.bust
        .setCrop(bust.x, bust.y, at.bust.width, height)
        .setPosition(at.bust.x - bust.x, at.bust.y + at.bust.height - height - bust.y);
    }
    const alone = { name: avatar.name, year };
    showText(this.name, at.detail === null ? t.t('title.saved', alone) : avatar.name);
    const { size, least } = style.head.name;
    this.name.setFontSize(size);
    this.name.setFontSize(Math.max(least, shrunkSize(size, this.name.width, at.name.width)));
    this.name.setPosition(at.name.x, centred(at.name.y, at.name.height, this.name));
    this.detail.setVisible(at.detail !== null);
    if (at.detail !== null) {
      const of = house === null ? null : HOUSES[house].name;
      const words = t.t('notebooks.year', { year });
      showText(this.detail, of === null ? words : `${words}, ${of}`);
      this.detail.setPosition(at.detail.x, centred(at.detail.y, at.detail.height, this.detail));
    }
    g.fillStyle(WASHI_COLORS.ink, style.lineAlpha);
    g.fillRect(at.line.x, at.line.y, at.line.width, at.line.height);
    this.layoutWords(at.words);

    this.labels.forEach((label, i) => {
      const entry = entries[i];
      const row = at.rows[i];
      label.setVisible(entry !== undefined && row !== undefined);
      if (entry === undefined || row === undefined) return;
      const { rect, tab } = row;
      const on = entry === this.chosen;
      if (on) drawChosen(g, rect);
      else frame(g, rect, WASHI_COLORS.ink, style.row.borderAlpha);
      if (entry !== 'resume') {
        g.fillStyle(TAB_COLORS[entry], 1).fillRect(tab.x, tab.y, tab.width, tab.height);
        g.fillStyle(WASHI_COLORS.ink, on ? 1 : style.row.borderAlpha);
        g.fillRect(tab.x + tab.width, tab.y, 1, tab.height);
      }
      if (on) drawCursor(g, rect.x, rect.y + rect.height / 2, style.cursor, this.accent);
      showText(label, t.t(`menu.${entry}`));
      const x = entry === 'resume' ? tab.x + style.row.padX : row.label.x;
      label.setPosition(x, centred(row.label.y, row.label.height, label));
    });
  }

  /** What the story asks and why; an answer, or a game that is not being kept, comes first. */
  private layoutWords(room: UiRect): void {
    const { ui } = this.screen;
    const { objective: strong, why } = sideMenuStyle(ui);
    const { objective: asked } = this.call;
    const warning = this.auto.warning();
    const said = this.status ?? warning;
    const { first, then } = sideWords(
      ui,
      room,
      said === null ? null : this.texts.t(said),
      asked === null ? null : this.texts.t(asked.key, asked.params),
      asked?.why === undefined ? null : this.texts.t(asked.why),
    );
    this.objective.setColor(this.status === null && warning !== null ? DAMAGED : INK);
    spread(this.objective, first, strong);
    spread(this.why, then, why);
    this.objective.setPosition(room.x, room.y);
    this.why.setPosition(room.x, room.y + first.length * strong.height + why.gap);
  }
}

/** Writes lines one under the other, each as high as its style says. */
function spread(
  text: Phaser.GameObjects.Text,
  lines: readonly string[],
  { size, height }: { readonly size: number; readonly height: number },
): void {
  text.setFontSize(size).setLineSpacing(0);
  showText(text, lines.join('\n'));
  const gaps = lines.length - 1;
  if (gaps > 0) text.setLineSpacing(Math.floor((lines.length * height - text.height) / gaps));
}
