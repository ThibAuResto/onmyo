import type { TypeChart } from '../combat/model';

/** One answer of an act (docs/ceremony.md): the house it gives a point to, and the verse that recalls it. */
export interface Answer<House extends string> {
  readonly house: House;
  /** Text key of the paper's verse, shown when this answer is the one recalled. */
  readonly verse: string;
}

/** What the omikuji says: never chance, only what the acts showed. */
export interface Paper<House extends string> {
  /** The house the paper advises. */
  readonly house: House;
  /** Text key of the verse that recalls an act, or null on a shared path. */
  readonly verse: string | null;
  /** True on a tie for the most points: the paper leaves the choice to the player. */
  readonly shared: boolean;
}

/**
 * Reads the paper from the answers, in act order: the house with the most
 * points, its verse from the last act that gave it a point. On a tie (1-1-1
 * with three acts), the last act's house, on a « shared path ».
 */
export function readPaper<House extends string>(chosen: readonly Answer<House>[]): Paper<House> {
  if (chosen.length === 0) throw new Error('The paper needs at least one answer');
  const points = new Map<House, number>();
  for (const { house } of chosen) points.set(house, (points.get(house) ?? 0) + 1);
  const best = Math.max(...points.values());
  const top = [...points].filter(([, n]) => n === best).map(([house]) => house);

  if (top.length > 1) {
    // The last act among the tied houses: with three acts, always the third.
    const decider = lastOf(chosen, (answer) => top.includes(answer.house));
    return { house: decider.house, verse: null, shared: true };
  }
  const recalled = lastOf(chosen, (answer) => answer.house === top[0]);
  return { house: recalled.house, verse: recalled.verse, shared: false };
}

/** The last item that passes `test` (ES2022 has no findLast); one always does here. */
function lastOf<T>(items: readonly T[], test: (item: T) => boolean): T {
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i] as T;
    if (test(item)) return item;
  }
  throw new Error('No item passes the test');
}

/**
 * The rival's house (docs/rival.md): the one whose type the player's shiki
 * beats, so never the player's own. Throws unless exactly one house fits.
 */
export function rivalHouse<House extends string>(
  player: House,
  typeOf: Readonly<Record<House, string>>,
  chart: TypeChart,
): House {
  const beaten = chart[typeOf[player]] ?? [];
  const houses = (Object.keys(typeOf) as House[]).filter(
    (house) => house !== player && beaten.includes(typeOf[house]),
  );
  if (houses.length !== 1) {
    throw new Error(
      `The shiki of "${player}" must beat exactly one other house, not ${houses.length}`,
    );
  }
  return houses[0] as House;
}

/** The one that is neither the player's nor the rival's. */
export function thirdHouse<House extends string>(
  player: House,
  typeOf: Readonly<Record<House, string>>,
  chart: TypeChart,
): House {
  // Each beats the next, all the way round: the rival's own prey is the third.
  return rivalHouse(rivalHouse(player, typeOf, chart), typeOf, chart);
}

/**
 * A duel's whole team, in fighting order (docs/rival.md): first the rival's
 * shiki, the young of his house (`rivalHouse`), then those `team` fields
 * against the player's house.
 */
export function duelTeam<House extends string, Species extends string>(
  player: House,
  team: Readonly<Record<House, readonly Species[]>>,
  typeOf: Readonly<Record<House, string>>,
  chart: TypeChart,
  shikiOf: (house: House) => Species,
): Species[] {
  return [shikiOf(rivalHouse(player, typeOf, chart)), ...team[player]];
}

/** The steps of the ceremony, in order (docs/ceremony.md, « Déroulé »). */
export type Phase = 'welcome' | 'acts' | 'paper' | 'choosing' | 'handover' | 'rival' | 'done';

/**
 * The ceremony as a run of steps: the scene plays each one and tells the run
 * when it is over. The run keeps the answers, reads the paper and refuses a
 * step out of turn. It never touches the morale (§6).
 */
export class Ceremony<House extends string> {
  private current: Phase = 'welcome';
  private readonly chosen: Answer<House>[] = [];
  private joined: House | null = null;

  constructor(
    /** Each act's answers, in the order they are shown. */
    private readonly acts: readonly (readonly Answer<House>[])[],
  ) {
    if (acts.length === 0) throw new Error('A ceremony needs at least one act');
    if (acts.some((answers) => answers.length === 0)) throw new Error('An act needs answers');
  }

  get phase(): Phase {
    return this.current;
  }

  /** Index of the act the player meets next, or null once every act is answered. */
  get nextAct(): number | null {
    return this.current === 'acts' ? this.chosen.length : null;
  }

  /** The house the player walked to, once chosen. */
  get house(): House | null {
    return this.joined;
  }

  /** The priest has welcomed the player: the path opens. */
  welcomed(): void {
    this.move('welcome', 'acts');
  }

  /** The player picked answer `choice` of act `act`. Returns it; after the last act, the paper is due. */
  answer(act: number, choice: number): Answer<House> {
    if (act !== this.nextAct) throw new Error(`Act ${act} is not the next one`);
    const answer = this.acts[act]?.[choice];
    if (answer === undefined) throw new Error(`Act ${act} has no answer ${choice}`);
    this.chosen.push(answer);
    if (this.chosen.length === this.acts.length) this.current = 'paper';
    return answer;
  }

  /** What the omikuji says, once every act is answered. */
  paper(): Paper<House> {
    this.expect('paper');
    return readPaper(this.chosen);
  }

  /** The paper and the priest's line are read: the player may walk to a guardian. */
  paperRead(): void {
    this.move('paper', 'choosing');
  }

  /** The player confirmed a guardian: any house, whatever the paper said. */
  join(house: House): void {
    this.move('choosing', 'handover');
    this.joined = house;
  }

  /** The guardian's young now follows the player. */
  handedOver(): void {
    this.move('handover', 'rival');
  }

  /** The rival's montage is over. */
  rivalPassed(): void {
    this.move('rival', 'done');
  }

  private move(from: Phase, to: Phase): void {
    this.expect(from);
    this.current = to;
  }

  private expect(phase: Phase): void {
    if (this.current !== phase) throw new Error(`Ceremony at "${this.current}", not "${phase}"`);
  }
}

/** Someone at the ceremony, by name, with the dialogue they say. */
interface Attendant {
  readonly name: string;
  readonly dialogue: string;
}

/** Who stays once the ceremony is over, with their new dialogue if they have one (#191). */
export function attendantsAfter<T extends Attendant>(
  npcs: readonly T[],
  afterwards: { readonly gone: readonly string[]; readonly says: Readonly<Record<string, string>> },
): T[] {
  return npcs
    .filter((npc) => !afterwards.gone.includes(npc.name))
    .map((npc) => ({ ...npc, dialogue: afterwards.says[npc.name] ?? npc.dialogue }));
}
