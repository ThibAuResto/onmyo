import { isTipId, type TipId } from '../help/tips';
import { isVolume } from '../audio/volume';
import { isLocale, type Locale } from '../i18n/locale';
import { FRAME_RATES, isFrameRate, type FrameRate } from '../perf/frameRate';
import { isTextSize, type TextSize } from '../scale';

/** What the player set for this device, whatever the game played. */
export interface PreferenceValues {
  /** The language chosen, or null while the player never chose one. */
  readonly locale: Locale | null;
  /** The fight's explanations already read (#50): each shows once per device. */
  readonly tipsRead: readonly TipId[];
  /** The music's volume, 0 to 100 (#78): see `core/audio/volume`. */
  readonly musicVolume: number;
  /** How large the interface draws (#137). */
  readonly textSize: TextSize;
  /** The frame rate limit, or `auto` (#89). */
  readonly frameRate: FrameRate;
  /** A keyboard was the last thing used on this touch screen (#615): no buttons over the game at start. */
  readonly keyboard: boolean;
}

/** The part of the browser's `localStorage` the preferences use. */
export type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem'>;

export const PREFERENCES_KEY = 'onmyo-preferences';

const DEFAULTS: PreferenceValues = {
  locale: null,
  tipsRead: [],
  musicVolume: 100,
  textSize: 'normal',
  frameRate: FRAME_RATES[0] ?? 'auto',
  keyboard: false,
};

/** Reads stored preferences, field by field: a missing or broken one takes its default. */
export function parsePreferences(
  text: string | null,
  textSize: TextSize = DEFAULTS.textSize,
): PreferenceValues {
  const raw = parseObject(text);
  const tips: unknown = raw['tipsRead'];
  return {
    locale: isLocale(raw['locale']) ? raw['locale'] : DEFAULTS.locale,
    tipsRead: Array.isArray(tips) ? tips.filter(isTipId) : DEFAULTS.tipsRead,
    musicVolume: isVolume(raw['musicVolume']) ? raw['musicVolume'] : DEFAULTS.musicVolume,
    textSize: isTextSize(raw['textSize']) ? raw['textSize'] : textSize,
    frameRate: isFrameRate(raw['frameRate']) ? raw['frameRate'] : DEFAULTS.frameRate,
    keyboard: raw['keyboard'] === true,
  };
}

/**
 * The player's preferences (#41): kept on the device, apart from the save
 * slots, so they hold from one game to another. Without storage (private
 * modes), they last as long as the page.
 */
export class Preferences {
  private current: PreferenceValues;

  /** `textSize` is what this device starts with: larger on a phone (#486). */
  constructor(
    private readonly storage: PreferenceStorage | null,
    textSize?: TextSize,
  ) {
    this.current = parsePreferences(this.read(), textSize);
  }

  get values(): PreferenceValues {
    return this.current;
  }

  /** Changes some preferences and stores them all. */
  set(changes: Partial<PreferenceValues>): void {
    this.current = { ...this.current, ...changes };
    try {
      this.storage?.setItem(PREFERENCES_KEY, JSON.stringify(this.current));
    } catch (error) {
      console.warn('Preferences not stored, kept for this page only:', error);
    }
  }

  private read(): string | null {
    try {
      return this.storage?.getItem(PREFERENCES_KEY) ?? null;
    } catch (error) {
      console.warn('Preferences cannot be read:', error);
      return null;
    }
  }
}

function parseObject(text: string | null): Readonly<Record<string, unknown>> {
  if (text === null) return {};
  try {
    const raw: unknown = JSON.parse(text);
    return typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
