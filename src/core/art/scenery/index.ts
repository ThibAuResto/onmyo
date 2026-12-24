/** Every thing that stands on a map, and what draws it. */
import type { PropKey } from '../../../../data/maps/props';
import type { Bitmap } from '../pixels';
import * as buildings from './buildings';
import type { Drawn, Pane } from './buildings';
import * as indoors from './indoors';
import * as plants from './plants';
import * as stones from './stones';

const plain = (image: Bitmap, panes: readonly Pane[] = []): Drawn => ({ image, panes });

/** The garden wall's pieces, by which sides go on: not props a plan names, its `W` cells call them. */
export const WALL_MASKS = 16;

export const PAINTERS: Readonly<Record<PropKey, () => Drawn>> = {
  cedar0: () => plain(plants.cedar(0)),
  cedar1: () => plain(plants.cedar(1)),
  cedar2: () => plain(plants.cedar(2)),
  cedar3: () => plain(plants.cedar(3)),
  cedar4: () => plain(plants.cedar(4)),
  bamboo0: () => plain(plants.bamboo(0)),
  bamboo1: () => plain(plants.bamboo(1)),
  pine: () => plain(plants.pine()),
  sakura: () => plain(plants.sakura(false)),
  oldSakura: () => plain(plants.sakura(true)),
  maple: () => plain(plants.maple()),
  bush: () => plain(plants.bush('plain')),
  azalea: () => plain(plants.bush('azalea')),
  camellia: () => plain(plants.bush('camellia')),
  reeds0: () => plain(plants.reeds(1)),
  reeds1: () => plain(plants.reeds(2)),
  bellflower: () => plain(plants.flowers('bellflower')),
  spiderlily: () => plain(plants.flowers('spiderlily')),
  daisy: () => plain(plants.flowers('daisy')),
  fern: () => plain(plants.flowers('fern')),
  lilies: () => plain(plants.lilies()),
  pebble: () => plain(stones.rock('small')),
  rock: () => plain(stones.rock('middle')),
  cliff: () => plain(stones.rock('large')),
  ropedRock: () => plain(stones.ropedRock()),
  stoneLantern: () => plain(stones.stoneLantern(), stones.STONE_LANTERN_PANES),
  paperLantern: () => plain(stones.paperLantern(), stones.PAPER_LANTERN_PANES),
  torii: () => plain(stones.torii()),
  foxLeft: () => plain(stones.foxStatue(false)),
  foxRight: () => plain(stones.foxStatue(true)),
  moonStone: () => plain(stones.moonStone()),
  jizo: () => plain(stones.jizo()),
  campfire: () => ({ image: stones.campfire(), panes: [], fire: stones.flames() }),
  noticeBoard: () => plain(stones.noticeBoard()),
  barrel: () => plain(stones.barrel()),
  crates: () => plain(stones.crates()),
  nets: () => plain(stones.nets()),
  boat: () => plain(stones.boat(), stones.BOAT_PANES),
  greatHall: buildings.greatHall,
  dormitory: buildings.dormitory,
  classrooms: buildings.classrooms,
  shrineHall: buildings.shrineHall,
  storehouse: buildings.storehouse,
  noodleStall: buildings.noodleStall,
  inn: buildings.inn,
  futonBlue: () => plain(indoors.futon('indigo')),
  futonRose: () => plain(indoors.futon('rose')),
  andon: () => plain(indoors.andon()),
  tansu: () => plain(indoors.tansu()),
  bookshelf: () => plain(indoors.bookshelf()),
  irori: () => plain(indoors.irori()),
  teaTable: () => plain(indoors.table(false)),
  mealTable: () => plain(indoors.table(true)),
  desk: () => plain(indoors.desk()),
  blackboard: () => plain(indoors.blackboard()),
  mountainScroll: () => plain(indoors.scroll('mountain')),
  starScroll: () => plain(indoors.scroll('stars')),
  flameBanner: () => plain(indoors.banner('flame')),
  waveBanner: () => plain(indoors.banner('wave')),
  leafBanner: () => plain(indoors.banner('leaf')),
  sealedDoor: () => plain(indoors.sealedDoor()),
  stove: () => plain(indoors.stove()),
  pillar: () => plain(indoors.pillar()),
  bonsai: () => plain(indoors.bonsai()),
  starGlobe: () => plain(indoors.starGlobe()),
};
