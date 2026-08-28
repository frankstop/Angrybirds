import Phaser from 'phaser';
import confetti from 'canvas-confetti';
import { SoundManager } from '../audio/SoundManager';
import { Storage } from '../utils/Storage';

export class Modals {
  /**
   * Victory Modal Popup
   */
  public static showVictoryModal(
    scene: Phaser.Scene,
    levelId: number,
    levelScore: number,
    unusedBirdsCount: number,
    totalScore: number,
    stars: number,
    isNewHighScore: boolean,
    onNextLevel: () => void,
    onRestart: () => void,
    onLevelSelect: () => void
  ): void {
    const width = scene.cameras.main.width;
    const height = scene.cameras.main.height;

    const modalContainer = scene.add.container(0, 0).setDepth(500).setScrollFactor(0);

    // Dim background overlay
    const overlay = scene.add.graphics();
    overlay.fillStyle(0x000000, 0.75);
    overlay.fillRect(0, 0, width, height);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains);
    modalContainer.add(overlay);

    // Main Card Frame
    const cardWidth = 520;
    const cardHeight = 440;
    const card = scene.add.graphics();
    card.fillStyle(0x1a1a2e, 0.98);
    card.fillRoundedRect(width / 2 - cardWidth / 2, height / 2 - cardHeight / 2, cardWidth, cardHeight, 24);
    card.lineStyle(4, 0xffca28, 1);
    card.strokeRoundedRect(width / 2 - cardWidth / 2, height / 2 - cardHeight / 2, cardWidth, cardHeight, 24);
    modalContainer.add(card);

    // Banner Header
    const banner = scene.add
      .text(width / 2, height / 2 - 170, 'LEVEL CLEARED!', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '38px',
        color: '#ffca28',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    modalContainer.add(banner);

    // 1-3 Stars Animated Row
    const starY = height / 2 - 95;
    for (let i = 1; i <= 3; i++) {
      const starX = width / 2 + (i - 2) * 90;
      const isEarned = i <= stars;

      const starImg = scene.add
        .image(starX, starY, isEarned ? 'star_gold' : 'star_empty')
        .setScale(0)
        .setAlpha(0);
      modalContainer.add(starImg);

      // Star popping animation
      scene.tweens.add({
        targets: starImg,
        scale: isEarned ? 1.3 : 1.0,
        alpha: 1,
        delay: 300 + i * 250,
        duration: 350,
        ease: 'Back.easeOut',
        onStart: () => {
          if (isEarned) SoundManager.playStar();
        },
      });
    }

    // Score Summary Breakdown
    const birdBonus = unusedBirdsCount * 10000;
    const summaryText = scene.add
      .text(
        width / 2,
        height / 2 + 10,
        `Level Score: ${levelScore}\nBird Bonus: ${unusedBirdsCount} x 10,000 = +${birdBonus}\n\nTOTAL SCORE: ${totalScore}`,
        {
          fontFamily: 'sans-serif',
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#ffffff',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);
    modalContainer.add(summaryText);

    // New High Score Badge
    if (isNewHighScore) {
      const hsBadge = scene.add
        .text(width / 2, height / 2 + 95, 'NEW HIGH SCORE!', {
          fontFamily: '"Arial Rounded MT Bold", sans-serif',
          fontSize: '20px',
          color: '#ffeb3b',
          backgroundColor: '#d84315',
          padding: { x: 14, y: 6 },
        })
        .setOrigin(0.5);

      scene.tweens.add({
        targets: hsBadge,
        scale: 1.08,
        duration: 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      modalContainer.add(hsBadge);
    }

    // Action Buttons Row (Replay, Level Select, Next Level)
    const btnY = height / 2 + 160;

    // Retry Button
    const retryBtn = this.createButton(scene, width / 2 - 130, btnY, 'REPLAY', 0x1976d2, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onRestart();
    });
    modalContainer.add(retryBtn);

    // Level Select Button
    const selectBtn = this.createButton(scene, width / 2, btnY, 'LEVELS', 0x7b1fa2, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onLevelSelect();
    });
    modalContainer.add(selectBtn);

    // Next Level Button (if level < 10)
    if (levelId < 10) {
      const nextBtn = this.createButton(scene, width / 2 + 130, btnY, 'NEXT LEVEL', 0x388e3c, () => {
        SoundManager.playClick();
        modalContainer.destroy();
        onNextLevel();
      });
      modalContainer.add(nextBtn);
    }

    // Play Victory Fanfare & Canvas Confetti Burst!
    SoundManager.playVictory();
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.warn('Confetti error', e);
    }
  }

  /**
   * Failure Modal Popup
   */
  public static showFailureModal(
    scene: Phaser.Scene,
    score: number,
    onRestart: () => void,
    onLevelSelect: () => void
  ): void {
    const width = scene.cameras.main.width;
    const height = scene.cameras.main.height;

    const modalContainer = scene.add.container(0, 0).setDepth(500).setScrollFactor(0);

    // Dim background overlay
    const overlay = scene.add.graphics();
    overlay.fillStyle(0x000000, 0.75);
    overlay.fillRect(0, 0, width, height);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains);
    modalContainer.add(overlay);

    // Main Card Frame
    const cardWidth = 460;
    const cardHeight = 380;
    const card = scene.add.graphics();
    card.fillStyle(0x1a1a2e, 0.98);
    card.fillRoundedRect(width / 2 - cardWidth / 2, height / 2 - cardHeight / 2, cardWidth, cardHeight, 24);
    card.lineStyle(4, 0xe53935, 1);
    card.strokeRoundedRect(width / 2 - cardWidth / 2, height / 2 - cardHeight / 2, cardWidth, cardHeight, 24);
    modalContainer.add(card);

    // Header Banner
    const banner = scene.add
      .text(width / 2, height / 2 - 130, 'LEVEL FAILED!', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '36px',
        color: '#e53935',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    modalContainer.add(banner);

    // Cheerful Pig Image
    const pig = scene.add.image(width / 2, height / 2 - 40, 'pig_king').setScale(1.2);
    scene.tweens.add({
      targets: pig,
      angle: 10,
      duration: 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    modalContainer.add(pig);

    // Text Feedback
    const infoText = scene.add
      .text(width / 2, height / 2 + 40, `Pigs Survived!\nScore: ${score}`, {
        fontFamily: 'sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
        align: 'center',
      })
      .setOrigin(0.5);
    modalContainer.add(infoText);

    // Action Buttons
    const btnY = height / 2 + 120;
    const retryBtn = this.createButton(scene, width / 2 - 80, btnY, 'RETRY', 0xe53935, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onRestart();
    });

    const selectBtn = this.createButton(scene, width / 2 + 80, btnY, 'LEVELS', 0x7b1fa2, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onLevelSelect();
    });

    modalContainer.add([retryBtn, selectBtn]);

    // Play Failure Sound
    SoundManager.playFailure();
  }

  /**
   * Pause Modal Popup
   */
  public static showPauseModal(
    scene: Phaser.Scene,
    onResume: () => void,
    onRestart: () => void,
    onLevelSelect: () => void
  ): void {
    const width = scene.cameras.main.width;
    const height = scene.cameras.main.height;

    const modalContainer = scene.add.container(0, 0).setDepth(500).setScrollFactor(0);

    // Dim background overlay
    const overlay = scene.add.graphics();
    overlay.fillStyle(0x000000, 0.75);
    overlay.fillRect(0, 0, width, height);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains);
    modalContainer.add(overlay);

    // Card frame
    const cardWidth = 380;
    const cardHeight = 360;
    const card = scene.add.graphics();
    card.fillStyle(0x1a1a2e, 0.98);
    card.fillRoundedRect(width / 2 - cardWidth / 2, height / 2 - cardHeight / 2, cardWidth, cardHeight, 20);
    card.lineStyle(4, 0x4fc3f7, 1);
    card.strokeRoundedRect(width / 2 - cardWidth / 2, height / 2 - cardHeight / 2, cardWidth, cardHeight, 20);
    modalContainer.add(card);

    // Title
    const title = scene.add
      .text(width / 2, height / 2 - 120, 'GAME PAUSED', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '32px',
        color: '#4fc3f7',
      })
      .setOrigin(0.5);
    modalContainer.add(title);

    // Buttons stack
    const resumeBtn = this.createButton(scene, width / 2, height / 2 - 40, 'RESUME', 0x388e3c, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onResume();
    });

    const restartBtn = this.createButton(scene, width / 2, height / 2 + 25, 'RESTART', 0x1976d2, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onRestart();
    });

    const selectBtn = this.createButton(scene, width / 2, height / 2 + 90, 'LEVEL SELECT', 0x7b1fa2, () => {
      SoundManager.playClick();
      modalContainer.destroy();
      onLevelSelect();
    });

    modalContainer.add([resumeBtn, restartBtn, selectBtn]);
  }

  private static createButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    colorHex: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y);

    const btnWidth = label.length > 8 ? 140 : 110;
    const btnHeight = 44;

    const bg = scene.add.graphics();
    bg.fillStyle(colorHex, 1);
    bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 22);
    bg.lineStyle(2, 0xffffff, 1);
    bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 22);

    const text = scene.add
      .text(0, 0, label, {
        fontFamily: 'sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(btnWidth, btnHeight);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      scene.tweens.add({ targets: container, scale: 1.06, duration: 100, ease: 'Back.easeOut' });
    });
    container.on('pointerout', () => {
      scene.tweens.add({ targets: container, scale: 1.0, duration: 100, ease: 'Quad.easeOut' });
    });
    container.on('pointerdown', onClick);

    return container;
  }
}
