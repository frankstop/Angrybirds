import Phaser from 'phaser';
import Matter from 'matter-js';

export interface IDestructible {
  hp: number;
  maxHp: number;
  isTNT?: boolean;
  isExploded?: boolean;
  takeDamage(amount: number, sourceX?: number, sourceY?: number): void;
}

export interface IBirdImpact {
  onImpact(otherBody: MatterJS.BodyType, relativeVelocity: number): void;
}

export class DamageSystem {
  private static listenerAttachedScenes = new WeakSet<Phaser.Scene>();

  /**
   * Calculates kinetic energy / impact damage from relative velocity and mass.
   * Formula: damage = relativeVelocity * mass * factor
   */
  public static calculateImpactDamage(relativeVelocity: number, mass: number, factor: number = 1.0): number {
    if (relativeVelocity < 1.0) return 0;
    return Math.round(relativeVelocity * mass * factor);
  }

  /**
   * Solves radial blast force for TNT and Bomb explosions, creating shockwave forces
   * and applying falloff damage to surrounding bodies.
   */
  public static applyExplosionForce(
    scene: Phaser.Scene,
    x: number,
    y: number,
    radius: number = 150,
    forceMultiplier: number = 15
  ): void {
    if (!scene || !scene.matter || !scene.matter.world) return;

    // 1. Visual FX - Shockwave ring
    const shockwave = scene.add.graphics();
    shockwave.lineStyle(4, 0xffaa00, 1.0);
    shockwave.strokeCircle(x, y, 10);
    shockwave.fillStyle(0xff4400, 0.4);
    shockwave.fillCircle(x, y, 10);

    scene.tweens.add({
      targets: shockwave,
      alpha: 0,
      scaleX: radius / 10,
      scaleY: radius / 10,
      duration: 350,
      ease: 'Quad.easeOut',
      onComplete: () => shockwave.destroy()
    });

    // Camera shake
    if (scene.cameras && scene.cameras.main) {
      scene.cameras.main.shake(250, 0.015);
    }

    // Spawn explosion particle burst graphics
    DamageSystem.spawnExplosionParticles(scene, x, y, radius);

    // 2. Physical blast forces & damage
    const bodies = scene.matter.world.getAllBodies();

    for (const body of bodies) {
      if (!body || body.isStatic) continue;

      const bodyX = body.position.x;
      const bodyY = body.position.y;
      const dx = bodyX - x;
      const dy = bodyY - y;
      const distance = Math.hypot(dx, dy);

      if (distance > radius || distance === 0) continue;

      // Normalize direction vector
      const dirX = dx / distance;
      const dirY = dy / distance;

      // Linear falloff ratio (1 at center, 0 at outer edge)
      const falloff = 1 - distance / radius;

      // Apply radial force
      const impulseMag = falloff * forceMultiplier * 0.4;
      Matter.Body.applyForce(body as any, body.position, {
        x: dirX * impulseMag,
        y: dirY * impulseMag
      });

      // Apply explosion damage to destructible objects
      const gameObject = (body as any).gameObject as IDestructible | null;
      if (gameObject && typeof gameObject.takeDamage === 'function') {
        const explosionDamage = Math.round(falloff * forceMultiplier * 18);
        if (explosionDamage > 0) {
          gameObject.takeDamage(explosionDamage, x, y);
        }
      }
    }
  }

  /**
   * Sets up collision start listener on the Phaser scene's Matter world.
   */
  public static setupCollisionListener(scene: Phaser.Scene): void {
    if (this.listenerAttachedScenes.has(scene)) return;
    this.listenerAttachedScenes.add(scene);

    scene.matter.world.on('collisionstart', (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
      for (const pair of event.pairs) {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        if (!bodyA || !bodyB) continue;

        // Calculate relative velocity
        const vxRel = bodyA.velocity.x - bodyB.velocity.x;
        const vyRel = bodyA.velocity.y - bodyB.velocity.y;
        const relVel = Math.hypot(vxRel, vyRel);

        // Ignore minor contacts below threshold
        if (relVel < 1.2) continue;

        const objA = (bodyA as any).gameObject;
        const objB = (bodyB as any).gameObject;

        // Calculate kinetic damage
        const damageToA = DamageSystem.calculateImpactDamage(relVel, bodyB.mass, 1.2);
        const damageToB = DamageSystem.calculateImpactDamage(relVel, bodyA.mass, 1.2);

        // Apply damage to object A
        if (objA && typeof (objA as IDestructible).takeDamage === 'function') {
          (objA as IDestructible).takeDamage(damageToA, bodyB.position.x, bodyB.position.y);
          // Check for TNT direct hit / high impact (> 150 damage)
          if ((objA as IDestructible).isTNT && (damageToA >= 150 || (objA as IDestructible).hp <= 0)) {
            if (!(objA as IDestructible).isExploded) {
              (objA as IDestructible).isExploded = true;
              DamageSystem.applyExplosionForce(scene, bodyA.position.x, bodyA.position.y, 160, 16);
            }
          }
        }

        // Apply damage to object B
        if (objB && typeof (objB as IDestructible).takeDamage === 'function') {
          (objB as IDestructible).takeDamage(damageToB, bodyA.position.x, bodyA.position.y);
          // Check for TNT direct hit / high impact (> 150 damage)
          if ((objB as IDestructible).isTNT && (damageToB >= 150 || (objB as IDestructible).hp <= 0)) {
            if (!(objB as IDestructible).isExploded) {
              (objB as IDestructible).isExploded = true;
              DamageSystem.applyExplosionForce(scene, bodyB.position.x, bodyB.position.y, 160, 16);
            }
          }
        }

        // Notify birds of impact
        if (objA && typeof (objA as IBirdImpact).onImpact === 'function') {
          (objA as IBirdImpact).onImpact(bodyB, relVel);
        }
        if (objB && typeof (objB as IBirdImpact).onImpact === 'function') {
          (objB as IBirdImpact).onImpact(bodyA, relVel);
        }
      }
    });
  }

  private static spawnExplosionParticles(scene: Phaser.Scene, x: number, y: number, radius: number): void {
    const particleCount = 20;
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = Phaser.Math.Between(50, radius * 2);
      const color = Phaser.Utils.Array.GetRandom([0xff4400, 0xff8800, 0xffcc00, 0x555555]);

      const particle = scene.add.graphics();
      particle.fillStyle(color, 1);
      particle.fillCircle(0, 0, Phaser.Math.Between(4, 10));
      particle.setPosition(x, y);

      scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scaleX: 0.1,
        scaleY: 0.1,
        duration: Phaser.Math.Between(300, 600),
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }
}
