import { lines, type DialogueDef } from './dialogueLines';

/** Year 6 (its story is still to be made): what everyone says as it opens. Texts are provisional. */
export const YEAR_6_DIALOGUES = {
  y6Ren: { speaker: 'npc.rival.name', lines: lines('y6Ren', 1) },
  y6Mio: { speaker: 'npc.mio.name', lines: lines('y6Mio', 1) },
  y6Tomo: { speaker: 'npc.keeper.name', lines: lines('y6Tomo', 1) },
  y6Nao: { speaker: 'npc.nao.name', lines: lines('y6Nao', 1) },
  y6Ume: { speaker: 'npc.ume.name', lines: lines('y6Ume', 1) },
  y6Sora: { speaker: 'npc.sora.name', lines: lines('y6Sora', 1) },
  y6Kiku: { speaker: 'npc.kiku.name', lines: lines('y6Kiku', 1) },
  y6Yuki: { speaker: 'npc.yuki.name', lines: lines('y6Yuki', 1) },
  y6Priest: { speaker: 'npc.priest.name', lines: lines('y6Priest', 1) },
  y6Toki: { speaker: 'npc.toki.name', lines: lines('y6Toki', 1) },
  y6Door: { speaker: 'story.place.door', lines: lines('y6Door', 1) },
  y6ValleyShut: { speaker: 'story.place.school', lines: lines('y6ValleyShut', 1) },
  y6Lost: { speaker: 'story.place.school', lines: lines('y6Lost', 1) },
} as const satisfies Record<string, DialogueDef>;
