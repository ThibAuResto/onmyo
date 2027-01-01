import Phaser from 'phaser';
import { ATTACKS, SPECIES } from '../../data/combat/creatures';
import { DARK_TINT } from '../../data/combat/darkness';
import { TYPES } from '../../data/combat/types';
import { idleRow } from '../../data/gait';
import { playerSheet } from '../../data/player';
import { OPEN_FILES } from '../../data/ui/notebookArt';
import { TEAM_PAGE, teamPageStyle, WASHI_COLORS, type WashiFont } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { accentOf, type Accent } from '../core/ui/accent';
import { badgeWidth } from '../core/ui/battleLayout';
import type { UiRect } from '../core/ui/dialogueBand';
import { houseCover } from '../core/ui/notebooks';
import { MOST_ATTACKS, teamPageLayout, type TeamPageLayout } from '../core/ui/teamPage';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { howOf, membersOf, type Member } from '../progress/members';
import { titleFile, titleKey, titleLook } from '../story/files';
import { loadFiles } from './loadFiles';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { frameAt, SHEET_COLUMN } from './sheets';
import { aimOn, closingSeal, crossBox, crossed } from './taps';
import {
  centred,
  cssColor,
  drawBadge,
  drawChosen,
  drawCursor,
  drawPaper,
  drawSeal,
  frame,
  preloadWashi,
  washiText,
  type BadgeTexts,
} from './washi';

export const TEAM_PAGE_SCENE = 'TeamPage';

const STONE = cssColor(WASHI_COLORS.stone);

export interface TeamPageCall {
  /** Once closed; `all`, the menu it came from closes too. */
  readonly done: (all: boolean) => void;
}

interface Line {
  readonly icon: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly how: Phaser.GameObjects.Text;
  readonly badge: BadgeTexts;
}

/**
 * The notebook open at the team (#584): everyone before the school on the left,
 * with what the one chosen can do; each of them on the right. Nothing changes
 * here: the walled garden's keeper sees to that (`TeamScene`).
 */
export class TeamPageScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private call!: TeamPageCall;
  private team: readonly Member[] = [];
  private chosen = 0;

  private veil!: Phaser.GameObjects.Graphics;
  private book!: Phaser.GameObjects.Image;
  private picture!: Phaser.GameObjects.Image;
  private standing: Phaser.GameObjects.Image[] = [];
  private player!: Phaser.GameObjects.Image;
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private who!: Phaser.GameObjects.Text;
  private name!: Phaser.GameObjects.Text;
  private how!: Phaser.GameObjects.Text;
  private can!: Phaser.GameObjects.Text;
  private badge!: BadgeTexts;
  private empty!: Phaser.GameObjects.Text;
  private attacks: { readonly name: Phaser.GameObjects.Text; readonly badge: BadgeTexts }[] = [];
  private lines: Line[] = [];
  private all: Phaser.GameObjects.Text[] = [];

  constructor() {
    super(TEAM_PAGE_SCENE);
  }

  init(call: TeamPageCall): void {
    this.call = call;
    this.chosen = 0;
    this.all = [];
  }

  preload(): void {
    preloadWashi(this);
    const progress = progressOf(this.game);
    const cover = houseCover(progress.house);
    this.load.image(`notebook-open-${cover}`, OPEN_FILES[cover]);
    loadFiles(this, [titleFile(titleLook(progress))]);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    const progress = progressOf(this.game);
    this.accent = accentOf(progress.year);
    this.team = membersOf(progress).team;
    const P = TEAM_PAGE;
    const text = (font: WashiFont, size: number): Phaser.GameObjects.Text => {
      const made = washiText(this, font, size, 1);
      this.all.push(made);
      return made;
    };
    const badge = (): BadgeTexts => ({
      kanji: text('title', P.badge.kanjiSize),
      name: text('strong', P.badge.nameSize),
    });
    const sheet = (key: string): Phaser.GameObjects.Image =>
      this.add.image(0, 0, key, 0).setOrigin(0.5, 1);
    this.veil = this.add.graphics();
    this.book = this.add.image(0, 0, `notebook-open-${houseCover(progress.house)}`).setOrigin(0);
    this.picture = this.add.image(0, 0, titleKey(titleLook(progress))).setOrigin(0);
    this.standing = this.team.map(({ species, dark }) => {
      const image = sheet(SPECIES[species].sheet);
      return dark ? image.setTint(DARK_TINT) : image;
    });
    this.player = sheet(playerSheet(progress.avatar));
    this.paper = this.add.graphics();
    this.title = text(P.title.font, P.title.size);
    this.who = text(P.title.font, P.title.size);
    this.name = text(P.name.font, P.name.size);
    this.how = text(P.how.font, P.how.size).setColor(STONE);
    this.can = text(P.can.font, P.can.size);
    this.badge = badge();
    this.empty = text(P.how.font, P.how.size).setColor(STONE);
    this.attacks = Array.from({ length: MOST_ATTACKS }, () => ({
      name: text(P.attack.label.font, P.attack.label.size),
      badge: badge(),
    }));
    this.lines = this.team.map(({ species, dark }) => {
      const icon = this.add.image(0, 0, SPECIES[species].sheet, 0).setOrigin(0);
      if (dark) icon.setTint(DARK_TINT);
      return {
        icon,
        name: text(P.row.name.font, P.row.name.size),
        how: text(P.row.how.font, P.row.how.size).setColor(STONE),
        badge: badge(),
      };
    });
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const made of this.all) made.setResolution(layout.uiZoom);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
  }

  override update(time: number): void {
    this.player.setFrame(frameAt(SHEET_COLUMN.down, idleRow(time)));
    const at = teamPageLayout(this.screen.ui);
    const all = this.actions.justPressed('menu');
    if (
      all ||
      this.actions.justPressed('cancel') ||
      // Nothing to choose here: a confirm closes the page it reads.
      this.actions.justPressed('confirm') ||
      crossed(this, this.screen, at.panel)
    ) {
      playSfx(this, 'cancel');
      this.scene.stop();
      this.call.done(all);
      return;
    }
    const count = this.team.length;
    if (count === 0) return;
    const from = this.chosen;
    for (const move of gridMoves(this.actions)) {
      if (move === 'up' || move === 'down') {
        this.chosen = (this.chosen + (move === 'down' ? 1 : -1) + count) % count;
      }
    }
    const aim = aimOn(
      this,
      this.screen,
      at.rows.slice(0, count).map(({ rect }) => rect),
    );
    if (aim !== null) this.chosen = aim.at;
    if (from === this.chosen) return;
    playSfx(this, 'menuMove');
    this.layout();
  }

  /** Writes and draws everything. Only on a change: never once a frame. */
  private layout(): void {
    const { ui } = this.screen;
    const at = teamPageLayout(ui);
    const style = teamPageStyle(ui);
    const t = this.texts;
    const g = this.paper.clear();
    this.veil.clear().fillStyle(WASHI_COLORS.ink, style.veil).fillRect(0, 0, ui.width, ui.height);
    this.book.setVisible(at.book !== null);
    if (at.book === null) drawPaper(this.veil, at.panel, this.accent, { innerLine: false });
    else this.book.setPosition(at.panel.x, at.panel.y).setScale(at.book);
    drawSeal(g, crossBox(at.panel), this.accent, closingSeal(this));

    for (const text of [this.title, this.who]) text.setFontSize(style.title.size);
    this.put(this.title, at.title, t.t('team.team'));
    g.fillStyle(WASHI_COLORS.ink, style.lineAlpha);
    for (const line of at.left === null ? [at.line] : [at.line, at.left.line]) {
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    this.layoutPicture(at);

    const member = this.team[this.chosen];
    const first = at.rows[0];
    this.empty.setVisible(member === undefined);
    if (first !== undefined) {
      this.put(this.empty, { ...first.rect, x: first.icon.x + 6 }, t.t('menu.noTeam'));
    }
    at.rows.forEach((row, i) => {
      const line = this.lines[i];
      const shown = this.team[i];
      const on = i === this.chosen && shown !== undefined;
      if (on) drawChosen(g, row.rect);
      else frame(g, row.rect, WASHI_COLORS.ink, style.rowAlpha / (shown === undefined ? 2 : 1));
      if (on) {
        drawCursor(g, row.rect.x, row.rect.y + row.rect.height / 2, style.cursor, this.accent);
      }
      if (line === undefined || shown === undefined) return;
      const { size } = row.icon;
      line.icon.setPosition(row.icon.x, row.icon.y).setDisplaySize(size, size);
      line.name.setFontSize(style.row.name.size);
      this.put(line.name, row.name, SPECIES[shown.species].name);
      const { type } = SPECIES[shown.species];
      const y = row.under.y + Math.round((row.under.height - style.badge.height) / 2);
      const end = drawBadge(g, line.badge, style.badge, type, t, row.under.x, y);
      this.put(line.how, { ...row.under, x: end + style.badge.padX }, t.t(howOf(shown)));
    });

    at.attacks.forEach((box, i) => {
      const line = this.attacks[i];
      const id = member === undefined ? undefined : SPECIES[member.species].attacks[i];
      if (line === undefined) return;
      const all = [line.name, line.badge.kanji, line.badge.name];
      for (const text of all) text.setVisible(id !== undefined);
      if (id === undefined) return;
      const def = ATTACKS[id];
      frame(g, box, WASHI_COLORS.ink, style.rowAlpha);
      const { padX, label } = style.attack;
      line.name.setFontSize(label.size);
      this.put(line.name, { ...box, x: box.x + padX }, t.t(def.name));
      // On the right, once its width is known.
      showText(line.badge.name, t.t(TYPES[def.type].name));
      const width = badgeWidth(style.badge, line.badge.name.width);
      const y = box.y + Math.round((box.height - style.badge.height) / 2);
      drawBadge(g, line.badge, style.badge, def.type, t, box.x + box.width - padX - width, y);
    });
  }

  /** The left page: everyone in the picture, then who the one chosen is. None of it, compact. */
  private layoutPicture({ left }: TeamPageLayout): void {
    const member = this.team[this.chosen];
    const named = [this.name, this.how, this.can, this.badge.kanji, this.badge.name];
    for (const text of named) text.setVisible(left !== null && member !== undefined);
    for (const image of [this.picture, this.player, ...this.standing]) {
      image.setVisible(left !== null);
    }
    this.who.setVisible(left !== null);
    if (left === null) return;
    const progress = progressOf(this.game);
    const t = this.texts;
    const { badge, picture: P } = teamPageStyle(this.screen.ui);
    const { avatar, year } = progress;
    this.put(this.who, left.title, t.t('title.saved', { name: avatar.name, year }));
    const { x, y, width, height } = left.picture;
    const cut = { x: Math.round(P.cut.x - width / 2), y: Math.round(P.cut.y - height / 2) };
    this.picture.setCrop(cut.x, cut.y, width, height).setPosition(x - cut.x, y - cut.y);
    frame(this.paper, left.picture, WASHI_COLORS.ink, 1);
    // The player in the middle of them, as on the title.
    const [first, ...others] = this.standing;
    const row = [...others.slice(0, 1), this.player, ...(first ? [first] : []), ...others.slice(1)];
    row.forEach((image, i) => {
      const middle = x + width / 2 + (i - (row.length - 1) / 2) * P.pitch;
      image.setPosition(Math.round(middle), y + height - P.floor);
    });

    if (member === undefined) return;
    const { type, name } = SPECIES[member.species];
    this.put(this.name, left.name, name);
    showText(this.badge.name, t.t(TYPES[type].name));
    const end = left.name.x + left.name.width;
    const across = badgeWidth(badge, this.badge.name.width);
    const top = left.name.y + Math.round((left.name.height - badge.height) / 2);
    drawBadge(this.paper, this.badge, badge, type, t, end - across, top);
    this.put(this.how, left.how, t.t(howOf(member)));
    this.put(this.can, left.can, t.t('menu.attacks'));
  }

  /** A text at the left of its box, centred down it. */
  private put(text: Phaser.GameObjects.Text, box: UiRect, words: string): void {
    showText(text, words);
    text.setPosition(box.x, centred(box.y, box.height, text));
  }
}
