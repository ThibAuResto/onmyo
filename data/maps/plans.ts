/**
 * What each zone is made of (#235): its ground, a letter a tile (LETTERS in
 * src/core/world/scenery.ts), and what stands on it. After a change, run
 * `bun run scenery:gen`: the ground is drawn from here, and tests compare them.
 */
import type { Plan } from '../../src/core/world/scenery';
import type { ZoneKey } from './zones';

/** The dormitory: mats, futons and the hearth. */
const house: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '     PSSPFFPSSP     ', // 1
    '     PSSPFFPSSP     ', // 2
    '     tttttttttt     ', // 3
    '     tttttttttt     ', // 4
    '     tttttttttt     ', // 5
    '     tttttttttt     ', // 6
    '     tttttttttt     ', // 7
    '     tttttttttt     ', // 8
    '     wwwwwwwwww=    ', // 9: the kitchen's door, at the end
    '         =          ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['futonBlue', 5, 6],
    ['futonBlue', 12, 6],
    ['futonRose', 7, 5],
    ['futonRose', 14, 6],
    ['andon', 6, 4],
    ['andon', 13, 4],
    ['tansu', 13, 3],
    ['bookshelf', 5, 3],
    ['irori', 11, 9],
    ['teaTable', 5, 8],
    ['mountainScroll', 8, 2],
    ['bonsai', 11, 3],
    ['starScroll', 11, 2],
    ['barrel', 5, 9],
  ],
};

/** The great hall: long tables, the houses’ banners, and the door nobody opens. */
const hall: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '   PSPSPPPPPSPSPP   ', // 1
    '   PSPSPPPPPSPSPP   ', // 2
    '   wwwwwwwwwwwwww   ', // 3
    '   wwwwwwwwwwwwww   ', // 4
    '   wwwwwcccwwwwww   ', // 5
    '   wwwwwcccwwwwww   ', // 6
    '   wwwwwcccwwwwww   ', // 7
    '   wwwwwcccwwwwww   ', // 8
    '   wwwwwcccwwwwww   ', // 9
    '   wwwwwcccwwwwww   ', // 10
    '   wwwwwcccwwwwww   ', // 11
    '         =          ', // 12
    '                    ', // 13
    '                    ', // 14
  ],
  // prettier-ignore
  props: [
    ['sealedDoor', 8, 4],
    ['mealTable', 4, 7],
    ['mealTable', 4, 10],
    ['mealTable', 12, 7],
    ['mealTable', 12, 10],
    ['flameBanner', 5, 2],
    ['waveBanner', 7, 2],
    ['leafBanner', 11, 2],
    ['starScroll', 13, 2],
    ['stove', 15, 3],
    ['pillar', 3, 7],
    ['pillar', 16, 7],
    ['pillar', 3, 11],
    ['pillar', 16, 11],
    ['andon', 6, 4],
    ['andon', 12, 4],
    ['barrel', 13, 3],
    ['bonsai', 3, 3],
  ],
};

/** The classroom: the board, the desks, the shelves of scrolls. */
const classroom: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '     PSPPPPPSSP     ', // 1
    '     PSPPPPPSSP     ', // 2
    '     wwwwwwwwww     ', // 3
    '     wwwwwwwwww     ', // 4
    '     wwwwwwwwww     ', // 5
    '     wwwwwwwwww     ', // 6
    '     wwwwwwwwww     ', // 7
    '     wwwwwwwwww     ', // 8
    '     wwwwwwwwww=    ', // 9: the library's, at the end
    '         =          ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['blackboard', 8, 2],
    ['desk', 5, 5],
    ['desk', 5, 7],
    ['desk', 11, 5],
    ['desk', 11, 7],
    ['bookshelf', 13, 3],
    ['starScroll', 7, 2],
    ['mountainScroll', 11, 2],
    ['starGlobe', 12, 3],
    ['bonsai', 5, 3],
    ['mountainScroll', 5, 2],
    ['crates', 5, 9],
    ['andon', 7, 3],
  ],
};

/** The academy: three great houses, the walled garden, a pond, the gates of the shrine path and of the woods. */
const outdoor: Plan = {
  // prettier-ignore
  rows: [
    '#############==####################:####', // 0
    '#############==####################:####', // 1
    '#####........==....................:####', // 2
    '#####........==....................:####', // 3
    '#####........==....................:####', // 4
    '##...........==...................===###', // 5
    '##...........==...................===.##', // 6
    '##.....=========================...:..##', // 7
    '##.....=========================::::..##', // 8
    '##.....=========================...:.###', // 9
    '##.,,,............====.............:.###', // 10
    '##.,,,............====.............:.###', // 11
    '##.,,,............====.............:..##', // 12
    '::::::::::::::::::::::::::::::::::::::::', // 13
    '::::::::::::::::::::::::::::::::::::::::', // 14
    '::::::::::::::::::::::::::::::::::::::::', // 15
    '###..........::..WWWW==WWWW...........##', // 16
    '##..,,,......::..W...==...W......,,,..##', // 17
    '##..,,,.~~...::..W...==...W......,,,..##', // 18
    '##..,,,~~~~..::..W...==...W......,,,..##', // 19
    '##.....~~~~..::..W...==...W...........##', // 20
    '##......:::::::..WWWW==WWWW.......BBBB##', // 21
    '##......::.,,,,......::...........BBBB##', // 22
    '##......::.,,,,......::...........BBBB##', // 23
    '#######.::........::::::::.###.....BBB##', // 24
    '#######.::.#####..::::::::.###.....BBB##', // 25
    '#######.::.#####..::::::::.########BBB##', // 26
    '#######.::.#####.....::....########BBB##', // 27
    '########::###########::#################', // 28
    '########::###########::#################', // 29
  ],
  // prettier-ignore
  props: [
    ['greatHall', 6, 6],
    ['dormitory', 16, 6],
    ['classrooms', 25, 6],
    ['stoneLantern', 17, 10],
    ['stoneLantern', 22, 10],
    ['stoneLantern', 12, 7],
    ['stoneLantern', 15, 7],
    ['stoneLantern', 15, 3],
    ['stoneLantern', 24, 6],
    ['stoneLantern', 33, 7],
    ['stoneLantern', 37, 7],
    ['torii', 34, 6],
    ['campfire', 23, 25],
    ['moonStone', 18, 19],
    ['oldSakura', 24, 18],
    ['azalea', 20, 17],
    ['azalea', 25, 20],
    ['azalea', 18, 20],
    ['sakura', 15, 11],
    ['sakura', 24, 12],
    ['sakura', 4, 6],
    ['sakura', 33, 11],
    ['sakura', 28, 18],
    ['sakura', 15, 18],
    ['sakura', 7, 11],
    ['maple', 12, 18],
    ['maple', 31, 17],
    ['maple', 32, 24],
    ['maple', 5, 22],
    ['pine', 12, 11],
    ['pine', 27, 11],
    ['pine', 33, 4],
    ['pine', 31, 21],
    ['noticeBoard', 30, 10],
    ['paperLantern', 15, 5],
    ['paperLantern', 23, 6],
    ['paperLantern', 20, 23],
    ['paperLantern', 23, 23],
    ['roadWall', 7, 26],
    ['roadWall', 10, 26],
    ['paperLantern', 7, 25],
    ['paperLantern', 10, 25],
    ['jizo', 28, 22],
    ['bush', 12, 17],
    ['bush', 30, 19],
    ['bush', 3, 8],
    ['bush', 9, 10],
    ['azalea', 15, 20],
    ['azalea', 25, 11],
    ['azalea', 16, 12],
    ['camellia', 29, 20],
    ['camellia', 7, 22],
    ['camellia', 26, 12],
    ['lilies', 8, 20],
    ['pebble', 6, 20],
    ['pebble', 32, 19],
    ['rock', 11, 20],
    ['barrel', 32, 10],
  ],
};

/** The harbour where the boat lands the new students. */
const port: Plan = {
  dried: [13, 29],
  // It touched the bottom a long way from the quay, and never moved again.
  aground: ['boat', 17, 26],
  // prettier-ignore
  rows: [
    '##############::##############', // 0
    '##############::##############', // 1
    '##############::##############', // 2
    '###########...::....##########', // 3
    '###...........::..........####', // 4
    '###...........::..........####', // 5
    '###...........::..........####', // 6
    '###...........::..........####', // 7
    '...========================...', // 8
    '...========================...', // 9
    '...========================...', // 10
    '...========================...', // 11
    'QQQQQQQQQQQQQQHHQQQQQQQQQQQQQQ', // 12
    'ssssssssssssssHHssssssssssssss', // 13
    'ssssssssssssssHHssssssssssssss', // 14
    'ssssssssssssssHHssssssssssssss', // 15
    'ssssssssssssssHHssssssssssssss', // 16
    'ssssssssssssssHHssssssssssssss', // 17
    'ssssssssssssssHHssssssssssssss', // 18
    'ssssssssssssssHHssssssssssssss', // 19
    'ssssssssssssssssssssssssssssss', // 20
    'ssssssssssssssssssssssssssssss', // 21
    'ssssssssssssssssssssssssssssss', // 22
    'ssssssssssssssssssssssssssssss', // 23
    'ssssssssssssssssssssssssssssss', // 24
    'ssssssssssssssssssssssssssssss', // 25
    'ssssssssssssssssssssssssssssss', // 26
    'ssssssssssssssssssssssssssssss', // 27
    'ssssssssssssssssssssssssssssss', // 28
    'ssssssssssssssssssssssssssssss', // 29
  ],
  // prettier-ignore
  props: [
    ['inn', 4, 7],
    ['noodleStall', 9, 7],
    ['storehouse', 19, 7],
    ['stoneLantern', 13, 3],
    ['stoneLantern', 16, 3],
    ['stoneLantern', 13, 7],
    ['stoneLantern', 16, 7],
    ['stoneLantern', 10, 11],
    ['stoneLantern', 19, 11],
    ['boat', 17, 18],
    ['nets', 23, 10],
    ['crates', 22, 8],
    ['barrel', 18, 8],
    ['barrel', 3, 9],
    ['barrel', 26, 8],
    ['noticeBoard', 17, 6],
    ['pine', 1, 10],
    ['pine', 28, 9],
    ['sakura', 12, 5],
    ['sakura', 24, 6],
    ['azalea', 12, 3],
    ['azalea', 17, 3],
    ['azalea', 3, 7],
    ['jizo', 5, 11],
    ['paperLantern', 8, 7],
    ['paperLantern', 24, 7],
    ['maple', 18, 5],
  ],
};

/** The path of gates up to the court where the three guardians choose. */
const shrine: Plan = {
  // prettier-ignore
  rows: [
    '########################', // 0
    '########################', // 1
    '##mmmoooooooooooooommm##', // 2
    '##moooooooooooooooooom##', // 3
    '##moooooooooooooooooom##', // 4
    '##moooooooooooooooooom##', // 5
    '##moooooooooooooooooom##', // 6
    '##mooooooo===oooooooom##', // 7
    '##mooooooo===oooooooom##', // 8
    '##mmmmmmmm===mmmmmmmmm##', // 9
    '########mm===m##########', // 10
    '########mm===m##########', // 11
    '########mm===m##########', // 12
    '########mm===m##########', // 13
    '########mm===m##########', // 14
    '########mm===m##########', // 15
    '########mm===m##########', // 16
    '########mm===m##########', // 17
    '########mm===m##########', // 18
    '########mm===m##########', // 19
    '########mm===m##########', // 20
    '########mm===m##########', // 21
    '########mm===m##########', // 22
    '########mm===m##########', // 23
    '########mm===m##########', // 24
    '########mm===m##########', // 25
    '########mm===m##########', // 26
    '########mm===m##########', // 27
    '########mm===m##########', // 28
    '########mm===m##########', // 29
    '########mm===m##########', // 30
    '########################', // 31
  ],
  // prettier-ignore
  props: [
    ['shrineHall', 8, 2],
    ['stoneLantern', 9, 27],
    ['stoneLantern', 13, 24],
    ['stoneLantern', 9, 22],
    ['stoneLantern', 13, 19],
    ['stoneLantern', 9, 17],
    ['stoneLantern', 13, 14],
    ['stoneLantern', 9, 12],
    ['stoneLantern', 13, 11],
    ['stoneLantern', 4, 3],
    ['stoneLantern', 19, 3],
    ['torii', 10, 28],
    ['torii', 10, 23],
    ['torii', 10, 16],
    ['torii', 10, 11],
    ['foxLeft', 14, 9],
    ['foxRight', 8, 9],
    ['sakura', 3, 6],
    ['sakura', 20, 6],
    ['bush', 2, 9],
    ['bush', 21, 9],
    ['azalea', 5, 9],
    ['azalea', 18, 9],
  ],
};

/** The woods at night: a ring of path round the old trees, and a rock with a rope. */
const woods: Plan = {
  // prettier-ignore
  rows: [
    '##################::####################', // 0
    '##################::####################', // 1
    '##mm####mmmmmmmmmm::####mmmmm#mmmm##mm##', // 2
    '##mm####mmmmmm,,mm::####mmmmm#mmmm##mm##', // 3
    '##mmmmmm####m,,,mm::####mmmmm###m,,m####', // 4
    '##mmm,,m####mm,,mm::####mmmmm###m,,,####', // 5
    '##mm,,,mmm######mm::mmm#mmmmm#mmm,,m####', // 6
    '##mmm,,mmm######mm::mmmmmmmm##mmmmmm####', // 7
    '####mm#mm::::::::::::::::::::::mmmmm####', // 8
    '####mmmm::::::::::::::::::::::::mm#m####', // 9
    '##mm##mm::mmmmmmmm##mmmmmmmmm#::mmmmmm##', // 10
    '##mm##mm::mmmmmmmm##mmmmBBBBmm::mmmmmm##', // 11
    '##mmmm##::mmmmmmmm##mmmmBBBBmm::m##m####', // 12
    '###,,m##::mmmmmmmm##mmmmBBBBmm::m##m####', // 13
    '##m,,,mm::mmmmmmmm##m,,mmmmmmm::m##mmm##', // 14
    '##m,,mmm::mmmmmmmm##m,,,mmmmmm::mmmm,m##', // 15
    '######mm::mmmmmmmmmmm,,mmmBBmm::##m,,,##', // 16
    '######mm::mmmmmmmmmmmmmmmmBBmm::##mm,m##', // 17
    '##mmmm##::::::::::::::::::::::::mmmmmm##', // 18
    '##mmmm##m::::::::::::::::::::::mmmmmmm##', // 19
    '####m#mmmmBBmm####::##mmmmmm##mmmmmm####', // 20
    '####m,,mmmBBmm####::##mmmmmm##mmmm######', // 21
    '####,,,mBBmmmmmmmm::mmmmmm####mmmm######', // 22
    '####m,,mBBmmmmm::::::::mmm######mmmm####', // 23
    '########m,mm####::::::::mmmmmm##m,mm####', // 24
    '########,,,m####::::::::mmm,,m##,,,m####', // 25
    '########m,mmmmm::::::::m##m,,,##m,mmmm##', // 26
    '##mm####mmmmmmmmmm::mmmm##m,,m##mmm#mm##', // 27
    '##################::####################', // 28
    '##################::####################', // 29
  ],
  // prettier-ignore
  props: [
    ['campfire', 16, 7],
    ['campfire', 14, 25],
    ['ropedRock', 13, 13],
    ['cliff', 24, 3],
    ['jizo', 20, 7],
    ['torii', 17, 21],
    ['maple', 12, 16],
    ['maple', 27, 7],
    ['maple', 22, 11],
    ['maple', 25, 26],
    ['maple', 34, 10],
    ['rock', 24, 20],
    ['rock', 2, 18],
    ['rock', 20, 16],
    ['pebble', 12, 10],
    ['pebble', 29, 15],
    ['pebble', 6, 20],
  ],
};

/** The coast of Asanagi, past the lost woods (docs/year-3.md, #355): pines the wind has bent, boats nobody turns back over. */
const coast: Plan = {
  // prettier-ignore
  rows: [
    '##################::########################', // 0
    '##################::########################', // 1
    '############..####::###########.......######', // 2
    '#########.........::.#######.............###', // 3
    '###...............::....,,,,................', // 4
    '###..,,,,......,,.::....,,,,.....,,,,,......', // 5
    '##...,,,,......,,.::.............,,,,,......', // 6
    '##................::........................', // 7
    '#.................::::::::::::::::::::::::::', // 8
    '#...........,,,...::::::::::::::::::::::::::', // 9
    '#...........,,,............::...............', // 10
    '#...,,,....................::...............', // 11
    '##..............dddddddddddd:.,,,,...,,,,...', // 12
    '............dddddddddddddddddddd............', // 13
    'dddddddddddddddddddddddddddddddddddddddddddd', // 14
    'dddddddddddddddddddddddddddddddddddddddddddd', // 15
    'dddddddddddddddddddddddddddddddddddddddddddd', // 16
    'dddddddddddddddddddddddddddddddddddddddddddd', // 17
    'dddddddddddddddddddddddddddddddddddddddddddd', // 18
    'dddddddddddddddddddddddddddddddddddddddddddd', // 19
    'ddddddddddddddddddddzzzzzzzddddddddddddddddd', // 20
    'dddddddddddddddzzzzzzzzzzzzzzzzzdddddddddddd', // 21
    'dddddddddddzzzzzzzzzzzzzzzzzzzzzzzzddddddddd', // 22
    'dddddddzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzdddd', // 23
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 24
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 25
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 26
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 27
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 28
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 29
  ],
  // prettier-ignore
  props: [
    ['bentPine', 7, 9],
    ['bentPine', 22, 6],
    ['bentPine', 31, 7],
    ['bentPine', 38, 14],
    ['bentPine', 13, 14],
    ['bentPineSmall', 3, 13],
    ['bentPineSmall', 24, 12],
    ['bentPineSmall', 34, 12],
    ['bentPineSmall', 41, 6],
    ['turnedBoat', 8, 18],
    ['turnedBoat', 21, 17],
    ['turnedBoat', 32, 18],
    ['nets', 26, 18],
    ['driftwood', 15, 20],
    ['driftwood', 37, 20],
    ['seaRock', 2, 17],
    ['seaRock', 4, 20],
    ['seaRock', 29, 21],
    ['seaRock', 41, 18],
    ['cliff', 0, 16],
    ['ropedRock', 11, 6],
    ['pebble', 18, 15],
    ['pebble', 39, 17],
    ['azalea', 9, 11],
    ['azalea', 28, 6],
    ['azalea', 16, 10],
    ['azalea', 36, 10],
    ['bush', 5, 8],
    ['bush', 34, 3],
    ['jizo', 25, 7],
    ['stoneLantern', 17, 7],
    ['stoneLantern', 26, 10],
    ['stoneLantern', 40, 7],
    ['barrel', 30, 16],
    ['crates', 24, 19],
  ],
};

/** The strand past the coast (docs/year-3.md, #358): what the great tide leaves bare, for one night. She lies at the end of it. */
const strand: Plan = {
  // prettier-ignore
  rows: [
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 0
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 1
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzeeeezzzzzzzzzzz', // 2
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzeeeeeeeeezzzzzz', // 3
    'zzzzzzzzzzzzzzzzzzzzzzzzzeeeeeeeeeeeeeeeeeeeeeeezzzz', // 4
    'zzzzzzzzzzzzzzzzzzzzzeeeeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 5
    'zzzzzzzzzzzzzzzzzeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 6
    'dddzzzzzzzzzzzzzzeeeeeeeeeezzzzzeeeeeeeeeeeeeeeezzzz', // 7
    'dddddddezzzzzzzzzzeeeeeeeezzzzzzzeeeeeeeeeeeeeeezzzz', // 8
    'dddddddeeeeezzzzzeeeeeeeeeezzzzzeeeeeeeeeeeeeeeezzzz', // 9
    'dddddddeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 10
    'dddddddeeeeeeeeeeeeeezzzeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 11
    'ddddddddeeeeeeeeeeeezzzzzeeeeeeeeeeeeeeeeeeeeeeezzzz', // 12
    'ddddddddeeeeeeeeeeezzzzzzzeeeeeeeeeezzzeeeeeeeeezzzz', // 13
    'ddddddddeeeeeeeeeeeezzzzzeeeeeeeeeeezzzeeeeeeeeezzzz', // 14
    'ddddddddeeeeeeeeeeeeezzzeeeeeeeeeeeezzzeeeeeeeeezzzz', // 15
    'dddddddeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 16
    'ddddddeeeezzzzzzzeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 17
    'dddddeeeezzzzzzzzzeeeeeeeeezzzzzzzeeeeeeeeeeeeeezzzz', // 18
    'dddddeeeeezzzzzzzeeeeeeeeezzzzzzzzzeeeeeeeeeeeeezzzz', // 19
    'ddddddeeeeeeeeeeeeeeeeeeeeezzzzzzzeeeeeeeeeeeeeezzzz', // 20
    'dddddeeeeeeeeezzzzzzzzzzeeeeeeeeeeeeeeeeeeeeeeeezzzz', // 21
    'dddeeeeeeeezzzzzzzzzzzzzzzzeeeeeeeeeeeeeeeeeeeeezzzz', // 22
    'ddeeeeeezzzzzzzzzzzzzzzzzzzzzzeeeeeeeeeeeeeeeezzzzzz', // 23
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzeeeeeeeeeeeezzzzzzzzz', // 24
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzeeeeeeeeezzzzzzzzzzzz', // 25
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 26
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz', // 27
  ],
  // prettier-ignore
  props: [
    ['cliff', 0, 6],
    ['azalea', 0, 8],
    ['azalea', 1, 23],
    ['seaRock', 2, 9],
    ['seaRock', 1, 20],
    ['driftwood', 5, 18],
    ['seaRock', 10, 10],
    ['seaRock', 18, 17],
    ['nets', 9, 17],
    ['seaRock', 25, 11],
    ['driftwood', 26, 15],
    ['seaRock', 33, 11],
    ['seaRock', 34, 17],
    // Where she lies.
    ['clamHollow', 39, 9],
    ['seaRock', 36, 8],
    ['seaRock', 47, 11],
    ['seaRock', 46, 5],
  ],
};

/** The bottom of the sea, south of the port (docs/year-6.md, step 4): bare in year 6, a crack across it, and past it an islet with a roof. */
const seabed: Plan = {
  // prettier-ignore
  rows: [
    'KKKKKKKKKKKKKKKKKKKKKKKKkkkkKKKKKKKKKKKKKKKKKKKKKKKK', // 0
    'KKKKKKKKKKKKKKKKKKKKKKKKkkkkKKKKKKKKKKKKKKKKKKKKKKKK', // 1
    'KKKKKKKKKKKKKKKKKKKKKKKKkkkkKKKKKKKKKKKKKKKKKKKKKKKK', // 2
    'KKKKKKKKKKKKKKKKKKKKKKkkkkkkKKkKKKKKKKKKKKKKKKKKKKKK', // 3
    'KKKKKKKKKKKKKKKKKKkKKkkkkkkkkkKKkKKKKKKKKKKKKKKKKKKK', // 4
    'KKKKKKKKKKKKKKKKkkKkkkkkkkkkkkkkkKKKKKKKKKKKKKKKKKKK', // 5
    'KKKKKKKKKKKKKKKkkKkkkkkkkkkkkkkkkkkKKKKKKKKKKKKKKKKK', // 6
    'KKKKKKKKKKKKKKkKkkkkkkkkkkkkkkkkkkKkkKKKKKKKKKKKKKKK', // 7
    'KKKKKKKKKKKKKKKkkkkkkkkkkkkkkkkkkkkkKKKKKKKKKKKKKKKK', // 8
    'KKKKKKKKKKKKKKkkkkkkkkkkkkkkkkkkkkkKkkKKKKKKKKKKKKKK', // 9
    'KKKKKKKKKkkKKkkKkkkkkkkkkkkkkkkkkkkkkKKkkKKkKKKKKKKK', // 10
    'KKKKKKKKkkkkkkKkkkkkkkkkkkkkkkkkkkkkKkkkkkkKKkKKKKKK', // 11
    'KKKKKKkkkkkkkkkkKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKkKKKK', // 12
    'KKKKKkkkkkkkkkkkkkKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKKK', // 13
    'KKKKkkkkakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKkKKK', // 14
    'KKKkkkkaaaaakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKK', // 15
    'KKkKkkaaaaaaakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKkKK', // 16
    'KKKkkkkaaaaakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKK', // 17
    'KKkkkkkkkaakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKK', // 18
    'KKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkaaaaakkkkkkkKK', // 19
    'KKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkaaaaaaakkkkkKKK', // 20
    'KKKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkaaaaaakkkkKKKK', // 21
    'KKKKkkKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKKKK', // 22
    'KKKKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKkkKKKKKKK', // 23
    'KKKKKKKKKkkKkkkkaaaaakkkkkkkkkkkkkkkkKkkKKkkKKKKKKKK', // 24
    'KKKKkKKkkkkkkkkkaaaaakkkkkkkkkkkkkkkkkkkkkkkkkKKKKKK', // 25
    'KKKkKkkkkkkkkkkkkaaakkkkkkkkkkkkkkkkkkkkkkkkkkkkKKKK', // 26
    'KKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', // 27
    'KKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', // 28
    'KKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKK', // 29
    'KKKKkkkkkkkkkkkkkkKkkkkkkkkkkkkkKKkkkkkkkkkkkkkkkkKK', // 30
    'KKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKK', // 31
    'KKKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKKK', // 32
    'KKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkKKKKK', // 33
    'KKKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkaaaaakkkkkkkkkkKKKKK', // 34
    'KKKKKkkkkkkkkkkkkkkkkkkkkkkkkkkkaaaaakkkkkkkkkkKKKKK', // 35
    'KKKKKkkkkkkxxxxxxkkkkkkkkkkkkxxxxxxkkkkkkkkkkkkxxxxx', // 36
    'xxKKKKKKxxxxxxxxxxxxKkKKkkXxxxxxxxxxxxKKKKKKxxxxxxxx', // 37
    'xxxxxxxxxxxxxxxxxxxxxxxxxXXxxxxxxxxxxxxxxxxxxxxxxxxx', // 38
    'xxxxxxxxxxxxxxxxxxxxxxxxxXXxxxxxxxxxxxxxxxxxxxxxxxxx', // 39
    'xxxxxxxxxxxKKKKKKxxxxxxxxXXxxKKKKKKxxxxxxxxxxxxKKKKK', // 40
    'KKxxxxxxKKKKKKKKKKKKxxxxxXkkkkkkkKKKKKxxxxxxKKKKKKKK', // 41
    'KKKKKKKKKKKKKKKKKKkKkkkkkkkkkkkkkkKKKKKKKKKKKKKKKKKK', // 42
    'KKKKKKKKKKKKKKKKkkKkkkkkkkkkkkkkkKkkKKKKKKKKKKKKKKKK', // 43
    'KKKKKKKKKKKKKKKkkkkkkkkkkkkkkkkkkkkkkkkKKKKKKKKKKKKK', // 44
    'KKKKKKKKKKKKKkkkkkkkkkkkkkkkkkkkkkkkkkKkkKKKKKKKKKKK', // 45
    'KKKKKKKKKKKKkkkkkkkkkkkdkddkdkddkkkkkkkkKKkKKKKKKKKK', // 46
    'KKKKKKKKKKKkkkkkkkkdkdddkddkddddkdkkkkkKkkKKKKKKKKKK', // 47
    'KKKKKKKKKKkKKkkkkkkkddddddddddddddkkkkkkkKKKKKKKKKKK', // 48
    'KKKKKKKKKKKKkkKkkkkkddddddddddddkkkkkkkkKKKKKKKKKKKK', // 49
    'KKKKKKKKKKKKKKkkkkkkkkdddddddddkkkkkkkKKKKKKKKKKKKKK', // 50
    'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK', // 51
  ],
  // prettier-ignore
  props: [
    ['wreck', 30, 11],
    ['anchor', 17, 9],
    ['seaRock', 14, 8],
    ['seaRock', 34, 7],
    ['ribs', 34, 16],
    ['turnedBoat', 42, 14],
    ['anchor', 45, 19],
    ['deadNets', 5, 20],
    ['deadNets', 14, 21],
    ['seaRock', 4, 13],
    ['wreck', 24, 22],
    ['driftwood', 30, 26],
    ['ribs', 14, 25],
    ['seaRock', 36, 24],
    ['deadNets', 38, 30],
    ['wreck', 42, 28],
    ['seaRock', 47, 31],
    ['seaRock', 4, 30],
    ['giantShell', 7, 27],
    ['giantShell', 31, 14],
    ['giantShell', 44, 35],
    ['anchor', 20, 35],
    ['seaRock', 9, 35],
    ['ribs', 37, 33],
    ['farHouse', 24, 48],
    ['bentPineSmall', 20, 49],
    ['bentPine', 32, 50],
    ['turnedBoat', 33, 47],
    ['seaRock', 18, 46],
  ],
};

/** The hill of the academy in the shiki's dreams (docs/year-4.md): no school on it, no door, a pond at the top. */
const dream: Plan = {
  // prettier-ignore
  rows: [
    '##################################', // 0
    '###............................###', // 1
    '###............................###', // 2
    '##.............................###', // 3
    '##............~~~~~~...........###', // 4
    '#..........~~~~~~~~~~~~..........#', // 5
    '#.........~~~~~~~~~~~~~~.........#', // 6
    '#.........~~~~~~~~~~~~~~.........#', // 7
    '##........~~~~~~~~~~~~~~.........#', // 8
    '###........~~~~~~~~~~~~.........##', // 9
    '###...........~~~~~~...........###', // 10
    '###............................###', // 11
    '##.............................###', // 12
    '##.............................###', // 13
    '#................................#', // 14
    '#TTTTTTTTTTTTTTTTTTTTTT....TTTTTT#', // 15
    '#................................#', // 16
    '##...............................#', // 17
    '###.............................##', // 18
    '###............................###', // 19
    '###............................###', // 20
    '##.............................###', // 21
    '##TTTT....TTTTTTTTTTTTTTTTTTTTT###', // 22
    '#................................#', // 23
    '#................................#', // 24
    '#................................#', // 25
    '##..............................##', // 26
    '###.............................##', // 27
    '###............................###', // 28
    '###............................###', // 29
    '##...###.....###.....##......#####', // 30
    '##..#####...####...######..#######', // 31
    '################..################', // 32
    '################..################', // 33
  ],
  // prettier-ignore
  props: [
    ['pine', 4, 7],
    ['pine', 28, 8],
    ['rock', 7, 12],
    ['pebble', 22, 13],
    ['reeds0', 9, 9],
    ['reeds1', 24, 8],
    ['reeds0', 19, 12],
    ['cedar1', 4, 19],
    ['cedar3', 29, 20],
    ['pebble', 12, 18],
    ['rock', 17, 19],
    ['reeds1', 21, 17],
    ['fern', 14, 17],
    ['bush', 25, 19],
    ['pine', 24, 27],
    ['cedar2', 4, 27],
    ['rock', 11, 25],
    ['pebble', 14, 28],
    ['reeds0', 19, 25],
    ['fern', 22, 24],
    ['bush', 10, 28],
  ],
};

/** The rice fields west of the academy, from year 2 on (docs/year-2.md): terraces full of water, ripe rice, a field nobody tends. */
const fields: Plan = {
  // prettier-ignore
  rows: [
    '########################################', // 0
    '########################################', // 1
    '####..######....########....######..####', // 2
    '###....pppppp..pppppppp..ppppp.......###', // 3
    '##.....pppppp..pppppppp..pppppp..,,..###', // 4
    '##.....pppppp..pppppppp..pppppp..,,..###', // 5
    '##.....pppppp..pppppppp..pppppp......###', // 6
    '##..TTTTTTTTT::TTTTTTTT::TTTTTTTT....###', // 7
    '##...::::::::::::::::::::::::::::....###', // 8
    '##..rrrrrr::pppppppp::rrrrrrr::......###', // 9
    '##..rrrrrr::pppppppp::rrrrrrr::......###', // 10
    '##..rrrrrr::pppppppp::rrrrrrr::......###', // 11
    '##TTTTTTTT::TTTTTTTT::TTTTTTT::TTTT...##', // 12
    '::::::::::::::::::::::::::::::::::::::::', // 13
    '::::::::::::::::::::::::::::::::::::::::', // 14
    '::::::.................::............:::', // 15
    '##..::.pppppppppp..rr..::..pppppppp..###', // 16
    '##..::.pppppppppp..rr..::..pppppppp..###', // 17
    '##..::.pppppppppp..rr..::..pppppppp..###', // 18
    '##..::.pppppppppp..rr..::..pppppppp..###', // 19
    '##..::TTTTTTTTTTTTTT...::..TTTTTTTTT.###', // 20
    '##..::::::::::::::::::::::::::::::::.###', // 21
    '###.::..uuuuuuuu..::..rrrrrrr::rrrrr.###', // 22
    '###.::..uuuuuuuuu.::..rrrrrrr::rrrrr.###', // 23
    '####...uuuuuuuuu..::..rrrrrrr::rrrrr####', // 24
    '####....uuuuuuuu..::..rrrrrrr::rrrr#####', // 25
    '#####.,,..uuuu,,..::::::::::::::..######', // 26
    '########################################', // 27
    '########################################', // 28
    '########################################', // 29
  ],
  // prettier-ignore
  props: [
    ['scarecrow', 6, 10],
    ['scarecrow', 25, 10],
    ['scarecrow', 25, 24],
    ['scarecrow', 12, 24],
    ['harvestLantern', 9, 15],
    ['harvestLantern', 21, 15],
    ['harvestLantern', 33, 15],
    ['harvestLantern', 14, 6],
    ['harvestLantern', 30, 8],
    ['harvestLantern', 17, 22],
    ['harvestLantern', 6, 18],
    ['riceRack', 31, 6],
    ['fieldHut', 33, 11],
    ['jizo', 35, 16],
    ['maple', 3, 5],
    ['maple', 35, 6],
    ['bush', 5, 6],
    ['barrel', 36, 12],
    ['pebble', 7, 22],
    ['rock', 14, 25],
    ['maple', 2, 17],
  ],
};

/** The old path into the hills, past the fields, from year 2 on (docs/year-2.md): cedars, old stones, nobody. */
const oldPath: Plan = {
  // prettier-ignore
  rows: [
    '#############::#############', // 0
    '#############::#############', // 1
    '###########mm::m############', // 2
    '###########mm::m############', // 3
    '############m::m############', // 4
    '###########mm::mmmmm,m######', // 5
    '###########mm::mmmmmm,######', // 6
    '###########mm::::::::mm#####', // 7
    '###########mm::::::::mm#####', // 8
    '###########mmmmmmmm::mm#####', // 9
    '################,mm::,m#####', // 10
    '################mmm::mm#####', // 11
    '#####mm,m,mm,mmm,,m::mm#####', // 12
    '#####mmmmmmmmmmm,m,::mm#####', // 13
    '####mmm::::::::::::::m######', // 14
    '####mmm::::::::::::::,######', // 15
    '####mmm::m,mmmmmmmm,m,######', // 16
    '####mmm::mm#################', // 17
    '####mmm::mm#################', // 18
    '####mmm::mmmmmmm############', // 19
    '####mmm::mmmmmm,mmmmm#######', // 20
    '#####mm::mmmmmmmmmmmm#######', // 21
    '#####,m:::::::::::::m#######', // 22
    '#####mm:::::::::::::m#######', // 23
    '#####mmmmmmmmmmmmm::m#######', // 24
    '#########mmmmmmmmm::m#######', // 25
    '################mm::m#######', // 26
    '################mm::m,mmmm##', // 27
    '################mm::,mm,m:::', // 28
    '################mm::::::::::', // 29
    '################,m::::::::::', // 30
    '################mmmmm,mmmm##', // 31
    '############################', // 32
    '############################', // 33
  ],
  // prettier-ignore
  props: [
    ['torii', 18, 26],
    ['jizo', 15, 27],
    ['fern', 21, 27],
    ['jizo', 16, 20],
    ['ropedRock', 9, 19],
    ['jizo', 10, 24],
    ['fern', 5, 20],
    ['maple', 5, 24],
    ['maple', 21, 11],
    ['maple', 22, 20],
    ['rock', 14, 24],
    ['rock', 10, 16],
    ['rock', 22, 9],
    ['fern', 6, 12],
    ['fern', 16, 25],
    ['spiderlily', 20, 25],
    ['spiderlily', 13, 12],
    ['spiderlily', 14, 12],
    ['spiderlily', 21, 16],
    ['jizo', 15, 5],
    ['fern', 11, 4],
    ['pebble', 17, 10],
  ],
};

/** The old hearth (docs/year-2.md): a hamlet in ruins at the top of the old path, that nobody points out. */
const hearth: Plan = {
  // prettier-ignore
  rows: [
    '############################', // 0
    '############################', // 1
    '############mmmm############', // 2
    '########mmmmmm,m,mm,########', // 3
    '######mmmmm,m,mm,mmmmm######', // 4
    '#####mmmmmmmmmmm,mmmmmm#####', // 5
    '####,mmmmm::::::::,m,,mm####', // 6
    '###mmmmmm:wwwwwwww:mm,mmm###', // 7
    '###mmm,,m:wwwwwwww:mmmmmm###', // 8
    '###mmmmm::wwwwwwww::mmmmm###', // 9
    '##mm,mm,::wwwwwwww::,mmm,m##', // 10
    '##mmmm,m::wwwwwwww::mmmmmm##', // 11
    '###,mmmmm::::::::::mmmmm,###', // 12
    '###mmmmmm::::::::::mmmmmm###', // 13
    '###mmmmmmm::::::::,m,mmmm###', // 14
    '####,mm,mmm,m::mmmmmmm,m####', // 15
    '#####mmmmmmmm::m,mmmmmm#####', // 16
    '######mmmmmmm::mmmmmmm######', // 17
    '########mmmmm::mmmm,########', // 18
    '############m::m############', // 19
    '#############::#############', // 20
    '#############::#############', // 21
    '#############::#############', // 22
    '#############::#############', // 23
  ],
  // prettier-ignore
  props: [
    ['ruin0', 4, 8],
    ['ruin1', 20, 8],
    ['ruin1', 5, 15],
    ['ruin0', 19, 16],
    ['lowWall', 10, 6],
    ['lowWall', 15, 6],
    ['namedStone', 14, 7],
    ['threeFigures', 19, 11],
    ['jizo', 11, 18],
    ['rock', 17, 18],
    ['fern', 10, 13],
    ['fern', 17, 13],
    ['spiderlily', 9, 12],
    ['spiderlily', 18, 12],
    ['spiderlily', 16, 15],
    ['maple', 13, 4],
  ],
};

/** Asanagi, the village of Ren: a dozen roofs, every boat ashore, and the fire (data/year3.ts). */
const village: Plan = {
  dried: [22, 27],
  // prettier-ignore
  rows: [
    '########################################', // 0
    '########################################', // 1
    '###########....#########......##########', // 2
    '#####..............###...........#######', // 3
    '####................,,............######', // 4
    '###.................,,.............#####', // 5
    '##..................................####', // 6
    '##..................................####', // 7
    '::...............::::..:...........,,###', // 8
    ':::::::::::::::::::::::::..........,,###', // 9
    ':::::::::::::::::::::::::::.........####', // 10
    '...........:::...:::::..:::::.......####', // 11
    '...........:::....:::...::::::.......###', // 12
    '..,,.......:::....:::..:::::::......####', // 13
    '..,,......dd:dddddd:ddddd:::::.....#####', // 14
    'dddddddddddddddddddddddddd::ddddd...####', // 15
    'dddddddddddddddddddddddddddddddddd..####', // 16
    'ddddddddddddddddddddddddddddddddddHHzz##', // 17
    'ddddddddddddddddddddddddddddddddddHHzzzz', // 18
    'ddddddddddddddddddddddddddddddddddHHssss', // 19
    'ddddddddddddddddddddddddddddddddddHHssss', // 20
    'ddddddzzzzzzzdddddddddddddddddddddHHssss', // 21
    'zzzzzzzzzzzzzzzzzzzzddddddddddzzzzHHssss', // 22
    'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzHHssss', // 23
    'ssssssssssssssssssssssssssssssssssHHssss', // 24
    'ssssssssssssssssssssssssssssssssssHHssss', // 25
    'ssssssssssssssssssssssssssssssssssssssss', // 26
    'ssssssssssssssssssssssssssssssssssssssss', // 27
  ],
  // prettier-ignore
  props: [
    ['fisherHouse0', 4, 7],
    ['fisherHouse1', 11, 7],
    ['fisherHouse0', 17, 7],
    ['tokiHouse', 25, 8],
    ['nets', 5, 12],
    ['fishRack', 8, 14],
    ['fishRack', 19, 16],
    ['barrel', 9, 7],
    ['crates', 15, 7],
    ['barrel', 21, 7],
    ['barrel', 30, 8],
    ['turnedBoat', 3, 18],
    ['turnedBoat', 9, 19],
    ['turnedBoat', 15, 18],
    ['turnedBoat', 20, 20],
    ['nets', 29, 18],
    ['bentPine', 33, 6],
    ['bentPine', 2, 5],
    ['bentPineSmall', 34, 12],
    ['bentPineSmall', 23, 4],
    ['bush', 10, 4],
    ['azalea', 24, 8],
    ['stoneLantern', 16, 8],
    ['stoneLantern', 10, 11],
    ['jizo', 21, 12],
    ['shells', 7, 20],
    ['shells', 28, 20],
    ['driftwood', 26, 21],
    ['shells', 14, 20],
    ['fern', 2, 11],
    ['daisy', 8, 8],
    ['bellflower', 31, 11],
    // Where the beach ends: the jetty, and the boat moored to it.
    ['crates', 32, 17],
    ['barrel', 35, 18],
    ['boat', 36, 21],
  ],
};

/** Toki’s house: mats round the hearth, room for four more to sleep. */
const tokiHouse: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '    PSSPPFFPPSSP    ', // 1
    '    PSSPPFFPPSSP    ', // 2
    '    wwwwwwwwwwww    ', // 3
    '    wttttttttttw    ', // 4
    '    wttttttttttw    ', // 5
    '    wttttttttttw    ', // 6
    '    wttttttttttw    ', // 7
    '    wwwwwwwwwwww    ', // 8
    '    wwwwwwwwwwww    ', // 9
    '         =          ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['futonBlue', 5, 6],
    ['futonRose', 7, 6],
    ['futonBlue', 5, 9],
    ['irori', 10, 7],
    ['tansu', 13, 3],
    ['letterTray', 12, 3],
    ['andon', 8, 3],
    ['andon', 14, 8],
    ['tideScroll', 9, 2],
    ['barrel', 15, 9],
    ['barrel', 14, 9],
    ['teaTable', 13, 6],
  ],
};

/** The house on the islet (docs/year-6.md, step 11): a table, a bowl, a window. */
const farRoom: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '      PPPPPPPP      ', // 1
    '      PPPPPPPP      ', // 2
    '      wwwwwwww      ', // 3
    '      wwwwwwww      ', // 4
    '      wwwwwwww      ', // 5
    '      wwwwwwww      ', // 6
    '      wwwwwwww      ', // 7
    '      wwwwwwww      ', // 8
    '      wwwwwwww      ', // 9
    '         =          ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['farWindow', 9, 2],
    ['eveningTally', 8, 5],
    ['eveningTally', 8, 7],
    ['loneTable', 9, 6],
    ['driftwood', 6, 4],
  ],
};

/** The kitchen, past the dormitory (docs/year-7.md, step 3): a stove as wide as the wall, and nobody to light it. */
const kitchen: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '     PPSSPPPPSP     ', // 1
    '     PPSSPPPPSP     ', // 2
    '     wwwwwwwwww     ', // 3
    '     wwwwwwwwww     ', // 4
    '     wwwwwwwwww     ', // 5
    '     wwwwwwwwww     ', // 6
    '     wwwwwwwwww     ', // 7
    '     wwwwwwwwww     ', // 8
    '    =wwwwwwwwww     ', // 9
    '                    ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['coldStove', 8, 3],
    ['coldStove', 10, 3],
    ['barrel', 5, 3],
    ['barrel', 6, 3],
    ['crates', 13, 3],
    ['bareTable', 8, 7],
    ['tansu', 13, 8],
    ['leafVase', 12, 3],
  ],
};

/** The director's office (docs/year-7.md, step 8): the window one sees lit from everywhere, and his lamp. */
const office: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '      SPPPPPPS      ', // 1
    '      SPPPPPPS      ', // 2
    '      wwwwwwww      ', // 3
    '      wwwwwwww      ', // 4
    '      wwwwwwww      ', // 5
    '      wwwccwww      ', // 6
    '      wwwccwww      ', // 7
    '      wwwccwww      ', // 8
    '         =          ', // 9
    '                    ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['officeDesk', 8, 5],
    ['andon', 11, 5],
    ['bareShelf', 6, 3],
    ['tansu', 12, 3],
    ['mountainScroll', 9, 2],
    ['crates', 6, 7],
  ],
};

/** The foot of the stairs (docs/year-7.md, step 10): bare stone, and the hill through the door. */
const threshold: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '     QQQQQQQQQQ     ', // 1
    '     QQQQQQQQQQ     ', // 2
    '     ==========     ', // 3
    '     ==========     ', // 4
    '     ==========     ', // 5
    '     ==========     ', // 6
    '     ==========     ', // 7
    '     ==========     ', // 8
    '     ==========     ', // 9
    '     ==========     ', // 10
    '         =          ', // 11
    '                    ', // 12
    '                    ', // 13
  ],
  // prettier-ignore
  props: [
    ['moonGate', 8, 4],
    ['pillar', 5, 4],
    ['pillar', 14, 4],
    ['pillar', 5, 9],
    ['pillar', 14, 9],
    ['ropedRock', 6, 4],
    ['ropedRock', 12, 4],
  ],
};

/** Behind the door (docs/year-7.md, step 11): the hill of dreams, and nothing round it but the sky. */
const whiteHill: Plan = {
  // prettier-ignore
  rows: [
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 0
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 1
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 2
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 3
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 4
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 5
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 6
    'nnnnnnnyyyyyyyyyyynnnnnnn', // 7
    'nnnnnyyyyyyyyyyyyyyynnnnn', // 8
    'nnnyyyyyyyyyyyyyyyyyyynnn', // 9
    'nnyyyyyyyyyyyyyyyyyyyyynn', // 10
    'nnyyyyyyyyyyyyyyyyyyyyynn', // 11
    'nnyyyyyyyyyyyyyyyyyyyyynn', // 12
    'nnyyyyyyyyyyyyyyyyyyyyynn', // 13
    'nnnyyyyyyyyyyyyyyyyyyynnn', // 14
    'nnnnnyyyyyyyyyyyyyyynnnnn', // 15
    'nnnnnnnnyyyyyyyyynnnnnnnn', // 16
    'nnnnnnnnnnyyyyynnnnnnnnnn', // 17
    'nnnnnnnnnnyyyyynnnnnnnnnn', // 18
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 19
  ],
  // prettier-ignore
  props: [
    ['hillMoon', 10, 6],
  ],
};

/** The foot of the door, from behind (docs/year-7.md, step 13): what one sees of the world from there. */
const within: Plan = {
  // prettier-ignore
  rows: [
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 0
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 1
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 2
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 3
    'nnnnnnnnnyyyyyyynnnnnnnnn', // 4
    'nnnnnnyyyyyyyyyyyyynnnnnn', // 5
    'nnnnyyyyyyyyyyyyyyyyynnnn', // 6
    'nnnyyyyyyyyyyyyyyyyyyynnn', // 7
    'nnnyyyyyyyyyyyyyyyyyyynnn', // 8
    'nnnyyyyyyyyyyyyyyyyyyynnn', // 9
    'nnnnyyyyyyyyyyyyyyyyynnnn', // 10
    'nnnnnyyyyyyyyyyyyyyynnnnn', // 11
    'nnnnnnnyyyyyyyyyyynnnnnnn', // 12
    'nnnnnnnnnnyyyyynnnnnnnnnn', // 13
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 14
    'nnnnnnnnnnnnnnnnnnnnnnnnn', // 15
  ],
  // prettier-ignore
  props: [
    ['doorWithin', 11, 5],
  ],
};

/** The library, past the classroom: Yuki took every book of it away but one. */
const library: Plan = {
  // prettier-ignore
  rows: [
    '                    ', // 0
    '     PPPPSSPPPP     ', // 1
    '     PPPPSSPPPP     ', // 2
    '     wwwwwwwwww     ', // 3
    '     wwwwwwwwww     ', // 4
    '     wwwwccwwww     ', // 5
    '     wwwwccwwww     ', // 6
    '     wwwwccwwww     ', // 7
    '     wwwwwwwwww     ', // 8
    '    =wwwwwwwwww     ', // 9
    '                    ', // 10
    '                    ', // 11
  ],
  // prettier-ignore
  props: [
    ['bareShelf', 5, 3],
    ['bareShelf', 7, 3],
    ['bareShelf', 11, 3],
    ['bareShelf', 13, 3],
    ['bareShelf', 5, 6],
    ['bareShelf', 13, 6],
    ['oldBook', 9, 5],
    ['leafVase', 14, 8],
  ],
};

/** The pass (docs/year-4.md, step 7): the slope, the springs, the wolf's cedars, the lake under its ice. */
const pass: Plan = {
  // prettier-ignore
  rows: [
    '############################################', // 0
    '############################################', // 1
    '######..............................########', // 2
    '######.............iiii.............########', // 3
    '##.............iiiiiiiiiiiiiii............##', // 4
    '##..........iiiiiiiiiiiiiiiiiiiiii.......###', // 5
    '###.......iiiiiiiiiiiiiiiiiiiiiiiiii......##', // 6
    '##.......iiiiiiiiiiiiiiiiiiiiiiiiiiiii....##', // 7
    '##......iiiiiiiiiiiiiiiiiiiiiiiiiiiiii...###', // 8
    '###.....iiiiiiiiiiiiiiiiiiiiiiiiiiiiii....##', // 9
    '##.......iiiiiiiiiiiiiiiiiiiiiiiiiiiii....##', // 10
    '##........iiiiiiiiiiiiiiiiiiiiiiiiiii....###', // 11
    '###........iiiiiiiiiiiiiiiiiiiiiiii..,,,..##', // 12
    '##..,,,.......iiiiiiiiiiiiiiiiii.....,,,..##', // 13
    '##..,,,...........iii.....:::::..........###', // 14
    '###..........................::...........##', // 15
    '##TTTTTTTTTTTTTTTTTTTTTTTTTTT::.TTTTTTTTTT##', // 16
    '##...........................::..........###', // 17
    '###..........................::...#######.##', // 18
    '##....hhhhhh............,,,,.::...#.....####', // 19
    '##...hhhhhhhh...........,,,,.::..........###', // 20
    '###..hhhhhhhh................::.........####', // 21
    '##....hhhhhh................:::.........####', // 22
    '##............hh............::....##....####', // 23
    '###.........hhhhhh..,,,,....::....##########', // 24
    '##...........hhhh...,,,,....::............##', // 25
    '##.........:::::::::::::::::::...........###', // 26
    '###.................::....................##', // 27
    '##TTTTTTTTTTTTTTTTTT::.TTTTTTTTTTTTTTTTTTT##', // 28
    '##..................::...................###', // 29
    '#####...............::................######', // 30
    '##.##......,,,,...::::......,,,,......######', // 31
    '##.##......,,,,...::........,,,,......######', // 32
    '#########.........::..................######', // 33
    '##.######.........:::::..........########.##', // 34
    '##.######............::..........###########', // 35
    '###############......::..........########.##', // 36
    '##.############......::......############.##', // 37
    '##.......######......::......#####.......###', // 38
    '#####################::#####################', // 39
  ],
  // prettier-ignore
  props: [
    ['iceCliff', 3, 4],
    ['iceCliff', 33, 4],
    ['iceCliff', 12, 3],
    ['icicleRock', 28, 3],
    ['icicleRock', 6, 12],
    ['icicleRock', 38, 8],
    ['icicleRock', 24, 15],
    ['rock', 10, 15],
    ['icicleRock', 3, 25],
    ['rock', 13, 22],
    ['pebble', 4, 18],
    ['pebble', 10, 24],
    ['pebble', 17, 23],
    ['bathBucket', 11, 22],
    ['fieldHut', 15, 21],
    ['jizo', 24, 30],
    ['jizo', 32, 15],
    ['stoneLantern', 23, 30],
    ['stoneLantern', 31, 15],
    ['stoneLantern', 19, 27],
    ['snowPole', 20, 37],
    ['snowPole', 23, 34],
    ['snowPole', 17, 31],
    ['snowPole', 23, 27],
    ['snowPole', 31, 25],
    ['snowPole', 28, 19],
    ['snowPole', 31, 17],
    ['snowPole', 25, 14],
    ['cedar0', 8, 31],
    ['cedar2', 27, 34],
    ['cedar1', 35, 28],
    ['cedar3', 15, 30],
    ['cedar4', 26, 30],
    ['cedar1', 7, 17],
    ['cedar0', 20, 18],
    ['cedar2', 24, 23],
    ['cedar4', 33, 26],
    ['cedar3', 38, 27],
    ['cedar1', 16, 36],
    ['cedar4', 27, 37],
    ['cedar0', 40, 15],
    ['cedar2', 3, 15],
    ['cedar3', 18, 15],
    ['bush', 10, 32],
    ['bush', 34, 31],
    ['bush', 21, 22],
    ['bush', 5, 27],
    ['bush', 30, 33],
    ['maple', 37, 20],
    ['reeds0', 6, 14],
    ['reeds1', 38, 13],
    ['reeds0', 25, 20],
    ['reeds1', 21, 25],
    ['reeds0', 13, 32],
    ['reeds0', 30, 31],
  ],
};

/** The cherry valley (docs/year-5.md, steps 3 and 8): torii up to a rope, and past it, what nobody hears. */
const valley: Plan = {
  // prettier-ignore
  rows: [
    '################################################', // 0
    '################################################', // 1
    '####........................................####', // 2
    '####....................::::................####', // 3
    '#####...................::::................####', // 4
    '####....................::::................####', // 5
    '####....................::::................####', // 6
    '#####...................::::................####', // 7
    '#####...................::::................####', // 8
    '#####...................::::................####', // 9
    '####....................::::................####', // 10
    '#####...................::::................####', // 11
    '####....................::::................####', // 12
    '####....................::::................####', // 13
    '#####################...::::...#################', // 14
    '#####################...::::...#################', // 15
    '#####################...::::...#################', // 16
    '######################.:::::.###################', // 17
    '######################.:::::.###################', // 18
    '######################.:::.#####################', // 19
    '######################.:::.#####################', // 20
    '#######################:::######################', // 21
    '#######################:::######################', // 22
    '#######################:::######################', // 23
    '##################.....:::......################', // 24
    '####################...:::......################', // 25
    '#########..............:::.............#########', // 26
    '#########..............:::............##########', // 27
    '####...................:::....,,,,..........####', // 28
    '####...........,,,,....:::....,,,,..........####', // 29
    '####..~~~~~~...,,,,....:::..........,,,,,..#####', // 30
    '####..~~~~~~...,,,,....:::..........,,,,,...####', // 31
    '#####~~~~~~~~..........:::..........,,,,,...####', // 32
    '####.~~~~~~~~..........:::..........::......####', // 33
    '#######~~~~~...........:::..........::......####', // 34
    '####...................:::::::::::::::......####', // 35
    '####...................:::..........::......####', // 36
    '####...................:::..................####', // 37
    '####.........,,,,,.....:::...,,,,,.........#####', // 38
    '####.........,,,,,.....:::...,,,,,..........####', // 39
    '####.........,,,,,.....:::...,,,,,..........####', // 40
    '####...................:::..................####', // 41
    ':::::::::::::::::::::::::::...........,,,,,#####', // 42
    ':::::::::::::::::::::::::::...........,,,,,.####', // 43
    ':::::::::::::::::::::::::::...........,,,,,#####', // 44
    '####..................................,,,,,.####', // 45
    '####........................................####', // 46
    '####..,,,,,,,...............................####', // 47
    '######,,,,,,,...............................####', // 48
    '################################################', // 49
    '################################################', // 50
    '################################################', // 51
  ],
  // prettier-ignore
  props: [
    ['torii', 23, 41],
    ['torii', 23, 39],
    ['torii', 23, 33],
    ['torii', 23, 31],
    ['torii', 23, 28],
    ['stoneLantern', 21, 41],
    ['stoneLantern', 27, 41],
    ['stoneLantern', 8, 41],
    ['stoneLantern', 15, 45],
    ['stoneLantern', 21, 33],
    ['stoneLantern', 27, 33],
    ['stoneLantern', 35, 34],
    ['jizo', 38, 34],
    ['jizo', 21, 36],
    ['rock', 12, 35],
    ['pebble', 5, 34],
    ['lilies', 9, 32],
    ['lilies', 7, 33],
    ['rock', 19, 26],
    ['rock', 29, 25],
    ['foxLeft', 21, 28],
    ['foxRight', 27, 28],
    ['oldSakura', 18, 33],
    ['oldSakura', 31, 33],
    ['oldSakura', 16, 41],
    ['oldSakura', 35, 28],
    ['oldSakura', 10, 46],
    ['sakura', 6, 37],
    ['sakura', 10, 38],
    ['sakura', 7, 40],
    ['sakura', 12, 41],
    ['sakura', 29, 37],
    ['sakura', 34, 38],
    ['sakura', 38, 38],
    ['sakura', 41, 36],
    ['sakura', 31, 42],
    ['sakura', 36, 41],
    ['sakura', 41, 40],
    ['sakura', 29, 46],
    ['sakura', 34, 46],
    ['sakura', 20, 47],
    ['sakura', 25, 47],
    ['sakura', 40, 47],
    ['sakura', 15, 47],
    ['sakura', 12, 28],
    ['sakura', 17, 29],
    ['sakura', 8, 28],
    ['sakura', 29, 31],
    ['sakura', 41, 29],
    ['sakura', 34, 27],
    ['sakura', 13, 34],
    ['sakura', 18, 37],
    ['sakura', 41, 32],
    ['sakura', 20, 30],
    ['azalea', 19, 40],
    ['azalea', 29, 41],
    ['azalea', 28, 34],
    ['azalea', 20, 35],
    ['bush', 6, 41],
    ['bush', 33, 43],
    ['bush', 42, 45],
    ['camellia', 26, 38],
    ['camellia', 19, 41],
    ['fern', 14, 36],
    ['fern', 33, 36],
    ['fern', 22, 29],
    ['fern', 26, 30],
    ['daisy', 9, 36],
    ['daisy', 16, 35],
    ['daisy', 31, 40],
    ['daisy', 28, 43],
    ['daisy', 36, 44],
    ['daisy', 17, 46],
    ['daisy', 11, 45],
    ['reeds0', 16, 30],
    ['reeds1', 38, 31],
    ['reeds0', 31, 39],
    ['reeds1', 15, 39],
    ['reeds0', 40, 44],
    ['reeds0', 9, 47],
    ['reeds1', 31, 28],
    ['oldSakura', 7, 5],
    ['oldSakura', 40, 5],
    ['sakura', 6, 11],
    ['sakura', 41, 12],
    ['sakura', 16, 3],
    ['sakura', 32, 3],
    ['rock', 11, 8],
    ['pebble', 36, 10],
    ['bush', 5, 8],
    ['rock', 29, 15],
  ],
};

export const PLANS: Readonly<Record<ZoneKey, Plan>> = {
  outdoor,
  port,
  shrine,
  woods,
  coast,
  strand,
  seabed,
  dream,
  pass,
  valley,
  village,
  tokiHouse,
  farRoom,
  kitchen,
  library,
  office,
  threshold,
  whiteHill,
  within,
  fields,
  oldPath,
  hearth,
  house,
  hall,
  classroom,
};
