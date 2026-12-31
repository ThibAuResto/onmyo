import Phaser from 'phaser';
import { SPECIES, TEAM_SIZE, type SpeciesId } from '../../data/combat/creatures';
import { DARK_TINT } from '../../data/combat/darkness';
import { TEAM_PANEL, teamStyle, WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { CaptureMethod } from '../core/combat/model';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { moveIn, teamLayout, thumbOf, windowTop, type TeamCursor } from '../core/ui/teamPanel';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import {
  centred,
  drawChosen,
  drawCursor,
  drawPageArrow,
  drawPaper,
  frame,
  preloadWashi,
  washiText,
} from './washi';
import { mouseOf } from '../input/installMouse';
import { pointingOf } from '../input/pointing';
import { aimOn, closingSeal, crossed, pageArrowBox } from './taps';

type TextKey = Parameters<Translator['t']>[0];

export const TEAM_SCENE = 'Team';

/** A creature on the panel: the shiki has no bond, it never leaves. */
interface Member {
  readonly species: SpeciesId;
  readonly bond: number | null;
  readonly method: CaptureMethod | null;
  /** Gone over to darkness: drawn darker. */
  readonly dark: boolean;
}

/** One line of a column: its creature, its name and how it was captured. */
interface Line {
  readonly icon: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly how: Phaser.GameObjects.Text;
}

/**
 * The walled garden's screen (GAME_DESIGN.md §5.4, #219), opened by its
 * keeper: the team on the left, the garden on the right. Confirm sends the
 * creature under the cursor to the other side.
 */
export class TeamScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private cursor: TeamCursor = { side: 'team', row: 0 };
  /** The first creature shown of each list. */
  private top: Record<TeamCursor['side'], number> = { team: 0, garden: 0 };
  private message: TextKey = 'team.help';
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private heads!: Record<TeamCursor['side'], Phaser.GameObjects.Text>;
  private foot!: Phaser.GameObjects.Text;
  private empty!: Phaser.GameObjects.Text;
  private lines!: Record<TeamCursor['side'], Line[]>;

  constructor() {
    super(TEAM_SCENE);
  }

  init(): void {
    this.cursor = { side: 'team', row: 0 };
    this.top = { team: 0, garden: 0 };
    this.message = 'team.help';
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    const { title, head, name, how, foot, teamRows, gardenRows } = TEAM_PANEL;
    this.paper = this.add.graphics();
    this.title = washiText(this, title.font, title.size, 1);
    this.heads = {
      team: washiText(this, head.font, head.size, 1),
      garden: washiText(this, head.font, head.size, 1),
    };
    this.foot = washiText(this, foot.font, foot.size, 1);
    this.empty = washiText(this, how.font, how.size, 1);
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
      for (const text of [this.title, this.heads.team, this.heads.garden, this.foot, this.empty]) {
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
    if (
      this.actions.justPressed('cancel') ||
      this.actions.justPressed('menu') ||
      crossed(this, this.screen, teamLayout(this.screen.ui).panel)
    ) {
      playSfx(this, 'cancel');
      this.scene.stop();
      return;
    }
    const sides = this.sides();
    const counts = { team: sides.team.length, garden: sides.garden.length };
    const moves = gridMoves(this.actions);
    for (const move of moves) this.cursor = moveIn(this.cursor, move, counts);
    const tap = this.tapped(counts);
    if (tap === 'turns') this.cursor = moveIn(this.cursor, this.otherWay(), counts);
    if (
      moves.length > 0 ||
      tap === 'turns' ||
      tap === 'moves' ||
      // The wheel turns the list under the cursor (#534).
      this.scroll(this.cursor.side, mouseOf(this).lines, counts)
    ) {
      playSfx(this, 'menuMove');
      this.message = 'team.help';
      this.layout();
    }
    if (this.actions.justPressed('confirm') || tap === 'takes') {
      playSfx(this, 'confirm');
      this.send(sides[this.cursor.side][this.cursor.row]);
      this.layout();
    }
  }

  /** Compact, the way to the side that does not show. */
  private otherWay(): 'left' | 'right' {
    return this.cursor.side === 'team' ? 'right' : 'left';
  }

  /** Turns a list by `lines`; the cursor on it stays where it is on the screen. */
  private scroll(
    side: TeamCursor['side'],
    lines: number,
    counts: Record<TeamCursor['side'], number>,
  ): boolean {
    const size = teamLayout(this.screen.ui).rows[side].length;
    const top = this.top[side];
    const last = Math.max(0, counts[side] - size);
    const by = Math.max(0, Math.min(top + lines, last)) - top;
    if (by === 0) return false;
    this.top[side] += by;
    if (this.cursor.side === side) this.cursor = { side, row: this.cursor.row + by };
    return true;
  }

  /** Compact, one side at a time: the one the cursor is on, an arrow towards the other. */
  private shows(side: TeamCursor['side']): boolean {
    return !teamLayout(this.screen.ui).paged || this.cursor.side === side;
  }

  /** The two arrows and the bar of a list longer than its place; the arrow that leads nowhere is faint. */
  private drawTurns(g: Phaser.GameObjects.Graphics, side: TeamCursor['side'], count: number): void {
    const at = teamLayout(this.screen.ui);
    const { turn, bar } = teamStyle(this.screen.ui);
    const size = at.rows[side].length;
    const top = this.top[side];
    if (count <= size) return;
    for (const to of ['up', 'down'] as const) {
      const box = at.turns[side][to];
      const goes = to === 'up' ? top > 0 : top + size < count;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const tip = to === 'up' ? -turn.height / 2 : turn.height / 2;
      g.fillStyle(goes ? this.accent.color : WASHI_COLORS.ink, goes ? 1 : turn.faint);
      g.fillTriangle(x - turn.width / 2, y - tip, x + turn.width / 2, y - tip, x, y + tip);
    }
    const track = at.bars[side];
    const thumb = thumbOf(track, top, size, count);
    g.fillStyle(WASHI_COLORS.ink, bar.alpha);
    g.fillRect(track.x, track.y, track.width, track.height);
    g.fillStyle(this.accent.color, 1);
    g.fillRect(thumb.x, thumb.y, thumb.width, thumb.height);
  }

  /**
   * A finger or a click on a creature takes it (#486), one on the arrow turns the page.
   * An arrow over a list turns that one by a page (#539).
   * The mouse over a creature puts the cursor there (#534). Null: nothing changes.
   */
  private tapped(counts: Record<TeamCursor['side'], number>): 'takes' | 'turns' | 'moves' | null {
    const at = teamLayout(this.screen.ui);
    const sides = this.sides();
    const shown = (['team', 'garden'] as const)
      .filter((side) => this.shows(side))
      .flatMap((side) =>
        at.rows[side].map(({ rect }, i) => ({ side, row: this.top[side] + i, rect })),
      )
      .filter(({ side, row }) => sides[side][row] !== undefined);
    const arrows = (['team', 'garden'] as const)
      .filter((side) => this.shows(side) && counts[side] > at.rows[side].length)
      .flatMap((side) => (['up', 'down'] as const).map((to) => ({ side, to })));
    // Together: between an arrow and a creature, the nearest is the one meant.
    const aim = aimOn(this, this.screen, [
      ...shown.map(({ rect }) => rect),
      ...arrows.map(({ side, to }) => at.turns[side][to]),
    ]);
    const turn = aim === null ? undefined : arrows[aim.at - shown.length];
    if (aim !== null && turn !== undefined) {
      const page = at.rows[turn.side].length * (turn.to === 'up' ? -1 : 1);
      return aim.takes && this.scroll(turn.side, page, counts) ? 'moves' : null;
    }
    const line = aim === null ? undefined : shown[aim.at];
    if (aim !== null && line !== undefined) {
      const { side, row } = line;
      const moved = side !== this.cursor.side || row !== this.cursor.row;
      this.cursor = { side, row };
      return aim.takes ? 'takes' : moved ? 'moves' : null;
    }
    const { y, height } = at.divider;
    const arrow = pageArrowBox(at.panel, y + height / 2, this.otherWay());
    return at.paged && aimOn(this, this.screen, [arrow])?.takes === true ? 'turns' : null;
  }

  /** Who is on each side, the shiki first. */
  private sides(): Record<TeamCursor['side'], Member[]> {
    const { bonds, team, shiki } = progressOf(this.game);
    const member = (bond: number): Member[] => {
      const found = bonds[bond];
      if (found === undefined) return [];
      const { species, method, dark } = found;
      return [{ species, bond, method, dark: dark === true }];
    };
    return {
      team: [
        ...(shiki === null ? [] : [{ species: shiki, bond: null, method: null, dark: false }]),
        ...team.flatMap(member),
      ],
      garden: bonds.flatMap((_, i) => (team.includes(i) ? [] : member(i))),
    };
  }

  /** Sends a creature to the other side, or says why it stays. */
  private send(member: Member | undefined): void {
    if (member === undefined) return;
    const moved = member.bond === null ? 'shiki' : progressOf(this.game).toggleTeam(member.bond);
    this.message = moved === 'shiki' ? 'team.shikiStays' : `team.${moved}`;
    playSfx(this, 'menuMove');
    // The creature is gone from under the cursor: it stays on the list, or goes back to the team's.
    const count = this.sides()[this.cursor.side].length;
    this.cursor =
      count === 0
        ? { side: 'team', row: 0 }
        : { ...this.cursor, row: Math.min(this.cursor.row, count - 1) };
  }

  /** Writes every text and draws the panel. Only on a change: never once a frame. */
  private layout(): void {
    const at = teamLayout(this.screen.ui);
    const { rowAlpha, cursor, headerAlpha, foot } = teamStyle(this.screen.ui);
    const sides = this.sides();
    const g = this.paper.clear();
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
    g.fillStyle(WASHI_COLORS.ink, headerAlpha);
    for (const line of [at.headerLine, at.footLine, ...(at.paged ? [] : [at.divider])]) {
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    const put = (text: Phaser.GameObjects.Text, box: UiRect, content: string): void => {
      showText(text, content);
      text.setPosition(box.x, centred(box.y, box.height, text));
    };
    put(this.title, at.title, this.texts.t('team.title'));
    put(this.heads.team, at.heads.team, this.texts.t('team.team'));
    put(
      this.heads.garden,
      at.heads.garden,
      this.texts.t('team.garden', { count: sides.garden.length }),
    );
    this.heads.team.setVisible(this.shows('team'));
    this.heads.garden.setVisible(this.shows('garden'));
    if (at.paged && (this.cursor.side === 'garden' || sides.garden.length > 0)) {
      const to = this.cursor.side === 'team' ? 'right' : 'left';
      drawPageArrow(g, at.panel, at.divider.y + at.divider.height / 2, to, this.accent);
    }
    const message = this.texts.t(
      this.message === 'team.help' ? `team.help.${pointingOf(this)}` : this.message,
    );
    put(
      this.foot,
      at.foot,
      wrapText(message, metricsOf(foot.font), foot.size, at.foot.width).join('\n'),
    );
    const first = at.rows.garden[0];
    put(
      this.empty,
      first === undefined ? at.foot : first.name,
      sides.garden.length === 0 && !at.paged ? this.texts.t('team.empty') : '',
    );
    for (const side of ['team', 'garden'] as const) {
      const size = at.rows[side].length;
      if (this.cursor.side === side) {
        this.top[side] = windowTop(this.top[side], this.cursor.row, size);
      }
      // The team keeps its empty places in sight: they are there to fill.
      const count = side === 'team' ? TEAM_SIZE : sides.garden.length;
      this.top[side] = Math.max(0, Math.min(this.top[side], count - size));
      this.lines[side].forEach((line, i) => {
        const seen = this.shows(side) && i < size;
        line.name.setVisible(seen);
        line.how.setVisible(seen);
        if (!seen) line.icon.setVisible(false);
      });
      if (!this.shows(side)) continue;
      this.drawTurns(g, side, sides[side].length);
      at.rows[side].forEach((box, i) => {
        const index = this.top[side] + i;
        const member = sides[side][index];
        const line = this.lines[side][i];
        if (line === undefined) return;
        const chosen = this.cursor.side === side && this.cursor.row === index;
        if (chosen) drawChosen(g, box.rect);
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
        if (member.dark) line.icon.setTint(DARK_TINT);
        else line.icon.clearTint();
        line.icon
          .setTexture(SPECIES[member.species].sheet, 0)
          .setPosition(box.icon.x, box.icon.y)
          .setDisplaySize(box.icon.size, box.icon.size);
        put(line.name, box.name, SPECIES[member.species].name);
        put(
          line.how,
          box.how,
          this.texts.t(`team.how.${member.dark ? 'dark' : (member.method ?? 'shiki')}`),
        );
      });
    }
  }
}
