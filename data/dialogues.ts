/** A conversation: who speaks, and the text key of each line, in order. */
export interface DialogueDef {
  /** Text key of the speaker's name. */
  readonly speaker: string;
  readonly lines: readonly string[];
}

/** Every dialogue, by id. An NPC in Tiled names one with its `dialogue` property. */
export const DIALOGUES = {
  sensei: {
    speaker: 'npc.sensei.name',
    lines: ['dialogue.sensei.1', 'dialogue.sensei.2', 'dialogue.sensei.3'],
  },
} as const satisfies Record<string, DialogueDef>;

export type DialogueId = keyof typeof DIALOGUES;

export function isDialogueId(value: string): value is DialogueId {
  return Object.hasOwn(DIALOGUES, value);
}
