import Phaser from 'phaser';
import { TOUCH } from '../../data/ui/touch';
import { FONTS, KEY_PROMPT, WASHI_COLORS } from '../../data/ui/washi';
import type { Action } from '../core/input/actions';
import type { PadWay } from '../core/input/touchPad';
import { textsOf } from '../i18n/installI18n';
import { progressOf } from '../progress/installProgress';
import { WORLD_SCENE } from '../scenes/keys';
import { preferencesOf } from '../preferences/installPreferences';
import { actionSinkOf, onReading, setPad, setTouched } from './installInput';
import { canvasPoint } from './installTaps';
import { isTouchFirst } from './touchFirst';
import { TouchSource } from './TouchSource';

const css = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;

const { way: wayPx, margin, gap } = TOUCH;
const PAPER = css(WASHI_COLORS.paper);
const INK = KEY_PROMPT.colors.label;
const inset = (side: string): string => `calc(${margin}px + env(safe-area-inset-${side}, 0px))`;

const STYLE = `
.touch { position: fixed; inset: 0; z-index: 1; pointer-events: none; display: none;
  font-family: '${FONTS.strong.key}', sans-serif; color: ${INK};
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.touch.on { display: block; }
.touch.reading .left, .touch.reading .row { display: none; }
.touch div { box-sizing: border-box; }
.touch .side { position: absolute; bottom: ${inset('bottom')}; }
.touch .left { left: ${inset('left')}; bottom: calc(${TOUCH.raised * 100}vh + env(safe-area-inset-bottom, 0px)); }
.touch .right { right: ${inset('right')}; top: ${inset('top')}; width: ${TOUCH.small * 2 + gap}px;
  display: flex; flex-direction: column; align-items: flex-end; gap: ${gap}px; }
.touch .row { display: flex; gap: ${gap}px; }
.touch .room { flex: 1; }
.touch .button, .touch .pad { pointer-events: auto; touch-action: none; cursor: pointer; }
.touch .button, .touch .way, .touch .centre { background: ${PAPER}; border: 2px solid ${INK}; opacity: ${TOUCH.alpha}; }
.touch .button { display: flex; align-items: center; justify-content: center; border-radius: 50%; }
.touch .button.wide { border-radius: ${TOUCH.small / 2}px; padding: 0 12px; }
.touch .pressed { opacity: ${TOUCH.pressedAlpha}; }
.touch .button.pressed { transform: scale(0.94); }
.touch .pad { position: relative; width: ${wayPx * 3}px; height: ${wayPx * 3}px; }
.touch .way { position: absolute; left: ${wayPx}px; top: ${wayPx}px; width: ${wayPx}px; height: ${wayPx}px;
  border-radius: 10px 10px 0 0; border-bottom-width: 0; display: flex; align-items: center; justify-content: center; }
.touch .centre { position: absolute; left: ${wayPx}px; top: ${wayPx}px; width: ${wayPx}px; height: ${wayPx}px;
  border: 0; display: flex; align-items: center; justify-content: center; }
.touch .centre::after { content: ''; width: 18px; height: 18px; border-radius: 50%; box-shadow: inset 6px -2px 0 0 ${INK}; }
.touch .way::after { content: ''; border: 9px solid transparent; border-top-width: 0; border-bottom: 13px solid ${INK}; }
.touch .turn { display: none; position: absolute; inset: 0; pointer-events: auto; background: ${css(WASHI_COLORS.ink)};
  color: ${PAPER}; align-items: center; justify-content: center; text-align: center; padding: 32px; font-size: 20px; }
@media (orientation: portrait) { .touch .turn { display: flex; } }
`;

const WAYS = { up: 0, right: 90, down: 180, left: 270 } as const;

/**
 * The buttons of a touch screen (#486, ADR 0017), in the page over the canvas:
 * they come at the first touch, or at once on a phone, and leave at the first
 * key. A phone or a tablet last played with a keyboard starts without (#615).
 * Call after installPreferences and installProgress.
 */
export function installTouch(game: Phaser.Game): void {
  // A tap beside the buttons selects nothing and opens no « copy, paste » (Safari does on a double tap).
  document.addEventListener('touchstart', (event) => event.cancelable && event.preventDefault(), {
    passive: false,
  });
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
  const cancel = { ...button('cancel', TOUCH.cancel, right), also: 'run' as const };
  const confirm = button('confirm', TOUCH.confirm, right);
  cancel.element.style.alignSelf = 'flex-start';

  const cross = make('pad', left);
  // The moon of the seals joins the four ways.
  make('centre', cross);
  const ways = Object.entries(WAYS).map(([way, angle]) => {
    const arrow = make('way', cross);
    arrow.style.transform = `rotate(${angle}deg) translateY(-${wayPx}px)`;
    return { way, arrow };
  });
  const showWay = (_pressed: boolean, pressed: PadWay | null): void => {
    for (const { way, arrow } of ways) arrow.classList.toggle('pressed', way === pressed);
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
        shows: showWay,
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

  setPad(game, () => {
    const { left, top, right, bottom, width } = cross.getBoundingClientRect();
    if (width === 0) return null;
    const from = canvasPoint(game, { clientX: left, clientY: top });
    const to = canvasPoint(game, { clientX: right, clientY: bottom });
    return { ...from, width: to.x - from.x, height: to.y - from.y };
  });

  onReading(game, (reading) => void root.classList.toggle('reading', reading));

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
  const preferences = preferencesOf(game);
  const touchFirst = isTouchFirst();
  use(touchFirst && !preferences.values.keyboard);
  /** What the player has just used: a phone or a tablet starts with it the next time. */
  const turnTo = (touched: boolean): void => {
    use(touched);
    if (touchFirst && preferences.values.keyboard === touched)
      preferences.set({ keyboard: !touched });
  };
  window.addEventListener('pointerdown', (event) => event.pointerType === 'touch' && turnTo(true), {
    capture: true,
  });
  window.addEventListener('keydown', () => turnTo(false), { capture: true });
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
