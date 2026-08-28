import Phaser from 'phaser';
import { AssetGenerator } from '../assets/AssetGenerator';
import { SoundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background gradient for boot screen
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x16213e, 0x0f3460, 0x1a1a2e, 1);
    bg.fillRect(0, 0, width, height);

    // Title
    const title = this.add
      .text(width / 2, height / 2 - 80, 'HAPPY BIRDS', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '48px',
        color: '#ffca28',
        stroke: '#000000',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    // Loading text
    const loadingText = this.add
      .text(width / 2, height / 2 + 60, 'Generating World Assets...', {
        fontFamily: 'sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    // Outer loading bar frame
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2, 320, 30);
    progressBox.lineStyle(2, 0xffca28, 1);
    progressBox.strokeRect(width / 2 - 160, height / 2, 320, 30);

    // Inner progress bar
    const progressBar = this.add.graphics();

    let progress = 0;
    const timer = this.time.addEvent({
      delay: 30,
      repeat: 30,
      callback: () => {
        progress += 1 / 30;
        progressBar.clear();
        progressBar.fillStyle(0x4caf50, 1);
        progressBar.fillRect(width / 2 - 156, height / 2 + 4, 312 * Math.min(progress, 1), 22);

        if (progress >= 1) {
          // Generate all procedural canvas textures
          AssetGenerator.generateAll(this);

          // Short delay then transition to MenuScene
          this.time.delayedCall(200, () => {
            this.scene.start('MenuScene');
          });
        }
      },
    });
  }
}
