/** Languages the game ships in (GAME_DESIGN §10.4). */
export const LOCALES = ['fr', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

/** Used when none of the player's languages is one we ship. */
export const FALLBACK_LOCALE: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/**
 * The first of the player's languages (e.g. `navigator.languages`) that we ship,
 * matched on the primary subtag: `fr-CA` gives `fr`.
 */
export function pickLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const primary = tag.split('-')[0]?.toLowerCase();
    if (isLocale(primary)) return primary;
  }
  return FALLBACK_LOCALE;
}

/** The language after this one, in a loop: what the language toggle switches to. */
export function nextLocale(locale: Locale): Locale {
  const at = LOCALES.indexOf(locale);
  return LOCALES[(at + 1) % LOCALES.length] ?? FALLBACK_LOCALE;
}
