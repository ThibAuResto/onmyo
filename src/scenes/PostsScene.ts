import Phaser from 'phaser';
import type { SheetKey } from '../../data/characters';
import { SPECIES } from '../../data/combat/creatures';
import { DARK_TINT } from '../../data/combat/darkness';
import { POSTS_PANEL, postsStyle, WASHI_COLORS } from '../../data/ui/washi';
import { POSTS } from '../../data/vigil';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { postsLayout } from '../core/ui/postsPanel';
import { boxAt, type Point } from '../core/ui/tap';
import {
  back,
  chosen,
  dropped,
  FIRST_BOARD,
  moved,
  type Asks,
  type Board,
  type Spot,
} from '../core/vigil/board';
import { dusk, mayWatch, placed, POST_IDS, watching, type PostId } from '../core/vigil/vigil';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { pointerOf } from '../input/installPointer';
import { progressOf, type Progress } from '../progress/installProgress';
import { keptNow } from '../story/storyNow';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { mouseOf } from '../input/installMouse';
import { closingSeal, crossed, inUi, pageArrowBox } from './taps';
import {
  centred,
  drawChosen,
  drawCursor,
  drawPageArrow,
  drawPaper,
  drawSealButton,
  frame,
  preloadWashi,
  washiText,
} from './washi';

export const POSTS_SCENE = 'Posts';

/** What the mouse or the finger went down on, until it is let go. */
interface Press {
  readonly at: Point;
  /** What a click there does; an arrow of the tray turns its page. */
  readonly spot: Spot | 'left' | 'right';
  /** The creature under it, and the post it was at. */
  readonly bond: number | null;
  readonly from: PostId | null;
  /** It has gone far enough to carry that creature along. */
  carries: boolean;
}

interface Card {
  readonly icon: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly who: Phaser.GameObjects.Text;
  readonly how: Phaser.GameObjects.Text;
}

/**
 * The day before a vigil (docs/year-6.md, #533): a card for each post, and under
 * them every creature of the player's but the shiki, the garden's included. One is
 * dragged onto a post, or a post is chosen, then a creature, either way round.
 * A post left alone is held by someone of the school.
 */
export class PostsScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private board: Board = FIRST_BOARD;
  /** The page of the tray in sight. */
  private page = 0;
  private press: Press | null = null;
  /** What the mouse is over. */
  private over: Spot | null = null;
  /** What was just refused, until the next move. */
  private refused: number | null = null;
  private decided = false;
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private note!: Phaser.GameObjects.Text;
  private night!: Phaser.GameObjects.Text;
  private cards!: readonly Card[];
  private tray!: readonly Phaser.GameObjects.Image[];
  private held!: Phaser.GameObjects.Image;

  constructor() {
    super(POSTS_SCENE);
  }

  /** True once the player let the night fall, false if they left it for later. */
  get nightFalls(): boolean {
    return this.decided;
  }

  init(): void {
    this.board = FIRST_BOARD;
    this.page = 0;
    this.press = null;
    this.over = null;
    this.refused = null;
    this.decided = false;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(this.progress.year);
    const { title, name, how, note, button, slots } = POSTS_PANEL;
    this.paper = this.add.graphics();
    this.title = washiText(this, title.font, title.size, 1);
    this.note = washiText(this, note.font, note.size, 1);
    this.night = washiText(this, button.text.font, button.text.size, 1);
    const image = (): Phaser.GameObjects.Image =>
      this.add.image(0, 0, SPECIES.aobi.sheet, 0).setOrigin(0);
    this.cards = POST_IDS.map(() => ({
      icon: image(),
      name: washiText(this, name.font, name.size, 1),
      who: washiText(this, name.font, name.size, 1),
      how: washiText(this, how.font, how.size, 1),
    }));
    this.tray = Array.from({ length: slots }, image);
    this.held = image().setOrigin(0.5).setVisible(false);
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      const texts = this.cards.flatMap((card) => [card.name, card.who, card.how]);
      for (const text of [this.title, this.note, this.night, ...texts]) {
        text.setResolution(layout.uiZoom);
      }
      this.draw();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.draw()),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.pointWith(''));
  }

  override update(): void {
    if (crossed(this, this.screen, postsLayout(this.screen.ui).panel)) {
      playSfx(this, 'cancel');
      this.scene.stop();
      return;
    }
    for (const { kind, ...at } of pointerOf(this)) {
      this.pointed(kind, inUi(at, this.screen));
      if (this.decided) return;
    }
    if (this.press !== null) return;
    if (this.actions.justPressed('cancel') || this.actions.justPressed('menu')) {
      playSfx(this, 'cancel');
      const board = back(this.board);
      if (board === null) this.scene.stop();
      else this.goes(board);
      return;
    }
    const moves = gridMoves(this.actions);
    if (moves.length > 0) {
      playSfx(this, 'menuMove');
      this.goes(moves.reduce((board, move) => moved(board, move, this.bonds.length), this.board));
    }
    if (this.actions.justPressed('confirm')) this.choose(this.board.cursor);
  }

  private get progress(): Progress {
    return progressOf(this.game);
  }

  private get bonds(): Progress['bonds'] {
    return this.progress.bonds;
  }

  /** The keys, or a click, moved the cursor: the tray turns to it. */
  private goes(board: Board): void {
    this.board = board;
    this.over = null;
    this.refused = null;
    const { slots } = postsLayout(this.screen.ui);
    if (board.cursor.on === 'bond') this.page = Math.floor(board.cursor.bond / slots.length);
    this.draw();
  }

  private choose(spot: Spot): void {
    const { board, asks } = chosen(this.progress.vigil, this.board, spot, this.bonds.length);
    this.goes(board);
    if (asks === null) playSfx(this, 'confirm');
    else this.does(asks);
  }

  private does(asks: Asks): void {
    const { progress } = this;
    if (asks.does === 'refuse') {
      playSfx(this, 'cancel');
      this.refused = asks.bond;
      this.draw();
      return;
    }
    playSfx(this, 'confirm');
    if (asks.does === 'night') {
      progress.vigil = dusk(progress.vigil);
      this.decided = true;
      this.scene.stop();
      return;
    }
    progress.vigil = placed(progress.vigil, asks.post, asks.bond);
    this.draw();
  }

  /** The mouse or a finger, in interface pixels. */
  private pointed(kind: 'down' | 'move' | 'up' | 'lost', at: Point): void {
    const { press } = this;
    if (kind === 'down') this.press = this.pressAt(at);
    else if (kind === 'move' && press === null) this.hovers(this.spotAt(at));
    else if (kind === 'move') this.carries(at);
    else {
      this.press = null;
      this.held.setVisible(false);
      this.over = null;
      this.pointWith('');
      if (press !== null && kind === 'up') this.letGo(press, at);
      this.draw();
    }
  }

  private pressAt(at: Point): Press | null {
    const spot = this.spotAt(at) ?? this.arrowAt(at);
    if (spot === null) return null;
    const { vigil } = this.progress;
    const from = typeof spot === 'object' && spot.on === 'post' ? spot.post : null;
    const bond =
      typeof spot === 'object' && spot.on === 'bond'
        ? spot.bond
        : from === null
          ? null
          : vigil.posts[from];
    return { at, spot, bond, from, carries: false };
  }

  /** Carries the creature it went down on, once it has gone a little way. */
  private carries(at: Point): void {
    const { press } = this;
    if (press === null || press.bond === null) return;
    const own = this.bonds[press.bond];
    if (own === undefined || !mayWatch(this.progress.vigil, press.bond)) return;
    const { held } = postsStyle(this.screen.ui);
    if (!press.carries) {
      if (Math.hypot(at.x - press.at.x, at.y - press.at.y) < held.from) return;
      press.carries = true;
      this.board = { cursor: this.board.cursor, post: null, hand: null };
      this.refused = null;
      playSfx(this, 'menuMove');
      this.held.setTexture(SPECIES[own.species].sheet, 0).setDisplaySize(held.icon, held.icon);
      if (own.dark === true) this.held.setTint(DARK_TINT);
      else this.held.clearTint();
      this.held.setVisible(true);
      this.over = null;
      this.draw();
    }
    this.held.setPosition(Math.round(at.x), Math.round(at.y));
    const spot = this.spotAt(at);
    this.hovers(spot?.on === 'post' ? spot : null);
  }

  private letGo({ spot, bond, from, carries }: Press, at: Point): void {
    if (carries && bond !== null) {
      const over = this.spotAt(at);
      const post = over?.on === 'post' ? over.post : null;
      const asks = dropped(this.progress.vigil, bond, from, post);
      if (asks !== null) this.does(asks);
      return;
    }
    if (spot === 'left' || spot === 'right') {
      playSfx(this, 'menuMove');
      this.page += spot === 'left' ? -1 : 1;
      return;
    }
    // Let go elsewhere, a click counts for nothing.
    const over = this.spotAt(at);
    if (over !== null && JSON.stringify(over) === JSON.stringify(spot)) this.choose(spot);
  }

  private hovers(spot: Spot | null): void {
    const carries = this.press?.carries === true;
    if (carries || spot !== null) {
      this.pointWith(carries ? 'grabbing' : spot?.on === 'bond' ? 'grab' : 'pointer');
    }
    if (JSON.stringify(spot) === JSON.stringify(this.over)) return;
    this.over = spot;
    this.refused = null;
    this.draw();
  }

  private pointWith(cursor: string): void {
    mouseOf(this).looks(cursor);
  }

  private spotAt(at: Point): Spot | null {
    const { cards, slots, button } = postsLayout(this.screen.ui);
    const first = this.page * slots.length;
    const spots: { spot: Spot; box: UiRect }[] = [
      ...POST_IDS.flatMap((post, i) => {
        const card = cards[i];
        return card === undefined ? [] : [{ spot: { on: 'post', post } as const, box: card.rect }];
      }),
      ...slots
        .map(({ rect }, i) => ({ spot: { on: 'bond', bond: first + i } as const, box: rect }))
        .filter(({ spot }) => spot.bond < this.bonds.length),
      { spot: { on: 'night' }, box: button },
    ];
    const hit = boxAt(
      spots.map(({ box }) => box),
      at,
    );
    return hit === null ? null : (spots[hit]?.spot ?? null);
  }

  /** The ways the tray may turn. */
  private get turns(): ('left' | 'right')[] {
    const { slots } = postsLayout(this.screen.ui);
    return [
      ...(this.page > 0 ? (['left'] as const) : []),
      ...((this.page + 1) * slots.length < this.bonds.length ? (['right'] as const) : []),
    ];
  }

  private arrowAt(at: Point): 'left' | 'right' | null {
    const { panel, slots } = postsLayout(this.screen.ui);
    const y = middleOf(slots[0]?.rect ?? panel);
    const { turns } = this;
    const hit = boxAt(
      turns.map((to) => pageArrowBox(panel, y, to)),
      at,
    );
    return hit === null ? null : (turns[hit] ?? null);
  }

  /** Whoever stands at a post tonight. */
  private at(post: PostId): { sheet: SheetKey; name: string; how: string; dark: boolean } {
    const { vigil } = this.progress;
    const bond = vigil.posts[post];
    const own = bond === null ? undefined : this.bonds[bond];
    if (own === undefined) {
      const { name, sheet } = POSTS[post].holder;
      return {
        sheet: keptNow(sheet, this.progress),
        name: this.texts.t(name),
        how: this.texts.t('vigil.school'),
        dark: false,
      };
    }
    const { sheet, name } = SPECIES[own.species];
    return { sheet, name, how: this.texts.t(`vigil.how.${own.method}`), dark: own.dark === true };
  }

  private nameOf(bond: number): string {
    const own = this.bonds[bond];
    return own === undefined ? '' : SPECIES[own.species].name;
  }

  /** What the note under the cards says now. */
  private says(): string {
    const t: Translator['t'] = (key, params) => this.texts.t(key, params);
    const { board, over, press, refused } = this;
    if (refused !== null) return t('vigil.tooTired', { name: this.nameOf(refused) });
    if (press?.carries === true && press.bond !== null) {
      const name = this.nameOf(press.bond);
      if (over?.on !== 'post' || over.post === press.from) return t('vigil.carry', { name });
      return t('vigil.drop', { name, who: this.at(over.post).name });
    }
    const spot = over ?? board.cursor;
    if (spot.on === 'night') return t('vigil.nightHelp');
    if (spot.on === 'bond' && board.hand !== spot.bond) {
      const { vigil } = this.progress;
      const name = this.nameOf(spot.bond);
      const method = this.bonds[spot.bond]?.method;
      if (!mayWatch(vigil, spot.bond)) return t('vigil.tooTired', { name });
      if (board.post !== null && vigil.posts[board.post] === spot.bond) {
        return t('vigil.remove', { name });
      }
      if (method !== undefined) return t(`vigil.does.${method}`, { name });
    }
    if (board.hand !== null) return t('vigil.put', { name: this.nameOf(board.hand) });
    return t('vigil.help');
  }

  /** Writes every text and draws the panel. Only on a change: never once a frame. */
  private draw(): void {
    const at = postsLayout(this.screen.ui);
    const style = postsStyle(this.screen.ui);
    // A larger page, after a change of text size, may leave fewer of them.
    const pages = Math.ceil(this.bonds.length / at.slots.length);
    this.page = Math.max(0, Math.min(this.page, pages - 1));
    const { board, over, press } = this;
    const { vigil } = this.progress;
    const g = this.paper.clear();
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
    showText(this.title, this.texts.t('vigil.title'));
    this.title.setPosition(at.title.x, centred(at.title.y, at.title.height, this.title));
    const isAt = (spot: Spot | null, on: Spot): boolean =>
      JSON.stringify(spot) === JSON.stringify(on);
    const box = (rect: UiRect, spot: Spot, picked: boolean): void => {
      const under = over === null && press === null && isAt(board.cursor, spot);
      if (under || picked || isAt(over, spot)) drawChosen(g, rect);
      else frame(g, rect, WASHI_COLORS.ink, style.lineAlpha);
      // Half done: this one waits for the other.
      if (picked) {
        for (const by of [0, 1]) frame(g, grown(rect, by), this.accent.color, 1);
      }
      if (under) drawCursor(g, rect.x, middleOf(rect), style.cursor, this.accent);
    };
    const put = (text: Phaser.GameObjects.Text, rect: UiRect, content: string): void => {
      showText(text, content);
      const x = rect.x + Math.round((rect.width - text.width) / 2);
      text.setPosition(x, centred(rect.y, rect.height, text));
    };
    const picture = (
      image: Phaser.GameObjects.Image,
      { x, y, width, height }: UiRect,
      sheet: SheetKey,
      dark: boolean,
    ): Phaser.GameObjects.Image => {
      if (dark) image.setTint(DARK_TINT);
      else image.clearTint();
      return image.setTexture(sheet, 0).setPosition(x, y).setDisplaySize(width, height);
    };
    const carried = press?.carries === true ? press.bond : null;
    POST_IDS.forEach((post, i) => {
      const [rects, card] = [at.cards[i], this.cards[i]];
      if (rects === undefined || card === undefined) return;
      const spot = { on: 'post', post } as const;
      const target = carried !== null && isAt(over, spot);
      box(rects.rect, spot, board.post === post || target);
      const { sheet, name, how, dark } = this.at(post);
      const away = carried !== null && vigil.posts[post] === carried;
      picture(card.icon, rects.icon, sheet, dark).setAlpha(away ? style.awayAlpha : 1);
      card.name.setFontSize(style.name.size);
      card.who.setFontSize(style.name.size);
      put(card.name, rects.name, this.texts.t(POSTS[post].name));
      put(card.who, rects.who, name);
      card.how.setVisible(rects.how !== null);
      if (rects.how !== null) put(card.how, rects.how, how);
    });
    const { font, size } = style.note;
    showText(this.note, wrapText(this.says(), metricsOf(font), size, at.note.width).join('\n'));
    this.note.setPosition(at.note.x, centred(at.note.y, at.note.height, this.note));
    const away = watching(vigil);
    this.tray.forEach((image, i) => {
      const rects = at.slots[i];
      const bond = this.page * at.slots.length + i;
      const own = this.bonds[bond];
      image.setVisible(rects !== undefined && own !== undefined);
      if (rects === undefined || own === undefined) return;
      box(rects.rect, { on: 'bond', bond }, board.hand === bond);
      const busy = away.includes(bond) || bond === carried || !mayWatch(vigil, bond);
      picture(image, rects.icon, SPECIES[own.species].sheet, own.dark === true).setAlpha(
        busy ? style.awayAlpha : 1,
      );
    });
    const trayY = middleOf(at.slots[0]?.rect ?? at.panel);
    for (const to of this.turns) drawPageArrow(g, at.panel, trayY, to, this.accent);
    const night = { on: 'night' } as const;
    const under = over === null && press === null && isAt(board.cursor, night);
    showText(this.night, this.texts.t('vigil.night'));
    drawSealButton(g, this.night, at.button, style, this.accent, under || isAt(over, night));
    if (under) drawCursor(g, at.button.x, middleOf(at.button), style.cursor, this.accent);
  }
}

const middleOf = ({ y, height }: UiRect): number => y + height / 2;

const grown = ({ x, y, width, height }: UiRect, by: number): UiRect => ({
  x: x - by,
  y: y - by,
  width: width + 2 * by,
  height: height + 2 * by,
});
