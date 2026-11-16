import Phaser from 'phaser';
import type { ActionReader } from '../core/input/actions';
import { actionsOf } from '../input/installInput';

/** Marker speed, in game pixels per second. */
const SPEED = 60;
const COLORS = [0xe8c170, 0x7ec4cf] as const;

/**
 * First scene. A 16×16 marker proves pixel-perfect rendering and the
 * input layer: arrows/WASD move it, confirm swaps its color.
 */
export class BootScene extends Phaser.Scene {
  private actions!: ActionReader;
  private marker!: Phaser.GameObjects.Rectangle;
  private x = 0;
  private y = 0;
  private colorIndex = 0;

  constructor() {
    super('Boot');
  }

  create(): void {
    this.actions = actionsOf(this);
    const { width, height } = this.scale;
    this.x = Math.floor(width / 2);
    this.y = Math.floor(height / 2);
    this.marker = this.add.rectangle(this.x, this.y, 16, 16, COLORS[0]);
  }

  override update(_time: number, delta: number): void {
    const a = this.actions;
    const dx = Number(a.isDown('right')) - Number(a.isDown('left'));
    const dy = Number(a.isDown('down')) - Number(a.isDown('up'));
    const step = (SPEED * delta) / 1000;
    const { width, height } = this.scale;
    this.x = Phaser.Math.Clamp(this.x + dx * step, 8, width - 8);
    this.y = Phaser.Math.Clamp(this.y + dy * step, 8, height - 8);
    // Draw on whole pixels only; keep the exact position for the logic.
    this.marker.setPosition(Math.round(this.x), Math.round(this.y));

    if (a.justPressed('confirm')) {
      this.colorIndex = (this.colorIndex + 1) % COLORS.length;
      this.marker.setFillStyle(COLORS[this.colorIndex]);
    }
  }
}
