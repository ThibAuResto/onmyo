import { TYPE_CHART, TYPE_CIRCLES, TYPES, type TypeId } from '../../../data/combat/types';
import { isCompact, PANEL, typePanelStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

interface Point {
  readonly x: number;
  readonly y: number;
}

/** A type of a circle: the middle of its seal, and its name's box beside it. */
export interface TypeNode {
  readonly type: TypeId;
  readonly at: Point;
  readonly name: UiRect;
}

/** « `from` beats `to` », drawn from one seal's edge to the other's. */
export interface TypeArrow {
  readonly from: TypeId;
  readonly to: TypeId;
  readonly start: Point;
  readonly end: Point;
}

/** Every part of the two circles' panel, in interface pixels. */
export interface TypeLayout {
  readonly panel: UiRect;
  /** True when both circles share one place: only the chosen type's shows. */
  readonly paged: boolean;
  readonly title: UiRect;
  readonly headerLine: UiRect;
  readonly footLine: UiRect;
  readonly foot: UiRect;
  readonly nodes: readonly TypeNode[];
  readonly arrows: readonly TypeArrow[];
}

/** Every type, circle after circle, clockwise: the cursor's order. */
export const TYPE_ORDER: readonly TypeId[] = [...TYPE_CIRCLES.nature, ...TYPE_CIRCLES.soul];

/** What `type` beats, and what beats it. */
export function relationsOf(type: TypeId): { beats: TypeId[]; fears: TypeId[] } {
  return {
    beats: TYPE_ORDER.filter((other) => TYPE_CHART[type]?.includes(other)),
    fears: TYPE_ORDER.filter((other) => TYPE_CHART[other]?.includes(type)),
  };
}

/** The panel, centred on an interface `ui` wide and high (docs/types.md). */
export function typeLayout(ui: Size): TypeLayout {
  const p = typePanelStyle(ui);
  const { radius } = p;
  const names = p.node / 2 + p.name.gap + p.name.height;
  // The pentagram's lowest types are cos 36° of its radius under its middle.
  const low = Math.cos(Math.PI / 5) * radius.nature;
  const bodyHeight = Math.ceil(2 * p.bodyPad + 2 * names + radius.nature + low);
  const height = p.headerHeight + bodyHeight + p.footHeight;
  const panel = {
    x: Math.round((ui.width - p.width) / 2),
    y: Math.round((ui.height - height) / 2),
    width: p.width,
    height,
  };
  const left = panel.x + p.padX;
  const wide = p.width - 2 * p.padX;
  const line = (y: number): UiRect => ({
    x: panel.x + PANEL.border,
    y,
    width: p.width - 2 * PANEL.border,
    height: 1,
  });
  const bodyTop = panel.y + p.headerHeight;
  const footTop = bodyTop + bodyHeight;

  const nodes = (['nature', 'soul'] as const).flatMap((circle) => {
    const types = TYPE_CIRCLES[circle];
    const r = radius[circle];
    // The lowest types of a circle of three are at half its radius.
    const drop = circle === 'nature' ? low : r / 2;
    const middle = {
      x: panel.x + p.width * p.middle[circle],
      y: bodyTop + (bodyHeight - r - drop) / 2 + r,
    };
    return types.map((type, i): TypeNode => {
      const turn = (2 * Math.PI * i) / types.length;
      const at = {
        x: Math.round(middle.x + r * Math.sin(turn)),
        y: Math.round(middle.y - r * Math.cos(turn)),
      };
      return { type, at, name: nameBox(at, turn, r) };
    });
  });

  /** Outside the circle: over the top type, under the lowest, beside the others. */
  function nameBox(at: Point, turn: number, r: number): UiRect {
    const { height: h, gap } = p.name;
    const out = p.node / 2 + gap;
    const up = Math.cos(turn);
    // The two lowest share the width between them.
    const between = Math.floor(2 * r * Math.abs(Math.sin(turn)));
    const width = up < -0.4 ? Math.min(p.name.width, between) : p.name.width;
    const y = up > 0.9 ? at.y - out - h : up < -0.4 ? at.y + out : at.y - h / 2;
    const beside = up <= 0.9 && up >= -0.4;
    const x = !beside ? at.x - width / 2 : Math.sin(turn) > 0 ? at.x + out : at.x - out - width;
    return { x: Math.round(x), y: Math.round(y), width, height: h };
  }

  const spot = new Map(nodes.map((node) => [node.type, node.at]));
  const arrows = TYPE_ORDER.flatMap((from) =>
    relationsOf(from).beats.flatMap((to): TypeArrow[] => {
      const a = spot.get(from);
      const b = spot.get(to);
      if (a === undefined || b === undefined) return [];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const reach = p.node / 2 + p.arrow.gap;
      const along = (d: number): Point => ({
        x: a.x + ((b.x - a.x) * d) / length,
        y: a.y + ((b.y - a.y) * d) / length,
      });
      return [{ from, to, start: along(reach), end: along(length - reach) }];
    }),
  );

  return {
    panel,
    paged: isCompact(ui),
    title: { x: left, y: panel.y, width: wide - p.headerHeight, height: p.headerHeight },
    headerLine: line(bodyTop - 1),
    footLine: line(footTop),
    foot: { x: left, y: footTop + 1, width: wide, height: p.footHeight - 1 },
    nodes,
    arrows,
  };
}

/** True if `type` shows while `chosen` is: always, unless the circles share one place. */
export function shares(paged: boolean, type: TypeId, chosen: TypeId): boolean {
  return !paged || TYPES[type].circle === TYPES[chosen].circle;
}
