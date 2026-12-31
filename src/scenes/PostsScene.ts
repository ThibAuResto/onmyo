import { SPECIES } from '../../data/combat/creatures';
import { POSTS } from '../../data/vigil';
import type { TeamCursor } from '../core/ui/teamPanel';
import { dusk, mayWatch, placed, POST_IDS, type PostId } from '../core/vigil/vigil';
import { progressOf, type Progress } from '../progress/installProgress';
import { keptNow } from '../story/storyNow';
import { ListsScene, type Entry, type Side } from './ListsScene';

export const POSTS_SCENE = 'Posts';

/**
 * The day before a vigil (docs/year-6.md, #495): the posts on the left, and on the
 * right who may watch there: someone of the school, or any creature of the player's
 * but the shiki, the garden's included. The button under the posts lets the night fall.
 */
export class PostsScene extends ListsScene {
  protected readonly places = POST_IDS.length;
  protected override readonly button = 'vigil.night';
  private post = 0;
  private decided = false;

  constructor() {
    super(POSTS_SCENE);
  }

  override init(): void {
    super.init();
    this.post = 0;
    this.decided = false;
  }

  /** True once the player let the night fall, false if they left it for later. */
  get nightFalls(): boolean {
    return this.decided;
  }

  /** On the button, the foot says what it does. */
  protected get help(): 'vigil.nightHelp' | 'vigil.help' {
    return this.onButton ? 'vigil.nightHelp' : 'vigil.help';
  }

  private get progress(): Progress {
    return progressOf(this.game);
  }

  protected override get marked(): number {
    return this.post;
  }

  private get postId(): PostId {
    return POST_IDS[this.post] ?? 'gate';
  }

  protected titles(): Record<'title' | Side | 'empty', string> {
    return {
      title: this.texts.t('vigil.title'),
      team: this.texts.t('vigil.posts'),
      garden: this.texts.t('vigil.who'),
      empty: '',
    };
  }

  protected entries(): Record<Side, readonly Entry[]> {
    const { t } = { t: this.texts.t.bind(this.texts) };
    const { bonds, vigil } = this.progress;
    const at = POST_IDS.map((id): Entry => {
      const bond = vigil.posts[id];
      const own = bond === null ? undefined : bonds[bond];
      const who = own === undefined ? this.school(id) : { ...SPECIES[own.species], own };
      const how = own === undefined ? '' : `, ${t(`vigil.how.${own.method}`)}`;
      const dark = own?.dark === true;
      return { sheet: who.sheet, name: t(POSTS[id].name), how: `${who.name}${how}`, dark };
    });
    const mine = bonds.map(({ species, method, dark }, i): Entry => {
      const post = POST_IDS.find((id) => vigil.posts[id] === i);
      const how = !mayWatch(vigil, i)
        ? t('vigil.rests')
        : post !== undefined
          ? t(POSTS[post].name)
          : t(`team.how.${dark === true ? 'dark' : method}`);
      const { sheet, name } = SPECIES[species];
      return { sheet, name, how, dark: dark === true };
    });
    return {
      team: at,
      garden: [{ ...this.school(this.postId), how: t('vigil.school') }, ...mine],
    };
  }

  private school(id: PostId): { readonly sheet: Entry['sheet']; readonly name: string } {
    const { name, sheet } = POSTS[id].holder;
    return { sheet: keptNow(sheet, this.progress), name: this.texts.t(name) };
  }

  /** The list on the right is for the post left behind: none for the button. */
  protected override moved(
    move: 'up' | 'down' | 'left' | 'right',
    counts: Readonly<Record<Side, number>>,
  ): TeamCursor {
    if (move === 'right' && this.cursor.side === 'team') {
      return this.onButton ? this.cursor : this.pick(this.cursor.row);
    }
    if (move === 'left' && this.cursor.side === 'garden') return this.back();
    return super.moved(move, counts);
  }

  /** Who watches there now is under the cursor first. */
  private pick(post: number): TeamCursor {
    this.post = post;
    const bond = this.progress.vigil.posts[this.postId];
    return { side: 'garden', row: bond === null ? 0 : bond + 1 };
  }

  private back(): TeamCursor {
    return { side: 'team', row: this.post };
  }

  protected override leave(): void {
    if (this.cursor.side === 'garden') this.cursor = this.back();
    else super.leave();
  }

  protected take(): void {
    const { progress, cursor } = this;
    if (cursor.side === 'team') {
      if (!this.onButton) {
        this.message = this.help;
        this.cursor = this.pick(cursor.row);
      } else {
        progress.vigil = dusk(progress.vigil);
        this.decided = true;
        this.scene.stop();
      }
      return;
    }
    const bond = cursor.row === 0 ? null : cursor.row - 1;
    if (bond !== null && !mayWatch(progress.vigil, bond)) {
      this.message = 'vigil.tooTired';
      return;
    }
    progress.vigil = placed(progress.vigil, this.postId, bond);
    const own = bond === null ? undefined : progress.bonds[bond];
    this.message = own === undefined ? 'vigil.help' : `vigil.does.${own.method}`;
    this.cursor = this.back();
  }
}
