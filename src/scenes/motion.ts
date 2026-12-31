/** The system's own setting: less motion asked, nothing shakes nor slides for show. */
export const wantsStill = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
