/** Debug mode (fps counter, time controls) is on when the URL has a `debug` parameter. */
export function isDebug(search: string): boolean {
  return new URLSearchParams(search).has('debug');
}
