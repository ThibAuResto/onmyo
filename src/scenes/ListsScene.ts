import Phaser from 'phaser';
import type { SheetKey } from '../../data/characters';
import { SPECIES } from '../../data/combat/creatures';
import { DARK_TINT } from '../../data/combat/darkness';
import { TEAM_PANEL, teamStyle, WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { moveIn, teamLayout, windowTop, type TeamCursor } from '../core/ui/teamPanel';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import {
  centred,
  cssColor,
  drawChosen,
  drawCursor,
  drawMoon,
  drawPageArrow,
  drawPaper,
  frame,
  preloadWashi,
  washiText,
} from './washi';
import { pageArrowBox, tapOn } from './taps';

export type TextKey = Parameters<Translator['t']>[0];
export type Side = TeamCursor['side'];

/** What a line of a list shows: someone, their name, and a word about them. */
export interface Entry {
  readonly sheet: SheetKey;
  readonly name: string;
  readonly how: string;
  /** A creature gone over to darkness: drawn darker. */
  readonly dark?: boolean;
}

/** One line of a column: its creature, its name and how it was captured. */
interface Line {
  readonly icon: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly how: Phaser.GameObjects.Text;
}

/**
 * A panel of two lists of creatures, side by side, or one page each on a small
 * screen: the walled garden's (TeamScene), the posts of a vigil (PostsScene).
 */
export abstract class ListsScene extends Phaser.Scene {
  protected actions!: ActionReader;
  protected texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  protected cursor: TeamCursor = { side: 'team', row: 0 };
  /** The first creature shown of each list. */
  private top: Record<Side, number> = { team: 0, garden: 0 };
  protected message: TextKey = 'team.help';
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private heads!: Record<Side, Phaser.GameObjects.Text>;
  private foot!: Phaser.GameObjects.Text;
  private empty!: Phaser.GameObjects.Text;
  private lines!: Record<Side, Line[]>;
  private buttonText!: Phaser.GameObjects.Text;

  /** Said at the foot until something is done. */
  protected abstract readonly help: TextKey;
  /** The first list keeps that many lines in sight, empty or not. */
  protected abstract readonly places: number;
  protected abstract titles(): Readonly<Record<'title' | Side | 'empty', string>>;
  protected abstract entries(): Readonly<Record<Side, readonly Entry[]>>;
  /** Confirm, on the line under the cursor. */
  protected abstract take(): void;

  /** The line of the first list that the second one is for, if any. */
  protected get marked(): number | null {
    return null;
  }

  /** What the panel's own button says, under the first list (#530): most have none. */
  protected readonly button: TextKey | null = null;

  /** The cursor is on the panel's button, one line past the first list. */
  protected get onButton(): boolean {
    return this.button !== null && this.cursor.side === 'team' && this.cursor.row >= this.places;
  }

  protected moved(
    move: 'up' | 'down' | 'left' | 'right',
    counts: Readonly<Record<Side, number>>,
  ): TeamCursor {
    return moveIn(this.cursor, move, counts);
  }

  protected leave(): void {
    playSfx(this, 'cancel');
    this.scene.stop();
  }

  init(): void {
    this.cursor = { side: 'team', row: 0 };
    this.top = { team: 0, garden: 0 };
    this.message = this.help;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    const { title, head, name, how, foot, button, teamRows, gardenRows } = TEAM_PANEL;
    this.paper = this.add.graphics();
    this.title = washiText(this, title.font, title.size, 1);
    this.heads = {
      team: washiText(this, head.font, head.size, 1),
      garden: washiText(this, head.font, head.size, 1),
    };
    this.foot = washiText(this, foot.font, foot.size, 1);
    this.empty = washiText(this, how.font, how.size, 1);
    this.buttonText = washiText(this, button.text.font, button.text.size, 1);
    const line = (): Line => ({
      icon: this.add.image(0, 0, SPECIES.aobi.sheet, 0).setOrigin(0),
      name: washiText(this, name.font, name.size, 1),
      how: washiText(this, how.font, how.size, 1),
    });
    this.lines = {
      team: Array.from({ length: teamRows }, line),
      garden: Array.from({ length: gardenRows }, line),
    };
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      const all = [...this.lines.team, ...this.lines.garden].flatMap((l) => [l.name, l.how]);
      for (const text of [
        this.title,
        this.heads.team,
        this.heads.garden,
        this.foot,
        this.empty,
        this.buttonText,
      ]) {
        text.setResolution(layout.uiZoom);
      }
      for (const text of all) text.setResolution(layout.uiZoom);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
  }

  override update(): void {
    if (this.actions.justPressed('cancel') || this.actions.justPressed('menu')) {
      this.leave();
      this.layout();
      return;
    }
    const sides = this.entries();
    const buttons = this.button === null ? 0 : 1;
    const counts = { team: sides.team.length + buttons, garden: sides.garden.length };
    const moves = gridMoves(this.actions);
    for (const move of moves) this.cursor = this.moved(move, counts);
    const tap = this.tapped();
    if (tap === 'moves') this.cursor = this.moved(this.otherWay(), counts);
    if (moves.length > 0 || tap === 'moves') {
      playSfx(this, 'menuMove');
      this.message = this.help;
      this.layout();
    }
    if (this.actions.justPressed('confirm') || tap === 'takes') {
      playSfx(this, 'confirm');
      this.take();
      this.layout();
    }
  }

  /** Compact, the way to the side that does not show. */
  private otherWay(): 'left' | 'right' {
    return this.cursor.side === 'team' ? 'right' : 'left';
  }

  /** A finger on a creature takes it (#486), one on the arrow turns the page. Null: on nothing. */
  private tapped(): 'takes' | 'moves' | null {
    const at = teamLayout(this.screen.ui);
    const sides = this.entries();
    const shownSide = (side: Side): boolean => !at.paged || this.cursor.side === side;
    const shown = (['team', 'garden'] as const)
      .filter(shownSide)
      .flatMap((side) =>
        at.rows[side].map(({ rect }, i) => ({ side, row: this.top[side] + i, rect })),
      )
      .filter(({ side, row }) => sides[side][row] !== undefined);
    const hit = tapOn(
      this,
      this.screen,
      shown.map(({ rect }) => rect),
    );
    const line = hit === null ? undefined : shown[hit];
    if (line !== undefined) {
      this.cursor = { side: line.side, row: line.row };
      return 'takes';
    }
    // Compact, it sits by the title: there with the first list only.
    const button = this.button !== null && shownSide('team') ? [at.button] : [];
    if (tapOn(this, this.screen, button) !== null) {
      this.cursor = { side: 'team', row: this.places };
      return 'takes';
    }
    const { y, height } = at.divider;
    const arrow = pageArrowBox(at.panel, y + height / 2, this.otherWay());
    return at.paged && tapOn(this, this.screen, [arrow]) !== null ? 'moves' : null;
  }

  /** Writes every text and draws the panel. Only on a change: never once a frame. */
  private layout(): void {
    const at = teamLayout(this.screen.ui);
    const { rowAlpha, cursor, headerAlpha, foot } = teamStyle(this.screen.ui);
    // Compact, one side at a time: the one the cursor is on, an arrow towards the other.
    const shows = (side: Side): boolean => !at.paged || this.cursor.side === side;
    const sides = this.entries();
    const titles = this.titles();
    const g = this.paper.clear();
    drawPaper(g, at.panel, this.accent, { seal: 'moon' });
    g.fillStyle(WASHI_COLORS.ink, headerAlpha);
    for (const line of [at.headerLine, at.footLine, ...(at.paged ? [] : [at.divider])]) {
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    const put = (text: Phaser.GameObjects.Text, box: UiRect, content: string): void => {
      showText(text, content);
      text.setPosition(box.x, centred(box.y, box.height, text));
    };
    put(this.title, at.title, titles.title);
    put(this.heads.team, at.heads.team, titles.team);
    put(this.heads.garden, at.heads.garden, titles.garden);
    this.heads.team.setVisible(shows('team'));
    this.heads.garden.setVisible(shows('garden'));
    if (at.paged && (this.cursor.side === 'garden' || sides.garden.length > 0)) {
      const to = this.cursor.side === 'team' ? 'right' : 'left';
      drawPageArrow(g, at.panel, at.divider.y + at.divider.height / 2, to, this.accent);
    }
    this.drawButton(g, at.button, shows('team'));
    const message = this.texts.t(this.message);
    put(
      this.foot,
      at.foot,
      wrapText(message, metricsOf(foot.font), foot.size, at.foot.width).join('\n'),
    );
    const first = at.rows.garden[0];
    put(
      this.empty,
      first === undefined ? at.foot : first.name,
      sides.garden.length === 0 && !at.paged ? titles.empty : '',
    );
    for (const side of ['team', 'garden'] as const) {
      const size = at.rows[side].length;
      if (this.cursor.side === side) {
        this.top[side] = windowTop(this.top[side], this.cursor.row, size);
      }
      // The first list keeps its empty places in sight: they are there to fill.
      const count = side === 'team' ? this.places : sides.garden.length;
      this.top[side] = Math.max(0, Math.min(this.top[side], count - size));
      this.lines[side].forEach((line, i) => {
        const seen = shows(side) && i < Math.min(size, count);
        line.name.setVisible(seen);
        line.how.setVisible(seen);
        if (!seen) line.icon.setVisible(false);
      });
      if (!shows(side)) continue;
      at.rows[side].forEach((box, i) => {
        const index = this.top[side] + i;
        const member = sides[side][index];
        const line = this.lines[side][i];
        if (line === undefined || i >= count) return;
        const chosen = this.cursor.side === side && this.cursor.row === index;
        const marked = side === 'team' && this.cursor.side !== side && this.marked === index;
        if (chosen || marked) drawChosen(g, box.rect);
        else if (member !== undefined || side === 'team') {
          frame(g, box.rect, WASHI_COLORS.ink, member === undefined ? rowAlpha / 2 : rowAlpha);
        }
        if (chosen) {
          drawCursor(g, box.rect.x, box.rect.y + box.rect.height / 2, cursor, this.accent);
        }
        line.icon.setVisible(member !== undefined);
        if (member === undefined) {
          showText(line.name, '');
          showText(line.how, '');
          return;
        }
        // The big creatures have a bigger frame: every one of them is shown in the box's (#422).
        if (member.dark === true) line.icon.setTint(DARK_TINT);
        else line.icon.clearTint();
        line.icon
          .setTexture(member.sheet, 0)
          .setPosition(box.icon.x, box.icon.y)
          .setDisplaySize(box.icon.size, box.icon.size);
        put(line.name, box.name, member.name);
        put(line.how, box.how, member.how);
      });
    }
  }

  /** Filled with the accent, a moon and its words in the middle: no line of the lists looks so. */
  private drawButton(g: Phaser.GameObjects.Graphics, box: UiRect, seen: boolean): void {
    const says = this.button;
    this.buttonText.setVisible(says !== null && seen);
    if (says === null || !seen) return;
    const { button, buttonLineAlpha, cursor } = teamStyle(this.screen.ui);
    const { color, moon } = this.accent;
    const inside = { x: box.x + 1, y: box.y + 1, width: box.width - 2, height: box.height - 2 };
    const { line } = button;
    g.fillStyle(WASHI_COLORS.ink, 1).fillRect(box.x, box.y, box.width, box.height);
    g.fillStyle(color, 1).fillRect(inside.x, inside.y, inside.width, inside.height);
    frame(
      g,
      {
        x: box.x + line,
        y: box.y + line,
        width: box.width - 2 * line,
        height: box.height - 2 * line,
      },
      moon,
      this.onButton ? 1 : buttonLineAlpha,
    );
    showText(
      this.buttonText.setFontSize(button.text.size).setColor(cssColor(moon)),
      this.texts.t(says),
    );
    const wide = button.moon + button.gap + this.buttonText.width;
    const left = box.x + Math.round((box.width - wide) / 2);
    const middle = box.y + box.height / 2;
    const half = button.moon / 2;
    drawMoon(
      g,
      { x: left, y: middle - half, width: button.moon, height: button.moon },
      this.accent,
    );
    this.buttonText.setPosition(
      left + button.moon + button.gap,
      centred(box.y, box.height, this.buttonText),
    );
    if (this.onButton) drawCursor(g, box.x, middle, cursor, this.accent);
  }
}
