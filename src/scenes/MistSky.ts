import type Phaser from 'phaser';
import { MIST, type MistDef } from '../../data/mist';
import { parseHex } from '../core/art/pixels';
import { TILE } from './screen';

/**
 * One quad over the map, each pixel of the art worked out on the graphics card:
 * how thick the mist is there, less round the player, in flat tones.
 */
const FRAGMENT = `
#pragma phaserTemplate(shaderName)
precision highp float;
uniform vec2 uSize;
uniform vec3 uHole;
uniform float uBelow;
uniform float uDensity;
uniform float uWhole;
uniform float uTime;
uniform vec3 uPale;
uniform vec3 uShade;
varying vec2 outTexCoord;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float bayer(vec2 p) {
  vec2 a = mod(p, 2.0);
  vec2 b = mod(floor(p / 2.0), 2.0);
  return (4.0 * mod(3.0 * a.x + 2.0 * a.y, 4.0) + mod(3.0 * b.x + 2.0 * b.y, 4.0) + 0.5) / 16.0;
}
void main() {
  vec2 at = floor(vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uSize);
  float drift = uTime * ${MIST.drift.toFixed(1)};
  float banks = noise(vec2(at.x + drift, at.y * 2.2) / 90.0) * 0.6
    + noise(vec2(at.x - drift * 0.6, at.y * 2.0 + 300.0) / 34.0) * 0.4;
  float torn = (banks - 0.5) * 56.0;
  float away = smoothstep(uHole.z * 0.7, uHole.z * 1.35, distance(at, uHole.xy) + torn);
  float south = smoothstep(uBelow - 4.0, uBelow + 40.0, at.y + torn * 0.5);
  float thick = clamp(uDensity * (0.86 + (banks - 0.5) * 0.9), 0.0, 1.0) * away * south;
  thick = mix(thick, 1.0, smoothstep(0.0, 1.0, uWhole * 1.6 - (1.0 - banks) * 0.6));
  float alpha = floor(thick * ${MIST.tones.toFixed(1)} + bayer(at)) / ${MIST.tones.toFixed(1)};
  alpha = clamp(alpha, 0.0, 1.0);
  vec3 color = mix(uShade, uPale, step(0.46, banks + (bayer(at) - 0.5) * 0.12));
  gl_FragColor = vec4(color * alpha, alpha);
}`;

/** Far above any map: the mist lies everywhere. */
const EVERYWHERE = -100000;

/** The mist over the zone (#352): it opens round the player, and may close on all. */
export class MistSky {
  /** From 0, as the zone has it, to 1: nothing else shows. */
  whole = 0;
  /** How far one sees round the player, in tiles: farther by the light of Akari. */
  clear: number;
  /** The light of the hour on it. */
  ambient = 0xffffff;
  private readonly quad: Phaser.GameObjects.Shader;
  private ms = 0;

  constructor(
    scene: Phaser.Scene,
    readonly def: MistDef,
    player: { readonly x: number; readonly y: number },
    /** The map's, in px. */
    size: readonly [width: number, height: number],
  ) {
    this.clear = def.clear;
    const lit = (hex: string): number[] =>
      parseHex(hex).map((v, i) => {
        const hour = ((this.ambient >> (16 - i * 8)) & 0xff) / 255;
        // Closed on everything, it is white by itself, whatever the hour.
        return (v / 255) * (hour + (1 - hour) * this.whole);
      });
    this.quad = scene.add
      .shader({
        name: 'Mist',
        fragmentSource: FRAGMENT,
        setupUniforms: (set: (name: string, value: unknown) => void) => {
          set('uSize', size);
          set('uHole', [player.x, player.y, this.clear * TILE]);
          set('uBelow', def.below === undefined ? EVERYWHERE : def.below * TILE);
          set('uDensity', def.density);
          set('uWhole', this.whole);
          set('uTime', this.ms / 1000);
          set('uPale', lit(MIST.pale));
          set('uShade', lit(MIST.shade));
        },
      })
      .setOrigin(0)
      .setSize(...size)
      .setDepth(Number.MAX_SAFE_INTEGER);
  }

  update(delta: number): void {
    this.ms += delta;
  }

  destroy(): void {
    this.quad.destroy();
  }
}
