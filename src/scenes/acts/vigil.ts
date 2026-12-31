/** A night of vigil (docs/year-6.md, step 7): the posts are chosen, then each of them gives. */
import Phaser from 'phaser';
import { DARK_TINT } from '../../../data/combat/darkness';
import { SPECIES } from '../../../data/combat/creatures';
import { DIALOGUES, type DialogueId } from '../../../data/dialogues';
import { CROWD_KINDS, type CrowdKind } from '../../../data/crowds';
import { ASSAULTS, BELL, POSTS, VIGIL_ACT, type EchoDef } from '../../../data/vigil';
import { ART_PALETTE as P } from '../../../data/palette';
import { playSfx } from '../../audio/playSfx';
import { hash } from '../../core/art/noise';
import { hexNumber } from '../../core/art/pixels';
import type { TilePoint } from '../../core/movement/Walker';
import { TILE } from '../../core/scale';
import { dawn, fallen, falls, spent, type Fall, type PostId } from '../../core/vigil/vigil';
import { crowdFrame } from '../../core/world/crowd';
import { assaultAt, echoOf, endsNight, watchAt } from '../../story/vigilNow';
import { shake } from './tremors';
import { untied } from './silent';
import type { Act, ActStage } from './stage';

type Image = Phaser.GameObjects.Image;

const middle = ({ x, y }: TilePoint): TilePoint => ({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });

/** Tomo's question, then the panel: left for later, he asks again. He still sees to the team. */
export const choosePosts: Act = async (stage) => {
  if ((await stage.say({ id: 'y6TomoAsks' })) === 1) {
    stage.notYet();
    await stage.team();
    return;
  }
  if (!(await stage.posts())) stage.notYet();
};

/** What holds the post back shakes, a little more each time. */
async function pushed(stage: ActStage): Promise<void> {
  const { times, px, everyMs, shake: strength } = VIGIL_ACT.pushes;
  const gate = stage.art('barredGate');
  for (let i = 1; i <= times; i++) {
    playSfx(stage.scene, 'rumble');
    shake(stage.scene, strength);
    for (const image of gate) {
      stage.scene.tweens.add({ targets: image, y: `-=${px * i}`, duration: 130, yoyo: true });
    }
    await stage.wait(everyMs);
  }
}

/** Over the wall, down on the tile by the post. */
function leaps(stage: ActStage, one: Image, to: TilePoint): Promise<void> {
  const { px, ms } = VIGIL_ACT.leap;
  const from = { x: one.x, y: one.y };
  const down = middle(to);
  one.setVisible(true);
  return new Promise((done) => {
    stage.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        const y = Phaser.Math.Linear(from.y, down.y, t);
        one
          .setPosition(
            Math.round(Phaser.Math.Linear(from.x, down.x, t)),
            Math.round(y - Math.sin(t * Math.PI) * px),
          )
          .setDepth(y);
      },
      onComplete: () => done(),
    });
  });
}

/** Its eyes come back: it shakes, and goes to the good side of the wall. */
async function goesIn(stage: ActStage, one: Image, kind: CrowdKind, to: TilePoint): Promise<void> {
  const { tremble, speed } = VIGIL_ACT;
  const { x } = one;
  for (let i = 0; i < tremble.times; i++) {
    one.setX(x + (i % 2 === 0 ? tremble.px : -tremble.px));
    await stage.wait(tremble.everyMs);
  }
  one.setX(x);
  const at = middle(to);
  const facing = Math.abs(at.x - x) > Math.abs(at.y - one.y) ? (at.x > x ? 'right' : 'left') : 'up';
  await new Promise<void>((done) => {
    stage.scene.tweens.add({
      targets: one,
      ...at,
      duration: (Phaser.Math.Distance.BetweenPoints(one, at) / TILE / speed) * 1000,
      onUpdate: () => {
        const pose = Math.floor(stage.scene.time.now / 120) % 4;
        one.setFrame(crowdFrame(CROWD_KINDS.indexOf(kind), facing, pose)).setDepth(one.y);
      },
      onComplete: () => done(),
    });
  });
  await fades(stage, one);
}

const fades = (stage: ActStage, one: Image): Promise<void> =>
  new Promise((done) => {
    stage.scene.tweens.add({
      targets: one,
      alpha: 0,
      duration: VIGIL_ACT.joinsMs,
      onComplete: () => {
        one.setVisible(false);
        done();
      },
    });
  });

/** The fight is lost: the post's own does not move, or one from the next post comes, or it gives. */
async function fallsBack(stage: ActStage, one: Image, post: PostId, fall: Fall): Promise<void> {
  const { progress, scene } = stage;
  if (fall.how === 'comes') {
    const bond = progress.bonds[fall.who];
    if (bond !== undefined) {
      const friend = stage.addActor(SPECIES[bond.species].sheet, ASSAULTS[post].joins);
      friend.sprite.setAlpha(0);
      scene.tweens.add({ targets: friend.sprite, alpha: 1, duration: VIGIL_ACT.joinsMs });
      await stage.wait(VIGIL_ACT.joinsMs);
    }
  }
  if (fall.how === 'gives') playSfx(scene, 'rumble');
  else playSfx(scene, 'shield');
  await tells(
    stage,
    post,
    ({ stays: 'y6PostStays', comes: 'y6PostComes', gives: 'y6PostGives' } as const)[fall.how],
  );
  await fades(stage, one);
}

/** A year past answers: whoever was let go comes, and what was tied holds. The two help as much. */
async function answers(stage: ActStage, post: PostId, echo: EchoDef): Promise<void> {
  const { scene } = stage;
  const { inMs, sits, puffs, stepMs } = VIGIL_ACT.echo;
  const holder = stage.standing(POSTS[post].npc);
  const came = (echo.who ?? []).map(({ species, at, walks }) => {
    const actor = stage.addActor(SPECIES[species].sheet, at);
    actor.sprite.setAlpha(0);
    scene.tweens.add({ targets: actor.sprite, alpha: 1, duration: inMs });
    return { actor, walks };
  });
  playSfx(scene, echo.sound);
  if (echo.seal === true && holder !== null) {
    await stage.castAt(
      { method: 'shield', landed: true, held: true },
      holder.sprite,
      holder.sprite,
    );
  }
  if (echo.seats === true) {
    shake(scene, VIGIL_ACT.pushes.shake);
    scene.tweens.add({ targets: [...stage.crowd()], y: `+=${sits.px}`, duration: sits.ms });
  }
  const breath = echo.breath === true ? breathes(scene, ASSAULTS[post].lands, puffs) : null;
  const gone = came.map(async ({ actor, walks }, i) => {
    if (walks === undefined) return;
    await stage.wait(stepMs * i);
    await stage.walk(actor, walks, VIGIL_ACT.speed / 2);
    await stage.gone(actor.sprite);
  });
  await stage.wait(inMs);
  await stage.say({ id: echo.says });
  await Promise.all(gone);
  await Promise.all(
    came.filter(({ walks }) => walks === undefined).map(({ actor }) => stage.gone(actor.sprite)),
  );
  breath?.destroy();
}

/** Mist, low over the ranks: flat puffs that go by. */
function breathes(
  scene: Phaser.Scene,
  { x, y }: TilePoint,
  { count, across, down, alpha, px, ms }: typeof VIGIL_ACT.echo.puffs,
): Phaser.GameObjects.Graphics {
  const mist = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER).setAlpha(0);
  mist.fillStyle(hexNumber(P.snow[2]), 1);
  for (let i = 0; i < count; i++) {
    const [a, b, c] = [hash(i, 1, 504), hash(i, 2, 504), hash(i, 3, 504)];
    const w = Math.round(40 + c * 70);
    const left = Math.round((x + (a - 0.5) * across) * TILE);
    const top = Math.round((y + 1 + b * down) * TILE);
    mist.fillRect(left, top, w, 6).fillRect(left + 10, top - 4, w - 24, 4);
    mist.fillRect(left + 6, top + 6, w - 18, 3);
  }
  scene.tweens.add({ targets: mist, alpha, duration: ms / 4 });
  scene.tweens.add({ targets: mist, x: px, duration: ms });
  return mist;
}

/** Every line of the act is told from where the post stands. */
const tells = (stage: ActStage, post: PostId, id: DialogueId) =>
  stage.say({ def: { ...DIALOGUES[id], speaker: POSTS[post].place } });

/** The camera leaves the player for what comes at the post, clear of the dialogue's band: resolves to its way back. */
async function looks(stage: ActStage, { x, y }: TilePoint): Promise<() => Promise<void>> {
  const { main } = stage.scene.cameras;
  const { down, ms } = VIGIL_ACT.look;
  const { x: fromX, y: fromY } = main.midPoint;
  main.stopFollow();
  main.pan((x + 0.5) * TILE, (y + 0.5 + down) * TILE, ms, 'Sine.easeInOut');
  await stage.wait(ms);
  return async () => {
    main.pan(fromX, fromY, ms, 'Sine.easeInOut');
    await stage.wait(ms);
    stage.watchPlayer();
  };
}

/** One gets through at the post, whoever stands there. False if it was left to be played again. */
async function holds(stage: ActStage, post: PostId): Promise<boolean> {
  const { progress } = stage;
  const { lands, home } = ASSAULTS[post];
  const assault = assaultAt(post, progress);
  const one = assault === null ? null : stage.ofTheCrowd(assault.area);
  if (assault === null || one === null) return true;
  const { kind, then } = assault;
  const back = await looks(stage, lands);
  const echo = echoOf(assault, progress);
  if (echo !== null) await answers(stage, post, echo);
  await pushed(stage);
  await leaps(stage, one, lands);
  await tells(stage, post, 'y6OneThrough');
  const { bond, ...watcher } = watchAt(post, progress);
  const end = await stage.vigil(post, watcher);
  if (end === null) {
    stage.notYet();
    await back();
    return false;
  }
  // Bound, it stands there even after its blow.
  const fall = falls(progress.vigil, post, (i) => progress.bonds[i]?.method);
  if (end.watched && bond !== null) progress.vigil = spent(progress.vigil, bond);
  if (!end.won) {
    await fallsBack(stage, one, post, fall);
    progress.vigil = fallen(progress.vigil, fall);
    await back();
    return true;
  }
  await tells(stage, post, 'y6OneKneels');
  while ((await untied(stage, one, kind, undefined, POSTS[post].facing)) === null) {
    await tells(stage, post, 'y6OneWaits');
  }
  await tells(stage, post, then === 'wakes' ? 'y6OneWakes' : 'y6OneSits');
  if (then === 'wakes') await goesIn(stage, one, kind, home);
  await back();
  return true;
}

/** The last post before dawn: whoever kept watch goes back to the team or the garden. */
const postHeld =
  (post: PostId): Act =>
  async (stage) => {
    const { progress } = stage;
    if ((await holds(stage, post)) && endsNight(post, progress)) {
      progress.vigil = dawn(progress.vigil);
    }
  };

export const gateHeld: Act = postHeld('gate');
export const wallHeld: Act = postHeld('wall');
export const strandHeld: Act = postHeld('strand');

/** The second night's bell: one of the bound walks to the ranks, comes back, and has changed (#57). */
export const bellRings: Act = async (stage) => {
  const { progress, scene } = stage;
  const { strokes, everyMs, from, steps, atPost, speed, waitMs, theirs, says } = BELL;
  stage.turn('down');
  const back = await looks(stage, steps[1]);
  for (let i = 0; i < strokes; i++) {
    playSfx(scene, 'bellBelow');
    await stage.wait(everyMs);
  }
  await stage.say({ id: says.all });
  const turned = progress.turnDark();
  const bond = turned === null ? undefined : progress.bonds[turned];
  const post =
    watchAt('strand', progress).bond === turned ? stage.standing(POSTS.strand.npc) : null;
  const there = turned === null ? null : post;
  const start = there?.tile ?? from;
  const one =
    there ?? stage.addActor(SPECIES[bond === undefined ? theirs : bond.species].sheet, from);
  if (there === null) {
    one.sprite.setAlpha(0);
    scene.tweens.add({ targets: one.sprite, alpha: 1, duration: VIGIL_ACT.joinsMs });
    await stage.wait(VIGIL_ACT.joinsMs);
  }
  const way: readonly TilePoint[] = there === null ? steps : atPost;
  await stage.walk(one, way, speed);
  await stage.wait(waitMs);
  await stage.say({ id: says.walks });
  one.sprite.setTint(DARK_TINT);
  playSfx(scene, 'slow');
  await stage.wait(waitMs);
  await stage.walk(one, [...way.slice(0, -1).reverse(), start], speed);
  await stage.say({ id: bond === undefined ? says.theirs : says.own });
  if (there === null) await stage.gone(one.sprite);
  await back();
};
