import type Phaser from 'phaser';
import { RECAP } from '../../../data/recap';
import { PAGE_ARROW, STORY_PAGE, storyPageStyle, WASHI_COLORS } from '../../../data/ui/washi';
import type { ScreenLayout } from '../../core/scale';
import type { UiRect } from '../../core/ui/dialogueBand';
import { SCHOOL_YEARS, stacked, storyPageLayout } from '../../core/ui/storyPage';
import { objectiveText } from '../../core/ui/objectiveText';
import { sideWords } from '../../core/ui/sideMenu';
import { shrunkSize } from '../../core/ui/titleLayout';
import { progressOf } from '../../progress/installProgress';
import { recapOf } from '../../story/recap';
import { spread } from '../pixelText';
import { aimOn } from '../taps';
import { centred, cssColor, drawChosen, drawCursor, INK } from '../washi';
import { BookSpread, type BookContext } from './page';

const STONE = cssColor(WASHI_COLORS.stone);
const MOST_PARTS = Math.max(...Object.values(RECAP).map((parts) => parts.length));

/** The story so far (#586): what is asked now, and each year lived, told again. */
export class StorySpread extends BookSpread {
  /** The school year told. */
  private chosen: number;
  private readonly year: number;
  private readonly objective: Phaser.GameObjects.Text;
  private readonly why: Phaser.GameObjects.Text;
  private readonly head: Phaser.GameObjects.Text;
  private readonly detail: Phaser.GameObjects.Text;
  private readonly numbers: readonly Phaser.GameObjects.Text[];
  private readonly names: readonly Phaser.GameObjects.Text[];
  private readonly told: readonly Phaser.GameObjects.Text[];

  constructor(context: BookContext) {
    super(context);
    this.box.add(this.paper);
    this.year = progressOf(context.scene.game).year;
    this.chosen = this.year;
    const P = STORY_PAGE;
    const many = (count: number, make: () => Phaser.GameObjects.Text) =>
      Array.from({ length: count }, make);
    this.objective = this.text(P.objective.font, P.objective.size);
    this.why = this.text(P.why.font, P.why.size).setColor(STONE);
    this.head = this.text(P.years.head.font, P.years.head.size);
    this.detail = this.text(P.detail.font, P.detail.size);
    const label = () => this.text(P.years.label.font, P.years.label.size);
    this.numbers = many(SCHOOL_YEARS, label);
    this.names = many(SCHOOL_YEARS, label);
    this.told = many(MOST_PARTS, () => this.text(P.told.font, P.told.size, this.rolled));
  }

  titles(): readonly [string, string] {
    const { texts } = this.context;
    return [texts.t('menu.now'), texts.t(`recap.${this.chosen}.title`)];
  }

  line({ ui }: ScreenLayout): number {
    return storyPageStyle(ui).told.height;
  }

  /** The rest of this year first, then among the years lived: those to come say nothing. */
  move(by: 1 | -1, screen: ScreenLayout): boolean {
    if (this.scroll.turn(by, this.line(screen))) return true;
    if (this.year === 1) return false;
    this.tell(((this.chosen - 1 + by + this.year) % this.year) + 1);
    return true;
  }

  private tell(year: number): void {
    this.chosen = year;
    this.scroll.top = 0;
  }

  point(screen: ScreenLayout): boolean {
    const { left, arrows } = storyPageLayout(screen.ui);
    const { scene } = this.context;
    if (arrows !== null) {
      if (this.year === 1) return false;
      const aim = aimOn(scene, screen, [arrows.before, arrows.after]);
      if (aim?.takes !== true) return false;
      this.tell(((this.chosen - 1 + (aim.at === 0 ? -1 : 1) + this.year) % this.year) + 1);
      return true;
    }
    const aim = aimOn(scene, screen, left?.years.slice(0, this.year) ?? []);
    if (aim === null || aim.at + 1 === this.chosen) return false;
    this.tell(aim.at + 1);
    return true;
  }

  layout({ ui }: ScreenLayout): void {
    const { texts: t, accent, asked } = this.context;
    const style = storyPageStyle(ui);
    const at = storyPageLayout(ui);
    const g = this.paper.clear();
    const { left } = at;
    for (const text of [this.objective, this.why, this.head, ...this.numbers, ...this.names]) {
      text.setVisible(left !== null);
    }
    if (left !== null) {
      const { now, head, years } = left;
      const { first, then } = sideWords(
        now,
        style,
        null,
        asked === null ? t.t('menu.noObjective') : objectiveText(t, asked),
        asked?.why === undefined ? null : t.t(asked.why),
      );
      spread(this.objective, first, style.objective);
      this.objective.setPosition(now.x, now.y);
      spread(this.why, then, style.why);
      this.why.setPosition(now.x, now.y + first.length * style.objective.height + style.why.gap);
      this.put(this.head, head, t.t('menu.years'));
      years.forEach((row, i) => {
        const [number, name] = [this.numbers[i], this.names[i]];
        if (number === undefined || name === undefined) return;
        const [year, lived] = [i + 1, i < this.year];
        const on = year === this.chosen;
        if (on) {
          drawChosen(g, row);
          drawCursor(g, row.x, row.y + row.height / 2, style.cursor, accent);
        }
        const { padX, numberWidth, label } = style.years;
        for (const text of [number, name]) text.setColor(lived ? INK : STONE);
        const x = row.x + padX;
        this.put(number, { ...row, x }, String(year), label.size);
        const words = lived ? t.t(`recap.${year}.title`) : '...';
        this.put(name, { ...row, x: x + numberWidth }, words, label.size);
      });
    }

    const of = t.t('menu.yearOf', { year: this.chosen });
    const titled = t.t('menu.yearTitle', {
      year: this.chosen,
      title: t.t(`recap.${this.chosen}.title`),
    });
    const words = this.chosen === this.year ? `${of}, ${t.t('menu.soFar')}` : of;
    // Compact, there is no title above: the line says it all.
    this.detail.setColor(left === null ? INK : STONE);
    this.put(this.detail, at.detail, left === null ? titled : words, style.detail.size);
    if (left === null) {
      const { width } = at.detail;
      const size = shrunkSize(style.detail.size, this.detail.width, width - 2 * at.detail.height);
      this.detail.setFontSize(size);
      this.detail.setY(centred(at.detail.y, at.detail.height, this.detail));
      const pages = this.year > 1 ? at.arrows : null;
      if (pages !== null) this.arrow(pages.before, -1);
      if (pages !== null) this.arrow(pages.after, 1);
    }

    const parts = recapOf(progressOf(this.context.scene.game), this.chosen).map((key) => t.t(key));
    const { blocks, height } = stacked(parts, at.told.width, style.told);
    this.scroll.fit(at.told, height);
    this.told.forEach((text, i) => {
      const block = blocks[i];
      text.setVisible(block !== undefined);
      if (block === undefined) return;
      spread(text, block.lines, style.told);
      text.setPosition(at.told.x, at.told.y + block.y);
    });
  }

  /** Up to the year before, down to the one after: left and right turn the pages. */
  private arrow(box: UiRect, to: 1 | -1): void {
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const [half, deep] = [PAGE_ARROW.height / 2, (PAGE_ARROW.width / 2) * to];
    this.paper.fillStyle(this.context.accent.color, 1);
    this.paper.fillTriangle(x - half, y - deep, x + half, y - deep, x, y + deep);
  }
}
