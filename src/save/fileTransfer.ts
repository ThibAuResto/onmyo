/**
 * Export and import of a save file. A file needs the browser's own download
 * and file picker: the one place the save touches the DOM.
 */

/** Hands the player a text file to keep. */
export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Next task: the download has started by then.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Opens the file picker; resolves to the chosen file's text, or null if cancelled. */
export function pickTextFile(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('cancel', () => resolve(null));
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file === undefined) resolve(null);
      else file.text().then(resolve, reject);
    });
    input.click();
  });
}
