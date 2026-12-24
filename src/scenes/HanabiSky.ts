import type Phaser from 'phaser';
import { HANABI } from '../../data/hanabi';
import { playSfx } from '../audio/playSfx';
import { sparksAt } from '../core/world/hanabi';

interface Shell {
  readonly x: number;
  readonly y: number;
  readonly turn: number;
  readonly colors: readonly number[];
  age: number;
}

/** Fireworks over the map (#278): shells burst in the upper part of the view, over everything. */
export class HanabiSky {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private shells: Shell[] = [];
  private next = 0;

  constructor(private readonly scene: Phaser.Scene) {
    // Not lit by the scene: they are the light.
    this.graphics = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  }

  /** Lets the shells in the air burn out; `fire` sends new ones. */
  update(delta: number, fire: boolean): void {
    this.next -= delta;
    if (fire && this.next <= 0) this.launch();
    if (this.shells.length === 0) return;
    this.graphics.clear();
    const { shell: def, spark } = HANABI;
    for (const shell of this.shells) {
      const before = shell.age;
      shell.age += delta;
      if (before < def.riseMs && shell.age >= def.riseMs) playSfx(this.scene, 'hanabi');
      for (const { x, y, ring } of sparksAt(def, shell.age, shell.turn)) {
        this.graphics
          .fillStyle(shell.colors[ring] ?? 0xffffff, 1)
          .fillRect(Math.round(shell.x + x), Math.round(shell.y + y), spark, spark);
      }
    }
    this.shells = this.shells.filter((shell) => shell.age < def.riseMs + def.bloomMs);
  }

  private launch(): void {
    const [least, most] = HANABI.everyMs;
    this.next = least + Math.random() * (most - least);
    const { x, y, width, height } = this.scene.cameras.main.worldView;
    const colors = HANABI.colors[Math.floor(Math.random() * HANABI.colors.length)];
    if (colors === undefined) return;
    this.shells.push({
      x: Math.round(x + width * (0.12 + Math.random() * 0.76)),
      y: Math.round(y + height * (0.14 + Math.random() * 0.14)),
      turn: Math.random() * Math.PI,
      colors,
      age: 0,
    });
  }
}
