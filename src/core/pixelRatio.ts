/** The bit of `MediaQueryList` the watcher needs. */
export interface MediaQuery {
  addEventListener(type: 'change', listener: () => void): void;
  removeEventListener(type: 'change', listener: () => void): void;
}

/**
 * Calls `onChange` each time the device pixel ratio changes, e.g. the window
 * moves to a screen at another scale: some browsers send no `resize` then.
 * A resolution query only matches one ratio, so it is re-armed from the new
 * ratio after each change. Returns a function that stops watching.
 */
export function watchPixelRatio(
  media: (query: string) => MediaQuery,
  ratio: () => number,
  onChange: () => void,
): () => void {
  let current: MediaQuery | null = null;
  const listener = (): void => {
    // Re-armed first: a throwing callback must not stop the watch.
    disarm();
    arm();
    onChange();
  };
  const arm = (): void => {
    const r = ratio();
    // Safari before 16 has no dppx: the -webkit- form, joined by "or", covers it.
    current = media(`(resolution: ${r}dppx), (-webkit-device-pixel-ratio: ${r})`);
    current.addEventListener('change', listener);
  };
  const disarm = (): void => {
    current?.removeEventListener('change', listener);
    current = null;
  };
  arm();
  return disarm;
}
