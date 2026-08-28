import Phaser from 'phaser';
import { Storage } from '../utils/Storage';
import { SoundManager } from '../audio/SoundManager';

export class MenuScene extends Phaser.Scene {
  private bgHillsBack!: Phaser.GameObjects.TileSprite;
  private bgHillsFront!: Phaser.GameObjects.TileSprite;
  private muteBtnText!: Phaser.GameObjects.Text;
  private creditsContainer: Phaser.GameObjects.Container | null = null;

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Static Sky background
    this.add.image(width / 2, height / 2, 'bg_sky').setDisplaySize(width, height);

    // Parallax Hills
    this.bgHillsBack = this.add
      .tileSprite(width / 2, height - 200, width, 400, 'bg_hills_back')
      .setOrigin(0.5, 1);
    this.bgHillsFront = this.add
      .tileSprite(width / 2, height - 80, width, 300, 'bg_hills_front')
      .setOrigin(0.5, 1);

    // Ground bottom strip
    this.add.image(width / 2, height - 30, 'ground').setDepth(2);

    // Animated Title Logo
    const logo = this.add.image(width / 2, 170, 'logo_happy_birds').setDepth(10);
    this.tweens.add({
      targets: logo,
      y: 185,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Total Stars Summary Banner
    const totalStars = Storage.getTotalStars();
    const starBg = this.add.graphics().setDepth(10);
    starBg.fillStyle(0x000000, 0.4);
    starBg.fillRoundedRect(width / 2 - 110, 255, 220, 42, 21);

    this.add.image(width / 2 - 70, 276, 'star_gold').setScale(0.6).setDepth(11);
    this.add
      .text(width / 2 + 10, 276, `STARS: ${totalStars} / 30`, {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(11);

    // Cute Animated Bird & Pig on Menu
    const menuRed = this.add.image(width / 2 - 220, height - 130, 'bird_red').setDepth(5);
    const menuPig = this.add.image(width / 2 + 220, height - 120, 'pig_small').setDepth(5);

    // Hopping animation for Red Bird
    this.tweens.add({
      targets: menuRed,
      y: height - 160,
      rotation: 0.15,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Quad.easeOut',
    });

    // Wiggling animation for Pig
    this.tweens.add({
      targets: menuPig,
      scaleX: 1.1,
      scaleY: 0.9,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // PLAY Button
    const playBtnContainer = this.add.container(width / 2, 380).setDepth(10);
    const playBg = this.add.graphics();
    playBg.fillStyle(0x4caf50, 1);
    playBg.fillRoundedRect(-110, -35, 220, 70, 35);
    playBg.lineStyle(4, 0xffffff, 1);
    playBg.strokeRoundedRect(-110, -35, 220, 70, 35);

    const playText = this.add
      .text(0, 0, 'PLAY', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '36px',
        color: '#ffffff',
        stroke: '#1b5e20',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    playBtnContainer.add([playBg, playText]);
    playBtnContainer.setSize(220, 70);
    playBtnContainer.setInteractive({ useHandCursor: true });

    playBtnContainer.on('pointerover', () => {
      this.tweens.add({ targets: playBtnContainer, scale: 1.08, duration: 150, ease: 'Back.easeOut' });
    });
    playBtnContainer.on('pointerout', () => {
      this.tweens.add({ targets: playBtnContainer, scale: 1.0, duration: 150, ease: 'Quad.easeOut' });
    });
    playBtnContainer.on('pointerdown', () => {
      SoundManager.playClick();
      this.scene.start('LevelSelectScene');
    });

    // AUDIO MUTE TOGGLE Button
    const muteBtnContainer = this.add.container(width / 2 - 80, 480).setDepth(10);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0x1976d2, 1);
    muteBg.fillRoundedRect(-60, -25, 120, 50, 25);
    muteBg.lineStyle(3, 0xffffff, 1);
    muteBg.strokeRoundedRect(-60, -25, 120, 50, 25);

    this.muteBtnText = this.add
      .text(0, 0, Storage.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    muteBtnContainer.add([muteBg, this.muteBtnText]);
    muteBtnContainer.setSize(120, 50);
    muteBtnContainer.setInteractive({ useHandCursor: true });

    muteBtnContainer.on('pointerdown', () => {
      const isMuted = SoundManager.toggleMute();
      this.muteBtnText.setText(isMuted ? 'SOUND: OFF' : 'SOUND: ON');
      SoundManager.playClick();
    });

    // CREDITS Button
    const creditsBtnContainer = this.add.container(width / 2 + 80, 480).setDepth(10);
    const credBg = this.add.graphics();
    credBg.fillStyle(0x7b1fa2, 1);
    credBg.fillRoundedRect(-60, -25, 120, 50, 25);
    credBg.lineStyle(3, 0xffffff, 1);
    credBg.strokeRoundedRect(-60, -25, 120, 50, 25);

    const credText = this.add
      .text(0, 0, 'CREDITS', {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    creditsBtnContainer.add([credBg, credText]);
    creditsBtnContainer.setSize(120, 50);
    creditsBtnContainer.setInteractive({ useHandCursor: true });

    creditsBtnContainer.on('pointerdown', () => {
      SoundManager.playClick();
      this.showCreditsModal();
    });
  }

  public update(): void {
    // Parallax background movement
    if (this.bgHillsBack) this.bgHillsBack.tilePositionX += 0.2;
    if (this.bgHillsFront) this.bgHillsFront.tilePositionX += 0.5;
  }

  private showCreditsModal(): void {
    if (this.creditsContainer) return;

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    this.creditsContainer = this.add.container(0, 0).setDepth(100);

    // Dim background overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(0, 0, width, height);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains);

    // Card frame
    const card = this.add.graphics();
    card.fillStyle(0x1a1a2e, 1);
    card.fillRoundedRect(width / 2 - 240, height / 2 - 180, 480, 360, 20);
    card.lineStyle(4, 0xffca28, 1);
    card.strokeRoundedRect(width / 2 - 240, height / 2 - 180, 480, 360, 20);

    const title = this.add
      .text(width / 2, height / 2 - 130, 'CREDITS', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '32px',
        color: '#ffca28',
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(
        width / 2,
        height / 2 - 20,
        'HAPPY BIRDS\n\nBuilt with Phaser 3 & Matter.js\nProcedural Canvas Textures\nWeb Audio Sound Synthesis\n\nThanks for Playing!',
        {
          fontFamily: 'sans-serif',
          fontSize: '18px',
          color: '#ffffff',
          align: 'center',
          lineSpacing: 10,
        }
      )
      .setOrigin(0.5);

    // Close button
    const closeBtn = this.add
      .text(width / 2, height / 2 + 130, 'CLOSE', {
        fontFamily: '"Arial Rounded MT Bold", sans-serif',
        fontSize: '22px',
        color: '#e53935',
        backgroundColor: '#ffffff',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    closeBtn.on('pointerdown', () => {
      SoundManager.playClick();
      if (this.creditsContainer) {
        this.creditsContainer.destroy();
        this.creditsContainer = null;
      }
    });

    this.creditsContainer.add([overlay, card, title, desc, closeBtn]);
  }
}
