/**
 * The three house shiki, laid down (docs/year-5.md, step 13): the head on the
 * paws, the eyes shut, like the guardians at the shrine. Only the breath moves.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { INK, riseOf, type Painter } from './creaturePose';
import { parseHex as c } from './pixels';
import { ramp } from './sculpt';

const DUSK = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
const FUR = ramp(P.stone[1], P.stone[2], P.stone[3], P.white);
const MASK = ramp(P.washi[2], P.washi[1], P.washi[0], P.white);
const SKIN = ramp(P.green[1], P.green[2], P.green[3], P.green[4]);

/** Aobi, its tail round it. One flame left, very low. */
export const aobiLies: Painter = (s, _view, step) => {
  const y = -riseOf(step) * 0.6;
  s.ball(19, 25 + y, 8, 4.6 - y * 0.6, DUSK);
  s.ball(25.5, 27.5, 4, 2, DUSK, -0.3).ball(20, 29, 3.6, 1.5, FUR);
  s.ball(8, 28.8, 4, 1.5, DUSK);
  s.shape(
    [
      [9, 21],
      [12.5, 15.5],
      [14, 21.5],
    ],
    c(P.indigo[2]),
  );
  s.ball(9.5, 24.5, 5.4, 4.2, DUSK).ball(8, 25, 4.4, 3.5, MASK).ball(4.6, 26.4, 2.2, 1.5, MASK);
  s.outline();
  s.dots(INK, [6, 24], [7, 25], [8, 25], [9, 24], [2, 26]);
  s.dots(c(P.vermilion[1]), [8, 21], [9, 22], [8, 27], [9, 27]);
  s.ball(27, 19 + (step % 4 === 1 ? -0.5 : 0), 1.4, 1.9, ramp(P.water[0], P.water[1], P.white));
};

/** Kawaro, on its side. The dish is level: not a drop is lost. */
export const kawaroLies: Painter = (s, _view, step) => {
  const y = -riseOf(step) * 0.6;
  s.ball(20, 25.4 + y, 7, 4 - y * 0.6, SKIN);
  s.ball(27, 28.4, 2.8, 1.6, SKIN).ball(7, 29, 4.4, 1.3, SKIN);
  s.ball(9.5, 23.6, 6.4, 5, SKIN);
  s.ball(14.4, 23, 3, 4.6, ramp(P.green[0], P.indigo[0], P.indigo[1]), -0.2);
  s.ball(4.4, 26, 1.9, 1.3, SKIN);
  s.ball(9.8, 18.4, 4.6, 1.7, ramp(P.washi[1], P.white));
  s.outline();
  s.ball(9.8, 18.3, 3.4, 0.9, ramp(P.water[0], P.water[1], P.water[2]));
  s.dots(INK, [5, 23], [6, 24], [7, 24], [8, 23], [3, 27], [4, 27]);
};

/** Takoro, its length of bamboo on the ground, its leaves let go. */
export const takoroLies: Painter = (s, _view, step) => {
  const y = -riseOf(step) * 0.5;
  const leaf = (x: number, ly: number, dx: number, dy: number): void => {
    s.shape(
      [
        [x, ly],
        [x + dx * 0.45 - dy * 0.28, ly + dy * 0.45 + dx * 0.28],
        [x + dx, ly + dy],
        [x + dx * 0.45 + dy * 0.28, ly + dy * 0.45 - dx * 0.28],
      ],
      c(P.green[2]),
    );
  };
  for (const [x, w] of [
    [24, 4],
    [15.6, 5],
    [8, 3.4],
  ] as const) {
    s.ball(x, 25 + y, w + 0.6, 4.8, SKIN);
    s.shape(
      [
        [x + w, 20.4 + y],
        [x + w + 1.2, 20.4 + y],
        [x + w + 1.2, 29.6 + y],
        [x + w, 29.6 + y],
      ],
      c(P.green[1]),
    );
  }
  leaf(5, 25, -5, 3.5);
  leaf(5, 24, -4, -3);
  leaf(6, 22, -2, -6);
  leaf(17, 28, 6, 2.4);
  s.ball(28.6, 28.6, 1.8, 1.5, ramp(P.wood[1], P.wood[2], P.wood[3]));
  s.outline();
  s.ball(14, 25.4 + y, 3.6, 3, ramp(P.washi[2], P.washi[1], P.washi[0]));
  s.dots(INK, [11, 25], [12, 26], [15, 26], [16, 25]);
};
