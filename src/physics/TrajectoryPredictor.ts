import Phaser from 'phaser';

export interface TrajectoryConfig {
  numPoints?: number;
  timeStep?: number;
  dotRadius?: number;
  dotColor?: number;
  retainedColor?: number;
}

export class TrajectoryPredictor {
  private scene: Phaser.Scene;
  private previewGraphics: Phaser.GameObjects.Graphics;
  private retainedGraphics: Phaser.GameObjects.Graphics;
  private numPoints: number;
  private timeStep: number;
  private dotRadius: number;
  private dotColor: number;
  private retainedColor: number;
  private currentTrailPoints: Phaser.Math.Vector2[] = [];

  constructor(scene: Phaser.Scene, config: TrajectoryConfig = {}) {
    this.scene = scene;
    this.numPoints = config.numPoints ?? 32;
    this.timeStep = config.timeStep ?? 0.8;
    this.dotRadius = config.dotRadius ?? 3.5;
    this.dotColor = config.dotColor ?? 0xffffff;
    this.retainedColor = config.retainedColor ?? 0xffaa00;

    this.retainedGraphics = scene.add.graphics();
    this.retainedGraphics.setDepth(5);

    this.previewGraphics = scene.add.graphics();
    this.previewGraphics.setDepth(10);
  }

  /**
   * Calculates ballistic trajectory points based on launch velocity and gravity.
   */
  public static calculateTrajectoryPoints(
    origin: Phaser.Math.Vector2,
    pullVector: Phaser.Math.Vector2,
    launchMultiplier: number,
    gravity: Phaser.Math.Vector2,
    numPoints: number = 32,
    timeStep: number = 0.8
  ): Phaser.Math.Vector2[] {
    const points: Phaser.Math.Vector2[] = [];

    // Launch velocity is opposite of pull vector scaled by launch multiplier
    const vx = -pullVector.x * launchMultiplier;
    const vy = -pullVector.y * launchMultiplier;

    for (let i = 0; i < numPoints; i++) {
      const t = i * timeStep;
      // Kinematic equation: position = origin + v*t + 0.5*g*t^2
      const px = origin.x + vx * t + 0.5 * gravity.x * t * t;
      const py = origin.y + vy * t + 0.5 * gravity.y * t * t;
      points.push(new Phaser.Math.Vector2(px, py));
    }

    return points;
  }

  /**
   * Updates and draws the predicted arc preview during slingshot dragging.
   */
  public drawPreview(
    origin: Phaser.Math.Vector2,
    pullVector: Phaser.Math.Vector2,
    launchMultiplier: number,
    customGravity?: Phaser.Math.Vector2
  ): Phaser.Math.Vector2[] {
    this.previewGraphics.clear();

    const gravity = customGravity || this.getEngineGravity();
    this.currentTrailPoints = TrajectoryPredictor.calculateTrajectoryPoints(
      origin,
      pullVector,
      launchMultiplier,
      gravity,
      this.numPoints,
      this.timeStep
    );

    // Draw dots along predicted path
    for (let i = 0; i < this.currentTrailPoints.length; i++) {
      const pt = this.currentTrailPoints[i];
      // Scale radius down slightly towards end of path
      const progress = i / this.currentTrailPoints.length;
      const currentRadius = Math.max(1.5, this.dotRadius * (1 - progress * 0.4));
      const alpha = 1.0 - progress * 0.5;

      this.previewGraphics.fillStyle(this.dotColor, alpha);
      this.previewGraphics.fillCircle(pt.x, pt.y, currentRadius);

      // Inner glow
      this.previewGraphics.fillStyle(0xffffa0, alpha * 0.7);
      this.previewGraphics.fillCircle(pt.x, pt.y, currentRadius * 0.5);
    }

    return this.currentTrailPoints;
  }

  /**
   * Clears active preview trajectory dots.
   */
  public clearPreview(): void {
    this.previewGraphics.clear();
  }

  /**
   * Retains and renders the previous shot trajectory trail.
   */
  public retainLastTrail(trailPoints?: Phaser.Math.Vector2[]): void {
    const pointsToDraw = trailPoints || this.currentTrailPoints;
    if (!pointsToDraw || pointsToDraw.length === 0) return;

    this.retainedGraphics.clear();

    for (let i = 0; i < pointsToDraw.length; i += 2) {
      const pt = pointsToDraw[i];
      const progress = i / pointsToDraw.length;
      const currentRadius = Math.max(1.0, (this.dotRadius - 1) * (1 - progress * 0.3));

      this.retainedGraphics.fillStyle(this.retainedColor, 0.45);
      this.retainedGraphics.fillCircle(pt.x, pt.y, currentRadius);
    }
  }

  /**
   * Clears retained previous shot trail.
   */
  public clearRetainedTrail(): void {
    this.retainedGraphics.clear();
  }

  /**
   * Helper to retrieve scene Matter physics gravity vector.
   */
  private getEngineGravity(): Phaser.Math.Vector2 {
    if (this.scene.matter && this.scene.matter.world && this.scene.matter.world.engine) {
      const g = (this.scene.matter.world.engine as any).gravity || { x: 0, y: 1, scale: 0.001 };
      const scale = g.scale || 0.001;
      // Convert matter gravity scale to frame acceleration approx
      return new Phaser.Math.Vector2(g.x * scale * 1000 * 0.5, g.y * scale * 1000 * 0.5);
    }
    // Default fallback 2D arcade-style gravity for trajectory calculation
    return new Phaser.Math.Vector2(0, 0.45);
  }

  public destroy(): void {
    this.previewGraphics.destroy();
    this.retainedGraphics.destroy();
  }
}
