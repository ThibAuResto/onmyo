import { machiyoiPlays } from './lastCall';
import { machiyoiFreed, machiyoiStayed } from './endings';
import { yearsWithin } from './within';
import { lastRoll, renLeaves } from './afterwards';
import { lastDuel } from './lastDuel';
import { hoshiCallsFifth, hoshiShowsDoor } from './hoshi';
import {
  kikuCounts,
  lostUntied,
  notItsHome,
  shikiLies,
  ranksPart,
  hoshiPoints,
  onlyAnswer,
} from './tomorrow';
import { firstCourse } from './firstCourse';
import { twoKnots } from './twoKnots';
import { registerRead } from './register';
import { renReads } from './refusal';
import { gateGives, paradeGoes } from './parade';
import { barsTheWay } from './barred';
import { hoshiProposes, smallUntied } from './silent';
import { directorOwns } from './chalk';
import { bookGiven, truthAssembled } from './fragments';
import type { ActId } from '../../../data/acts';
import { departure } from './departure';
import { dreamHill, dreamPromise, dreamVisitors } from './dreams';
import { guardian } from './guardian';
import { filePasses, fileReturns, wolfAgain, wolfComes, wolfLeaps, wolfSits } from './march';
import { lanternsReturn, shikiDreams } from './lanterns';
import { heavySteps, hillStarts, mirageCoast, mirageStrand, mirageWoods } from './mirage';
import { mistTurns, seaOpens, sealGiven } from './mist';
import { firstStone } from './papers';
import { moonVeils } from './moonVeils';
import type { Act } from './stage';
import {
  roadFirst,
  roofFirst,
  roofLast,
  sandOpens,
  roadSecond,
  roadThird,
  yearOneEcho,
} from './guardWalk';
import { hundredEight } from './bells';
import { ranksSeen } from './ranks';
import { bellRings, choosePosts, gateHeld, strandHeld, wallHeld } from './vigil';
import {
  countAloud,
  littleClass,
  littleDorm,
  littleGarden,
  littleShrine,
  littleWoods,
} from './examNight';
import { farWindow, waysPart } from './farRoom';
import { lastMorning, overTheWall } from './keeper';
import { duelsOnceMore } from './onceMore';
import { hoshiOffers } from './offer';
import { takesTheirPart } from './morning';
import { petalFalls } from './blossom';
import { guardianGoes } from './farewell';
import { screenMoon } from './screenMoon';
import { fieldSplits, firstTremor } from './tremors';
import { renTakesFire, renWillGuard, tokiAnswers } from './village';

/** Every set piece of the story, by the name its scenes call it (data/acts.ts). */
export const ACTS: Readonly<Record<ActId, Act>> = {
  ranksSeen,
  takesTheirPart,
  moonVeils,
  departure,
  filePasses,
  fileReturns,
  wolfComes,
  wolfSits,
  wolfLeaps,
  guardian,
  mistTurns,
  sealGiven,
  seaOpens,
  mirageCoast,
  tokiAnswers,
  renWillGuard,
  renTakesFire,
  firstStone,
  lanternsReturn,
  shikiDreams,
  mirageStrand,
  hillStarts,
  mirageWoods,
  heavySteps,
  firstTremor,
  dreamHill,
  dreamVisitors,
  fieldSplits,
  roadFirst,
  roadSecond,
  roadThird,
  yearOneEcho,
  wolfAgain,
  dreamPromise,
  screenMoon,
  roofFirst,
  roofLast,
  hundredEight,
  petalFalls,
  guardianGoes,
  bookGiven,
  truthAssembled,
  directorOwns,
  smallUntied,
  hoshiProposes,
  barsTheWay,
  gateGives,
  paradeGoes,
  renReads,
  lostUntied,
  notItsHome,
  kikuCounts,
  shikiLies,
  ranksPart,
  hoshiPoints,
  onlyAnswer,
  choosePosts,
  bellRings,
  hoshiOffers,
  duelsOnceMore,
  overTheWall,
  lastMorning,
  littleGarden,
  littleDorm,
  littleClass,
  littleShrine,
  littleWoods,
  countAloud,
  sandOpens,
  farWindow,
  waysPart,
  gateHeld,
  wallHeld,
  strandHeld,
  registerRead,
  firstCourse,
  twoKnots,
  hoshiShowsDoor,
  hoshiCallsFifth,
  lastDuel,
  machiyoiPlays,
  machiyoiFreed,
  machiyoiStayed,
  yearsWithin,
  lastRoll,
  renLeaves,
};
