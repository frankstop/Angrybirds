import Phaser from 'phaser';
import Matter from 'matter-js';
import { IDestructible, DamageSystem } from '../physics/DamageSystem';

export type MaterialType = 'glass' | 'wood' | 'stone' | 'tnt' | 'boulder';

export interface BlockConfig {
  width?: number;
  height?: number;
  shape?: 'rectangle' | 'circle' | 'triangle';
  radius?: number;
  density?: number;
  friction?: number;
  restitution?: number;
}

export interface DestructionReward {
  points: number;
  x: number;
  y: number;
}

export class Block extends Phaser.Physics.Matter.Image implements IDestructible {
  public material: MaterialType;
  public hp: number;
  public maxHp: number;
  public scoreValue: number;
  public isTNT: boolean = false;
  public isExploded: boolean = false;

  private crackOverlay: Phaser.GameObjects.Graphics | null = null;
  private blockWidth: number;
  private blockHeight: number;
  private destructionX: number;
  private destructionY: number;
  private destructionRewardClaimed: boolean = false;

  constructor(
    world: Phaser.Physics.Matter.World,
    x: number,
    y: number,
    material: MaterialType = 'wood',
    config: BlockConfig = {}
  ) {
    ensureBlockTextures(world.scene);

    const textureKey = material === 'boulder' ? 'boulder' : `block_${material}`;
    const width = config.width ?? 60;
    const height = config.height ?? 30;

    const maxHpMap: Record<MaterialType, number> = {
      glass: 30,
      wood: 80,
      stone: 220,
      tnt: 30,
      boulder: 300
    };

    const hp = maxHpMap[material];

    super(world, x, y, textureKey);

    this.material = material;
    this.maxHp = hp;
    this.hp = hp;
    this.scoreValue = material === 'tnt' ? 500 : material === 'stone' ? 200 : material === 'wood' ? 100 : 50;
    this.isTNT = material === 'tnt';
    this.blockWidth = width;
    this.blockHeight = height;
    this.destructionX = x;
    this.destructionY = y;

    this.setDisplaySize(width, height);

    const bodyOptions = {
      friction: config.friction ?? 0.3,
      restitution: config.restitution ?? 0.1,
      density: config.density ?? (material === 'stone' ? 0.005 : material === 'wood' ? 0.002 : 0.001)
    };

    // setDisplaySize changes a Matter Game Object's scale and therefore also
    // scales its body. Replace that temporary body afterward so the physics
    // dimensions exactly match the level data instead of being scaled twice.
    if (config.shape === 'circle') {
      this.setCircle(config.radius ?? width / 2, bodyOptions);
    } else {
      this.setRectangle(width, height, bodyOptions);
    }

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
   * Applies damage to block and updates cracking visuals / handles destruction.
   */
  public takeDamage(amount: number, sourceX?: number, sourceY?: number): void {
    if (this.hp <= 0 || this.isExploded) return;

    this.hp -= amount;

    // Spawn hit debris particles
    this.spawnHitDebris(sourceX ?? this.x, sourceY ?? this.y, amount);

    // TNT exploding on high impact or zero HP
    if (this.isTNT && (amount >= 150 || this.hp <= 0)) {
      this.triggerTNTExplosion();
      return;
    }

    if (this.hp <= 0) {
      this.destroyBlock();
    } else {
      this.updateDamageVisuals();
    }
  }

  /**
   * Updates crack visual state based on remaining health percentage.
   */
  private updateDamageVisuals(): void {
    const healthRatio = this.hp / this.maxHp;

    if (healthRatio <= 0.33) {
      this.setTint(0x999999);
      this.drawCrackVisual(2);
    } else if (healthRatio <= 0.66) {
      this.setTint(0xcccccc);
      this.drawCrackVisual(1);
    }
  }

  private drawCrackVisual(stage: number): void {
    if (!this.crackOverlay) {
      this.crackOverlay = this.scene.add.graphics();
      this.crackOverlay.setDepth(this.depth + 1);
    }

    this.crackOverlay.clear();
    this.crackOverlay.lineStyle(2, 0x111111, 0.7);

    const w = this.blockWidth / 2;
    const h = this.blockHeight / 2;

    this.crackOverlay.setPosition(this.x, this.y);
    this.crackOverlay.setRotation(this.rotation);

    // Crack lines stage 1
    this.crackOverlay.beginPath();
    this.crackOverlay.moveTo(-w * 0.4, -h * 0.4);
    this.crackOverlay.lineTo(0, 0);
    this.crackOverlay.lineTo(w * 0.3, h * 0.2);
    this.crackOverlay.strokePath();

    if (stage >= 2) {
      // Crack lines stage 2
      this.crackOverlay.beginPath();
      this.crackOverlay.moveTo(-w * 0.2, h * 0.5);
      this.crackOverlay.lineTo(w * 0.2, -h * 0.3);
      this.crackOverlay.lineTo(w * 0.5, -h * 0.5);
      this.crackOverlay.strokePath();
    }
  }

  private triggerTNTExplosion(): void {
    if (this.isExploded) return;
    this.isExploded = true;

    // Trigger radial blast
    DamageSystem.applyExplosionForce(this.scene, this.x, this.y, 160, 16);
    this.destroyBlock();
  }

  private destroyBlock(): void {
    // Spawn destruction particle burst
    this.spawnDestructionParticles();

    if (this.crackOverlay) {
      this.crackOverlay.destroy();
      this.crackOverlay = null;
    }

    this.destroy();
  }

  private spawnHitDebris(sourceX: number, sourceY: number, damage: number): void {
    const colorMap: Record<MaterialType, number[]> = {
      glass: [0xaed6f1, 0xd4efdf, 0xffffff],
      wood: [0xa04000, 0xd35400, 0xf39c12],
      stone: [0x7f8c8d, 0x95a5a6, 0xbdc3c7],
      tnt: [0xe74c3c, 0xc0392b, 0xf1c40f],
      boulder: [0x5d6d7e, 0x85929e, 0xaeb6bf]
    };

    const colors = colorMap[this.material];
    const particleCount = Math.min(10, Math.max(3, Math.floor(damage / 15)));

    for (let i = 0; i < particleCount; i++) {
      const p = this.scene.add.graphics();
      const color = Phaser.Utils.Array.GetRandom(colors);
      p.fillStyle(color, 0.9);
      p.fillRect(-3, -3, Phaser.Math.Between(4, 8), Phaser.Math.Between(4, 8));
      p.setPosition(this.x, this.y);

      const angle = Math.atan2(this.y - sourceY, this.x - sourceX) + (Math.random() - 0.5);
      const dist = Phaser.Math.Between(20, 60);

      this.scene.tweens.add({
        targets: p,
        x: this.x + Math.cos(angle) * dist,
        y: this.y + Math.sin(angle) * dist,
        rotation: Math.random() * 6,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: Phaser.Math.Between(300, 500),
        onComplete: () => p.destroy()
      });
    }
  }

  private spawnDestructionParticles(): void {
    const colorMap: Record<MaterialType, number[]> = {
      glass: [0x85c1e9, 0xd4efdf, 0xffffff],
      wood: [0x873600, 0xba4a00, 0xd35400],
      stone: [0x566573, 0x7f8c8d, 0xabb2b9],
      tnt: [0xe74c3c, 0xf1c40f, 0x2c3e50],
      boulder: [0x34495e, 0x5d6d7e, 0x85929e]
    };

    const colors = colorMap[this.material];
    for (let i = 0; i < 16; i++) {
      const p = this.scene.add.graphics();
      const color = Phaser.Utils.Array.GetRandom(colors);
      p.fillStyle(color, 1);
      p.fillRect(-4, -4, Phaser.Math.Between(6, 12), Phaser.Math.Between(6, 12));
      p.setPosition(this.x, this.y);

      const angle = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const speed = Phaser.Math.Between(40, 120);

      this.scene.tweens.add({
        targets: p,
        x: this.x + Math.cos(angle) * speed,
        y: this.y + Math.sin(angle) * speed,
        rotation: Math.random() * 10,
        alpha: 0,
        scaleX: 0.1,
        scaleY: 0.1,
        duration: Phaser.Math.Between(400, 700),
        onComplete: () => p.destroy()
      });
    }
  }

  public update(): void {
    if (this.crackOverlay && this.active) {
      this.crackOverlay.setPosition(this.x, this.y);
      this.crackOverlay.setRotation(this.rotation);
    }
  }

  public destroy(fromScene?: boolean): void {
    this.captureDestructionPosition();

    if (this.crackOverlay) {
      this.crackOverlay.destroy();
      this.crackOverlay = null;
    }
    super.destroy(fromScene);
  }
}

/**
 * Spawns floating score text animation.
 */
export function spawnScorePopup(scene: Phaser.Scene, x: number, y: number, points: number): void {
  const text = scene.add.text(x, y, `+${points}`, {
    fontSize: '22px',
    fontStyle: 'bold',
    color: '#ffeb3b',
    stroke: '#000000',
    strokeThickness: 5
  });
  text.setOrigin(0.5);
  text.setDepth(100);

  scene.tweens.add({
    targets: text,
    y: y - 45,
    alpha: 0,
    scaleX: 1.3,
    scaleY: 1.3,
    duration: 850,
    ease: 'Cubic.easeOut',
    onComplete: () => text.destroy()
  });
}

export function ensureBlockTextures(scene: Phaser.Scene): void {
  if (!scene || !scene.textures) return;

  // Wood Block
  if (!scene.textures.exists('block_wood')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xb06d3b, 1);
    g.fillRect(0, 0, 60, 30);
    g.lineStyle(2, 0x794622, 1);
    g.strokeRect(1, 1, 58, 28);
    g.beginPath();
    g.moveTo(5, 15);
    g.lineTo(55, 15);
    g.strokePath();
    g.generateTexture('block_wood', 60, 30);
    g.destroy();
  }

  // Glass Block
  if (!scene.textures.exists('block_glass')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xaed6f1, 0.7);
    g.fillRect(0, 0, 60, 30);
    g.lineStyle(2, 0x5dade2, 0.9);
    g.strokeRect(1, 1, 58, 28);
    g.lineStyle(1, 0xffffff, 0.8);
    g.beginPath();
    g.moveTo(10, 25);
    g.lineTo(25, 5);
    g.strokePath();
    g.generateTexture('block_glass', 60, 30);
    g.destroy();
  }

  // Stone Block
  if (!scene.textures.exists('block_stone')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x7f8c8d, 1);
    g.fillRect(0, 0, 60, 30);
    g.lineStyle(2, 0x424949, 1);
    g.strokeRect(1, 1, 58, 28);
    g.fillStyle(0x616a6b, 1);
    g.fillRect(5, 5, 8, 8);
    g.fillRect(42, 15, 10, 8);
    g.generateTexture('block_stone', 60, 30);
    g.destroy();
  }

  // TNT Block
  if (!scene.textures.exists('block_tnt')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xc0392b, 1);
    g.fillRect(0, 0, 60, 30);
    g.fillStyle(0xf1c40f, 1);
    g.fillRect(10, 6, 40, 18);
    g.generateTexture('block_tnt', 60, 30);
    g.destroy();
  }
}
