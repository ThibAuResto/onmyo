import type Phaser from 'phaser';
import type { SheetKey } from '../../../data/characters';
import type { PostId } from '../../core/vigil/vigil';
import type { DuelId } from '../../../data/duels';
import type { DialogueId } from '../../../data/dialogues';
import type { TrackId } from '../../../data/music/tracks';
import type { PropKey } from '../../../data/maps/props';
import type { GestureResult } from '../../core/combat/GestureRun';
import type { CaptureMethod, GestureDef } from '../../core/combat/model';
import type { SpellLook } from '../../core/combat/spellEffect';
import type { Follower } from '../../core/movement/Follower';
import type { Direction, TilePoint } from '../../core/movement/Walker';
import type { Npc } from '../../core/world/zone';
import type { Watch } from '../../story/vigilNow';
import type { Progress } from '../../progress/installProgress';
import type { DialogueStart } from '../DialogueScene';
import type { Embers } from '../Embers';
import type { Actor } from '../ShrineCeremony';

/** An NPC of a zone: their sheet and dialogue are the game's, checked as the map is read. */
export type ZoneNpc = Npc<SheetKey, DialogueId>;

/** Someone who walks with the player, behind the shiki. */
export interface Companion {
  readonly npc: ZoneNpc;
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly follower: Follower;
  /** The fire they carry, or null. */
  readonly embers: Embers | null;
}

/** A creature of the walled garden: its sprite, and the tile it is on or going to. */
export interface Resident {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly sheet: SheetKey;
  readonly method: CaptureMethod;
  /** The player's, or a student's. */
  readonly own: boolean;
  tile: TilePoint;
}

/** Someone of the zone, with their sprite and where they stand. */
export type Standing = Actor & { readonly npc: ZoneNpc; readonly tile: TilePoint };

/** What the world lends to the story's set pieces: they never touch the scene's own state. */
export interface ActStage {
  /** For its tweens, timers, camera and drawings. */
  readonly scene: Phaser.Scene;
  readonly progress: Progress;
  /** Who stays on the map from one act to the next, by name. */
  readonly actors: Map<string, Actor>;
  say(start: DialogueStart): Promise<number | null>;
  wait(ms: number): Promise<void>;
  /** Walks an actor along tiles, at `tilesPerSecond`. */
  walk(actor: Actor, path: readonly TilePoint[], tilesPerSecond: number): Promise<void>;
  addActor(sheet: SheetKey, tile: TilePoint): Actor;
  standing(name: string): Standing | null;
  /** The images of a prop of the map (data/maps/props.ts), wherever it stands. */
  art(key: PropKey): readonly Phaser.GameObjects.Image[];
  /** The wild creatures of the zone, from now on the act's to move. */
  takeWilds(): readonly Actor[];
  /** The player, their shiki, and everyone who walks behind them. */
  everyone(): readonly Phaser.GameObjects.Sprite[];
  /** The player's gesture, on the map: `label` names it by its key, `draw` paints it each frame, `ms` after it began and held for `heldMs`. */
  gesture(
    def: GestureDef,
    label: string,
    draw: (ms: number, heldMs: number) => void,
  ): Promise<GestureResult>;
  /** A duel, then the map again: true once won. */
  duel(id: DuelId): Promise<boolean>;
  /** The fight with the one behind the door, then the map again: true once she gives in. */
  asked(): Promise<boolean>;
  /** The panel of the team, until it closes. */
  team(): Promise<void>;
  /** The panel of the posts (src/scenes/PostsScene.ts): true once the player lets the night fall. */
  posts(): Promise<boolean>;
  /** The fight at a post, then the map again; null if there was none. */
  vigil(
    post: PostId,
    watcher: Pick<Watch, 'species' | 'method' | 'dark'>,
  ): Promise<{ readonly won: boolean; readonly watched: boolean } | null>;
  /** Hodoki on a knot over that point of the map: true once open, false if the player lets go. */
  untie(
    at: { readonly x: number; readonly y: number },
    /** Pulled the wrong way, the knot is let go at once: whoever wears it was startled. */
    startles?: () => void,
  ): Promise<boolean>;
  /** The same on a knot of so many loops, until the last: each, let go, is told by its number, and none comes back. */
  letGo(
    at: { readonly x: number; readonly y: number },
    loops: number,
    told: (loop: number) => Promise<void>,
  ): Promise<void>;
  /** The music of the scene, until the player leaves the zone. */
  plays(track: TrackId): void;
  /** One of the crowd that stands by itself, the act's to move from now on (data/crowds.ts). */
  ofTheCrowd(area: string): Phaser.GameObjects.Image | null;
  /** All of them, that no act moves. */
  crowd(): readonly Phaser.GameObjects.Image[];
  /** Everyone steps back from where the player looks, up to so many tiles, without turning round. */
  fallBack(tiles: number, ms: number): Promise<void>;
  /** The scene is not over: it waits there, to be played again. */
  notYet(): void;
  /** Fades out where it stands, and leaves the map. */
  gone(sprite: Phaser.GameObjects.Sprite): Promise<void>;
  /** Lit by the hour, like the map. */
  light(object: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics): void;
  castAt(
    look: SpellLook,
    caster: Phaser.GameObjects.Sprite,
    target: Phaser.GameObjects.Sprite,
  ): Promise<void>;
  /** It breathes when it stands, or holds its breath. */
  breathes(sprite: Phaser.GameObjects.Sprite, on: boolean): void;
  /** Turns the player, and whoever walks with them. */
  turn(player: Direction, companion?: Direction): void;
  /** Turns the shiki, without the player. */
  turnShiki(facing: Direction): void;
  /** From now on the shiki is the act's to move: it walks behind nobody. */
  shikiRests(): { shiki: Phaser.GameObjects.Sprite; player: Phaser.GameObjects.Sprite };
  /** The zone's mist closes on everything, `whole` from 0 to 1, or opens again. */
  mist(whole: number, ms: number): Promise<void>;
  /** The camera goes back to the player, for good. */
  watchPlayer(): void;
  /** The lanterns' brightness, on top of the hour's. */
  dimLanterns(level: number): void;
  /** Whoever walks with the player leaves their side, until they are given back. */
  takeCompanion(): Companion | null;
  giveBack(companion: Companion): void;
  /** The walled garden: who is there, the students' own taken out of it, its gates opened. */
  readonly garden: {
    residents(): readonly Resident[];
    takeStudents(): readonly Resident[];
    openGates(): void;
    /** The students' creatures are home. */
    fill(): void;
  };
}

/** A set piece of the story: it resolves once it is over. */
export type Act = (stage: ActStage) => Promise<void>;
