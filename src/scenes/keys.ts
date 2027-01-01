/**
 * Keys of scenes that others start or resume. Kept apart from the scenes
 * themselves, so two scenes can name each other without importing each other.
 */
export const WORLD_SCENE = 'World';
export const TITLE_SCENE = 'Title';
export const PROMPT_SCENE = 'Prompt';
export const MUSIC_SCENE = 'Music';
export const DEBUG_SCENE = 'Debug';

/** Game registry: the last mission told, so that a new one is heard (#414). None on the title. */
export const MISSION_HEARD = 'mission-heard';
