import Phaser from 'phaser';
import { Storage } from '../utils/Storage';
import { SoundManager } from '../audio/SoundManager';
import { LevelLoader } from '../levels/LevelLoader';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
  }

  public create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.image(width / 2, height / 2, 'bg_sky').setDisplaySize(width, height);
    this.add.tileSprite(width / 2, height - 80, width, 300, 'bg_hills_front').setOrigin(0.5, 1);
    this.add.image(width / 2, height - 30, 'ground').setDepth(2);

    // Episode Banner Header
    const bannerBg = this.add.graphics();
    bannerBg.fillStyle(0x000000, 0.5);
    bannerBg.fillRoundedRect(width / 2 - 250, 25, 500, 70, 20);
    bannerBg.lineStyle(3, 0xffca28, 1);
    bannerBg.strokeRoundedRect(width / 2 - 250, 25, 500, 70, 20);

    this.add
      .text(width / 2, 45, 'EPISODE 1: POACHED EGGS', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '26px',
        color: '#ffca28',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 75, `Total Stars: ${Storage.getTotalStars()} / 30`, {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    // BACK Button
    const backBtn = this.add.container(80, 55).setDepth(20);
    const backBg = this.add.graphics();
    backBg.fillStyle(0x0f3460, 1);
    backBg.fillRoundedRect(-45, -22, 90, 44, 22);
    backBg.lineStyle(2, 0xffffff, 1);
    backBg.strokeRoundedRect(-45, -22, 90, 44, 22);

    const backText = this.add
      .text(0, 0, 'BACK', {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    backBtn.add([backBg, backText]);
    backBtn.setSize(90, 44);
    backBtn.setInteractive({ useHandCursor: true });

    backBtn.on('pointerdown', () => {
      SoundManager.playClick();
      this.scene.start('MenuScene');
    });

    // 10-Level Grid Layout: 2 rows x 5 columns
    const cols = 5;
    const startX = 220;
    const startY = 180;
    const gapX = 210;
    const gapY = 230;

    for (let i = 1; i <= 10; i++) {
      const col = (i - 1) % cols;
      const row = Math.floor((i - 1) / cols);
      const x = startX + col * gapX;
      const y = startY + row * gapY;

      this.createLevelCard(i, x, y);
    }
  }

  private createLevelCard(levelId: number, x: number, y: number): void {
    const isUnlocked = Storage.isLevelUnlocked(levelId);
    const stars = Storage.getStars(levelId);
    const highScore = Storage.getHighScore(levelId);
    const config = LevelLoader.getLevel(levelId);

    const cardContainer = this.add.container(x, y).setDepth(10);

    // Card background
    const cardBg = this.add.graphics();
    if (isUnlocked) {
      cardBg.fillStyle(0x1e3c72, 0.95);
      cardBg.fillRoundedRect(-85, -95, 170, 190, 16);
      cardBg.lineStyle(4, stars > 0 ? 0xffca28 : 0x4fc3f7, 1);
      cardBg.strokeRoundedRect(-85, -95, 170, 190, 16);
    } else {
      cardBg.fillStyle(0x37474f, 0.7);
      cardBg.fillRoundedRect(-85, -95, 170, 190, 16);
      cardBg.lineStyle(3, 0x546e7a, 1);
      cardBg.strokeRoundedRect(-85, -95, 170, 190, 16);
    }

    cardContainer.add(cardBg);

    if (isUnlocked) {
      // Level Number
      const numText = this.add
        .text(0, -55, `${levelId}`, {
          fontFamily: '"Arial Rounded MT Bold", sans-serif',
          fontSize: '44px',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      // Stars Row
      const starsContainer = this.add.container(0, 10);
      for (let s = 1; s <= 3; s++) {
        const starX = (s - 2) * 36;
        const key = s <= stars ? 'star_gold' : 'star_empty';
        const starImg = this.add.image(starX, 0, key).setScale(0.55);
        starsContainer.add(starImg);
      }

      // High Score label
      const scoreText = this.add
        .text(0, 60, highScore > 0 ? `BEST: ${highScore}` : 'NOT CLEARED', {
          fontFamily: 'sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: highScore > 0 ? '#ffca28' : '#b0bec5',
        })
        .setOrigin(0.5);

      cardContainer.add([numText, starsContainer, scoreText]);

      cardContainer.setSize(170, 190);
      cardContainer.setInteractive({ useHandCursor: true });

      cardContainer.on('pointerover', () => {
        this.tweens.add({ targets: cardContainer, scale: 1.06, duration: 120, ease: 'Back.easeOut' });
      });

      cardContainer.on('pointerout', () => {
        this.tweens.add({ targets: cardContainer, scale: 1.0, duration: 120, ease: 'Quad.easeOut' });
      });

      cardContainer.on('pointerdown', () => {
        SoundManager.playClick();
        this.scene.start('GameScene', { levelId });
      });
    } else {
      // Locked Card Display
      const lockImg = this.add.image(0, -15, 'lock_icon').setScale(1.2);
      const lockedText = this.add
        .text(0, 45, 'LOCKED', {
          fontFamily: 'sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#90a4ae',
        })
        .setOrigin(0.5);

      cardContainer.add([lockImg, lockedText]);
    }
  }
}
