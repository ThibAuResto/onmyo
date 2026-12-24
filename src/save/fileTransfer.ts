/**
 * Export and import of a save file. A file needs the browser's own download
 * and file picker: the one place the save touches the DOM.
 */

/** How long an exported file stays readable for the browser to write it (ms). */
const REVOKE_MS = 60_000;

/** Hands the player a text file to keep. */
export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari reads it well after the click: freed too soon, no file is written.
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_MS);
}

/** After the page gets focus back, how long a chosen file has to show up (ms). */
const PICK_GRACE_MS = 1000;

/**
 * Opens the file picker; resolves to the chosen file's text, or null if
 * cancelled. Browsers without the input's `cancel` event are caught by the
 * page getting focus back with no file chosen: the promise always settles.
 */
export function pickTextFile(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    let chosen = false;
    const onFocus = (): void => {
      setTimeout(() => {
        if (!chosen) settle(null);
      }, PICK_GRACE_MS);
    };
    const settle = (text: string | null): void => {
      window.removeEventListener('focus', onFocus);
      resolve(text);
    };
    // Only where nothing else tells of a cancel: a slow file would pass for one.
    if (!('oncancel' in input)) window.addEventListener('focus', onFocus);
    input.addEventListener('cancel', () => settle(null));
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file === undefined) {
        settle(null);
        return;
      }
      chosen = true;
      file.text().then(settle, (error: unknown) => {
        window.removeEventListener('focus', onFocus);
        reject(error instanceof Error ? error : new Error(String(error)));
      });
    });
    input.click();
  });
}
