/**
 * The set pieces of the story, played by the world (src/scenes/acts/): a scene
 * or an answer names the one it calls (data/story.ts). Each has its own data.
 */
export type ActId =
  /** The first evening of year 6: the eye goes to those who stand at the end of the road (data/ranks.ts). */
  | 'ranksSeen'
  /** The moon veils itself and the lanterns falter: the end of year 1. */
  | 'moonVeils'
  /** The garden's creatures leave in file (data/departure.ts). */
  | 'departure'
  /** The last of the file goes by, then comes home by itself if the climax was soothed (data/march.ts). */
  | 'filePasses'
  | 'fileReturns'
  /** The wolf comes up behind the player, then does as in the tale (data/march.ts). */
  | 'wolfComes'
  | 'wolfSits'
  | 'wolfLeaps'
  /** The rival asks his guardian (data/snow.ts). */
  | 'guardian'
  /** Ten steps into the mist, and out where one went in (docs/year-3.md, step 2). */
  | 'mistTurns'
  /** Sensei Hoshi runs up with a seal (docs/year-3.md, step 3). */
  | 'sealGiven'
  /** The first mirage: three people, three beasts, a stone. */
  | 'mirageWoods'
  /** The eye goes down to the sea, and comes back (data/mist.ts). */
  | 'seaOpens'
  /** The second: the hill of the academy, bare. */
  | 'mirageCoast'
  /** Ren goes red, then Toki says why she did not write. */
  | 'tokiAnswers'
  /** What Ren answers the elder; Toki puts wood on. */
  | 'renWillGuard'
  /** Toki's fire falters, and Ren takes the wood out of her hands. */
  | 'renTakesFire'
  /** The great mirage: the door alone, the stone, then the school on top. */
  | 'mirageStrand'
  /** A knock under the sand: the hill starts, and mist comes out of it. */
  | 'hillStarts'
  /** Yuki lays the drawings out, and adds the school to the last one. */
  | 'firstStone'
  /** The lanterns leave, stop with no wind, and come back to face the hill. */
  | 'lanternsReturn'
  /** The shiki falls asleep against the player, and dreams. */
  | 'shikiDreams'
  /** The wolf's steps behind the group, then no more. */
  | 'heavySteps'
  /** The ground hardly shakes, and the water of the port draws rings (data/tremors.ts). */
  | 'firstTremor'
  /** The first dream: a sleeve of light plays with the moon in the pond (data/dream.ts). */
  | 'dreamHill'
  /** The second: three small shapes and their beasts come to see her, evening after evening. */
  | 'dreamVisitors'
  /** The creatures of the plain run by, then the rice field opens in two (data/tremors.ts). */
  | 'fieldSplits'
  /** The road back from the village: the ground gives way, and Kabai holds, or everyone steps back (data/guardWalk.ts). */
  | 'roadFirst'
  | 'roadSecond'
  | 'roadThird'
  /** The snow comes down in the woods, and whoever the first year left there warns of it, or not. */
  | 'yearOneEcho'
  /** The wolf of the second year, in his cedars: he waits, or he bristles. */
  | 'wolfAgain'
  /** The third dream, awake on the ice: she holds out her hand, and they do not let go (data/dream.ts). */
  | 'dreamPromise'
  /** Arawa on the founder's screen: under the painted moon, an eye (data/screenMoon.ts). */
  | 'screenMoon'
  /** The exam (data/guardWalk.ts): what slides off the dormitory, then off the great hall. */
  | 'roofFirst'
  | 'roofLast'
  /** The last strokes of the year, and one too many (data/bells.ts). */
  | 'hundredEight'
  /** The feast of the flowers, its last quarter of an hour (data/blossom.ts). */
  | 'petalFalls'
  /** Ren's guardian answers, then goes out (data/farewell.ts). */
  | 'guardianGoes'
  /** The council's book, then the five fragments in their order (data/fragments.ts). */
  | 'bookGiven'
  | 'truthAssembled'
  /** The headmaster does not deny it, and the hall splits in two (data/chalk.ts). */
  | 'directorOwns'
  /** Behind the rope: one who does not come back, one who does, and Sensei Hoshi (data/silent.ts). */
  | 'smallUntied'
  | 'hoshiProposes'
  /** The player bars the torii to Ren (data/barred.ts). */
  | 'barsTheWay'
  /** The night of the parade (data/parade.ts): the gate, then what the player chose. */
  | 'gateGives'
  | 'paradeGoes'
  /** The old hearth (data/refusal.ts): Ren reads what the one who said no wrote. */
  | 'renReads'
  /** The exam of year 5, its last meal and the door (data/tomorrow.ts). */
  | 'lostUntied'
  | 'notItsHome'
  | 'kikuCounts'
  | 'shikiLies'
  | 'ranksPart'
  | 'hoshiPoints'
  | 'onlyAnswer'
  /** A vigil: who stands where, then each post as it gives (data/vigil.ts). */
  | 'choosePosts'
  /** The second night: far away, a bell, and one of the bound changes. */
  | 'bellRings'
  /** The third: Sora at the open gate, and what Sensei Hoshi offers (data/offer.ts). */
  | 'hoshiOffers'
  /** One duel a year, like the first time (data/onceMore.ts). */
  | 'duelsOnceMore'
  /** The ranks are over the wall, and the last guardian comes down (data/keeper.ts). */
  | 'overTheWall'
  /** The morning after him: he dies free, or stands there for good. */
  | 'lastMorning'
  /** The house across the water, then what each of the two keeps of it (data/farRoom.ts). */
  | 'littleGarden'
  | 'littleDorm'
  | 'littleClass'
  | 'littleShrine'
  | 'littleWoods'
  | 'countAloud'
  | 'sandOpens'
  | 'farWindow'
  | 'waysPart'
  /** The guardian who did not wake up, and whose part the player's shiki took (data/morning.ts). */
  | 'takesTheirPart'
  /** The first roll of the school, and its first name (data/register.ts). */
  | 'registerRead'
  /** The exam of year 7: the first lesson, given by the player (data/firstCourse.ts). */
  | 'firstCourse'
  /** Musubi, learnt on the sand (data/twoKnots.ts). */
  | 'twoKnots'
  /** Sensei Hoshi and the open door, then the fifth he calls (data/hoshi.ts). */
  | 'hoshiShowsDoor'
  | 'hoshiCallsFifth'
  /** Ren, before the door, for the other ending (data/lastDuel.ts). */
  | 'lastDuel'
  /** The one behind the door plays too hard, then answers the roll call (data/lastCall.ts). */
  | 'machiyoiPlays'
  /** The rope let go of, and what is asked then (data/endings.ts). */
  | 'machiyoiFreed'
  /** Or tied to the player's own wrist, and the years after, from under the door (data/within.ts). */
  | 'machiyoiStayed'
  | 'yearsWithin'
  /** The morning after: a last roll call, and a boat (data/afterwards.ts). */
  | 'lastRoll'
  | 'renLeaves'
  | 'gateHeld'
  | 'wallHeld'
  | 'strandHeld';
