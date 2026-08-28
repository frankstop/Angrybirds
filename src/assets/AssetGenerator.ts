import Phaser from 'phaser';

/**
 * AssetGenerator
 * Procedural HTML5 Canvas texture generator for Happy Birds (Phaser 4 / Phaser 3).
 * Generates crisp, high-resolution vector-style graphics dynamically into Phaser's TextureManager.
 */
export class AssetGenerator {
  /**
   * Main entry point to generate all required game textures into the Phaser scene.
   */
  public static generateAll(scene: Phaser.Scene): void {
    // Birds & Projectiles
    this.generateBirdRed(scene);
    this.generateBirdBlue(scene);
    this.generateBirdChuck(scene);
    this.generateBirdBomb(scene);
    this.generateBirdMatilda(scene);
    this.generateEgg(scene);

    // Pigs
    this.generatePigSmall(scene);
    this.generatePigMedium(scene);
    this.generatePigHelmet(scene);
    this.generatePigKing(scene);

    // Materials / Destructibles
    this.generateBlockGlass(scene);
    this.generateBlockWood(scene);
    this.generateBlockStone(scene);
    this.generateBlockTNT(scene);
    this.generateBoulder(scene);

    // Slingshot
    this.generateSlingshotBase(scene);
    this.generateSlingshotBack(scene);

    // Particles
    this.generateParticles(scene);

    // UI Elements
    this.generateUIButtons(scene);
    this.generateUIStars(scene);
    this.generateUILock(scene);
    this.generateUIPanel(scene);
    this.generateUILogo(scene);

    // Parallax Backgrounds & Ground
    this.generateBackgroundSky(scene);
    this.generateBackgroundHillsBack(scene);
    this.generateBackgroundHillsFront(scene);
    this.generateGround(scene);
  }

  private static createCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D rendering context from canvas');
    }
    return { canvas, ctx };
  }

  private static addCanvasTexture(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): void {
    if (scene.textures.exists(key)) {
      scene.textures.remove(key);
    }
    scene.textures.addCanvas(key, canvas);
  }

  // ==========================================
  // BIRDS
  // ==========================================

  private static generateBirdRed(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(48, 48);
    const cx = 24;
    const cy = 26;
    const r = 20;

    // Tail Feathers
    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.moveTo(cx - r + 2, cy - 6);
    ctx.lineTo(cx - r - 8, cy - 12);
    ctx.lineTo(cx - r - 6, cy - 2);
    ctx.lineTo(cx - r - 9, cy + 4);
    ctx.lineTo(cx - r + 2, cy + 2);
    ctx.closePath();
    ctx.fill();

    // Body Gradient
    const bodyGrad = ctx.createRadialGradient(cx - 5, cy - 5, 3, cx, cy, r);
    bodyGrad.addColorStop(0, '#ff4d4d');
    bodyGrad.addColorStop(0.7, '#e60000');
    bodyGrad.addColorStop(1, '#990000');

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#660000';
    ctx.stroke();

    // Head Crest Tufts
    ctx.fillStyle = '#e60000';
    ctx.strokeStyle = '#660000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 4, cy - r + 2, 5, 0, Math.PI * 2);
    ctx.arc(cx + 3, cy - r - 1, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly (Beige)
    ctx.fillStyle = '#f7dfb9';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const drawEye = (ex: number, ey: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#333333';
      ctx.stroke();

      // Pupil looking right/excited
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(ex + 1.5, ey - 0.5, 3, 0, Math.PI * 2);
      ctx.fill();

      // Shine
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2.5, ey - 1.5, 1, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(cx - 6, cy - 4);
    drawEye(cx + 6, cy - 4);

    // Cheerful Angled Eyebrows
    ctx.fillStyle = '#4a0d0d';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 12);
    ctx.lineTo(cx - 1, cy - 8);
    ctx.lineTo(cx - 1, cy - 5);
    ctx.lineTo(cx - 12, cy - 8);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 13, cy - 12);
    ctx.lineTo(cx + 1, cy - 8);
    ctx.lineTo(cx + 1, cy - 5);
    ctx.lineTo(cx + 12, cy - 8);
    ctx.closePath();
    ctx.fill();

    // Rosy Cheeks
    ctx.fillStyle = 'rgba(255, 100, 100, 0.4)';
    ctx.beginPath();
    ctx.arc(cx - 12, cy + 4, 4, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 4, 4, 0, Math.PI * 2);
    ctx.fill();

    // Smiling Beak
    ctx.fillStyle = '#ffcc00';
    ctx.strokeStyle = '#d48800';
    ctx.lineWidth = 1.5;

    // Upper Beak
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 1);
    ctx.quadraticCurveTo(cx, cy - 6, cx + 11, cy + 2);
    ctx.lineTo(cx - 7, cy + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower Beak
    ctx.fillStyle = '#e6b800';
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy + 3);
    ctx.lineTo(cx + 8, cy + 2);
    ctx.lineTo(cx - 2, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    this.addCanvasTexture(scene, 'bird_red', canvas);
  }

  private static generateBirdBlue(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(36, 36);
    const cx = 18;
    const cy = 19;
    const r = 14;

    // Tail Feathers
    ctx.fillStyle = '#1a365d';
    ctx.beginPath();
    ctx.moveTo(cx - r + 1, cy - 3);
    ctx.lineTo(cx - r - 5, cy - 7);
    ctx.lineTo(cx - r - 4, cy + 2);
    ctx.closePath();
    ctx.fill();

    // Body Gradient
    const bodyGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, r);
    bodyGrad.addColorStop(0, '#4facfe');
    bodyGrad.addColorStop(0.7, '#00f2fe');
    bodyGrad.addColorStop(1, '#0072ff');

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#004080';
    ctx.stroke();

    // Head Tuft
    ctx.fillStyle = '#00f2fe';
    ctx.beginPath();
    ctx.arc(cx, cy - r + 1, 4, 0, Math.PI * 2);
    ctx.fill();

    // Belly
    ctx.fillStyle = '#e0f7fa';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, 9, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big Cheerful Eyes
    const drawEye = (ex: number, ey: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 1, ey, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2, ey - 1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(cx - 4.5, cy - 3);
    drawEye(cx + 4.5, cy - 3);

    // Orange Beak
    ctx.fillStyle = '#ff9500';
    ctx.strokeStyle = '#cc7a00';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy);
    ctx.lineTo(cx + 8, cy + 1);
    ctx.lineTo(cx - 3, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pink cheeks
    ctx.fillStyle = 'rgba(255, 105, 180, 0.4)';
    ctx.beginPath();
    ctx.arc(cx - 8, cy + 3, 3, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy + 3, 3, 0, Math.PI * 2);
    ctx.fill();

    this.addCanvasTexture(scene, 'bird_blue', canvas);
    this.addCanvasTexture(scene, 'bird_blues', canvas);
  }

  private static generateBirdChuck(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(56, 56);

    // Tail Feathers
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(14, 38);
    ctx.lineTo(2, 34);
    ctx.lineTo(6, 42);
    ctx.lineTo(0, 48);
    ctx.lineTo(16, 44);
    ctx.closePath();
    ctx.fill();

    // Hair Crest on Top
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(28, 8);
    ctx.lineTo(20, -2);
    ctx.lineTo(26, 4);
    ctx.lineTo(16, -6);
    ctx.lineTo(29, 6);
    ctx.closePath();
    ctx.fill();

    // Triangular Body Path
    ctx.beginPath();
    ctx.moveTo(28, 8);
    ctx.lineTo(48, 46);
    ctx.quadraticCurveTo(28, 52, 8, 46);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(28, 8, 28, 50);
    bodyGrad.addColorStop(0, '#fff04d');
    bodyGrad.addColorStop(0.7, '#ffcc00');
    bodyGrad.addColorStop(1, '#e69900');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#996600';
    ctx.stroke();

    // Cream Belly
    ctx.fillStyle = '#fffdf0';
    ctx.beginPath();
    ctx.ellipse(28, 42, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful Eyes
    const drawEye = (ex: number, ey: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(ex + 1.5, ey, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2.5, ey - 1, 1, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(21, 28);
    drawEye(33, 28);

    // Brows
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(14, 20);
    ctx.lineTo(26, 25);
    ctx.lineTo(26, 28);
    ctx.lineTo(14, 23);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(42, 20);
    ctx.lineTo(30, 25);
    ctx.lineTo(30, 28);
    ctx.lineTo(42, 23);
    ctx.closePath();
    ctx.fill();

    // Long Orange Beak
    ctx.fillStyle = '#ff7700';
    ctx.strokeStyle = '#cc5500';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, 31);
    ctx.lineTo(52, 35);
    ctx.lineTo(20, 39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    this.addCanvasTexture(scene, 'bird_chuck', canvas);
  }

  private static generateBirdBomb(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(64, 64);
    const cx = 32;
    const cy = 36;
    const r = 24;

    // Fuse
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r + 2);
    ctx.quadraticCurveTo(cx - 8, cy - r - 8, cx - 4, 6);
    ctx.stroke();

    // Spark on Fuse Tip
    ctx.fillStyle = '#ffaa00';
    ctx.beginPath();
    ctx.arc(cx - 4, 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 4, 6, 2, 0, Math.PI * 2);
    ctx.fill();

    // Black Body
    const bodyGrad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, r);
    bodyGrad.addColorStop(0, '#52525b');
    bodyGrad.addColorStop(0.5, '#27272a');
    bodyGrad.addColorStop(1, '#09090b');

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#18181b';
    ctx.stroke();

    // Forehead Spot
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 5, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful / Fiery Eyes
    const drawEye = (ex: number, ey: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(ex + 1, ey, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(ex + 1, ey, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2, ey - 1.5, 1, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(cx - 7, cy - 3);
    drawEye(cx + 7, cy - 3);

    // Brows
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 14, cy - 12, 11, 4);
    ctx.fillRect(cx + 3, cy - 12, 11, 4);

    // Orange Beak
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy + 2);
    ctx.lineTo(cx + 10, cy + 5);
    ctx.lineTo(cx - 5, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    this.addCanvasTexture(scene, 'bird_bomb', canvas);
  }

  private static generateBirdMatilda(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(64, 64);
    const cx = 32;
    const cy = 36;

    // Tail Feathers
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy);
    ctx.lineTo(cx - 28, cy - 6);
    ctx.lineTo(cx - 26, cy + 4);
    ctx.closePath();
    ctx.fill();

    // 3 Black Crest Feathers on Head
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 24, 4, 0, Math.PI * 2);
    ctx.arc(cx, cy - 26, 5, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 24, 4, 0, Math.PI * 2);
    ctx.fill();

    // White Oval Body
    const bodyGrad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, 24);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.8, '#f5f5f4');
    bodyGrad.addColorStop(1, '#d6d3d1');

    ctx.beginPath();
    ctx.ellipse(cx, cy, 21, 25, 0, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#a8a29e';
    ctx.stroke();

    // Pink Cheeks
    ctx.fillStyle = '#f43f5e';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(cx - 12, cy + 6, 6, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Eyes with Lashes
    const drawEye = (ex: number, ey: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#444444';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(ex + 1, ey, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2, ey - 1, 1, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(cx - 7, cy - 4);
    drawEye(cx + 7, cy - 4);

    // Brows
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 9, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 7, cy - 9, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Yellow Beak
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 1);
    ctx.lineTo(cx + 9, cy + 3);
    ctx.lineTo(cx - 4, cy + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    this.addCanvasTexture(scene, 'bird_matilda', canvas);
  }

  private static generateEgg(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(24, 32);
    const cx = 12;
    const cy = 16;

    ctx.beginPath();
    ctx.ellipse(cx, cy, 9, 13, 0, 0, Math.PI * 2);

    const grad = ctx.createRadialGradient(cx - 3, cy - 4, 2, cx, cy, 13);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#fef08a');
    grad.addColorStop(1, '#eab308');

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ca8a04';
    ctx.stroke();

    // Specular Shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy - 5, 3, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    this.addCanvasTexture(scene, 'egg', canvas);
    this.addCanvasTexture(scene, 'egg_matilda', canvas);
  }

  // ==========================================
  // PIGS
  // ==========================================

  private static drawPigBase(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    // Ears
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(cx - r + 4, cy - r + 4, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + r - 4, cy - r + 4, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner Ears
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(cx - r + 4, cy - r + 4, r * 0.15, 0, Math.PI * 2);
    ctx.arc(cx + r - 4, cy - r + 4, r * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    grad.addColorStop(0, '#86efac');
    grad.addColorStop(0.7, '#22c55e');
    grad.addColorStop(1, '#15803d');

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#14532d';
    ctx.stroke();

    // Snout
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.15, r * 0.45, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#15803d';
    ctx.stroke();

    // Nostrils
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(cx - r * 0.16, cy + r * 0.15, r * 0.09, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.16, cy + r * 0.15, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const drawEye = (ex: number, ey: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.arc(ex + r * 0.05, ey - r * 0.02, r * 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + r * 0.08, ey - r * 0.06, r * 0.04, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(cx - r * 0.38, cy - r * 0.2);
    drawEye(cx + r * 0.38, cy - r * 0.2);

    // Smile Line
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.2, r * 0.45, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();
  }

  private static generatePigSmall(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(40, 40);
    this.drawPigBase(ctx, 20, 20, 17);
    this.addCanvasTexture(scene, 'pig_small', canvas);
  }

  private static generatePigMedium(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(52, 52);
    this.drawPigBase(ctx, 26, 26, 23);
    this.addCanvasTexture(scene, 'pig_medium', canvas);
  }

  private static generatePigHelmet(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(64, 64);
    const cx = 32;
    const cy = 36;
    const r = 25;

    // Draw Pig Face Base
    this.drawPigBase(ctx, cx, cy, r);

    // Construction / Knight Yellow Helmet
    const helmGrad = ctx.createLinearGradient(cx - r, cy - r - 4, cx + r, cy);
    helmGrad.addColorStop(0, '#fef08a');
    helmGrad.addColorStop(0.5, '#eab308');
    helmGrad.addColorStop(1, '#ca8a04');

    ctx.fillStyle = helmGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, r + 2, Math.PI * 0.88, Math.PI * 2.12);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#854d0e';
    ctx.stroke();

    // Helmet Visor / Rim
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.rect(cx - r - 3, cy - r * 0.35, (r + 3) * 2, 6);
    ctx.fill();
    ctx.stroke();

    // Helmet Crest Badge / Rivet
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.65, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    this.addCanvasTexture(scene, 'pig_helmet', canvas);
  }

  private static generatePigKing(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(64, 64);
    const cx = 32;
    const cy = 36;
    const r = 24;

    this.drawPigBase(ctx, cx, cy, r);

    // Crown on Top
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - r + 4);
    ctx.lineTo(cx - 22, cy - r - 12);
    ctx.lineTo(cx - 10, cy - r - 4);
    ctx.lineTo(cx, cy - r - 16);
    ctx.lineTo(cx + 10, cy - r - 4);
    ctx.lineTo(cx + 22, cy - r - 12);
    ctx.lineTo(cx + 18, cy - r + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jewels on Crown
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, cy - r - 8, 3, 0, Math.PI * 2);
    ctx.arc(cx - 14, cy - r - 5, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + 14, cy - r - 5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    this.addCanvasTexture(scene, 'pig_king', canvas);
  }

  // ==========================================
  // MATERIALS & BLOCKS
  // ==========================================

  private static generateBlockGlass(scene: Phaser.Scene): void {
    const renderGlass = (w: number, h: number) => {
      const { canvas, ctx } = this.createCanvas(w, h);

      // Glass Body
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.7)');
      grad.addColorStop(1, 'rgba(14, 165, 233, 0.85)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Inner Highlight / Bevel
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      ctx.strokeStyle = 'rgba(2, 132, 199, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(3, 3, w - 6, h - 6);

      // Gloss Shine Streak
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(4, 4);
      ctx.lineTo(w * 0.4, 4);
      ctx.lineTo(4, h * 0.8);
      ctx.closePath();
      ctx.fill();

      // Ice Crack Line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.6, h * 0.2);
      ctx.lineTo(w * 0.7, h * 0.5);
      ctx.lineTo(w * 0.85, h * 0.4);
      ctx.stroke();

      return canvas;
    };

    this.addCanvasTexture(scene, 'block_glass', renderGlass(80, 20));
    this.addCanvasTexture(scene, 'block_glass_sq', renderGlass(40, 40));
    this.addCanvasTexture(scene, 'block_glass_long', renderGlass(160, 20));
  }

  private static generateBlockWood(scene: Phaser.Scene): void {
    const renderWood = (w: number, h: number) => {
      const { canvas, ctx } = this.createCanvas(w, h);

      // Wood Base
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#d97706');
      grad.addColorStop(0.5, '#b45309');
      grad.addColorStop(1, '#78350f');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Wood Grain Lines
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.35;
      for (let i = 4; i < h; i += 5) {
        ctx.beginPath();
        ctx.moveTo(0, i + Math.sin(i) * 2);
        ctx.lineTo(w, i + Math.cos(i) * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;

      // Bevel Border
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, h);

      // Corner Screws / Nails
      const drawNail = (nx: number, ny: number) => {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(nx, ny, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(nx - 1, ny - 1, 2, 0.8);
      };

      drawNail(5, 5);
      drawNail(w - 5, 5);
      drawNail(5, h - 5);
      drawNail(w - 5, h - 5);

      return canvas;
    };

    this.addCanvasTexture(scene, 'block_wood', renderWood(80, 20));
    this.addCanvasTexture(scene, 'block_wood_sq', renderWood(40, 40));
    this.addCanvasTexture(scene, 'block_wood_long', renderWood(160, 20));
  }

  private static generateBlockStone(scene: Phaser.Scene): void {
    const renderStone = (w: number, h: number) => {
      const { canvas, ctx } = this.createCanvas(w, h);

      // Stone Base
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#a1a1aa');
      grad.addColorStop(0.5, '#71717a');
      grad.addColorStop(1, '#3f3f46');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Granite Texture Speckles
      ctx.fillStyle = '#27272a';
      for (let i = 0; i < w * h * 0.05; i++) {
        const rx = Math.random() * w;
        const ry = Math.random() * h;
        ctx.fillRect(rx, ry, 1.5, 1.5);
      }

      ctx.fillStyle = '#f4f4f5';
      for (let i = 0; i < w * h * 0.03; i++) {
        const rx = Math.random() * w;
        const ry = Math.random() * h;
        ctx.fillRect(rx, ry, 1, 1);
      }

      // Stone Crack
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.3, 0);
      ctx.lineTo(w * 0.35, h * 0.4);
      ctx.lineTo(w * 0.28, h);
      ctx.stroke();

      // Border Bevel
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, h);

      return canvas;
    };

    this.addCanvasTexture(scene, 'block_stone', renderStone(80, 20));
    this.addCanvasTexture(scene, 'block_stone_sq', renderStone(40, 40));
    this.addCanvasTexture(scene, 'block_stone_long', renderStone(160, 20));
  }

  private static generateBlockTNT(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(48, 48);

    // Red Barrel Base
    const grad = ctx.createLinearGradient(0, 0, 48, 48);
    grad.addColorStop(0, '#ef4444');
    grad.addColorStop(0.5, '#dc2626');
    grad.addColorStop(1, '#991b1b');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);

    // Yellow Warning Stripes Top & Bottom
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 48, 7);
    ctx.fillRect(0, 41, 48, 7);

    ctx.fillStyle = '#000000';
    for (let x = -10; x < 60; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 6, 0);
      ctx.lineTo(x, 7);
      ctx.lineTo(x - 6, 7);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x, 41);
      ctx.lineTo(x + 6, 41);
      ctx.lineTo(x, 48);
      ctx.lineTo(x - 6, 48);
      ctx.closePath();
      ctx.fill();
    }

    // Border
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 0, 48, 48);

    // Bold "TNT" Text
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.font = '900 18px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText('TNT', 24, 25);
    ctx.fillText('TNT', 24, 25);

    this.addCanvasTexture(scene, 'block_tnt', canvas);
  }

  private static generateBoulder(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(60, 60);
    const cx = 30;
    const cy = 30;
    const r = 26;

    const grad = ctx.createRadialGradient(cx - 8, cy - 8, 3, cx, cy, r);
    grad.addColorStop(0, '#d4d4d8');
    grad.addColorStop(0.6, '#71717a');
    grad.addColorStop(1, '#27272a');

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#18181b';
    ctx.stroke();

    // Boulder Craters & Texture
    ctx.fillStyle = 'rgba(24, 24, 27, 0.4)';
    ctx.beginPath();
    ctx.arc(cx - 10, cy - 6, 5, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy + 10, 7, 0, Math.PI * 2);
    ctx.arc(cx - 6, cy + 12, 4, 0, Math.PI * 2);
    ctx.fill();

    this.addCanvasTexture(scene, 'boulder', canvas);
  }

  // ==========================================
  // SLINGSHOT
  // ==========================================

  private static generateSlingshotBase(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(48, 120);

    const grad = ctx.createLinearGradient(0, 0, 48, 0);
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.5, '#b45309');
    grad.addColorStop(1, '#451a03');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.5;

    // Stem & Right Fork Branch
    ctx.beginPath();
    ctx.moveTo(18, 120);
    ctx.lineTo(18, 60);
    ctx.lineTo(6, 15);
    ctx.lineTo(16, 15);
    ctx.lineTo(26, 52);
    ctx.lineTo(36, 15);
    ctx.lineTo(46, 15);
    ctx.lineTo(32, 60);
    ctx.lineTo(32, 120);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Leather Pouch Hooks
    ctx.fillStyle = '#451a03';
    ctx.fillRect(4, 10, 14, 6);
    ctx.fillRect(34, 10, 14, 6);

    this.addCanvasTexture(scene, 'sling_base', canvas);
  }

  private static generateSlingshotBack(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(24, 60);

    const grad = ctx.createLinearGradient(0, 0, 24, 0);
    grad.addColorStop(0, '#581c87');
    grad.addColorStop(0.5, '#78350f');
    grad.addColorStop(1, '#451a03');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(18, 60);
    ctx.lineTo(6, 10);
    ctx.lineTo(16, 10);
    ctx.lineTo(24, 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#451a03';
    ctx.fillRect(4, 6, 14, 6);

    this.addCanvasTexture(scene, 'sling_back', canvas);
  }

  // ==========================================
  // PARTICLES
  // ==========================================

  private static generateParticles(scene: Phaser.Scene): void {
    // Smoke
    {
      const { canvas, ctx } = this.createCanvas(16, 16);
      const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      grad.addColorStop(0.5, 'rgba(200, 200, 200, 0.5)');
      grad.addColorStop(1, 'rgba(150, 150, 150, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(8, 8, 8, 0, Math.PI * 2);
      ctx.fill();
      this.addCanvasTexture(scene, 'particle_smoke', canvas);
    }

    // Wood Splinter
    {
      const { canvas, ctx } = this.createCanvas(12, 12);
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(2, 2);
      ctx.lineTo(10, 4);
      ctx.lineTo(8, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      this.addCanvasTexture(scene, 'particle_wood', canvas);
    }

    // Glass Shard
    {
      const { canvas, ctx } = this.createCanvas(12, 12);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(6, 1);
      ctx.lineTo(11, 8);
      ctx.lineTo(4, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      this.addCanvasTexture(scene, 'particle_glass', canvas);
    }

    // Stone Pebble
    {
      const { canvas, ctx } = this.createCanvas(12, 12);
      ctx.fillStyle = '#71717a';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(6, 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      this.addCanvasTexture(scene, 'particle_stone', canvas);
    }

    // Feathers
    const generateFeather = (key: string, color: string, strokeColor: string) => {
      const { canvas, ctx } = this.createCanvas(16, 16);
      ctx.fillStyle = color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(8, 8, 4, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Feather Stem Quill
      ctx.beginPath();
      ctx.moveTo(8, 2);
      ctx.lineTo(8, 14);
      ctx.stroke();

      this.addCanvasTexture(scene, key, canvas);
    };

    generateFeather('particle_feather_red', '#ef4444', '#991b1b');
    generateFeather('particle_feather_blue', '#38bdf8', '#0284c7');
    generateFeather('particle_feather_yellow', '#facc15', '#ca8a04');
    generateFeather('particle_feather_black', '#27272a', '#09090b');
    generateFeather('particle_feather_white', '#f5f5f4', '#a8a29e');

    // Explosion Flare
    {
      const { canvas, ctx } = this.createCanvas(24, 24);
      const grad = ctx.createRadialGradient(12, 12, 2, 12, 12, 12);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#facc15');
      grad.addColorStop(0.7, '#f97316');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(12, 12, 12, 0, Math.PI * 2);
      ctx.fill();
      this.addCanvasTexture(scene, 'particle_explosion', canvas);
    }
  }

  // ==========================================
  // UI ASSETS
  // ==========================================

  private static generateUIButtons(scene: Phaser.Scene): void {
    // Play Button
    {
      const { canvas, ctx } = this.createCanvas(64, 64);
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, '#4ade80');
      grad.addColorStop(1, '#15803d');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Play Arrow
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(24, 18);
      ctx.lineTo(46, 32);
      ctx.lineTo(24, 46);
      ctx.closePath();
      ctx.fill();

      this.addCanvasTexture(scene, 'ui_button_play', canvas);
    }

    // Restart Button
    {
      const { canvas, ctx } = this.createCanvas(64, 64);
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, '#fb923c');
      grad.addColorStop(1, '#c2410c');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Reload Arrow
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(32, 32, 14, 0.2 * Math.PI, 1.7 * Math.PI);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(42, 18);
      ctx.lineTo(48, 28);
      ctx.lineTo(36, 26);
      ctx.closePath();
      ctx.fill();

      this.addCanvasTexture(scene, 'ui_button_restart', canvas);
    }

    // Menu Button
    {
      const { canvas, ctx } = this.createCanvas(64, 64);
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, '#c084fc');
      grad.addColorStop(1, '#6b21a8');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Hamburger Grid Icon
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(18, 20, 28, 5);
      ctx.fillRect(18, 29.5, 28, 5);
      ctx.fillRect(18, 39, 28, 5);

      this.addCanvasTexture(scene, 'ui_button_menu', canvas);
    }

    // Pause Button
    {
      const { canvas, ctx } = this.createCanvas(64, 64);
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, '#facc15');
      grad.addColorStop(1, '#a16207');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Pause Bars
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(21, 18, 8, 28);
      ctx.fillRect(35, 18, 8, 28);

      this.addCanvasTexture(scene, 'ui_button_pause', canvas);
    }
  }

  private static generateUIStars(scene: Phaser.Scene): void {
    const drawStar = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fillStyle: string | CanvasGradient, strokeStyle: string) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(
          cx + r * Math.cos(((18 + i * 72) * Math.PI) / 180),
          cy - r * Math.sin(((18 + i * 72) * Math.PI) / 180)
        );
        ctx.lineTo(
          cx + (r * 0.4) * Math.cos(((54 + i * 72) * Math.PI) / 180),
          cy - (r * 0.4) * Math.sin(((54 + i * 72) * Math.PI) / 180)
        );
      }
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = strokeStyle;
      ctx.stroke();
    };

    // Empty Star
    {
      const { canvas, ctx } = this.createCanvas(48, 48);
      drawStar(ctx, 24, 24, 20, '#52525b', '#27272a');
      this.addCanvasTexture(scene, 'star_empty', canvas);
      this.addCanvasTexture(scene, 'ui_star_empty', canvas);
    }

    // Full Star
    {
      const { canvas, ctx } = this.createCanvas(48, 48);
      const grad = ctx.createRadialGradient(24, 24, 2, 24, 24, 22);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.6, '#facc15');
      grad.addColorStop(1, '#ca8a04');

      drawStar(ctx, 24, 24, 20, grad, '#854d0e');

      // Sparkle Dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(20, 16, 2.5, 0, Math.PI * 2);
      ctx.fill();

      this.addCanvasTexture(scene, 'star_gold', canvas);
      this.addCanvasTexture(scene, 'ui_star_full', canvas);
    }
  }

  private static generateUILock(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(48, 48);

    // Shackle
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(24, 20, 10, Math.PI, 0);
    ctx.lineTo(34, 26);
    ctx.stroke();

    // Lock Body
    const grad = ctx.createLinearGradient(0, 22, 0, 44);
    grad.addColorStop(0, '#facc15');
    grad.addColorStop(1, '#ca8a04');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.rect(10, 22, 28, 22);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#713f12';
    ctx.stroke();

    // Keyhole
    ctx.fillStyle = '#27272a';
    ctx.beginPath();
    ctx.arc(24, 31, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(22.5, 31, 3, 6);

    this.addCanvasTexture(scene, 'lock_icon', canvas);
    this.addCanvasTexture(scene, 'ui_lock', canvas);
  }

  private static generateUIPanel(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(320, 220);

    // Outer Wooden Frame
    const grad = ctx.createLinearGradient(0, 0, 0, 220);
    grad.addColorStop(0, '#b45309');
    grad.addColorStop(0.5, '#78350f');
    grad.addColorStop(1, '#451a03');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, 320, 220, 16);
    ctx.fill();

    // Inner Cream Card
    const innerGrad = ctx.createLinearGradient(0, 20, 0, 200);
    innerGrad.addColorStop(0, '#fef3c7');
    innerGrad.addColorStop(1, '#fde68a');

    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.roundRect(14, 14, 292, 192, 12);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d97706';
    ctx.stroke();

    this.addCanvasTexture(scene, 'ui_panel', canvas);
  }

  private static generateUILogo(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(420, 120);

    // Title Text "HAPPY BIRDS"
    ctx.font = '900 46px Impact, Arial, sans-serif';
    ctx.textAlign = 'center';

    // 3D Shadow
    ctx.fillStyle = '#451a03';
    ctx.fillText('HAPPY BIRDS', 213, 65);

    // Gold Text Gradient
    const textGrad = ctx.createLinearGradient(0, 20, 0, 70);
    textGrad.addColorStop(0, '#fef08a');
    textGrad.addColorStop(0.5, '#facc15');
    textGrad.addColorStop(1, '#eab308');

    ctx.fillStyle = textGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.strokeText('HAPPY BIRDS', 210, 60);
    ctx.fillText('HAPPY BIRDS', 210, 60);

    // Subtitle Ribbon
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(110, 75, 200, 28, 8);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#991b1b';
    ctx.stroke();

    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('PHYSICS ADVENTURE', 210, 95);

    this.addCanvasTexture(scene, 'logo_happy_birds', canvas);
    this.addCanvasTexture(scene, 'ui_logo', canvas);
  }

  // ==========================================
  // PARALLAX BACKGROUNDS
  // ==========================================

  private static generateBackgroundSky(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(1280, 720);

    // Sky Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.6, '#7dd3fc');
    grad.addColorStop(1, '#bae6fd');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Sun Glow
    const sunGrad = ctx.createRadialGradient(200, 150, 10, 200, 150, 120);
    sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
    sunGrad.addColorStop(0.4, 'rgba(253, 224, 71, 0.4)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(200, 150, 120, 0, Math.PI * 2);
    ctx.fill();

    // Soft Clouds
    const drawCloud = (cx: number, cy: number, scale: number) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(cx, cy, 30 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 25 * scale, cy - 10 * scale, 25 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 50 * scale, cy, 30 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 25 * scale, cy + 10 * scale, 20 * scale, 0, Math.PI * 2);
      ctx.fill();
    };

    drawCloud(150, 180, 1.2);
    drawCloud(550, 120, 1.5);
    drawCloud(950, 220, 1.0);

    this.addCanvasTexture(scene, 'bg_sky', canvas);
  }

  private static generateBackgroundHillsBack(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(1280, 400);

    // Distant Back Hills (tileable 1280x400)
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    for (let x = 0; x <= 1280; x += 10) {
      const y = 220 + 40 * Math.sin((x / 1280) * Math.PI * 2) + 25 * Math.sin((x / 1280) * Math.PI * 4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, 400);
    ctx.closePath();
    ctx.fill();

    // Midground layer wave
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    for (let x = 0; x <= 1280; x += 10) {
      const y = 260 + 35 * Math.sin((x / 1280) * Math.PI * 4 + 1.2) + 20 * Math.sin((x / 1280) * Math.PI * 2);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, 400);
    ctx.closePath();
    ctx.fill();

    this.addCanvasTexture(scene, 'bg_hills_back', canvas);
    this.addCanvasTexture(scene, 'bg_hills', canvas);
  }

  private static generateBackgroundHillsFront(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(1280, 300);

    // Foreground Rolling Hills (tileable 1280x300)
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    for (let x = 0; x <= 1280; x += 10) {
      const y = 140 + 40 * Math.sin((x / 1280) * Math.PI * 2) + 25 * Math.cos((x / 1280) * Math.PI * 4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, 300);
    ctx.closePath();
    ctx.fill();

    // Subtle top curve highlight
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    for (let x = 0; x <= 1280; x += 10) {
      const y = 165 + 30 * Math.sin((x / 1280) * Math.PI * 2 + 0.4) + 15 * Math.cos((x / 1280) * Math.PI * 4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, 300);
    ctx.closePath();
    ctx.fill();

    this.addCanvasTexture(scene, 'bg_hills_front', canvas);
  }

  private static generateGround(scene: Phaser.Scene): void {
    const { canvas, ctx } = this.createCanvas(1280, 100);

    // Soil Ground Base (y=20 to y=100)
    const dirtGrad = ctx.createLinearGradient(0, 20, 0, 100);
    dirtGrad.addColorStop(0, '#78350f');
    dirtGrad.addColorStop(0.5, '#451a03');
    dirtGrad.addColorStop(1, '#1c1917');

    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, 20, 1280, 80);

    // Dirt Texture Pebbles (deterministic pattern so x=0 matches x=1280)
    ctx.fillStyle = '#a16207';
    for (let i = 0; i < 180; i++) {
      const rx = (i * 37 + Math.sin(i * 0.5) * 50) % 1280;
      const ry = 25 + ((i * 19) % 70);
      ctx.fillRect((rx + 1280) % 1280, ry, 3, 3);
    }

    ctx.fillStyle = '#d97706';
    for (let i = 0; i < 90; i++) {
      const rx = (i * 73 + Math.cos(i * 0.5) * 40) % 1280;
      const ry = 30 + ((i * 23) % 65);
      ctx.fillRect((rx + 1280) % 1280, ry, 2, 2);
    }

    // Top Grass Base Strip (y=12 to y=25)
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 12, 1280, 15);

    // Grass blades along top edge (y=0 to y=15)
    ctx.fillStyle = '#22c55e';
    const bladeSpacing = 8;
    for (let x = 0; x < 1280; x += bladeSpacing) {
      const bladeHeight = 12 + Math.sin((x / 1280) * Math.PI * 32) * 4;
      ctx.beginPath();
      ctx.moveTo(x, 15);
      ctx.lineTo(x + bladeSpacing / 2, Math.max(0, 15 - bladeHeight));
      ctx.lineTo(x + bladeSpacing, 15);
      ctx.closePath();
      ctx.fill();
    }

    this.addCanvasTexture(scene, 'ground', canvas);
    this.addCanvasTexture(scene, 'bg_grass', canvas);
  }
}
