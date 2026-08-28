import Phaser from 'phaser';
import { Bird } from './Bird';
import { TrajectoryPredictor } from '../physics/TrajectoryPredictor';

export interface SlingshotConfig {
  maxPullDistance?: number;
  launchSpeedMultiplier?: number;
  restOffsetX?: number;
  restOffsetY?: number;
}

export class Slingshot {
  public scene: Phaser.Scene;
  public x: number;
  public y: number;

  public currentBird: Bird | null = null;
  public isDragging: boolean = false;
  public hitZone: Phaser.GameObjects.Zone;

  private restPosition: Phaser.Math.Vector2;
  private pouchPosition: Phaser.Math.Vector2;
  private leftFork: Phaser.Math.Vector2;
  private rightFork: Phaser.Math.Vector2;

  private maxPullDistance: number;
  private launchSpeedMultiplier: number;

  private bandGraphicsFront: Phaser.GameObjects.Graphics;
  private bandGraphicsBack: Phaser.GameObjects.Graphics;
  private frameSprite: Phaser.GameObjects.Graphics;
  public trajectoryPredictor: TrajectoryPredictor;

  private onPointerDown = (pointer: Phaser.Input.Pointer) => {
    this.tryStartDrag(pointer);
  };

  private onPointerMove = (pointer: Phaser.Input.Pointer) => {
    if (this.isDragging && this.currentBird && this.currentBird.birdState === 'ON_SLING') {
      this.updatePouchFromPointer(pointer.worldX, pointer.worldY);
    }
  };

  private onPointerUp = () => {
    if (this.isDragging) {
      this.releaseAndLaunch();
    }
  };

  constructor(scene: Phaser.Scene, x: number, y: number, config: SlingshotConfig = {}) {
    this.scene = scene;
    this.x = x;
    this.y = y;

    this.maxPullDistance = config.maxPullDistance ?? 80;
    this.launchSpeedMultiplier = config.launchSpeedMultiplier ?? 0.28;

    this.restPosition = new Phaser.Math.Vector2(x, y - 35);
    this.pouchPosition = this.restPosition.clone();
    this.leftFork = new Phaser.Math.Vector2(x - 15, y - 45);
    this.rightFork = new Phaser.Math.Vector2(x + 15, y - 45);

    // Dedicated interactive hit zone centered at slingshot rest position (x, y - 35) with size 120x120
    this.hitZone = scene.add.zone(this.restPosition.x, this.restPosition.y, 120, 120);
    this.hitZone.setInteractive({ useHandCursor: true, draggable: false });
    this.hitZone.setDepth(15);

    // 1. Back band graphics (rendered behind bird)
    this.bandGraphicsBack = scene.add.graphics();
    this.bandGraphicsBack.setDepth(2);

    // 2. Slingshot wooden fork structure
    this.frameSprite = scene.add.graphics();
    this.frameSprite.setDepth(3);
    this.drawSlingshotFrame();

    // 3. Front band graphics (rendered in front of bird)
    this.bandGraphicsFront = scene.add.graphics();
    this.bandGraphicsFront.setDepth(6);

    // 4. Trajectory predictor
    this.trajectoryPredictor = new TrajectoryPredictor(scene);

    // 5. Setup pointer input listeners
    this.setupInputListeners();
    this.drawRubberBands();
  }

  public update(): void {
    this.drawRubberBands();
  }

  /**
   * Loads a bird onto the slingshot pouch.
   */
  public loadBird(bird: Bird): void {
    this.currentBird = bird;
    bird.birdState = 'ON_SLING';
    bird.setStatic(true);
    bird.setPosition(this.restPosition.x, this.restPosition.y);
    bird.setRotation(0);
    bird.setVisible(true);
    bird.setAlpha(1);
    if (bird.body) {
      bird.setVelocity(0, 0);
      bird.setAngularVelocity(0);
    }
    this.pouchPosition.copy(this.restPosition);

    bird.setInteractive({ useHandCursor: true, draggable: false });
    bird.on('pointerdown', this.onPointerDown);
    bird.on('pointermove', this.onPointerMove);
    bird.on('pointerup', this.onPointerUp);
    bird.on('pointerupoutside', this.onPointerUp);
    bird.on('pointerover', () => {
      if (!this.isDragging && this.currentBird?.birdState === 'ON_SLING') {
        this.setCursorStyle('pointer');
      }
    });
    bird.on('pointerout', () => {
      if (!this.isDragging) {
        this.setCursorStyle('default');
      }
    });

    this.drawRubberBands();
  }

  /**
   * Returns the bird currently loaded on the pouch.
   */
  public getCurrentBird(): Bird | null {
    return this.currentBird;
  }

  /**
   * Mid-flight ability trigger for currently launched bird (or screen tap).
   */
  public triggerCurrentBirdAbility(): boolean {
    if (this.currentBird && this.currentBird.birdState === 'AIRBORNE') {
      return this.currentBird.activateAbility();
    }
    return false;
  }

  private setupInputListeners(): void {
    // Listen to pointerdown, pointermove, pointerup, and pointerupoutside on scene.input AND on the hit zone
    this.scene.input.on('pointerdown', this.onPointerDown);
    this.scene.input.on('pointermove', this.onPointerMove);
    this.scene.input.on('pointerup', this.onPointerUp);
    this.scene.input.on('pointerupoutside', this.onPointerUp);

    this.hitZone.on('pointerdown', this.onPointerDown);
    this.hitZone.on('pointermove', this.onPointerMove);
    this.hitZone.on('pointerup', this.onPointerUp);
    this.hitZone.on('pointerupoutside', this.onPointerUp);

    this.hitZone.on('pointerover', () => {
      if (!this.isDragging && this.currentBird && this.currentBird.birdState === 'ON_SLING') {
        this.setCursorStyle('pointer');
      }
    });

    this.hitZone.on('pointerout', () => {
      if (!this.isDragging) {
        this.setCursorStyle('default');
      }
    });
  }

  private setCursorStyle(style: string): void {
    if (this.scene.game && this.scene.game.canvas) {
      this.scene.game.canvas.style.cursor = style;
    }
  }

  private tryStartDrag(pointer: Phaser.Input.Pointer): void {
    if (this.isDragging) return;
    if (!this.currentBird || this.currentBird.birdState !== 'ON_SLING') return;

    // Allow starting drag whenever pointerdown is on the hit zone, on the bird, or within 85px radius of restPosition
    const dist = Phaser.Math.Distance.Between(pointer.worldX, pointer.worldY, this.restPosition.x, this.restPosition.y);
    if (dist <= 85) {
      this.isDragging = true;
      this.setCursorStyle('grabbing');
      this.updatePouchFromPointer(pointer.worldX, pointer.worldY);
    }
  }

  private updatePouchFromPointer(pointerX: number, pointerY: number): void {
    const dragVector = new Phaser.Math.Vector2(pointerX - this.restPosition.x, pointerY - this.restPosition.y);
    const distance = dragVector.length();

    if (distance > this.maxPullDistance) {
      dragVector.normalize().scale(this.maxPullDistance);
    }

    this.pouchPosition.set(this.restPosition.x + dragVector.x, this.restPosition.y + dragVector.y);

    // Position bird on pouch
    if (this.currentBird) {
      this.currentBird.setPosition(this.pouchPosition.x, this.pouchPosition.y);
      this.currentBird.setRotation(Math.atan2(dragVector.y, dragVector.x));
    }

    // Trajectory pull vector is relative to rest position
    const pullVector = new Phaser.Math.Vector2(this.pouchPosition.x - this.restPosition.x, this.pouchPosition.y - this.restPosition.y);

    // Draw trajectory dots preview
    this.trajectoryPredictor.drawPreview(this.restPosition, pullVector, this.launchSpeedMultiplier);

    // Render elastic rubber bands
    this.drawRubberBands();
  }

  private releaseAndLaunch(): void {
    if (!this.currentBird || !this.isDragging) return;

    this.isDragging = false;
    this.setCursorStyle('default');

    const pullVector = new Phaser.Math.Vector2(this.pouchPosition.x - this.restPosition.x, this.pouchPosition.y - this.restPosition.y);

    // Calculate launch impulse (opposite of pull vector)
    const launchVx = -pullVector.x * this.launchSpeedMultiplier;
    const launchVy = -pullVector.y * this.launchSpeedMultiplier;

    // Retain trail of this shot
    this.trajectoryPredictor.retainLastTrail();
    this.trajectoryPredictor.clearPreview();

    // Launch bird
    const birdToLaunch = this.currentBird;
    birdToLaunch.launch({ x: launchVx, y: launchVy });

    // Reset pouch position and rubber bands
    this.pouchPosition.copy(this.restPosition);
    this.drawRubberBands();
  }

  private drawSlingshotFrame(): void {
    this.frameSprite.clear();

    // Wooden base stem
    this.frameSprite.fillStyle(0x795548, 1);
    this.frameSprite.fillRect(this.x - 8, this.y - 10, 16, 50);

    // Left Y-fork arm
    this.frameSprite.beginPath();
    this.frameSprite.moveTo(this.x - 8, this.y - 10);
    this.frameSprite.lineTo(this.leftFork.x - 4, this.leftFork.y);
    this.frameSprite.lineTo(this.leftFork.x + 6, this.leftFork.y);
    this.frameSprite.lineTo(this.x, this.y - 5);
    this.frameSprite.closePath();
    this.frameSprite.fillPath();

    // Right Y-fork arm
    this.frameSprite.beginPath();
    this.frameSprite.moveTo(this.x + 8, this.y - 10);
    this.frameSprite.lineTo(this.rightFork.x + 4, this.rightFork.y);
    this.frameSprite.lineTo(this.rightFork.x - 6, this.rightFork.y);
    this.frameSprite.lineTo(this.x, this.y - 5);
    this.frameSprite.closePath();
    this.frameSprite.fillPath();

    // Fork tips
    this.frameSprite.fillStyle(0x4e342e, 1);
    this.frameSprite.fillCircle(this.leftFork.x, this.leftFork.y, 6);
    this.frameSprite.fillCircle(this.rightFork.x, this.rightFork.y, 6);
  }

  private drawRubberBands(): void {
    this.bandGraphicsBack.clear();
    this.bandGraphicsFront.clear();

    const bandColor = 0x3e2723; // Dark rubber brown
    const bandWidth = 5;

    // Back band (Right fork to pouch)
    this.bandGraphicsBack.lineStyle(bandWidth, bandColor, 1);
    this.bandGraphicsBack.beginPath();
    this.bandGraphicsBack.moveTo(this.rightFork.x, this.rightFork.y);
    this.bandGraphicsBack.lineTo(this.pouchPosition.x, this.pouchPosition.y);
    this.bandGraphicsBack.strokePath();

    // Pouch leather cup
    this.bandGraphicsFront.fillStyle(0x8d6e63, 1);
    this.bandGraphicsFront.fillRoundedRect(this.pouchPosition.x - 10, this.pouchPosition.y - 8, 20, 16, 4);

    // Front band (Left fork to pouch)
    this.bandGraphicsFront.lineStyle(bandWidth, bandColor, 1);
    this.bandGraphicsFront.beginPath();
    this.bandGraphicsFront.moveTo(this.leftFork.x, this.leftFork.y);
    this.bandGraphicsFront.lineTo(this.pouchPosition.x, this.pouchPosition.y);
    this.bandGraphicsFront.strokePath();
  }

  public destroy(): void {
    if (this.scene && this.scene.input) {
      this.scene.input.off('pointerdown', this.onPointerDown);
      this.scene.input.off('pointermove', this.onPointerMove);
      this.scene.input.off('pointerup', this.onPointerUp);
      this.scene.input.off('pointerupoutside', this.onPointerUp);
    }
    if (this.hitZone) {
      this.hitZone.destroy();
    }
    this.bandGraphicsFront.destroy();
    this.bandGraphicsBack.destroy();
    this.frameSprite.destroy();
    this.trajectoryPredictor.destroy();
  }
}
