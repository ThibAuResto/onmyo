import Phaser from 'phaser';

/** First scene. Empty for now: a 16×16 marker proves pixel-perfect rendering. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const { width, height } = this.scale;
    this.add.rectangle(Math.floor(width / 2), Math.floor(height / 2), 16, 16, 0xe8c170);
  }
}
