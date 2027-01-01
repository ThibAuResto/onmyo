import type Phaser from 'phaser';
import { ATTACKS, SPECIES } from '../../../data/combat/creatures';
import { DARK_TINT } from '../../../data/combat/darkness';
import { TYPES } from '../../../data/combat/types';
import { idleRow } from '../../../data/gait';
import { playerSheet } from '../../../data/player';
import { TEAM_PAGE, teamPageStyle, WASHI_COLORS, type TeamPageStyle } from '../../../data/ui/washi';
import type { ScreenLayout } from '../../core/scale';
import { badgeWidth } from '../../core/ui/battleLayout';
import { MOST_ATTACKS, pitchIn, teamPageLayout, type TeamPageLayout } from '../../core/ui/teamPage';
import { progressOf } from '../../progress/installProgress';
import { howOf, membersOf, type Member } from '../../progress/members';
import { titleKey, titleLook } from '../../story/files';
import { showText } from '../pixelText';
import { frameAt, SHEET_COLUMN } from '../sheets';
import { aimOn } from '../taps';
import { cssColor, drawBadge, drawChosen, drawCursor, frame, type BadgeTexts } from '../washi';
import { BookSpread, type BookContext } from './page';

const STONE = cssColor(WASHI_COLORS.stone);

interface Line {
  readonly icon: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly how: Phaser.GameObjects.Text;
  readonly badge: BadgeTexts;
}

/**
 * The team (#584): everyone before the school on the left, with what the one
 * chosen can do; each of them on the right. Nothing changes here: the walled
 * garden's keeper sees to that (`TeamScene`).
 */
export class TeamSpread extends BookSpread {
  private readonly team: readonly Member[];
  private chosen = 0;
  private readonly picture: Phaser.GameObjects.Image;
  private readonly standing: readonly Phaser.GameObjects.Image[];
  private readonly player: Phaser.GameObjects.Image;
  private readonly name: Phaser.GameObjects.Text;
  private readonly how: Phaser.GameObjects.Text;
  private readonly can: Phaser.GameObjects.Text;
  private readonly badge: BadgeTexts;
  private readonly empty: Phaser.GameObjects.Text;
  private readonly attacks: readonly {
    readonly name: Phaser.GameObjects.Text;
    readonly badge: BadgeTexts;
  }[];
  private readonly lines: readonly Line[];

  constructor(context: BookContext) {
    super(context);
    const { scene } = context;
    const progress = progressOf(scene.game);
    this.team = membersOf(progress).team;
    const P = TEAM_PAGE;
    const badge = (into = this.box): BadgeTexts => ({
      kanji: this.text('title', P.badge.kanjiSize, into),
      name: this.text('strong', P.badge.nameSize, into),
    });
    const sheet = (key: string, dark = false): Phaser.GameObjects.Image => {
      const image = scene.add.image(0, 0, key, 0);
      return dark ? image.setTint(DARK_TINT) : image;
    };
    this.picture = scene.add.image(0, 0, titleKey(titleLook(progress))).setOrigin(0);
    this.standing = this.team.map(({ species, dark }) =>
      sheet(SPECIES[species].sheet, dark).setOrigin(0.5, 1),
    );
    this.player = sheet(playerSheet(progress.avatar)).setOrigin(0.5, 1);
    this.box.add([this.picture, ...this.standing, this.player, this.paper]);
    this.name = this.text(P.name.font, P.name.size);
    this.how = this.text(P.how.font, P.how.size).setColor(STONE);
    this.can = this.text(P.can.font, P.can.size);
    this.badge = badge();
    this.empty = this.text(P.how.font, P.how.size, this.rolled).setColor(STONE);
    this.attacks = Array.from({ length: MOST_ATTACKS }, () => ({
      name: this.text(P.attack.label.font, P.attack.label.size),
      badge: badge(),
    }));
    this.lines = this.team.map(({ species, dark }) => {
      const icon = sheet(SPECIES[species].sheet, dark).setOrigin(0);
      this.rolled.add(icon);
      return {
        icon,
        name: this.text(P.row.name.font, P.row.name.size, this.rolled),
        how: this.text(P.row.how.font, P.row.how.size, this.rolled).setColor(STONE),
        badge: badge(this.rolled),
      };
    });
  }

  titles(): readonly [string, string] {
    const { scene, texts } = this.context;
    const { avatar, year } = progressOf(scene.game);
    return [texts.t('title.saved', { name: avatar.name, year }), texts.t('team.team')];
  }

  line({ ui }: ScreenLayout): number {
    return Math.round(teamPageStyle(ui).row.height / 3);
  }

  move(by: 1 | -1, { ui }: ScreenLayout): boolean {
    const count = this.team.length;
    if (count < 2) return false;
    this.chosen = (this.chosen + by + count) % count;
    const row = teamPageLayout(ui).rows[this.chosen];
    if (row !== undefined) this.scroll.reveal(row.rect);
    return true;
  }

  point(screen: ScreenLayout): boolean {
    const { rows } = teamPageLayout(screen.ui);
    const aim = aimOn(
      this.context.scene,
      screen,
      rows.slice(0, this.team.length).map(({ rect }) => this.scroll.shown(rect)),
    );
    if (aim === null || aim.at === this.chosen) return false;
    this.chosen = aim.at;
    return true;
  }

  override tick(time: number): void {
    this.player.setFrame(frameAt(SHEET_COLUMN.down, idleRow(time)));
  }

  layout({ ui }: ScreenLayout): void {
    const { texts: t, accent } = this.context;
    const at = teamPageLayout(ui);
    const style = teamPageStyle(ui);
    const g = this.paper.clear();
    this.layoutPicture(at, style);

    const member = this.team[this.chosen];
    const first = at.rows[0];
    const r = this.rolledPaper.clear();
    this.scroll.fit(at.list, at.long);
    this.empty.setVisible(member === undefined);
    if (first !== undefined) {
      this.put(this.empty, { ...first.rect, x: first.icon.x + 6 }, t.t('menu.noTeam'));
    }
    at.rows.forEach((row, i) => {
      const line = this.lines[i];
      const shown = this.team[i];
      const on = i === this.chosen && shown !== undefined;
      if (on) drawChosen(r, row.rect);
      else frame(r, row.rect, WASHI_COLORS.ink, style.rowAlpha / (shown === undefined ? 2 : 1));
      if (on) {
        drawCursor(r, row.rect.x, row.rect.y + row.rect.height / 2, style.cursor, accent);
      }
      if (line === undefined || shown === undefined) return;
      const { size } = row.icon;
      line.icon.setPosition(row.icon.x, row.icon.y).setDisplaySize(size, size);
      line.name.setFontSize(style.row.name.size);
      this.put(line.name, row.name, SPECIES[shown.species].name);
      const { type } = SPECIES[shown.species];
      const y = row.under.y + Math.round((row.under.height - style.badge.height) / 2);
      const end = drawBadge(r, line.badge, style.badge, type, t, row.under.x, y);
      const how = row.how ?? { ...row.under, x: end + style.badge.padX };
      this.put(line.how, how, t.t(howOf(shown)));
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
  private layoutPicture({ left }: TeamPageLayout, style: TeamPageStyle): void {
    const member = this.team[this.chosen];
    const named = [this.name, this.how, this.can, this.badge.kanji, this.badge.name];
    for (const text of named) text.setVisible(left !== null && member !== undefined);
    for (const image of [this.picture, this.player, ...this.standing]) {
      image.setVisible(left !== null);
    }
    if (left === null) return;
    const t = this.context.texts;
    const { badge, picture: P } = style;
    const { x, y, width, height } = left.picture;
    const cut = { x: Math.round(P.cut.x - width / 2), y: Math.round(P.cut.y - height / 2) };
    this.picture.setCrop(cut.x, cut.y, width, height).setPosition(x - cut.x, y - cut.y);
    frame(this.paper, left.picture, WASHI_COLORS.ink, 1);
    // The player in the middle of them, as on the title.
    const [first, ...others] = this.standing;
    const row = [...others.slice(0, 1), this.player, ...(first ? [first] : []), ...others.slice(1)];
    const pitch = pitchIn(width, row.length, P.pitch);
    row.forEach((image, i) => {
      const middle = x + width / 2 + (i - (row.length - 1) / 2) * pitch;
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
}
