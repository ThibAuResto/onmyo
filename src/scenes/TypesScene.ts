import Phaser from 'phaser';
import { SPECIES } from '../../data/combat/creatures';
import { TYPES, type TypeId } from '../../data/combat/types';
import { TYPE_PANEL, typePanelStyle, WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import { typeLine } from '../core/ui/typeLine';
import { shares, TYPE_ORDER, typeLayout, type TypeArrow } from '../core/ui/typePanel';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { centred, cssColor, drawPageArrow, drawPaper, preloadWashi, washiText } from './washi';
import { aimOn, closingSeal, crossed, pageArrowBox } from './taps';

export const TYPES_SCENE = 'Types';

interface NodeTexts {
  readonly type: TypeId;
  readonly kanji: Phaser.GameObjects.Text;
  readonly name: Phaser.GameObjects.Text;
}

/**
 * The two circles of types as Kiku teaches them (#149, docs/types.md): the
 * pentagram of nature and the round of the soul. The arrows pick a type: what
 * it beats lights up in the accent, what beats it in ink.
 */
export class TypesScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private cursor = 0;
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private foot!: Phaser.GameObjects.Text;
  private nodes: NodeTexts[] = [];

  constructor() {
    super(TYPES_SCENE);
  }

  init(): void {
    // The player's own type first: the one they fight with.
    const { shiki } = progressOf(this.game);
    this.cursor = shiki === null ? 0 : Math.max(0, TYPE_ORDER.indexOf(SPECIES[shiki].type));
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    const { title, kanji, name, foot } = TYPE_PANEL;
    this.paper = this.add.graphics();
    this.title = washiText(this, title.font, title.size, 1);
    this.foot = washiText(this, foot.font, foot.size, 1);
    this.nodes = TYPE_ORDER.map((type) => ({
      type,
      kanji: washiText(this, kanji.font, kanji.size, 1).setColor(
        cssColor(WASHI_COLORS[TYPES[type].kanjiColor]),
      ),
      name: washiText(this, name.font, name.size, 1),
    }));
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      const { kanji: seal } = typePanelStyle(layout.ui);
      for (const text of [this.title, this.foot, ...this.nodes.flatMap((n) => [n.kanji, n.name])]) {
        text.setResolution(layout.uiZoom);
      }
      for (const node of this.nodes) node.kanji.setFontSize(seal.size);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
  }

  override update(): void {
    if (
      (['confirm', 'cancel', 'menu'] as const).some((action) => this.actions.justPressed(action)) ||
      crossed(this, this.screen, typeLayout(this.screen.ui).panel)
    ) {
      playSfx(this, 'cancel');
      this.scene.stop();
      return;
    }
    const moves = gridMoves(this.actions);
    const tapped = this.tapped();
    if (moves.length === 0 && !tapped) return;
    for (const move of moves) {
      const by = move === 'right' || move === 'down' ? 1 : -1;
      this.cursor = (this.cursor + by + TYPE_ORDER.length) % TYPE_ORDER.length;
    }
    playSfx(this, 'menuMove');
    this.layout();
  }

  /** A finger on a type shows it (#486), or the mouse over it (#534); one on the arrow turns to the other circle. */
  private tapped(): boolean {
    const { ui } = this.screen;
    const { paged, nodes, panel, headerLine, footLine } = typeLayout(ui);
    const { node: size } = typePanelStyle(ui);
    const chosen = TYPE_ORDER[this.cursor] ?? 'fire';
    // The seal of each, then the name beside it.
    const shown = nodes.filter(({ type }) => shares(paged, type, chosen));
    const seals = shown.map(({ at }) => ({
      x: at.x - size / 2,
      y: at.y - size / 2,
      width: size,
      height: size,
    }));
    const aim = aimOn(this, this.screen, [...seals, ...shown.map(({ name }) => name)]);
    const to = TYPES[chosen].circle === 'nature' ? 'right' : 'left';
    const arrow = pageArrowBox(panel, (headerLine.y + footLine.y) / 2, to);
    const type =
      aim !== null
        ? shown[aim.at % shown.length]?.type
        : paged && aimOn(this, this.screen, [arrow])?.takes === true
          ? TYPE_ORDER.find((other) => TYPES[other].circle !== TYPES[chosen].circle)
          : undefined;
    if (type === undefined || type === chosen) return false;
    this.cursor = TYPE_ORDER.indexOf(type);
    return true;
  }

  /** Writes every text and draws the circles. Only on a change: never once a frame. */
  private layout(): void {
    const { ui } = this.screen;
    const at = typeLayout(ui);
    const p = typePanelStyle(ui);
    const chosen = TYPE_ORDER[this.cursor] ?? 'fire';
    const g = this.paper.clear();
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
    g.fillStyle(WASHI_COLORS.ink, p.headerAlpha);
    for (const line of [at.headerLine, at.footLine]) {
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    showText(this.title, this.texts.t('types.title'));
    this.title.setPosition(at.title.x, centred(at.title.y, at.title.height, this.title));
    const says = typeLine(chosen, this.texts);
    showText(
      this.foot,
      wrapText(says, metricsOf(p.foot.font), p.foot.size, at.foot.width).join('\n'),
    );
    this.foot.setPosition(at.foot.x, centred(at.foot.y, at.foot.height, this.foot));

    const seen = at.arrows.filter((arrow) => shares(at.paged, arrow.from, chosen));
    // The faint ones first, so that the chosen type's cross over them.
    for (const arrow of seen) this.arrow(g, arrow, WASHI_COLORS.ink, p.arrow.faint);
    for (const arrow of seen) {
      if (arrow.to === chosen) this.arrow(g, arrow, WASHI_COLORS.ink, 1);
      if (arrow.from === chosen) this.arrow(g, arrow, this.accent.color, 1);
    }
    at.nodes.forEach((node, i) => {
      const texts = this.nodes[i];
      if (texts === undefined) return;
      const shown = shares(at.paged, node.type, chosen);
      texts.kanji.setVisible(shown);
      texts.name.setVisible(shown);
      if (!shown) return;
      const r = p.node / 2;
      if (node.type === chosen) {
        g.fillStyle(this.accent.color, 1).fillCircle(node.at.x, node.at.y, r + 2 * p.ring);
        g.fillStyle(WASHI_COLORS.white, 1).fillCircle(node.at.x, node.at.y, r + p.ring);
      }
      g.fillStyle(WASHI_COLORS.ink, 1).fillCircle(node.at.x, node.at.y, r);
      g.fillStyle(TYPES[node.type].color, 1).fillCircle(node.at.x, node.at.y, r - 1);
      showText(texts.kanji, TYPES[node.type].kanji);
      texts.kanji.setPosition(
        Math.round(node.at.x - texts.kanji.width / 2),
        centred(node.at.y - r, p.node, texts.kanji),
      );
      showText(texts.name, this.texts.t(TYPES[node.type].name));
      const { x, y, width, height } = node.name;
      // Beside its seal, a name leans on it; over or under, it is centred.
      const slack = width - texts.name.width;
      const lean = x >= node.at.x ? 0 : x + width <= node.at.x ? slack : slack / 2;
      texts.name.setPosition(Math.round(x + lean), centred(y, height, texts.name));
    });
    if (at.paged) {
      const to = TYPES[chosen].circle === 'nature' ? 'right' : 'left';
      const y = (at.headerLine.y + at.footLine.y) / 2;
      drawPageArrow(g, at.panel, y, to, this.accent);
    }
  }

  private arrow(
    g: Phaser.GameObjects.Graphics,
    { start, end }: TypeArrow,
    color: number,
    alpha: number,
  ): void {
    const { width, head } = typePanelStyle(this.screen.ui).arrow;
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const ux = (end.x - start.x) / length;
    const uy = (end.y - start.y) / length;
    const neck = { x: end.x - ux * head, y: end.y - uy * head };
    g.lineStyle(width, color, alpha).lineBetween(start.x, start.y, neck.x, neck.y);
    const half = head / 2;
    g.fillStyle(color, alpha).fillTriangle(
      end.x,
      end.y,
      neck.x - uy * half,
      neck.y + ux * half,
      neck.x + uy * half,
      neck.y - ux * half,
    );
  }
}
