/**
 * Playing another slot reloads the page (GAME_DESIGN.md §10.5). When the
 * player already chose on the title, this mark lets the next load go straight
 * into the game (#271). It lives in the tab, and serves once.
 */
const KEY = 'onmyo-resume';

/** Reloads the page, straight into the current slot's game. */
export function reloadIntoGame(): void {
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch (error) {
    // The title then shows once more, with « Continue ».
    console.warn('Resume mark not kept:', error);
  }
  window.location.reload();
}

/** Reloads the page, onto the title: the story is over. Never resolves, so nobody moves meanwhile. */
export function reloadIntoTitle(): Promise<never> {
  window.location.reload();
  return new Promise(() => undefined);
}

/** True once after `reloadIntoGame`. */
export function takeResume(): boolean {
  try {
    const marked = window.sessionStorage.getItem(KEY) !== null;
    window.sessionStorage.removeItem(KEY);
    return marked;
  } catch {
    return false;
  }
}
