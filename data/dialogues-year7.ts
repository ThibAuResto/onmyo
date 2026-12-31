import { lines, type DialogueDef } from './dialogueLines';

/** Year 7 (its story is still to be made): what everyone says as it opens. Texts are provisional. */
export const YEAR_7_DIALOGUES = {
  y7Kiku: { speaker: 'npc.kiku.name', lines: lines('y7Kiku', 1) },
  y7Mio: { speaker: 'npc.mio.name', lines: lines('y7Mio', 1) },
  y7Yuki: { speaker: 'npc.yuki.name', lines: lines('y7Yuki', 1) },
  y7Tomo: { speaker: 'npc.keeper.name', lines: lines('y7Tomo', 1) },
  y7Nao: { speaker: 'npc.nao.name', lines: lines('y7Nao', 1) },
  y7Ren: { speaker: 'npc.rival.name', lines: lines('y7Ren', 1) },
  y7Director: { speaker: 'npc.director.name', lines: lines('y7Director', 1) },
  y7Ume: { speaker: 'npc.ume.name', lines: lines('y7Ume', 1) },
  y7Priest: { speaker: 'npc.priest.name', lines: lines('y7Priest', 1) },
  y7Toki: { speaker: 'npc.toki.name', lines: lines('y7Toki', 1) },
  y7Elder: { speaker: 'npc.elder.name', lines: lines('y7Elder', 1) },
  y7Fisher: { speaker: 'npc.fisher.name', lines: lines('y7Fisher', 1) },
  y7Little: { speaker: 'npc.kidRose.name', lines: lines('y7Little', 1) },
} as const satisfies Record<string, DialogueDef>;
