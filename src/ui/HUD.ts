import Phaser from 'phaser';
import { Storage } from '../utils/Storage';
import { SoundManager } from '../audio/SoundManager';

export class HUD {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private scoreText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private levelTitleText!: Phaser.GameObjects.Text;
  private soundBtnText!: Phaser.GameObjects.Text;

  private currentScore: number = 0;
  private displayedScore: number = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = this.scene.add.container(0, 0).setDepth(200).setScrollFactor(0);
    this.createHUD();
  }

  private createHUD(): void {
    const width = this.scene.cameras.main.width;

    // Top HUD Bar Background
    const barBg = this.scene.add.graphics();
    barBg.fillStyle(0x000000, 0.4);
    barBg.fillRoundedRect(16, 16, width - 32, 60, 16);
    this.container.add(barBg);

    // Level Title
    this.levelTitleText = this.scene.add
      .text(32, 34, 'LEVEL 1-1', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '22px',
        color: '#ffca28',
      })
      .setOrigin(0, 0.5);
    this.container.add(this.levelTitleText);

    // Current Score
    this.scoreText = this.scene.add
      .text(width / 2 - 40, 34, 'SCORE: 0', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '22px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.container.add(this.scoreText);

    // High Score
    this.highScoreText = this.scene.add
      .text(width / 2 + 120, 34, 'BEST: 0', {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#81d4fa',
      })
      .setOrigin(0.5);
    this.container.add(this.highScoreText);

    // Sound Toggle Button
    const soundBtn = this.scene.add.container(width - 150, 46);
    const soundBg = this.scene.add.graphics();
    soundBg.fillStyle(0x1976d2, 0.9);
    soundBg.fillRoundedRect(-35, -18, 70, 36, 18);
    soundBg.lineStyle(2, 0xffffff, 1);
    soundBg.strokeRoundedRect(-35, -18, 70, 36, 18);

    this.soundBtnText = this.scene.add
      .text(0, 0, Storage.isMuted() ? 'MUTED' : 'AUDIO', {
        fontFamily: 'sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    soundBtn.add([soundBg, this.soundBtnText]);
    soundBtn.setSize(70, 36);
    soundBtn.setInteractive({ useHandCursor: true });

    soundBtn.on('pointerdown', () => {
      const muted = SoundManager.toggleMute();
      this.soundBtnText.setText(muted ? 'MUTED' : 'AUDIO');
      SoundManager.playClick();
    });
    this.container.add(soundBtn);

    // Pause Button
    const pauseBtn = this.scene.add.container(width - 60, 46);
    const pauseBg = this.scene.add.graphics();
    pauseBg.fillStyle(0xe53935, 0.9);
    pauseBg.fillRoundedRect(-35, -18, 70, 36, 18);
    pauseBg.lineStyle(2, 0xffffff, 1);
    pauseBg.strokeRoundedRect(-35, -18, 70, 36, 18);

    const pauseText = this.scene.add
      .text(0, 0, 'PAUSE', {
        fontFamily: 'sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    pauseBtn.add([pauseBg, pauseText]);
    pauseBtn.setSize(70, 36);
    pauseBtn.setInteractive({ useHandCursor: true });

    pauseBtn.on('pointerdown', () => {
      SoundManager.playClick();
      this.scene.events.emit('pause_game');
    });
    this.container.add(pauseBtn);

    // Launch Button
    const launchBtn = this.scene.add.container(width - 250, 46);
    const launchBg = this.scene.add.graphics();
    launchBg.fillStyle(0x388e3c, 0.95);
    launchBg.fillRoundedRect(-45, -18, 90, 36, 18);
    launchBg.lineStyle(2, 0xffffff, 1);
    launchBg.strokeRoundedRect(-45, -18, 90, 36, 18);

    const launchText = this.scene.add
      .text(0, 0, 'LAUNCH 🚀', {
        fontFamily: 'sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    launchBtn.add([launchBg, launchText]);
    launchBtn.setSize(90, 36);
    launchBtn.setInteractive({ useHandCursor: true });

    launchBtn.on('pointerdown', () => {
      SoundManager.playClick();
      this.scene.events.emit('launch_bird');
    });
    this.container.add(launchBtn);

    // Bottom Controls Hint Banner
    const hintBg = this.scene.add.graphics();
    hintBg.fillStyle(0x000000, 0.45);
    hintBg.fillRoundedRect(width / 2 - 260, 680, 520, 30, 15);
    this.container.add(hintBg);

    const hintText = this.scene.add
      .text(width / 2, 695, 'DRAG SLINGSHOT TO AIM & RELEASE  •  OR ARROW KEYS + SPACEBAR', {
        fontFamily: 'sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffca28',
      })
      .setOrigin(0.5);
    this.container.add(hintText);
  }

  public setLevelTitle(title: string): void {
    this.levelTitleText.setText(title.toUpperCase());
  }

  public setHighScore(highScore: number): void {
    this.highScoreText.setText(`BEST: ${highScore}`);
  }

  public updateScore(score: number): void {
    this.currentScore = score;
    this.scoreText.setText(`SCORE: ${this.currentScore}`);
  }

  public showScorePopup(x: number, y: number, points: number): void {
    const popupText = this.scene.add
      .text(x, y, `+${points}`, {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: points >= 5000 ? '28px' : '20px',
        color: points >= 10000 ? '#ffca28' : points >= 5000 ? '#4caf50' : '#ffffff',
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(150);

    this.scene.tweens.add({
      targets: popupText,
      y: y - 60,
      alpha: 0,
      scale: points >= 5000 ? 1.3 : 1.1,
      duration: 1200,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        popupText.destroy();
      },
    });
  }
}
