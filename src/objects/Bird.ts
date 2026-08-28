import Phaser from 'phaser';
import Matter from 'matter-js';
import { DamageSystem, IBirdImpact } from '../physics/DamageSystem';

export type BirdState = 'IDLE_QUEUE' | 'ON_SLING' | 'AIRBORNE' | 'ABILITY_USED' | 'SETTLED';

export abstract class Bird extends Phaser.Physics.Matter.Image implements IBirdImpact {
  public birdState: BirdState = 'IDLE_QUEUE';
  public birdType: string = 'red';
  public hasUsedAbility: boolean = false;
  public isExploded: boolean = false;
  public fuseTimerEvent: Phaser.Time.TimerEvent | null = null;
  protected baseMass: number = 1.0;
  protected baseRadius: number = 16;
  private settledTimer: number = 0;

  constructor(
    world: Phaser.Physics.Matter.World,
    x: number,
    y: number,
    textureKey: string,
    radius: number = 16,
    mass: number = 1.0
  ) {

    super(world, x, y, textureKey, undefined, {
      shape: { type: 'circle', radius },
      friction: 0.05,
      frictionAir: 0.005,
      restitution: 0.45,
      density: 0.002
    });

    this.baseRadius = radius;
    this.baseMass = mass;
    this.setMass(mass);
    this.setDisplaySize(radius * 2, radius * 2);

    world.scene.add.existing(this);
    (this.body as any).gameObject = this;
    this.setSleepEvents(true, true);
  }

  /**
   * Launches the bird from slingshot with given impulse velocity vector.
   */
  public launch(velocity: Phaser.Math.Vector2 | { x: number; y: number }): void {
    this.birdState = 'AIRBORNE';
    if (this.body) {
      const b = this.body as any;
      b.isSleeping = false;
      Matter.Sleeping.set(b, false);
      this.setIgnoreGravity(false);
      this.setSensor(false);
      this.setStatic(false);
      this.setMass(this.baseMass);
      Matter.Body.setVelocity(b, { x: velocity.x, y: velocity.y });
      this.setVelocity(velocity.x, velocity.y);
      this.setAngularVelocity(0);
    }
  }

  /**
   * Mid-flight ability activation. Returns true if successfully activated.
   */
  public activateAbility(): boolean {
    if (this.birdState !== 'AIRBORNE' || this.hasUsedAbility || this.isExploded) {
      return false;
    }
    this.hasUsedAbility = true;
    this.birdState = 'ABILITY_USED';
    this.onAbilityActivated();
    return true;
  }

  /**
   * Subclass-specific ability implementation.
   */
  protected abstract onAbilityActivated(): void;

  /**
   * Called on impact collision with another body.
   */
  public onImpact(_otherBody: MatterJS.BodyType, _relativeVelocity: number): void {
    // Base bird impact handling
  }

  /**
   * Update loop checking settled status.
   */
  public update(_time: number, delta: number): void {
    if (this.birdState === 'AIRBORNE' || this.birdState === 'ABILITY_USED') {
      const vel = this.body ? Math.hypot(this.body.velocity.x, this.body.velocity.y) : 0;
      if (vel < 0.25) {
        this.settledTimer += delta;
        if (this.settledTimer > 1200) {
          this.birdState = 'SETTLED';
        }
      } else {
        this.settledTimer = 0;
      }
    }
  }

  public destroy(fromScene?: boolean): void {
    if (this.fuseTimerEvent) {
      this.fuseTimerEvent.remove();
      this.fuseTimerEvent = null;
    }
    super.destroy(fromScene);
  }
}

/* ========================================================================== */
/*                               RED BIRD                                     */
/* ========================================================================== */

export class RedBird extends Bird {
  constructor(world: Phaser.Physics.Matter.World, x: number, y: number) {
    ensureBirdTextures(world.scene);
    super(world, x, y, 'bird_red', 16, 1.0);
    this.birdType = 'red';
  }

  protected onAbilityActivated(): void {
    // Red bird squawks mid-flight without velocity modifications
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.2,
      scaleY: 1.2,
      yoyo: true,
      duration: 100
    });
  }
}

/* ========================================================================== */
/*                              BLUES BIRD                                    */
/* ========================================================================== */

export class BluesBird extends Bird {
  constructor(world: Phaser.Physics.Matter.World, x: number, y: number) {
    ensureBirdTextures(world.scene);
    super(world, x, y, 'bird_blues', 12, 0.6);
    this.birdType = 'blues';
  }

  protected onAbilityActivated(): void {
    if (!this.body) return;

    const currentVx = this.body.velocity.x;
    const currentVy = this.body.velocity.y;
    const speed = Math.hypot(currentVx, currentVy);
    const baseAngle = Math.atan2(currentVy, currentVx);

    const spreadAngles = [-15 * (Math.PI / 180), 0, 15 * (Math.PI / 180)];

    // Main bird takes spread index 1 (0 offset)
    const v0 = new Phaser.Math.Vector2(
      speed * Math.cos(baseAngle + spreadAngles[1]),
      speed * Math.sin(baseAngle + spreadAngles[1])
    );
    this.setVelocity(v0.x, v0.y);

    // Spawn 2 split sibling birds for -15° and +15°
    [spreadAngles[0], spreadAngles[2]].forEach((angleOffset) => {
      const splitBird = new BluesBird(this.world, this.x, this.y);
      splitBird.birdState = 'ABILITY_USED';
      splitBird.hasUsedAbility = true;

      const angle = baseAngle + angleOffset;
      splitBird.setVelocity(speed * Math.cos(angle), speed * Math.sin(angle));
    });

    // Particle flash for split effect
    this.spawnSplitParticles();
  }

  private spawnSplitParticles(): void {
    for (let i = 0; i < 12; i++) {
      const p = this.scene.add.graphics();
      p.fillStyle(0x3498db, 0.8);
      p.fillCircle(0, 0, 4);
      p.setPosition(this.x, this.y);

      const angle = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.Between(15, 40);

      this.scene.tweens.add({
        targets: p,
        x: this.x + Math.cos(angle) * dist,
        y: this.y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 300,
        onComplete: () => p.destroy()
      });
    }
  }
}

/* ========================================================================== */
/*                              CHUCK BIRD                                    */
/* ========================================================================== */

export class ChuckBird extends Bird {
  constructor(world: Phaser.Physics.Matter.World, x: number, y: number) {
    ensureBirdTextures(world.scene);
    super(world, x, y, 'bird_chuck', 15, 0.9);
    this.birdType = 'chuck';
  }

  protected onAbilityActivated(): void {
    if (!this.body) return;

    const currentVx = this.body.velocity.x;
    const currentVy = this.body.velocity.y;

    // 2.5x speed boost forward along velocity vector
    let boostVx = currentVx * 2.5;
    let boostVy = currentVy * 2.5;

    // Fallback if low velocity
    if (Math.hypot(currentVx, currentVy) < 1.0) {
      boostVx = 25;
      boostVy = -5;
    }

    this.setVelocity(boostVx, boostVy);

    // Speed streak visual effect
    this.spawnSpeedStreak();
  }

  private spawnSpeedStreak(): void {
    for (let i = 0; i < 8; i++) {
      const streak = this.scene.add.graphics();
      streak.fillStyle(0xf1c40f, 0.8);
      streak.fillTriangle(-15, -6, 15, 0, -15, 6);
      streak.setPosition(this.x - i * 8, this.y);
      streak.setRotation(this.rotation);

      this.scene.tweens.add({
        targets: streak,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 250 + i * 30,
        onComplete: () => streak.destroy()
      });
    }
  }
}

/* ========================================================================== */
/*                              BOMB BIRD                                     */
/* ========================================================================== */

export class BombBird extends Bird {
  constructor(world: Phaser.Physics.Matter.World, x: number, y: number) {
    ensureBirdTextures(world.scene);
    super(world, x, y, 'bird_bomb', 22, 2.0);
    this.birdType = 'bomb';
  }

  protected onAbilityActivated(): void {
    this.explode();
  }

  public onImpact(_otherBody: MatterJS.BodyType, _relativeVelocity: number): void {
    if (this.isExploded || this.fuseTimerEvent) return;

    // 2.0 second fuse timer after first impact
    this.setTint(0xff6666);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.2,
      scaleY: 1.2,
      yoyo: true,
      repeat: 3,
      duration: 250
    });

    this.fuseTimerEvent = this.scene.time.delayedCall(2000, () => {
      if (!this.isExploded) {
        this.explode();
      }
    });
  }

  public explode(): void {
    if (this.isExploded) return;
    this.isExploded = true;

    if (this.fuseTimerEvent) {
      this.fuseTimerEvent.remove();
      this.fuseTimerEvent = null;
    }

    DamageSystem.applyExplosionForce(this.scene, this.x, this.y, 160, 16);
    this.destroy();
  }
}

/* ========================================================================== */
/*                             MATILDA BIRD                                   */
/* ========================================================================== */

export class MatildaBird extends Bird {
  constructor(world: Phaser.Physics.Matter.World, x: number, y: number) {
    ensureBirdTextures(world.scene);
    super(world, x, y, 'bird_matilda', 18, 1.4);
    this.birdType = 'matilda';
  }

  protected onAbilityActivated(): void {
    if (!this.body) return;

    // 1. Spawn explosive egg projectile downward with impulse
    const egg = new EggProjectile(this.world, this.x, this.y + 20);
    egg.setVelocity(0, 14);

    // 2. Recoil bird body up and forward (+8x, -10y)
    this.setVelocity(this.body.velocity.x + 8, -10);

    // Recoil puff effect
    this.spawnEggDropPuff();
  }

  private spawnEggDropPuff(): void {
    const puff = this.scene.add.graphics();
    puff.fillStyle(0xffffff, 0.9);
    puff.fillCircle(0, 0, 16);
    puff.setPosition(this.x, this.y + 15);

    this.scene.tweens.add({
      targets: puff,
      scaleX: 2.0,
      scaleY: 2.0,
      alpha: 0,
      duration: 350,
      onComplete: () => puff.destroy()
    });
  }
}

/* ========================================================================== */
/*                            EGG PROJECTILE                                  */
/* ========================================================================== */

export class EggProjectile extends Phaser.Physics.Matter.Image {
  private exploded: boolean = false;

  constructor(world: Phaser.Physics.Matter.World, x: number, y: number) {
    ensureBirdTextures(world.scene);
    super(world, x, y, 'egg_matilda', undefined, {
      shape: { type: 'circle', radius: 10 },
      friction: 0.05,
      restitution: 0.2,
      density: 0.003
    });

    this.setDisplaySize(20, 24);
    world.scene.add.existing(this);
    (this.body as any).gameObject = this;

    // Register impact handler
    world.scene.matter.world.once('collisionstart', (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
      for (const pair of event.pairs) {
        if (pair.bodyA === this.body || pair.bodyB === this.body) {
          this.explode();
          break;
        }
      }
    });
  }

  public explode(): void {
    if (this.exploded) return;
    this.exploded = true;

    DamageSystem.applyExplosionForce(this.scene, this.x, this.y, 130, 14);
    this.destroy();
  }
}

/* ========================================================================== */
/*                          PROCEDURAL TEXTURE HELPER                         */
/* ========================================================================== */

export function ensureBirdTextures(scene: Phaser.Scene): void {
  if (!scene || !scene.textures) return;

  // Red Bird
  if (!scene.textures.exists('bird_red')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xe74c3c, 1);
    g.fillCircle(16, 16, 16);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(20, 11, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(21, 11, 2);
    g.fillStyle(0xf39c12, 1);
    g.fillTriangle(24, 15, 32, 19, 24, 23);
    g.generateTexture('bird_red', 32, 32);
    g.destroy();
  }

  // Blues Bird
  if (!scene.textures.exists('bird_blues')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x3498db, 1);
    g.fillCircle(12, 12, 12);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(15, 9, 4);
    g.fillStyle(0x000000, 1);
    g.fillCircle(16, 9, 2);
    g.fillStyle(0xf1c40f, 1);
    g.fillTriangle(18, 12, 24, 15, 18, 18);
    g.generateTexture('bird_blues', 24, 24);
    g.destroy();
  }

  // Chuck Bird
  if (!scene.textures.exists('bird_chuck')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xf1c40f, 1);
    g.fillTriangle(30, 15, 2, 2, 2, 28);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(18, 10, 4);
    g.fillStyle(0x000000, 1);
    g.fillCircle(19, 10, 2);
    g.fillStyle(0xe67e22, 1);
    g.fillTriangle(22, 13, 30, 16, 22, 19);
    g.generateTexture('bird_chuck', 30, 30);
    g.destroy();
  }

  // Bomb Bird
  if (!scene.textures.exists('bird_bomb')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x2c3e50, 1);
    g.fillCircle(22, 22, 22);
    g.fillStyle(0xe74c3c, 1);
    g.fillCircle(22, 6, 4); // Fuse tip
    g.fillStyle(0xffffff, 1);
    g.fillCircle(28, 18, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(29, 18, 2);
    g.fillStyle(0xf39c12, 1);
    g.fillTriangle(33, 22, 42, 25, 33, 28);
    g.generateTexture('bird_bomb', 44, 44);
    g.destroy();
  }

  // Matilda Bird
  if (!scene.textures.exists('bird_matilda')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xecf0f1, 1);
    g.fillCircle(18, 18, 18);
    g.fillStyle(0xff7979, 1);
    g.fillCircle(10, 18, 5); // Cheek
    g.fillStyle(0x2c3e50, 1);
    g.fillCircle(24, 14, 3); // Eye
    g.fillStyle(0xf1c40f, 1);
    g.fillTriangle(26, 18, 36, 22, 26, 26);
    g.generateTexture('bird_matilda', 36, 36);
    g.destroy();
  }

  // Egg Matilda
  if (!scene.textures.exists('egg_matilda')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(10, 12, 10, 12);
    g.fillStyle(0xf1c40f, 1);
    g.fillCircle(10, 12, 4);
    g.generateTexture('egg_matilda', 20, 24);
    g.destroy();
  }
}

export function createBird(world: Phaser.Physics.Matter.World, type: string, x: number, y: number): Bird {
  switch (type.toLowerCase()) {
    case 'blue':
    case 'blues':
      return new BluesBird(world, x, y);
    case 'chuck':
    case 'yellow':
      return new ChuckBird(world, x, y);
    case 'bomb':
    case 'black':
      return new BombBird(world, x, y);
    case 'matilda':
    case 'white':
      return new MatildaBird(world, x, y);
    case 'red':
    default:
      return new RedBird(world, x, y);
  }
}

