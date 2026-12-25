import { lines, type DialogueDef } from './dialogueLines';

/** Year 5 (its story is still to be made): what everyone says as it opens. Texts are provisional. */
export const YEAR_5_DIALOGUES = {
  y5Sensei: { speaker: 'npc.sensei.name', lines: lines('y5Sensei', 1) },
  y5Ren: { speaker: 'npc.rival.name', lines: lines('y5Ren', 1) },
  y5Mio: { speaker: 'npc.mio.name', lines: lines('y5Mio', 1) },
  y5Tomo: { speaker: 'npc.keeper.name', lines: lines('y5Tomo', 1) },
  y5Nao: { speaker: 'npc.nao.name', lines: lines('y5Nao', 1) },
  y5Caretaker: { speaker: 'npc.caretaker.name', lines: lines('y5Caretaker', 1) },
  y5Ume: { speaker: 'npc.ume.name', lines: lines('y5Ume', 1) },
  y5Sora: { speaker: 'npc.sora.name', lines: lines('y5Sora', 1) },
  y5Kiku: { speaker: 'npc.kiku.name', lines: lines('y5Kiku', 1) },
  y5Yuki: { speaker: 'npc.yuki.name', lines: lines('y5Yuki', 1) },
  y5Priest: { speaker: 'npc.priest.name', lines: lines('y5Priest', 1) },
  y5TokiHigher: { speaker: 'npc.toki.name', lines: lines('y5TokiHigher', 1) },
  y5TokiSame: { speaker: 'npc.toki.name', lines: lines('y5TokiSame', 1) },
  y5Elder: { speaker: 'npc.elder.name', lines: lines('y5Elder', 1) },
  y5Fisher: { speaker: 'npc.fisher.name', lines: lines('y5Fisher', 1) },
} as const satisfies Record<string, DialogueDef>;
