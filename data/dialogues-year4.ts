import { lines, type DialogueDef } from './dialogueLines';

/** The lines of year 4: only what everyone says as it opens, until its story is made. Provisional. */
export const YEAR_4_DIALOGUES = {
  y4Sensei: { speaker: 'npc.sensei.name', lines: lines('y4Sensei', 1) },
  y4Ren: { speaker: 'npc.rival.name', lines: lines('y4Ren', 1) },
  y4Tomo: { speaker: 'npc.keeper.name', lines: lines('y4Tomo', 1) },
  y4Mio: { speaker: 'npc.mio.name', lines: lines('y4Mio', 1) },
  y4Nao: { speaker: 'npc.nao.name', lines: lines('y4Nao', 1) },
  y4Caretaker: { speaker: 'npc.caretaker.name', lines: lines('y4Caretaker', 1) },
  y4Ume: { speaker: 'npc.ume.name', lines: lines('y4Ume', 1) },
  y4Sora: { speaker: 'npc.sora.name', lines: lines('y4Sora', 1) },
  y4Kiku: { speaker: 'npc.kiku.name', lines: lines('y4Kiku', 1) },
  y4Yuki: { speaker: 'npc.yuki.name', lines: lines('y4Yuki', 1) },
  y4Priest: { speaker: 'npc.priest.name', lines: lines('y4Priest', 1) },
} as const satisfies Record<string, DialogueDef>;
