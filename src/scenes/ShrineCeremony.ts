import type Phaser from 'phaser';
import { CEREMONY, paperDialogue } from '../../data/ceremony';
import { SPECIES, type SpeciesId } from '../../data/combat/creatures';
import { TYPE_CHART } from '../../data/combat/types';
import { HOUSE_IDS, HOUSE_TYPES, shikiOf, type HouseId } from '../../data/houses';
import type { SheetKey } from '../../data/characters';
import { Ceremony, rivalHouse } from '../core/ceremony/ceremony';
import type { DayClock } from '../core/lighting/dayCycle';
import type { TilePoint } from '../core/movement/Walker';
import { inArea, type Npc, type TileArea } from '../core/world/zone';
import type { Progress } from '../progress/installProgress';
import type { DialogueStart } from './DialogueScene';

/** A sprite the ceremony moves by itself: the rival, the shikis coming out. */
export interface Actor {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly sheet: SheetKey;
}

/** What the ceremony needs from the world scene to play its steps. */
export interface CeremonyStage {
  /** Holds the player while a step plays, or frees them to walk the path. */
  hold(held: boolean): void;
  /** Plays a dialogue; resolves once it closes, with the answer picked if it offered some. */
  say(start: DialogueStart): Promise<number | null>;
  /** Lanterns' brightness, from 0 (out) to 1. */
  dimLanterns(level: number): void;
  npc(name: string): { readonly npc: Npc; readonly sprite: Phaser.GameObjects.Sprite } | null;
  /** Takes an NPC off the map: their tile is free again. */
  removeNpc(name: string): void;
  /** The tile right behind the player, where their shiki walks (under them if blocked). */
  behindPlayer(): TilePoint;
  /** A sprite on a tile, lit like the map. */
  addActor(sheet: SheetKey, tile: TilePoint): Actor;
  /** Walks an actor along tiles, at `tilesPerSecond`, playing its walk. */
  walk(actor: Actor, path: readonly TilePoint[], tilesPerSecond: number): Promise<void>;
  /** Moves an actor straight to a tile in `ms`, as if it stepped out from behind someone. */
  glide(actor: Actor, to: TilePoint, ms: number): Promise<void>;
  /** From now on, the shiki follows the player, from the tile it stands on. */
  bindShiki(species: SpeciesId, from: TilePoint): void;
  /** The camera goes after an actor. */
  watch(actor: Actor): void;
  wait(ms: number): Promise<void>;
  /** Fades out and goes on to another zone, as through a door. */
  cutTo(zone: (typeof CEREMONY)['next']['zone'], spawn: string): void;
}

/** The house whose guardian is the NPC `name`, if any. */
function houseOfGuardian(name: string): HouseId | null {
  return HOUSE_IDS.find((house) => CEREMONY.guardians[house].npc === name) ?? null;
}

/**
 * Plays the ceremony on the shrine's map (docs/ceremony.md): the priest's
 * welcome, the three acts met on the path, the omikuji, the walk to a
 * guardian, the shiki handed over, the rival's montage, then the cut to the
 * dormitory. The run of steps (core/ceremony) keeps the order and the answers;
 * this plays each step with the world's sprites and dialogues.
 */
export class ShrineCeremony {
  private readonly run = new Ceremony(CEREMONY.acts.map((act) => act.answers));
  /** A step is playing: nothing else starts until it ends. */
  private busy = false;

  constructor(
    private readonly stage: CeremonyStage,
    /** The `ceremony` layer of the map: the acts' areas and the rival's points. */
    private readonly marks: ReadonlyMap<string, TileArea>,
    private readonly progress: Progress,
    private readonly clock: DayClock,
  ) {
    for (const [name, tint] of Object.entries(CEREMONY.tints)) {
      stage.npc(name)?.sprite.setTint(tint);
    }
    // The guardians are adults: twice their young's size, standing on their tile.
    for (const house of HOUSE_IDS) {
      stage
        .npc(CEREMONY.guardians[house].npc)
        ?.sprite.setScale(CEREMONY.guardianScale)
        .setOrigin(0.5, 0.75);
    }
  }

  /** The priest welcomes the new students at the torii. */
  start(): void {
    this.play(async () => {
      await this.stage.say({ id: CEREMONY.priest.welcome });
      this.run.welcomed();
    });
  }

  /** The player just stepped on `tile`. True if a step starts there: the player stops. */
  stepOn(tile: TilePoint): boolean {
    if (this.busy) return false;
    const next = this.run.nextAct;
    if (next !== null) {
      const area = this.marks.get(CEREMONY.acts[next]?.area ?? '');
      if (area === undefined || !inArea(area, tile)) return false;
      this.play(() => this.playAct(next));
      return true;
    }
    const paper = this.marks.get(CEREMONY.omikuji);
    if (this.run.phase === 'paper' && paper !== undefined && inArea(paper, tile)) {
      this.play(() => this.drawPaper());
      return true;
    }
    return false;
  }

  /** The player talks to an NPC. True if the ceremony answers, rather than their own dialogue. */
  talk(npc: Npc): boolean {
    const house = houseOfGuardian(npc.name);
    // Before the paper, a guardian only watches: its own silent dialogue.
    if (this.busy || house === null || this.run.phase !== 'choosing') return false;
    this.play(() => this.offer(house, npc.tile));
    return true;
  }

  /** Runs a step with the player held; frees them after, unless the ceremony is over. */
  private play(step: () => Promise<void>): void {
    this.busy = true;
    this.stage.hold(true);
    step()
      .catch((error: unknown) => {
        console.error('Ceremony step failed:', error);
        // Whatever the step had dimmed comes back: the path stays lit.
        this.stage.dimLanterns(1);
      })
      .finally(() => {
        this.busy = false;
        if (this.run.phase !== 'done') this.stage.hold(false);
      });
  }

  /** An act: the situation and its answers, then what follows, whatever the answer. */
  private async playAct(index: number): Promise<void> {
    const act = CEREMONY.acts[index];
    if (act === undefined) return;
    // The first act: a gust blows the path's lanterns out.
    if (index === 0) this.stage.dimLanterns(0.2);
    const choice = await this.stage.say({ id: act.dialogue });
    if (choice === null) throw new Error(`Act "${act.dialogue}" ended without an answer`);
    this.run.answer(index, choice);
    if (index === 0) this.stage.dimLanterns(1);
    if ('clears' in act) this.stage.removeNpc(act.clears);
    await this.stage.say({ id: act.after });
  }

  /** The omikuji says what the acts showed; then the priest's line, the same for all. */
  private async drawPaper(): Promise<void> {
    const paper = this.run.paper();
    await this.stage.say({ def: paperDialogue(paper.house, paper.verse) });
    await this.stage.say({ id: CEREMONY.priest.advice });
    this.run.paperRead();
  }

  /** The guardian asks; « not yet » lets the player walk on, with no remark. */
  private async offer(house: HouseId, guardian: TilePoint): Promise<void> {
    const guardians = CEREMONY.guardians[house];
    const choice = await this.stage.say({ id: guardians.join });
    if (choice !== CEREMONY.joinChoice) return;
    this.run.join(house);
    this.progress.join(house);

    // The young comes out from behind its guardian and takes its place behind the player.
    const shiki = this.stage.addActor(SPECIES[shikiOf(house)].sheet, guardian);
    await this.stage.glide(shiki, this.stage.behindPlayer(), CEREMONY.stepOutMs);
    shiki.sprite.destroy();
    this.stage.bindShiki(shikiOf(house), this.stage.behindPlayer());
    await this.stage.say({ id: guardians.handover });
    this.run.handedOver();

    await this.rivalPasses(house);
    this.run.rivalPassed();
    this.clock.set(CEREMONY.next.hour);
    this.stage.cutTo(CEREMONY.next.zone, CEREMONY.next.spawn);
  }

  /**
   * The rival, sped up (docs/ceremony.md, step 7): from the torii to the paper,
   * then straight to the guardian of the house the player's shiki beats, whose
   * young comes out to him. No line: those come with his dialogues.
   */
  private async rivalPasses(playerHouse: HouseId): Promise<void> {
    const { rival } = CEREMONY;
    const house = rivalHouse(playerHouse, HOUSE_TYPES, TYPE_CHART);
    const start = this.marks.get(rival.start);
    const paper = this.marks.get(rival.paper);
    const guardian = this.stage.npc(CEREMONY.guardians[house].npc)?.npc.tile;
    if (start === undefined || paper === undefined || guardian === undefined) {
      throw new Error('The shrine map lacks the rival’s points or guardian');
    }
    const front = { x: guardian.x, y: guardian.y + 1 };
    // Up the path to the paper, along the plaza two rows below the guardians, then up to his.
    const turn = { x: paper.x, y: front.y + 2 };
    const actor = this.stage.addActor(rival.sheet, start);
    actor.sprite.setTint(rival.tint);
    this.stage.watch(actor);
    await this.stage.walk(
      actor,
      [paper, turn, { x: front.x, y: turn.y }, front],
      rival.tilesPerSecond,
    );
    await this.stage.wait(rival.pauseMs);
    const young = this.stage.addActor(SPECIES[shikiOf(house)].sheet, guardian);
    await this.stage.glide(young, { x: front.x, y: front.y + 1 }, CEREMONY.stepOutMs);
    await this.stage.wait(rival.pauseMs);
  }
}
