import Phaser from 'phaser';
import { OPEN_FILES } from '../../data/ui/notebookArt';
import { BOOK, bookStyle, PANEL, TAB_COLORS, WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { accentOf, type Accent } from '../core/ui/accent';
import { bookLayout, PAGE_IDS, turned, type PageId } from '../core/ui/book';
import { houseCover } from '../core/ui/notebooks';
import { shrunkSize } from '../core/ui/titleLayout';
import { textsOf } from '../i18n/installI18n';
import { actionsOf, readsOn } from '../input/installInput';
import { mouseOf } from '../input/installMouse';
import { pointerOf } from '../input/installPointer';
import { progressOf } from '../progress/installProgress';
import { titleFile, titleLook } from '../story/files';
import { KeysSpread } from './book/keysSpread';
import type { Objective } from '../core/ui/objectiveText';
import type { BookSpread } from './book/page';
import { StorySpread } from './book/storySpread';
import { TeamSpread } from './book/teamSpread';
import { loadFiles } from './loadFiles';
import { showText } from './pixelText';
import { fitReader, fitUiCamera, onScreenResize } from './screen';
import { aimOn, closingSeal, crossBox, crossed, inUi, slackOf } from './taps';
import { centred, cssColor, drawPaper, drawSeal, INK, preloadWashi, washiText } from './washi';

export const BOOK_SCENE = 'Book';

const PAPER = cssColor(WASHI_COLORS.paper);

export interface BookCall {
  readonly page: PageId;
  /** What the story asks now. */
  readonly asked: Objective | null;
  /** Once closed; `all`, the menu it came from closes too. */
  readonly done: (all: boolean) => void;
}

/**
 * The notebook open wide (#584, #586): the team, the story so far and the keys,
 * each behind its tab. Left and right turn the pages, up and down choose on
 * them. Nothing changes here, it is only read.
 */
export class BookScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private call!: BookCall;
  private page: PageId = 'team';
  /** Shows what of a long page holds on it. */
  private reader!: Phaser.Cameras.Scene2D.Camera;

  private veil!: Phaser.GameObjects.Graphics;
  private book!: Phaser.GameObjects.Image;
  private marks!: Phaser.GameObjects.Graphics;
  private seal!: Phaser.GameObjects.Graphics;
  private spreads!: Readonly<Record<PageId, BookSpread>>;
  private titles!: readonly [Phaser.GameObjects.Text, Phaser.GameObjects.Text];
  private tabs: readonly Phaser.GameObjects.Text[] = [];

  constructor() {
    super(BOOK_SCENE);
  }

  init(call: BookCall): void {
    this.call = call;
    this.page = call.page;
  }

  preload(): void {
    preloadWashi(this);
    const progress = progressOf(this.game);
    const cover = houseCover(progress.house);
    const image = { kind: 'image', key: `notebook-open-${cover}`, url: OPEN_FILES[cover] } as const;
    loadFiles(this, [image, titleFile(titleLook(progress))]);
  }

  create(): void {
    this.actions = actionsOf(this);
    readsOn(this);
    this.texts = textsOf(this);
    const { year, house } = progressOf(this.game);
    this.accent = accentOf(year);
    this.veil = this.add.graphics();
    this.book = this.add.image(0, 0, `notebook-open-${houseCover(house)}`).setOrigin(0);
    this.marks = this.add.graphics();
    const { texts, accent } = this;
    const context = { scene: this, texts, accent, asked: this.call.asked };
    this.spreads = {
      team: new TeamSpread(context),
      story: new StorySpread(context),
      keys: new KeysSpread(context),
    };
    const { title, tab } = BOOK;
    const heading = () => washiText(this, title.font, title.size, 1);
    this.titles = [heading(), heading()];
    this.tabs = PAGE_IDS.map(() => washiText(this, tab.label.font, tab.label.size, 1));
    this.seal = this.add.graphics();
    // The reader sees only what scrolls, and the other camera all the rest.
    const spreads = Object.values(this.spreads);
    const rolled = spreads.map((spread) => spread.rolled);
    this.reader = this.cameras.add();
    this.reader.ignore(this.children.list.filter((child) => !rolled.some((r) => r === child)));
    this.cameras.main.ignore(rolled);
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of [...this.titles, ...this.tabs]) text.setResolution(layout.uiZoom);
      for (const id of PAGE_IDS) this.spreads[id].sharpen(layout.uiZoom);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
  }

  override update(time: number): void {
    const spread = this.spreads[this.page];
    spread.tick?.(time);
    const at = bookLayout(this.screen.ui);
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
    let moved = false;
    const { top } = spread.scroll;
    let page = this.page;
    for (const move of gridMoves(this.actions)) {
      if (move === 'left' || move === 'right') page = turned(page, move === 'right' ? 1 : -1);
      else moved = spread.move(move === 'down' ? 1 : -1, this.screen) || moved;
    }
    const tab = aimOn(this, this.screen, at.tabs);
    if (tab?.takes === true) page = PAGE_IDS[tab.at] ?? page;
    else if (!this.scrolls(spread)) moved = spread.point(this.screen) || moved;
    if (!moved && page === this.page) {
      if (spread.scroll.top !== top) this.layout();
      return;
    }
    if (page !== this.page) spread.scroll.drop();
    this.page = page;
    playSfx(this, 'menuMove');
    this.layout();
  }

  /** The wheel, its bar, or a finger on the page (#594); true while the bar has the pointer. */
  private scrolls(spread: BookSpread): boolean {
    const { scroll } = spread;
    const { gap, width, slack } = BOOK.bar;
    const mouse = mouseOf(this);
    let bar = scroll.held === 'bar';
    for (const move of pointerOf(this)) {
      const at = inUi(move, this.screen);
      if (move.kind === 'down') {
        const track = scroll.bar(gap, width)?.track;
        if (track === undefined) continue;
        scroll.grab(at, track, mouse.used ? slack : slackOf(this, this.screen), !mouse.used);
        bar ||= scroll.held === 'bar';
      } else if (move.kind === 'move') scroll.drag(at);
      else scroll.drop();
    }
    scroll.by(mouse.lines * spread.line(this.screen));
    return bar;
  }

  /** Writes and draws everything. Only on a change: never once a frame. */
  private layout(): void {
    const { ui } = this.screen;
    const at = bookLayout(ui);
    const style = bookStyle(ui);
    const { ink } = WASHI_COLORS;
    this.veil.clear().fillStyle(ink, style.veil).fillRect(0, 0, ui.width, ui.height);
    this.book.setVisible(at.zoom !== null);
    if (at.zoom === null) drawPaper(this.veil, at.panel, this.accent, { innerLine: false });
    else this.book.setPosition(at.panel.x, at.panel.y).setScale(at.zoom);
    drawSeal(this.seal.clear(), crossBox(at.panel), this.accent, closingSeal(this));
    for (const id of PAGE_IDS) {
      this.spreads[id].box.setVisible(id === this.page);
      this.spreads[id].rolled.setVisible(id === this.page);
    }

    const g = this.marks.clear();
    this.tabs.forEach((label, i) => {
      const [id, box] = [PAGE_IDS[i], at.tabs[i]];
      if (id === undefined || box === undefined) return;
      const on = id === this.page;
      g.fillStyle(ink, 1).fillRect(box.x, box.y, box.width, box.height);
      g.fillStyle(on ? WASHI_COLORS.paper : TAB_COLORS[id], 1);
      g.fillRect(box.x + 1, box.y + 1, box.width - 2, box.height - 2);
      // The one open keeps its colour at its edge.
      g.fillStyle(TAB_COLORS[id], 1).fillRect(box.x + 1, box.y + 1, 3, box.height - 2);
      showText(label.setColor(on ? INK : PAPER), this.texts.t(`menu.${id}`));
      const x = box.x + Math.round((box.width + 2 - label.width) / 2);
      label.setPosition(x, centred(box.y, box.height, label));
    });

    const spread = this.spreads[this.page];
    const words = spread.titles();
    g.fillStyle(ink, style.lineAlpha);
    this.titles.forEach((text, i) => {
      const page = i === 0 ? at.left : at.right;
      const { size } = style.title;
      // Compact, the tabs stand there.
      text.setVisible(at.left !== null);
      if (page === null) return;
      g.fillRect(page.line.x, page.line.y, page.line.width, page.line.height);
      showText(text.setFontSize(size), words[i] ?? '');
      // The cross takes the end of the right one.
      const room = page.title.width - (i === 0 ? 0 : PANEL.seal.size);
      text.setFontSize(shrunkSize(size, text.width, room));
      text.setPosition(page.title.x, centred(page.title.y, page.title.height, text));
    });
    spread.layout(this.screen);
    fitReader(this.reader, this.screen, spread.scroll.view, spread.scroll.top);
    const bar = spread.scroll.bar(BOOK.bar.gap, BOOK.bar.width);
    if (bar === null) return;
    const { track, thumb } = bar;
    g.fillStyle(ink, BOOK.bar.alpha).fillRect(track.x, track.y, track.width, track.height);
    g.fillStyle(this.accent.color, 1).fillRect(thumb.x, thumb.y, thumb.width, thumb.height);
  }
}
