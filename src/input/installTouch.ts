import Phaser from 'phaser';
import { TOUCH } from '../../data/ui/touch';
import { FONTS, KEY_PROMPT, WASHI_COLORS } from '../../data/ui/washi';
import type { Action } from '../core/input/actions';
import type { PadPush } from '../core/input/touchPad';
import { textsOf } from '../i18n/installI18n';
import { progressOf } from '../progress/installProgress';
import { WORLD_SCENE } from '../scenes/keys';
import { actionSinkOf, setTouched } from './installInput';
import { isTouchFirst } from './touchFirst';
import { TouchSource } from './TouchSource';

const css = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;

const { pad, margin, gap } = TOUCH;
const PAPER = css(WASHI_COLORS.paper);
const INK = KEY_PROMPT.colors.label;
const inset = (side: string): string => `calc(${margin}px + env(safe-area-inset-${side}, 0px))`;

const STYLE = `
.touch { position: fixed; inset: 0; z-index: 1; pointer-events: none; display: none;
  font-family: '${FONTS.strong.key}', sans-serif; color: ${INK};
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.touch.on { display: block; }
.touch div { box-sizing: border-box; }
.touch .side { position: absolute; bottom: ${inset('bottom')}; }
.touch .left { left: ${inset('left')}; }
.touch .right { right: ${inset('right')}; top: ${inset('top')}; width: ${TOUCH.small * 2 + gap}px;
  display: flex; flex-direction: column; align-items: flex-end; gap: ${gap}px; }
.touch .row { display: flex; gap: ${gap}px; }
.touch .room { flex: 1; }
.touch .button, .touch .pad { pointer-events: auto; touch-action: none; cursor: pointer;
  background: ${PAPER}; border: 2px solid ${INK}; border-radius: 50%; opacity: ${TOUCH.alpha}; }
.touch .button { display: flex; align-items: center; justify-content: center; }
.touch .button.wide { border-radius: ${TOUCH.small / 2}px; padding: 0 12px; }
.touch .pressed { opacity: ${TOUCH.pressedAlpha}; }
.touch .button.pressed { transform: scale(0.94); }
.touch .pad { position: relative; width: ${pad.size}px; height: ${pad.size}px; }
.touch .way { position: absolute; left: 50%; top: 50%; width: 0; height: 0; margin: -9px;
  border: 9px solid transparent; border-bottom: 13px solid ${INK}; border-top-width: 0; opacity: 0.45; }
.touch .way.pushed { opacity: 1; }
.touch .thumb { position: absolute; left: 50%; top: 50%; width: 34px; height: 34px; margin: -17px;
  border-radius: 50%; background: ${INK}; opacity: 0.25; }
.touch .thumb.runs { opacity: 0.6; }
.touch .turn { display: none; position: absolute; inset: 0; pointer-events: auto; background: ${css(WASHI_COLORS.ink)};
  color: ${PAPER}; align-items: center; justify-content: center; text-align: center; padding: 32px; font-size: 20px; }
@media (orientation: portrait) { .touch .turn { display: flex; } }
`;

const WAYS = { up: 0, right: 90, down: 180, left: 270 } as const;

/**
 * The buttons of a touch screen (#486, ADR 0017), in the page over the canvas:
 * they come at the first touch, or at once on a phone, and leave at the first
 * key. Call after installProgress.
 */
export function installTouch(game: Phaser.Game): void {
  const make = (className: string, parent: HTMLElement): HTMLDivElement => {
    const element = document.createElement('div');
    element.className = className;
    parent.append(element);
    return element;
  };
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  const root = make('touch', document.body);
  const left = make('side left', root);
  const right = make('side right', root);

  const names: [HTMLElement, Action][] = [];
  const button = (does: Action, size: number, parent: HTMLElement, wide = false) => {
    const element = make(wide ? 'button wide' : 'button', parent);
    Object.assign(element.style, {
      height: `${size}px`,
      [wide ? 'minWidth' : 'width']: `${size}px`,
      fontSize: `${Math.round(wide ? 14 : size * 0.4)}px`,
    });
    names.push([element, does]);
    const shows = (pressed: boolean): void => void element.classList.toggle('pressed', pressed);
    return { element, does, shows };
  };

  const menu = button('menu', TOUCH.small, right, true);
  const spells = make('row', right);
  const light = button('light', TOUCH.small, spells);
  const reveal = button('reveal', TOUCH.small, spells);
  make('room', right);
  const cancel = button('cancel', TOUCH.cancel, right);
  const confirm = button('confirm', TOUCH.confirm, right);
  cancel.element.style.alignSelf = 'flex-start';

  const cross = make('pad', left);
  const thumb = make('thumb', cross);
  const ways = Object.entries(WAYS).map(([way, angle]) => {
    const arrow = make('way', cross);
    arrow.style.transform = `rotate(${angle}deg) translateY(-${pad.size / 2 - 18}px)`;
    return { way, arrow };
  });
  const showPush = (pressed: boolean, { way, run }: PadPush): void => {
    cross.classList.toggle('pressed', pressed);
    thumb.classList.toggle('runs', run);
    for (const one of ways) one.arrow.classList.toggle('pushed', one.way === way);
    const far = way === null ? 0 : run ? pad.size / 2 - 22 : 18;
    thumb.style.transform = way === null ? '' : `rotate(${WAYS[way]}deg) translateY(-${far}px)`;
  };
  const source = new TouchSource(
    [
      menu,
      light,
      reveal,
      cancel,
      confirm,
      {
        element: cross,
        does: 'pad',
        shows: showPush,
        centre: () => {
          const { x, y, width, height } = cross.getBoundingClientRect();
          return { x: x + width / 2, y: y + height / 2 };
        },
      },
    ],
    window,
  );
  source.attach(actionSinkOf(game));

  const turn = make('turn', root);
  const texts = textsOf(game);
  const write = (): void => {
    turn.textContent = texts.t('touch.turn');
    for (const [element, action] of names) element.textContent = texts.t(`touch.${action}`);
  };
  write();
  texts.onChange(write);

  let on = false;
  const use = (touched: boolean): void => {
    if (on === touched) return;
    on = touched;
    root.classList.toggle('on', touched);
    setTouched(game, touched);
    if (!touched) source.leaveAll(performance.now());
    // The key help names the other device's controls: every screen draws again.
    if (game.isRunning) game.scale.refresh();
  };
  use(isTouchFirst());
  window.addEventListener('pointerdown', (event) => event.pointerType === 'touch' && use(true), {
    capture: true,
  });
  window.addEventListener('keydown', () => use(false), { capture: true });
  // A long press opens no menu of the browser over the game.
  window.addEventListener('contextmenu', (event) => on && event.preventDefault());

  // A spell's button comes with the spell, on the map only.
  const shown = new Map<HTMLElement, boolean>();
  const show = (element: HTMLElement, visible: boolean): void => {
    if (shown.get(element) === visible) return;
    shown.set(element, visible);
    element.style.display = visible ? '' : 'none';
  };
  game.events.on(Phaser.Core.Events.POST_STEP, () => {
    if (!on) return;
    const progress = progressOf(game);
    const map = game.scene.isActive(WORLD_SCENE);
    show(reveal.element, map && progress.knows('reveal'));
    show(light.element, map && progress.knows('light'));
  });
}
