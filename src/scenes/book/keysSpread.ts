import type Phaser from 'phaser';
import { FIGHT_HELP, ISLAND_HELP } from '../../../data/keysHelp';
import { KEYS_PAGE, KEY_PROMPT, keysPageStyle, WASHI_COLORS } from '../../../data/ui/washi';
import type { ScreenLayout } from '../../core/scale';
import { fightLines, keysOf, keysPageLayout } from '../../core/ui/keysPage';
import { controlNameOf, isTouched } from '../../input/installInput';
import { progressOf } from '../../progress/installProgress';
import { spread } from '../pixelText';
import { aimOn } from '../taps';
import { centred, cssColor, drawCursor } from '../washi';
import { BookSpread, type BookContext } from './page';

const STONE = cssColor(WASHI_COLORS.stone);

/** What each key does, and how a fight goes (#586): only what was learned. */
export class KeysSpread extends BookSpread {
  /** Compact, which half shows. */
  private half: 'island' | 'fight' = 'island';
  private single = false;
  private readonly island: readonly {
    readonly cap: Phaser.GameObjects.Text;
    readonly label: Phaser.GameObjects.Text;
  }[];
  private readonly fight: readonly {
    readonly name: Phaser.GameObjects.Text;
    readonly how: Phaser.GameObjects.Text;
  }[];
  private readonly note: Phaser.GameObjects.Text;

  constructor(context: BookContext) {
    super(context);
    this.box.add(this.paper);
    const { row, cap, note, fight } = KEYS_PAGE;
    this.island = ISLAND_HELP.map(() => ({
      cap: this.text(cap.font, cap.size).setColor(KEY_PROMPT.colors.key),
      label: this.text(row.label.font, row.label.size),
    }));
    this.fight = FIGHT_HELP.map(() => ({
      name: this.text(fight.name.font, fight.name.size, this.rolled),
      how: this.text(fight.text.font, fight.text.size, this.rolled),
    }));
    this.note = this.text(note.font, note.size).setColor(STONE);
  }

  titles(): readonly [string, string] {
    const { texts } = this.context;
    return [texts.t('menu.onIsland'), texts.t('menu.inFight')];
  }

  line({ ui }: ScreenLayout): number {
    return keysPageStyle(ui).fight.text.height;
  }

  move(by: 1 | -1, screen: ScreenLayout): boolean {
    return this.scroll.turn(by, this.line(screen)) || this.turnOver();
  }

  private turnOver(): boolean {
    if (!this.single) return false;
    this.scroll.top = 0;
    this.half = this.half === 'island' ? 'fight' : 'island';
    return true;
  }

  point(screen: ScreenLayout): boolean {
    const { other } = keysPageLayout(screen.ui);
    if (other === null) return false;
    return aimOn(this.context.scene, screen, [other])?.takes === true && this.turnOver();
  }

  layout({ ui }: ScreenLayout): void {
    const { scene, texts: t, accent } = this.context;
    const progress = progressOf(scene.game);
    const style = keysPageStyle(ui);
    const at = keysPageLayout(ui);
    const g = this.paper.clear();
    this.single = at.other !== null;
    const shows = (half: 'island' | 'fight'): boolean => !this.single || this.half === half;

    const known = ISLAND_HELP.filter(({ spell }) => spell === undefined || progress.knows(spell));
    this.island.forEach(({ cap, label }, i) => {
      const help = known[i];
      const row = at.island[i];
      const on = help !== undefined && row !== undefined && shows('island');
      for (const text of [cap, label]) text.setVisible(on);
      if (!on) return;
      const { height, padX, size } = style.cap;
      const name = keysOf(help, isTouched(scene))
        .map((action) => controlNameOf(scene, t, action))
        .join(' / ');
      const box = { ...row.caps, x: row.caps.x + padX };
      this.put(cap, box, name, size);
      const top = row.caps.y + Math.round((row.caps.height - height) / 2);
      const width = Math.ceil(cap.width) + 2 * padX;
      g.fillStyle(KEY_PROMPT.colors.edge, 1).fillRect(row.caps.x, top, width, height);
      g.fillStyle(KEY_PROMPT.colors.pill, 1);
      g.fillRect(row.caps.x + 1, top + 1, width - 2, height - 3);
      cap.setY(centred(top, height - 1, cap));
      this.put(label, row.label, t.t(help.text), style.row.label.size);
    });
    this.note.setVisible(shows('island') && !isTouched(scene));
    const after = at.island[known.length]?.caps.y ?? at.note.y;
    this.put(this.note, { ...at.note, y: after }, t.t('menu.mouse'), style.note.size);

    const advice = FIGHT_HELP.filter(({ spell }) => spell === undefined || progress.knows(spell));
    const key = controlNameOf(scene, t, 'confirm');
    const { lines, height: long } = fightLines(
      ui,
      advice.map(({ text }) => t.t(text, { key })),
    );
    this.scroll.fit(at.fight, shows('fight') ? long : 0);
    const { x, y, width } = at.fight;
    this.fight.forEach(({ name, how }, i) => {
      const help = advice[i];
      const line = lines[i];
      const on = help !== undefined && line !== undefined && shows('fight');
      for (const text of [name, how]) text.setVisible(on);
      if (!on) return;
      const { fight } = style;
      const box = { x, y: y + line.y, width, height: fight.name.height };
      this.put(name, box, t.t(help.name), fight.name.size);
      spread(how, line.lines, fight.text);
      how.setPosition(x + line.textX, y + line.textY);
    });
    if (at.other === null) return;
    // The other half is one press down, or one click there.
    const { other } = at;
    (['island', 'fight'] as const).forEach((half, i) => {
      const cx = other.x + other.width * (i === 0 ? 0.3 : 0.7);
      const cy = other.y + other.height / 2;
      if (half === this.half) drawCursor(g, cx, cy, 5, accent);
      else g.fillStyle(WASHI_COLORS.stone, 0.5).fillRect(cx - 1, cy - 1, 3, 3);
    });
  }
}
