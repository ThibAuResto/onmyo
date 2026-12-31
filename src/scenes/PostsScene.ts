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
import { dragHint } from '../core/ui/dragHint';
import { postsLayout } from '../core/ui/postsPanel';
import { boxAt, type Point } from '../core/ui/tap';
import {
  back,
  chosen,
  dropped,
  FIRST_BOARD,
  moved,
  heldAt,
  postOf,
  type Asks,
  type Board,
  type Held,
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
import { pointingOf } from '../input/pointing';
import { wantsStill } from './motion';
import { closingSeal, crossed, inUi, pageArrowBox, slackOf } from './taps';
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
  /** Who is under it. */
  readonly held: Held | null;
  /** It has gone far enough to carry them along. */
  carries: boolean;
}

type Refusal = Extract<Asks, { does: 'refuse' | 'keeps' }>;

/** Someone as drawn and named, and what they will do. */
interface Look {
  readonly sheet: SheetKey;
  readonly name: string;
  readonly how: string;
  readonly dark: boolean;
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
 * A post left alone is held by someone of the school, who waits in the place of the
 * creature standing in for them (#537).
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
  private refused: Refusal | null = null;
  /** The keys were used last: the note says what they do. */
  private keyed = false;
  /** For how long the gesture has been shown; null once the player has done anything. */
  private hintMs: number | null = 0;
  private decided = false;
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private note!: Phaser.GameObjects.Text;
  private night!: Phaser.GameObjects.Text;
  private cards!: readonly Card[];
  private tray!: readonly Phaser.GameObjects.Image[];
  private held!: Phaser.GameObjects.Image;
  private hand!: Phaser.GameObjects.Graphics;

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
    this.keyed = false;
    this.hintMs = 0;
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
    this.hand = drawHand(this.add.graphics(), this.accent).setVisible(false);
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

  override update(_time: number, delta: number): void {
    if (crossed(this, this.screen, postsLayout(this.screen.ui).panel)) {
      playSfx(this, 'cancel');
      this.scene.stop();
      return;
    }
    for (const { kind, ...at } of pointerOf(this)) {
      this.pointed(kind, inUi(at, this.screen));
      if (this.decided) return;
    }
    this.showHint(delta);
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
      this.keyed = true;
      this.endHint();
      playSfx(this, 'menuMove');
      this.goes(moves.reduce((board, move) => moved(board, move, this.bonds.length), this.board));
    }
    if (this.actions.justPressed('confirm')) {
      this.endHint();
      this.choose(this.board.cursor);
    }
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
    if (asks.does === 'refuse' || asks.does === 'keeps') {
      playSfx(this, 'cancel');
      this.refused = asks;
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
    if (kind === 'down') {
      this.endHint();
      this.keyed = false;
      this.press = this.pressAt(at);
    } else if (kind === 'move' && press === null) this.hovers(this.spotAt(at));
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
    const held = typeof spot === 'object' ? heldAt(this.progress.vigil, spot) : null;
    return { at, spot, held, carries: false };
  }

  /** Carries who it went down on, once it has gone a little way. */
  private carries(at: Point): void {
    const { press } = this;
    if (press === null || press.held === null) return;
    const who = press.held;
    if (who.who === 'bond' && !mayWatch(this.progress.vigil, who.bond)) return;
    const { held } = postsStyle(this.screen.ui);
    if (!press.carries) {
      if (Math.hypot(at.x - press.at.x, at.y - press.at.y) < held.from) return;
      press.carries = true;
      this.board = { cursor: this.board.cursor, post: null, hand: null };
      this.refused = null;
      playSfx(this, 'menuMove');
      this.lift(this.looksOf(who));
      this.over = null;
      this.draw();
    }
    this.held.setPosition(Math.round(at.x), Math.round(at.y));
    const spot = this.spotAt(at);
    this.hovers(spot?.on === 'night' ? null : spot);
  }

  /** What the mouse, the finger or the hint carries. */
  private lift({ sheet, dark }: Look): void {
    const { icon } = postsStyle(this.screen.ui).held;
    this.held.setTexture(sheet, 0).setDisplaySize(icon, icon).setAlpha(1).setVisible(true);
    if (dark) this.held.setTint(DARK_TINT);
    else this.held.clearTint();
  }

  /** While nobody is at a post, a hand drags a creature to one, again and again (#537). */
  private showHint(delta: number): void {
    if (this.hintMs === null) return;
    const { vigil } = this.progress;
    const { cards, slots } = postsLayout(this.screen.ui);
    const bond = this.bonds.findIndex((_, i) => mayWatch(vigil, i));
    const [from, to] = [slots[bond]?.icon, cards[0]?.icon];
    if (watching(vigil).length > 0 || from === undefined || to === undefined) {
      this.endHint();
      return;
    }
    if (this.hintMs === 0) this.lift(this.looksOf({ who: 'bond', bond, from: null }));
    this.hintMs += delta;
    // Asked for less motion, the hand waits on the creature: the note says the rest.
    const { way, alpha } = wantsStill() ? { way: 0, alpha: 1 } : dragHint(this.hintMs);
    const x = Math.round(Phaser.Math.Linear(from.x + from.width / 2, to.x + to.width / 2, way));
    const y = Math.round(Phaser.Math.Linear(middleOf(from), middleOf(to), way));
    this.held.setPosition(x, y).setAlpha(alpha * HINT_ALPHA);
    this.hand.setPosition(x, y).setAlpha(alpha).setVisible(true);
  }

  private endHint(): void {
    if (this.hintMs === null) return;
    this.hintMs = null;
    this.held.setVisible(false);
    this.hand.setVisible(false);
  }

  private letGo({ spot, held, carries }: Press, at: Point): void {
    if (carries && held !== null) {
      const asks = dropped(this.progress.vigil, held, this.spotAt(at));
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
      this.pointWith(carries ? 'grabbing' : spot?.on === 'night' ? 'pointer' : 'grab');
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
      slackOf(this, this.screen),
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
      slackOf(this, this.screen),
    );
    return hit === null ? null : (turns[hit] ?? null);
  }

  /** Whoever stands at a post tonight. */
  private at(post: PostId): Look {
    return this.looksOf(
      heldAt(this.progress.vigil, { on: 'post', post }) ?? { who: 'school', post },
    );
  }

  private looksOf(held: Held): Look {
    const own = held.who === 'bond' ? this.bonds[held.bond] : undefined;
    if (held.who === 'school' || own === undefined) {
      const { name, sheet } = POSTS[held.who === 'school' ? held.post : POST_IDS[0]].holder;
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
    if (refused !== null) return this.refusal(refused);
    const { vigil } = this.progress;
    if (press?.carries === true && press.held !== null) {
      const { held } = press;
      const asks = dropped(vigil, held, over);
      if (asks?.does === 'place') {
        const { post, bond } = asks;
        const comes: Held =
          bond === null ? { who: 'school', post } : { who: 'bond', bond, from: null };
        return t('vigil.drop', { name: this.looksOf(comes).name, who: this.at(post).name });
      }
      if (asks?.does === 'refuse' || asks?.does === 'keeps') return this.refusal(asks);
      const { name } = this.looksOf(held);
      if (held.who === 'bond') return t('vigil.carry', { name });
      return vigil.posts[held.post] === null
        ? t('vigil.swap', { name })
        : this.refusal({ does: 'keeps', post: held.post });
    }
    const spot = over ?? board.cursor;
    const does = t(`vigil.press.${pointingOf(this)}`);
    if (spot.on === 'night') return t('vigil.nightHelp', { does });
    if (spot.on === 'bond' && board.hand !== spot.bond) {
      const name = this.nameOf(spot.bond);
      const method = this.bonds[spot.bond]?.method;
      if (!mayWatch(vigil, spot.bond)) return t('vigil.tooTired', { name });
      const post = postOf(vigil, spot.bond);
      if (post !== null) {
        const { name: back } = this.looksOf({ who: 'school', post });
        return t('vigil.remove', { does, name: back, who: name });
      }
      if (method !== undefined) return t(`vigil.does.${method}`, { name });
    }
    if (board.hand !== null) return t('vigil.put', { name: this.nameOf(board.hand) });
    return t(this.keyed ? 'vigil.helpKeys' : 'vigil.help');
  }

  private refusal(refused: Refusal): string {
    if (refused.does === 'refuse') {
      return this.texts.t('vigil.tooTired', { name: this.nameOf(refused.bond) });
    }
    const { post } = refused;
    const { name } = this.looksOf({ who: 'school', post });
    return this.texts.t('vigil.holder', { name, post: this.texts.t(POSTS[post].name) });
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
    const carried = press?.carries === true ? press.held : null;
    const lands = carried !== null && dropped(vigil, carried, over)?.does === 'place';
    /** Its picture is in the hand: faint where it was taken. */
    const lifted = (spot: Spot): boolean =>
      carried !== null && JSON.stringify(heldAt(vigil, spot)) === JSON.stringify(carried);
    POST_IDS.forEach((post, i) => {
      const [rects, card] = [at.cards[i], this.cards[i]];
      if (rects === undefined || card === undefined) return;
      const spot = { on: 'post', post } as const;
      box(rects.rect, spot, board.post === post || (lands && isAt(over, spot)));
      const { sheet, name, how, dark } = this.at(post);
      picture(card.icon, rects.icon, sheet, dark).setAlpha(lifted(spot) ? style.awayAlpha : 1);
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
    this.tray.forEach((image, i) => {
      const rects = at.slots[i];
      const bond = this.page * at.slots.length + i;
      const own = this.bonds[bond];
      image.setVisible(rects !== undefined && own !== undefined);
      if (rects === undefined || own === undefined) return;
      const spot = { on: 'bond', bond } as const;
      box(rects.rect, spot, board.hand === bond || (lands && isAt(over, spot)));
      // At a post, whoever it stands in for waits in its place.
      const { sheet, dark } = this.looksOf(
        heldAt(vigil, spot) ?? { who: 'bond', bond, from: null },
      );
      const busy = lifted(spot) || !mayWatch(vigil, bond);
      picture(image, rects.icon, sheet, dark).setAlpha(busy ? style.awayAlpha : 1);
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

/** How strong the creature of the hint shows: it is not there. */
const HINT_ALPHA = 0.75;

/** The hand that shows how to drag, a pixel a sign: `#` its outline, `o` its inside. */
const HAND = [
  '...##........',
  '..#oo#.......',
  '..#oo#.......',
  '..#oo#.......',
  '..#oo###.....',
  '..#oo#oo###..',
  '###oo#oo#oo#.',
  '#oo#ooooooo#.',
  '#ooooooooooo#',
  '.#oooooooooo#',
  '..#ooooooooo#',
  '..#oooooooo#.',
  '...#ooooooo#.',
  '...#########.',
] as const;

/** Its finger is on (0, 0). */
function drawHand(g: Phaser.GameObjects.Graphics, accent: Accent): Phaser.GameObjects.Graphics {
  for (const [sign, color] of [
    ['#', WASHI_COLORS.ink],
    ['o', accent.moon],
  ] as const) {
    g.fillStyle(color, 1);
    HAND.forEach((row, y) => {
      [...row].forEach((at, x) => {
        if (at === sign) g.fillRect(x - 3, y, 1, 1);
      });
    });
  }
  return g;
}

const middleOf = ({ y, height }: UiRect): number => y + height / 2;

const grown = ({ x, y, width, height }: UiRect, by: number): UiRect => ({
  x: x - by,
  y: y - by,
  width: width + 2 * by,
  height: height + 2 * by,
});
