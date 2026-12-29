/** Whether fingers are what this device is mostly used with. */
export const isTouchFirst = (): boolean => window.matchMedia('(pointer: coarse)').matches;
