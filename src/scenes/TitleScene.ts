import Phaser from 'phaser';
import { idleRow, PERSON_CYCLES } from '../../data/gait';
import {
  DEFAULT_AVATAR,
  LOOKS,
  NAME_LETTERS,
  NAME_MAX,
  OUTFITS,
  playerSheet,
  type Avatar,
} from '../../data/player';
import { fighterArt, isPerson } from '../../data/characters';
import { DARK_TINT } from '../../data/combat/darkness';
import { HOUSES } from '../../data/houses';
import { PLACE_NAMES } from '../../data/places';
import {
  AVATAR_PANEL,
  avatarStyle,
  DARK,
  isCompact,
  TITLE,
  titleStyle,
  WASHI_COLORS,
  type WashiFont,
} from '../../data/ui/washi';
import { hushMusic, wantMusic } from '../audio/music';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { titleGames, type TitleGames } from '../core/save/titleGames';
import { SLOTS, type Slot, type SlotView } from '../core/save/Saves';
import { accentOf, type Accent } from '../core/ui/accent';
import {
  DONE,
  isName,
  letterAfter,
  moveOnBoard,
  NAME_ACTIONS,
  typed,
  type BoardCursor,
} from '../core/ui/avatar';
import type { UiRect } from '../core/ui/dialogueBand';
import {
  artZoom,
  AVATAR_ROWS,
  avatarLayout,
  clearOf,
  nameSize,
  shrunkSize,
  standings,
  titleEntries,
} from '../core/ui/titleLayout';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { textsOf } from '../i18n/installI18n';
import { actionsOf, padOf } from '../input/installInput';
import { Progress, progressOf } from '../progress/installProgress';
import type { GameSave } from '../save/gameSave';
import { autoSaveOf } from '../save/installSave';
import { reloadIntoGame, takeResume } from '../save/resume';
import { goDark, reloadInTheDark } from './home';
import { MISSION_HEARD, TITLE_SCENE, WORLD_SCENE } from './keys';
import { showText } from './pixelText';
import {
  titleFiles,
  titleGameFiles,
  titleKey,
  titleLook,
  titleTeam,
  type Stander,
} from '../story/files';
import { loadFiles } from './loadFiles';
import { frameAt, SHEET_COLUMN } from './sheets';
import { NOTEBOOKS_SCENE, type NotebooksCall } from './NotebooksScene';
import { fitUiCamera, onScreenResize } from './screen';
import { SETTINGS_SCENE } from './SettingsScene';
import {
  centred,
  cssColor,
  drawChosen,
  drawCursor,
  drawPaper,
  frame,
  pebble,
  preloadWashi,
  washiText,
} from './washi';
import { stepAt } from '../core/ui/tap';
import { pointingOf } from '../input/pointing';
import { aimOn, closingSeal, crossed, inUi, tapAt } from './taps';

/** `continue` only shows once there is a game (#271). */
const ENTRIES = ['continue', 'begin', 'books', 'settings'] as const;
type Entry = (typeof ENTRIES)[number];
/** The steps of a walk on the spot, by row of the sheet, facing us. */
const STEPS = PERSON_CYCLES.walk.rows;

/** Someone before the school, as they are drawn. */
interface Shown extends Stander {
  readonly image: Phaser.GameObjects.Image;
}

/**
 * The first screen (#220, #582): the boat on its way, or, once there is a game,
 * the player and their team before the school. From there, the last game
 * played, a new one in a free notebook, all the notebooks, or the settings.
 */
export class TitleScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private phase: 'title' | 'avatar' | 'letters' | 'leaving' = 'title';
  private entry = 0;
  private slots: SlotView<GameSave>[] = [];
  private games: TitleGames<GameSave> = { resume: null, free: null };
  /** Where the new game goes. */
  private target: Slot = 1;
  /** What went wrong, over the entries. */
  private failed = false;
  /** While the slots are read or written: input is ignored. */
  private busy = false;
  private row = 0;
  private board: BoardCursor = { row: 0, col: 0 };
  private avatar!: Avatar;
  private step = 0;

  private sky!: Phaser.GameObjects.Image;
  private shadows!: Phaser.GameObjects.Graphics;
  private team: Shown[] = [];
  private paper!: Phaser.GameObjects.Graphics;
  private name!: Phaser.GameObjects.Text;
  private who!: Phaser.GameObjects.Text;
  private where!: Phaser.GameObjects.Text;
  private entries: Phaser.GameObjects.Text[] = [];
  private heading!: Phaser.GameObjects.Text;
  private foot!: Phaser.GameObjects.Text;
  private labels: Phaser.GameObjects.Text[] = [];
  private values: Phaser.GameObjects.Text[] = [];
  private written!: Phaser.GameObjects.Text;
  private letters: Phaser.GameObjects.Text[][] = [];
  private figure!: Phaser.GameObjects.Image;

  constructor() {
    super(TITLE_SCENE);
  }

  preload(): void {
    preloadWashi(this);
    loadFiles(this, titleFiles());
  }

  create(): void {
    this.registry.remove(MISSION_HEARD);
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    wantMusic(this, 'theme');
    hushMusic(this, 1);
    const progress = progressOf(this.game);
    this.accent = accentOf(progress.year);
    this.avatar = DEFAULT_AVATAR;
    this.phase = 'title';
    this.entry = 0;
    this.failed = false;
    this.slots = [];
    this.team = [];
    // The player already chose, just before the page reloaded.
    if (takeResume() && autoSaveOf(this).saves.loaded !== null) {
      this.play();
      return;
    }
    // Nothing shows until it is known whose game it is: no other picture first (#595).
    this.cameras.main.setVisible(false);
    const { row, foot, letter, written, title } = AVATAR_PANEL;
    this.sky = this.add.image(0, 0, titleKey('arrival')).setOrigin(0);
    this.shadows = this.add.graphics();
    this.paper = this.add.graphics();
    this.name = washiText(this, TITLE.name.font, TITLE.name.size, 1)
      .setColor(cssColor(WASHI_COLORS.paper))
      .setShadow(0, 2, cssColor(WASHI_COLORS.ink), 0, false, true);
    const pale = (font: WashiFont, size: number): Phaser.GameObjects.Text =>
      washiText(this, font, size, 1)
        .setColor(cssColor(WASHI_COLORS.paper))
        .setShadow(0, 1, cssColor(WASHI_COLORS.ink), 0, false, true);
    this.who = pale(TITLE.saved.who.font, TITLE.saved.who.size);
    this.where = pale(TITLE.saved.where.font, TITLE.saved.where.size);
    this.entries = ENTRIES.map(() => pale(TITLE.entry.font, TITLE.entry.size));
    this.heading = washiText(this, title.font, title.size, 1);
    this.foot = washiText(this, foot.font, foot.size, 1);
    this.labels = AVATAR_ROWS.map(() => washiText(this, row.label.font, row.label.size, 1));
    this.values = AVATAR_ROWS.map(() => washiText(this, row.label.font, row.label.size, 1));
    this.written = washiText(this, written.font, written.size, 1);
    this.letters = [...NAME_LETTERS.map((line) => [...line]), [...NAME_ACTIONS]].map((line) =>
      line.map(() => washiText(this, letter.font, letter.size, 1)),
    );
    this.figure = this.add
      .image(0, 0, playerSheet(this.avatar), 0)
      .setOrigin(0.5, AVATAR_PANEL.figureMiddle)
      .setScale(AVATAR_PANEL.zoom);
    this.time.addEvent({
      delay: AVATAR_PANEL.stepMs,
      loop: true,
      callback: () => {
        this.step = (this.step + 1) % STEPS.length;
        this.figure.setFrame(frameAt(SHEET_COLUMN.down, STEPS[this.step] ?? 0));
      },
    });
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of this.allTexts()) text.setResolution(layout.uiZoom);
      this.sky.setDisplaySize(layout.ui.width, layout.ui.height);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
    void this.readSlots();
  }

  /** What the slots hold decides the entries: input waits for it. */
  private async readSlots(): Promise<void> {
    const { saves } = autoSaveOf(this);
    this.busy = true;
    try {
      this.slots = await saves.slots();
    } catch (error) {
      console.error('Slots not read:', error);
      // The game loaded at boot can still be played; the others count as taken, not as empty.
      this.slots = SLOTS.map((slot) =>
        slot === saves.slot
          ? { slot, save: saves.loaded, fault: null }
          : { slot, save: null, fault: 'damaged' },
      );
    }
    // Read after the title was left: nothing to show any more.
    if (!this.scene.isActive()) return;
    this.games = titleGames(this.slots, saves.slot);
    await this.showGame();
    if (!this.scene.isActive()) return;
    this.busy = false;
    this.entry = Math.min(this.entry, this.menu().length - 1);
    this.layout();
    const camera = this.cameras.main;
    if (!camera.visible) camera.setVisible(true).fadeIn(TITLE.fadeMs, ...DARK);
  }

  /** The picture of the game « Continue » takes up, and who stands in it. */
  private async showGame(): Promise<void> {
    for (const { image } of this.team) image.destroy();
    this.team = [];
    const save = this.games.resume?.save ?? null;
    const progress = save === null ? null : Progress.restore(save);
    if (progress !== null) {
      loadFiles(this, titleGameFiles(progress));
      if (this.load.list.size > 0) {
        await new Promise<void>((loaded) => {
          this.load.once(Phaser.Loader.Events.COMPLETE, () => loaded());
          this.load.start();
        });
      }
      if (!this.scene.isActive()) return;
    }
    this.sky.setTexture(titleKey(progress === null ? 'arrival' : titleLook(progress)));
    if (progress === null) return;
    this.team = titleTeam(progress).map((stander, i) => {
      const { sheet, dark } = stander;
      const person = isPerson(sheet);
      const image = this.add
        .image(0, 0, person ? sheet : fighterArt(sheet).key, 0)
        .setOrigin(0.5, 1)
        // Those a step back first, and the player over everyone.
        .setDepth(person ? 1.5 : i % 2);
      if (dark) image.setTint(DARK_TINT);
      return { ...stander, image };
    });
    for (const over of [this.paper, ...this.allTexts(), this.figure]) over.setDepth(2);
  }

  private menu(): readonly Entry[] {
    return this.games.resume === null ? ENTRIES.slice(1) : ENTRIES;
  }

  override update(time: number): void {
    this.breathe(time);
    // What lies over the title has the keys, the one that closes it too.
    const under = [SETTINGS_SCENE, NOTEBOOKS_SCENE].some((over) => this.scene.isActive(over));
    if (this.phase === 'leaving' || this.busy || under) return;
    const moves = gridMoves(this.actions);
    const tap = this.tapped();
    const confirm = this.actions.justPressed('confirm') || tap === 'takes';
    const crossed = this.goesBack();
    const cancel = this.actions.justPressed('cancel') || crossed;
    if (moves.length === 0 && !confirm && !cancel && tap === null) return;
    for (const move of moves) {
      if (this.phase === 'letters') this.board = moveOnBoard(this.board, move);
      else if (this.phase === 'title') {
        const count = this.menu().length;
        const by = move === 'down' ? 1 : move === 'up' ? -1 : 0;
        this.entry = (this.entry + by + count) % count;
      } else if (move === 'up' || move === 'down') {
        const count = AVATAR_ROWS.length;
        this.row = (this.row + (move === 'down' ? 1 : -1) + count) % count;
      } else this.dress(move === 'right' ? 1 : -1);
    }
    if (moves.length > 0 || tap === 'moves') playSfx(this, 'menuMove');
    if (confirm) {
      playSfx(this, 'confirm');
      this.confirm();
    } else if (cancel && this.phase !== 'title') {
      playSfx(this, 'cancel');
      if (crossed && this.phase === 'letters') this.closeLetters();
      else this.cancel();
    }
    this.layout();
  }

  /** Where the cross is (#534): on the panel. */
  private crossOn(): UiRect | null {
    return this.phase === 'title' ? null : avatarLayout(this.screen.ui).panel;
  }

  private goesBack(): boolean {
    const on = this.crossOn();
    return on !== null && crossed(this, this.screen, on);
  }

  /**
   * A finger or a click on an item (#486): takes it, or steps a value by its side.
   * The mouse over it puts the cursor there (#534). Null: nothing changes.
   */
  private tapped(): 'takes' | 'moves' | null {
    const { ui } = this.screen;
    if (this.phase === 'title') {
      const aim = aimOn(this, this.screen, this.boxes());
      if (aim === null) return null;
      const moved = aim.at !== this.entry;
      this.entry = aim.at;
      return aim.takes ? 'takes' : moved ? 'moves' : null;
    }
    const at = avatarLayout(ui);
    if (this.phase === 'letters') {
      const cells = at.letters.flatMap((boxes, row) =>
        boxes.map((box, col) => ({ box, row, col })),
      );
      const aim = aimOn(
        this,
        this.screen,
        cells.map(({ box }) => box),
      );
      const cell = aim === null ? undefined : cells[aim.at];
      if (aim === null || cell === undefined) return null;
      const { row, col } = cell;
      const moved = row !== this.board.row || col !== this.board.col;
      this.board = { row, col };
      return aim.takes ? 'takes' : moved ? 'moves' : null;
    }
    const aim = aimOn(this, this.screen, at.rows);
    if (aim === null) return null;
    const moved = aim.at !== this.row;
    this.row = aim.at;
    if (!aim.takes) return moved ? 'moves' : null;
    const box = at.rows[aim.at];
    const point = tapAt(this, this.screen);
    if (box === undefined || point === null) return null;
    const key = AVATAR_ROWS[aim.at];
    if (key === 'name' || key === 'begin') return 'takes';
    const { valueX } = avatarStyle(ui).row;
    const value = { ...box, x: box.x + valueX, width: box.width - valueX };
    if (point.x >= value.x) this.dress(stepAt(value, point));
    return 'moves';
  }

  private confirm(): void {
    if (this.phase === 'title') {
      this.failed = false;
      const entry = this.menu()[this.entry];
      const { resume, free } = this.games;
      if (entry === 'settings') this.scene.launch(SETTINGS_SCENE);
      else if (entry === 'continue' && resume !== null) this.resume(resume.slot);
      else if (entry === 'books' || free === null) this.openBooks(entry !== 'books');
      else this.dressFor(free);
      return;
    }
    if (this.phase === 'letters') {
      this.pressLetter();
      return;
    }
    const row = AVATAR_ROWS[this.row];
    if (row === 'name') {
      this.phase = 'letters';
      this.board = { row: 0, col: 0 };
      this.avatar = { ...this.avatar, name: '' };
    } else if (row === 'begin') {
      this.begin();
    } else this.dress(1);
  }

  /** All the notebooks; `full`, because a new game was asked for and none is free. */
  private openBooks(full: boolean): void {
    const call: NotebooksCall = {
      slots: this.slots,
      on: this.games.resume?.slot ?? autoSaveOf(this).saves.slot,
      full,
      done: (end) => {
        // What was done there changes what the title shows.
        void this.readSlots().then(() => {
          this.entry = this.menu().indexOf('books');
          if (end.kind === 'play') this.resume(end.slot);
          else if (end.kind === 'begin') this.dressFor(end.slot);
          this.layout();
        });
      },
    };
    this.scene.launch(NOTEBOOKS_SCENE, call);
  }

  /** A new game for `slot`: nothing is written until the character sets off. */
  private dressFor(slot: Slot): void {
    this.target = slot;
    this.avatar = DEFAULT_AVATAR;
    this.figure.setTexture(playerSheet(this.avatar), 0);
    this.row = 0;
    this.phase = 'avatar';
  }

  /** The game this page loaded goes on at once; another one needs a fresh page. */
  private resume(slot: Slot): void {
    const auto = autoSaveOf(this);
    if (slot === auto.saves.slot && auto.writes) this.enter();
    else this.leaveFor(() => auto.saves.choose(slot));
  }

  private begin(): void {
    const auto = autoSaveOf(this);
    const blank = auto.saves.loaded === null && !auto.played;
    if (blank && this.target === auto.saves.slot && auto.writes) {
      // This page is on that empty slot, with nothing played yet.
      progressOf(this.game).avatar = this.avatar;
      // Kept from the first step on, not only from the first door.
      void auto.save();
      this.enter();
    } else this.leaveFor(() => auto.startNew(this.target, this.avatar));
  }

  /** Writes what the next page plays, then loads it; back to the title if that fails. */
  private leaveFor(write: () => Promise<void>): void {
    this.busy = true;
    write().then(
      () => void reloadInTheDark(this, reloadIntoGame),
      (error: unknown) => {
        console.error('Game not started:', error);
        this.failed = true;
        this.phase = 'title';
        this.entry = 0;
        void this.readSlots();
      },
    );
  }

  /** Back one step: a letter less, then the panel, then the title. */
  private cancel(): void {
    if (this.phase === 'avatar') {
      this.phase = 'title';
      this.entry = this.menu().indexOf('begin');
    }
    if (this.phase !== 'letters') return;
    if (this.avatar.name === '') this.closeLetters();
    else this.avatar = { ...this.avatar, name: this.avatar.name.slice(0, -1) };
  }

  private pressLetter(): void {
    const { row, col } = this.board;
    const letter = NAME_LETTERS[row]?.[col];
    if (letter !== undefined) {
      this.avatar = { ...this.avatar, name: typed(this.avatar.name, letter) };
      // Nothing more fits: the cursor waits on « done ».
      if (this.avatar.name.length >= NAME_MAX) this.board = DONE;
    } else if (NAME_ACTIONS[col] === 'done') this.closeLetters();
    else this.avatar = { ...this.avatar, name: this.avatar.name.slice(0, -1) };
  }

  /** Back to the panel, on the next line. An empty name gives back the one before. */
  private closeLetters(): void {
    const name = this.avatar.name.replace(/-$/, '');
    this.avatar = { ...this.avatar, name: isName(name) ? name : DEFAULT_AVATAR.name };
    this.phase = 'avatar';
    this.row = 1;
  }

  /** The next silhouette or outfit, on their lines. */
  private dress(by: number): void {
    const next = <T>(list: readonly T[], value: T): T =>
      list[(list.indexOf(value) + by + list.length) % list.length] ?? value;
    const row = AVATAR_ROWS[this.row];
    if (row === 'look') this.avatar = { ...this.avatar, look: next(LOOKS, this.avatar.look) };
    if (row === 'outfit') {
      this.avatar = { ...this.avatar, outfit: next(OUTFITS, this.avatar.outfit) };
    }
    this.figure.setTexture(playerSheet(this.avatar), 0);
  }

  private enter(): void {
    this.phase = 'leaving';
    void goDark(this).then(() => this.play());
  }

  private play(): void {
    autoSaveOf(this).played = true;
    this.texts.setPlayer(progressOf(this.game).avatar.name);
    this.scene.start(WORLD_SCENE);
  }

  private allTexts(): Phaser.GameObjects.Text[] {
    return [
      this.name,
      this.who,
      this.where,
      this.heading,
      this.foot,
      this.written,
      ...this.entries,
      ...this.labels,
      ...this.values,
      ...this.letters.flat(),
    ];
  }

  /** Writes and draws what the phase shows. Only on a change: never once a frame. */
  private layout(): void {
    for (const text of this.allTexts()) text.setVisible(false);
    const inPanel = this.phase === 'avatar' || this.phase === 'letters';
    this.figure.setVisible(inPanel);
    this.paper.clear();
    this.shadows.clear();
    for (const { image } of this.team) image.setVisible(!inPanel);
    if (inPanel) this.layoutPanel();
    else this.layoutTitle();
  }

  private boxes(): UiRect[] {
    return titleEntries(this.screen.ui, this.menu().length, this.games.resume === null);
  }

  private layoutTitle(): void {
    const { ui } = this.screen;
    const { name, entry, saved, cursor } = titleStyle(ui);
    this.layoutTeam();
    const g = this.paper;
    // The texts stand on the left of the picture: it darkens there.
    const { width, alpha, step } = TITLE.shade;
    const end = ui.width * width;
    for (let x = 0; x < end; x += step) {
      g.fillStyle(WASHI_COLORS.ink, alpha * (1 - x / end)).fillRect(x, 0, step, ui.height);
    }
    showText(this.name, this.texts.t('title.name'));
    this.name.setFontSize(name.size);
    this.name.setFontSize(nameSize(ui, this.name.width));
    const across = { x: name.margin, width: ui.width - 2 * name.margin };
    this.write(this.name, this.name.text, { ...across, y: name.top, height: name.height }, 'left');

    const menu = this.menu();
    const boxes = this.boxes();
    boxes.forEach((box, i) => {
      const text = this.entries[i];
      if (text === undefined) return;
      const on = i === this.entry;
      if (on) drawCursor(g, box.x + 3, box.y + box.height / 2, cursor, this.accent);
      text.setFontSize(entry.size).setAlpha(on ? 1 : entry.alpha);
      const inner = { ...box, x: box.x + entry.padX };
      this.write(text, this.texts.t(`title.${menu[i] ?? 'begin'}`), inner, 'left');
    });

    const [who, where, short] = this.standing();
    // At sea, the entries take its place: what went wrong is said over them.
    const whereY =
      this.games.resume === null
        ? (boxes[0]?.y ?? 0) - 4
        : ui.height - saved.bottom - saved.where.height;
    const both = { y: whereY - saved.who.height, height: saved.who.height + saved.where.height };
    const x = clearOf(entry.x, both, this.padInUi());
    const under = { x, width: ui.width / 2, y: whereY };
    this.write(this.where, where, { ...under, height: saved.where.height }, 'left');
    // Nothing is written over the team: the place alone, where the whole line would be.
    const [first] = standings(ui, this.team.length);
    const room = first === undefined ? ui.width - x : first.x - TITLE.team.half * artZoom(ui) - x;
    if (this.where.width > room && short !== undefined) {
      this.write(this.where, short, { ...under, height: saved.where.height }, 'left');
    }
    const { height } = saved.who;
    showText(this.who, who);
    this.who.setFontSize(saved.who.size);
    this.who.setFontSize(shrunkSize(saved.who.size, this.who.width, room));
    this.write(this.who, who, { ...under, y: whereY - height, height }, 'left');
  }

  /** What the four ways of the touch screen cover, in interface pixels. */
  private padInUi(): UiRect | null {
    const pad = padOf(this);
    if (pad === null) return null;
    const { uiZoom } = this.screen;
    return { ...inUi(pad, this.screen), width: pad.width / uiZoom, height: pad.height / uiZoom };
  }

  /** What went wrong; else whose game « Continue » takes up, then their brotherhood and where they are. */
  private standing(): readonly [who: string, where: string, short?: string] {
    if (this.failed) return [this.texts.t('title.failed'), ''];
    const save = this.games.resume?.save ?? null;
    const whose =
      save === null ? '' : this.texts.t('title.saved', { name: save.avatar.name, year: save.year });
    // The game played last cannot be read: say so, not only whose comes next (#63).
    const { slot: last } = autoSaveOf(this).saves;
    if (this.slots.some(({ slot, fault }) => slot === last && fault !== null)) {
      return [this.texts.t('title.unread'), whose];
    }
    if (save === null) return ['', ''];
    const place = this.texts.t(PLACE_NAMES[save.place.zone]);
    return [
      whose,
      save.house === null
        ? place
        : this.texts.t('title.where', { house: HOUSES[save.house].name, place }),
      place,
    ];
  }

  /** The player as on the map; the creatures rise by a pixel, and come down. */
  private breathe(time: number): void {
    const { breathMs, staggerMs } = TITLE.team;
    this.team.forEach(({ image, sheet }, i) => {
      const at = time + i * staggerMs;
      if (isPerson(sheet)) image.setFrame(frameAt(SHEET_COLUMN.down, idleRow(at)));
      else image.setOrigin(0.5, 1 + (at % breathMs < breathMs / 2 ? 0 : 1 / image.frame.height));
    });
  }

  /** The player and their team, on the picture's own pixels, their shadow under each. */
  private layoutTeam(): void {
    const { ui } = this.screen;
    const { zoom, feet, shadow } = TITLE.team;
    const k = artZoom(ui);
    standings(ui, this.team.length).forEach(({ x, y }, i) => {
      const { image, sheet } = this.team[i] ?? {};
      if (image === undefined || sheet === undefined) return;
      const person = isPerson(sheet);
      const scale = person ? k * zoom : k;
      const share = person ? shadow.width.player : shadow.width.creature;
      const width = Math.round(image.frame.width * scale * share);
      const height = Math.round(shadow.height * k);
      this.shadows.fillStyle(WASHI_COLORS.ink, shadow.alpha);
      pebble(
        this.shadows,
        { x: Math.round(x - width / 2), y: Math.round(y - height * 0.6), width, height },
        Math.round(height / 2),
      );
      image.setPosition(x, y + feet * k).setScale(scale);
    });
  }

  private layoutPanel(): void {
    const at = avatarLayout(this.screen.ui);
    const { headerAlpha, rowAlpha, row, cursor, zoom, foot } = avatarStyle(this.screen.ui);
    const g = this.paper;
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
    g.fillStyle(WASHI_COLORS.ink, headerAlpha);
    for (const line of [at.headerLine, at.footLine]) {
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    const naming = this.phase === 'letters';
    // Compact, the letters take the character's place.
    const seen = !(naming && isCompact(this.screen.ui));
    this.figure.setVisible(seen).setScale(zoom);
    if (seen) frame(g, at.figure, WASHI_COLORS.ink, rowAlpha);
    this.figure.setPosition(
      at.figure.x + at.figure.width / 2,
      at.figure.y + Math.round(at.figure.height / 2),
    );
    this.write(this.heading, this.texts.t('avatar.title'), at.title, 'left');
    this.write(
      this.foot,
      wrapText(
        this.texts.t(`avatar.${naming ? 'helpName' : 'help'}.${pointingOf(this)}`),
        metricsOf(foot.font),
        foot.size,
        at.foot.width,
      ).join('\n'),
      at.foot,
      'left',
    );
    const item = (box: UiRect, chosen: boolean): void => {
      if (chosen) {
        drawChosen(g, box);
        drawCursor(g, box.x, box.y + box.height / 2, cursor, this.accent);
      } else frame(g, box, WASHI_COLORS.ink, rowAlpha);
    };
    if (naming) {
      const { name } = this.avatar;
      this.write(this.written, name + '_'.repeat(NAME_MAX - name.length), at.written);
      at.letters.forEach((boxes, i) => {
        boxes.forEach((box, j) => {
          const text = this.letters[i]?.[j];
          if (text === undefined) return;
          item(box, this.board.row === i && this.board.col === j);
          const letter = NAME_LETTERS[i]?.[j];
          const label =
            letter === undefined
              ? this.texts.t(`avatar.${NAME_ACTIONS[j] ?? 'done'}`)
              : letterAfter(name, letter);
          this.write(text, label, box);
        });
      });
      return;
    }
    const values = {
      name: this.avatar.name,
      look: this.texts.t(`avatar.looks.${this.avatar.look}`),
      outfit: this.texts.t(`avatar.outfits.${this.avatar.outfit}`),
      begin: '',
    };
    AVATAR_ROWS.forEach((key, i) => {
      const box = at.rows[i];
      const label = this.labels[i];
      const value = this.values[i];
      if (box === undefined || label === undefined || value === undefined) return;
      const chosen = i === this.row;
      item(box, chosen);
      if (key === 'begin') {
        this.write(label, this.texts.t('avatar.begin'), box);
        return;
      }
      const inner = { ...box, x: box.x + row.padX, width: box.width - row.padX };
      this.write(label, this.texts.t(`avatar.${key}`), inner, 'left');
      const room = { ...box, x: box.x + row.valueX, width: box.width - row.valueX };
      this.write(value, values[key], room);
      if (key === 'name') return;
      g.fillStyle(chosen ? this.accent.color : WASHI_COLORS.stone, 1);
      const middle = box.y + box.height / 2;
      const left = room.x + 4;
      const right = room.x + room.width - 8;
      g.fillTriangle(left + 5, middle - 4, left + 5, middle + 4, left, middle);
      g.fillTriangle(right - 5, middle - 4, right - 5, middle + 4, right, middle);
    });
  }

  /** Shows a text in a box, centred or at its left, on whole interface pixels. */
  private write(
    text: Phaser.GameObjects.Text,
    content: string,
    box: UiRect,
    align: 'left' | 'centre' = 'centre',
  ): void {
    showText(text, content);
    const x = align === 'left' ? box.x : box.x + (box.width - text.width) / 2;
    text.setVisible(true).setPosition(Math.round(x), centred(box.y, box.height, text));
  }
}
