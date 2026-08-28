import Phaser from 'phaser';
import { IDestructible } from '../physics/DamageSystem';
import { spawnScorePopup } from './Block';

interface DestructionReward {
  points: number;
  x: number;
  y: number;
}

export type PigType = 'small' | 'medium' | 'helmet';

export interface PigConfig {
  radius?: number;
  density?: number;
  friction?: number;
  restitution?: number;
}

export class Pig extends Phaser.Physics.Matter.Image implements IDestructible {
  public pigType: PigType;
  public hp: number;
  public maxHp: number;
  public scoreValue: number;

  private isBruised: boolean = false;
  private pigRadius: number;
  private destructionX: number;
  private destructionY: number;
  private destructionRewardClaimed: boolean = false;

  constructor(
    world: Phaser.Physics.Matter.World,
    x: number,
    y: number,
    pigType: PigType = 'small',
    config: PigConfig = {}
  ) {
    ensurePigTextures(world.scene);

    const stats: Record<PigType, { hp: number; score: number; defaultRadius: number }> = {
      small: { hp: 50, score: 1000, defaultRadius: 16 },
      medium: { hp: 100, score: 3000, defaultRadius: 22 },
      helmet: { hp: 200, score: 5000, defaultRadius: 26 }
    };

    const pigStats = stats[pigType];
    const radius = config.radius ?? pigStats.defaultRadius;

    super(world, x, y, `pig_${pigType}`);

    this.pigType = pigType;
    this.hp = pigStats.hp;
    this.maxHp = pigStats.hp;
    this.scoreValue = pigStats.score;
    this.pigRadius = radius;
    this.destructionX = x;
    this.destructionY = y;

    this.setDisplaySize(radius * 2, radius * 2);
    this.setCircle(radius, {
      friction: config.friction ?? 0.2,
      restitution: config.restitution ?? 0.3,
      density: config.density ?? 0.003
    });

    world.scene.add.existing(this);
    (this.body as any).gameObject = this;
  }

  /**
   * Returns the score and preserved world position once, without relying on a
   * Matter body that may already have been removed by Phaser's destroy().
   */
  public claimDestructionReward(): DestructionReward | null {
    if (this.destructionRewardClaimed) return null;

    this.captureDestructionPosition();
    this.destructionRewardClaimed = true;

    return {
      points: this.scoreValue,
      x: this.destructionX,
      y: this.destructionY
    };
  }

  private captureDestructionPosition(): void {
    const body = this.body as MatterJS.BodyType | null;
    if (!body?.position) return;

    this.destructionX = body.position.x;
    this.destructionY = body.position.y;
  }

  /**
   * Applies damage to pig, updates bruise visuals, and handles defeat score popups.
   */
  public takeDamage(amount: number, sourceX?: number, sourceY?: number): void {
    if (this.hp <= 0) return;

    this.hp -= amount;

    // Spawn green star / smoke hit particles
    this.spawnHitParticles(sourceX ?? this.x, sourceY ?? this.y);

    if (this.hp <= 0) {
      this.defeatPig();
    } else {
      this.updateDamageVisuals();
    }
  }

  /**
   * Updates visual state when HP drops below 50%.
   */
  private updateDamageVisuals(): void {
    const healthRatio = this.hp / this.maxHp;

    if (healthRatio <= 0.5 && !this.isBruised) {
      this.isBruised = true;
      // Apply bruised tint shift
      this.setTint(0x76d7c4);

      // Squish animation on hit
      this.scene.tweens.add({
        targets: this,
        scaleX: (this.pigRadius * 2.2) / this.width,
        scaleY: (this.pigRadius * 1.8) / this.height,
        yoyo: true,
        duration: 100
      });
    }
  }

  private defeatPig(): void {
    // Spawn green smoke explosion particle burst
    this.spawnDefeatParticles();

    this.destroy();
  }

  private spawnHitParticles(sourceX: number, sourceY: number): void {
    for (let i = 0; i < 6; i++) {
      const star = this.scene.add.graphics();
      star.fillStyle(0x2ecc71, 0.9);
      star.fillCircle(0, 0, Phaser.Math.Between(3, 6));
      star.setPosition(this.x, this.y);

      const angle = Math.atan2(this.y - sourceY, this.x - sourceX) + (Math.random() - 0.5);
      const dist = Phaser.Math.Between(15, 45);

      this.scene.tweens.add({
        targets: star,
        x: this.x + Math.cos(angle) * dist,
        y: this.y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 350,
        onComplete: () => star.destroy()
      });
    }
  }

  private spawnDefeatParticles(): void {
    const colors = [0x2ecc71, 0x27ae60, 0xa9dfbf, 0xf1c40f];

    for (let i = 0; i < 18; i++) {
      const p = this.scene.add.graphics();
      const color = Phaser.Utils.Array.GetRandom(colors);
      p.fillStyle(color, 0.9);
      p.fillCircle(0, 0, Phaser.Math.Between(4, 9));
      p.setPosition(this.x, this.y);

      const angle = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = Phaser.Math.Between(30, 90);

      this.scene.tweens.add({
        targets: p,
        x: this.x + Math.cos(angle) * speed,
        y: this.y + Math.sin(angle) * speed,
        alpha: 0,
        scaleX: 0.1,
        scaleY: 0.1,
        duration: Phaser.Math.Between(450, 750),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy()
      });
    }
  }

  public destroy(fromScene?: boolean): void {
    this.captureDestructionPosition();
    super.destroy(fromScene);
  }
}

export function ensurePigTextures(scene: Phaser.Scene): void {
  if (!scene || !scene.textures) return;

  // Small Pig
  if (!scene.textures.exists('pig_small')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x2ecc71, 1);
    g.fillCircle(16, 16, 16);
    // Ears
    g.fillCircle(6, 6, 5);
    g.fillCircle(26, 6, 5);
    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(10, 12, 4);
    g.fillCircle(22, 12, 4);
    g.fillStyle(0x000000, 1);
    g.fillCircle(11, 12, 2);
    g.fillCircle(21, 12, 2);
    // Snout
    g.fillStyle(0x27ae60, 1);
    g.fillEllipse(16, 20, 7, 5);
    g.fillStyle(0x1e8449, 1);
    g.fillCircle(14, 20, 1.5);
    g.fillCircle(18, 20, 1.5);
    g.generateTexture('pig_small', 32, 32);
    g.destroy();
  }

  // Medium Pig
  if (!scene.textures.exists('pig_medium')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x27ae60, 1);
    g.fillCircle(22, 22, 22);
    // Ears
    g.fillCircle(8, 8, 7);
    g.fillCircle(36, 8, 7);
    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(14, 16, 5);
    g.fillCircle(30, 16, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(15, 16, 2.5);
    g.fillCircle(29, 16, 2.5);
    // Snout
    g.fillStyle(0x1e8449, 1);
    g.fillEllipse(22, 27, 10, 7);
    g.fillStyle(0x145a32, 1);
    g.fillCircle(19, 27, 2);
    g.fillCircle(25, 27, 2);
    g.generateTexture('pig_medium', 44, 44);
    g.destroy();
  }

  // Helmet Pig
  if (!scene.textures.exists('pig_helmet')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    // Helmet
    g.fillStyle(0xf1c40f, 1);
    g.fillCircle(26, 26, 26);
    g.fillStyle(0xd4ac0d, 1);
    g.fillRect(4, 20, 44, 6);

    // Pig face below helmet
    g.fillStyle(0x2ecc71, 1);
    g.fillCircle(26, 28, 20);
    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(18, 24, 5);
    g.fillCircle(34, 24, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(19, 24, 2.5);
    g.fillCircle(33, 24, 2.5);
    // Snout
    g.fillStyle(0x27ae60, 1);
    g.fillEllipse(26, 33, 9, 6);
    g.fillStyle(0x145a32, 1);
    g.fillCircle(23, 33, 2);
    g.fillCircle(29, 33, 2);
    g.generateTexture('pig_helmet', 52, 52);
    g.destroy();
  }
}
