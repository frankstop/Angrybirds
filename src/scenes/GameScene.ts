import Phaser from 'phaser';
import { getLevelById, LevelData, BirdType } from '../levels/levelData';
import { Slingshot } from '../objects/Slingshot';
import { createBird, Bird } from '../objects/Bird';
import { Block } from '../objects/Block';
import { Pig } from '../objects/Pig';
import { DamageSystem } from '../physics/DamageSystem';
import { Storage } from '../utils/Storage';
import { SoundManager } from '../audio/SoundManager';
import { HUD } from '../ui/HUD';
import { Modals } from '../ui/Modals';

export class GameScene extends Phaser.Scene {
  private levelId: number = 1;
  private levelData!: LevelData;
  private hud!: HUD;

  private slingshot!: Slingshot;
  private currentBird: Bird | null = null;
  private birdQueue: BirdType[] = [];
  private waitingBirdSprites: Phaser.GameObjects.Sprite[] = [];

  private blocks: Block[] = [];
  private pigs: Pig[] = [];

  private levelScore: number = 0;
  private isGameOver: boolean = false;
  private isSettling: boolean = false;

  private settleTimer: number = 0;
  private flightTimeoutEvent: Phaser.Time.TimerEvent | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data: { levelId?: number }): void {
    this.levelId = data?.levelId || 1;
    this.levelData = getLevelById(this.levelId);
    this.birdQueue = [...this.levelData.birdQueue];
    this.blocks = [];
    this.pigs = [];
    this.waitingBirdSprites = [];
    this.levelScore = 0;
    this.isGameOver = false;
    this.isSettling = false;
    this.settleTimer = 0;
  }

  public create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Set camera & physics world bounds (allow wide panning)
    this.cameras.main.setBounds(0, 0, 2400, 720);
    this.matter.world.setBounds(0, -300, 2400, 920, 32, true, true, true, true);

    // Parallax background layers
    this.add.image(1200, 360, 'bg_sky').setDisplaySize(2400, 720);
    this.add.tileSprite(1200, 520, 2400, 400, 'bg_hills_back').setOrigin(0.5, 1);
    this.add.tileSprite(1200, 640, 2400, 300, 'bg_hills_front').setOrigin(0.5, 1);

    // Ground physics body & visual
    const groundY = this.levelData.groundY || 620;
    const groundSprite = this.add.tileSprite(1200, groundY + 50, 2400, 100, 'ground').setDepth(10);
    this.matter.add.gameObject(groundSprite, {
      isStatic: true,
      friction: 0.8,
      restitution: 0.2,
      label: 'ground',
    });

    // Attach damage collision listener to Matter world
    DamageSystem.setupCollisionListener(this);

    // Spawn HUD
    this.hud = new HUD(this);
    this.hud.setLevelTitle(this.levelData.name);
    this.hud.setHighScore(Storage.getHighScore(this.levelId));
    this.hud.updateScore(0);

    // Listen for HUD Pause event
    this.events.on('pause_game', () => {
      if (!this.isGameOver) {
        Modals.showPauseModal(
          this,
          () => {}, // Resume
          () => this.scene.restart({ levelId: this.levelId }),
          () => this.scene.start('LevelSelectScene')
        );
      }
    });

    // Listen for HUD Launch Bird event
    this.events.on('launch_bird', () => {
      if (!this.isGameOver && this.slingshot) {
        this.slingshot.launchCurrentBird();
      }
    });

    // Slingshot setup
    const slingPos = this.levelData.slingshotPos;
    this.slingshot = new Slingshot(this, slingPos.x, slingPos.y, {
      maxPullDistance: 85,
      launchSpeedMultiplier: 0.28,
    });

    // Spawn level blocks & pigs
    this.spawnLevelObjects();

    // Spawn bird queue line up
    this.loadNextBird();

    // Global pointer listeners for battlefield camera panning & bird ability
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && !this.slingshot.isDragging && (!this.currentBird || this.currentBird.birdState !== 'AIRBORNE')) {
        const dx = pointer.prevPosition.x - pointer.x;
        this.cameras.main.scrollX = Phaser.Math.Clamp(this.cameras.main.scrollX + dx, 0, 1120);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      // Don't trigger ability if user is dragging slingshot or bird is on sling
      if (this.slingshot.isDragging) return;
      if (this.currentBird && this.currentBird.birdState === 'ON_SLING') return;

      if (this.currentBird && (this.currentBird.birdState === 'AIRBORNE' || this.currentBird.birdState === 'ABILITY_USED')) {
        const used = this.currentBird.activateAbility();
        if (used) {
          SoundManager.playAbility(this.currentBird.birdType);
        }
      }
    });

    // Pan camera to slingshot focus initially
    this.cameras.main.pan(slingPos.x + 200, 360, 600, 'Quad.easeInOut');
  }

  private spawnLevelObjects(): void {
    // Blocks
    this.levelData.blocks.forEach((b) => {
      const block = new Block(this.matter.world, b.x, b.y, b.material, {
        width: b.width,
        height: b.height,
        shape: b.material === 'boulder' ? 'circle' : 'rectangle',
        radius: b.material === 'boulder' ? b.width / 2 : undefined,
      });

      if (b.angle) {
        block.setAngle(b.angle);
      }

      this.blocks.push(block);
    });

    // Pigs
    this.levelData.pigs.forEach((p) => {
      const pig = new Pig(this.matter.world, p.x, p.y, p.type);
      this.pigs.push(pig);
    });
  }

  private loadNextBird(): void {
    if (this.isGameOver) return;

    if (this.flightTimeoutEvent) {
      this.flightTimeoutEvent.remove();
      this.flightTimeoutEvent = null;
    }

    // Clear queue sprites
    this.waitingBirdSprites.forEach((s) => s.destroy());
    this.waitingBirdSprites = [];

    if (this.birdQueue.length === 0) {
      this.currentBird = null;
      return;
    }

    // Load next bird
    const nextType = this.birdQueue.shift()!;
    const slingPos = this.levelData.slingshotPos;
    const bird = createBird(this.matter.world, nextType, slingPos.x, slingPos.y);

    this.currentBird = bird;
    this.slingshot.loadBird(bird);

    // Render remaining birds waiting behind slingshot
    const groundY = this.levelData.groundY || 620;
    this.birdQueue.forEach((type, idx) => {
      const queueX = slingPos.x - 60 - idx * 45;
      const queueY = groundY - 35;
      const textureKey = type === 'blues' ? 'bird_blue' : `bird_${type}`;
      const sprite = this.add.sprite(queueX, queueY, textureKey).setScale(0.8).setDepth(11);
      this.waitingBirdSprites.push(sprite);
    });

    // Reset camera focus onto slingshot
    this.cameras.main.pan(slingPos.x + 200, 360, 500, 'Quad.easeInOut');
  }

  public update(time: number, delta: number): void {
    if (this.isGameOver) return;

    this.slingshot.update();

    // Check active bird status
    if (this.currentBird) {
      this.currentBird.update(time, delta);

      // Bird performs its own low-velocity settling check. Resolve the turn as
      // soon as it reaches SETTLED instead of skipping the flight branch and
      // leaving the game permanently between birds.
      if (this.currentBird.birdState === 'SETTLED') {
        if (!this.isSettling) {
          this.resolveTurn();
        }
        this.cleanDestroyedObjects();
        return;
      }

      // Camera follow active bird in flight
      if (this.currentBird.birdState === 'AIRBORNE' || this.currentBird.birdState === 'ABILITY_USED') {
        this.cameras.main.startFollow(this.currentBird, false, 0.1, 0.1);

        // Safety 10-second max flight timer
        if (!this.flightTimeoutEvent) {
          this.flightTimeoutEvent = this.time.delayedCall(10000, () => {
            if (!this.isSettling && !this.isGameOver) {
              this.resolveTurn();
            }
          });
        }

        // Handle destroyed or missing body (e.g. Bomb bird exploded)
        if (!this.currentBird.active || !this.currentBird.body) {
          if (!this.isSettling && !this.isGameOver) {
            this.resolveTurn();
          }
        } else {
          // Check if bird or physics objects have settled or gone out of bounds
          const body = this.currentBird.body;
          const vel = Math.hypot(body.velocity.x, body.velocity.y);
          const pos = body.position;

          if (pos.x > 2350 || pos.x < -100 || pos.y > 680 || vel < 0.25) {
            this.settleTimer += delta;
            if (this.settleTimer > 1000 && !this.isSettling) {
              this.resolveTurn();
            }
          } else {
            this.settleTimer = 0;
          }
        }
      }
    }

    // Clean up destroyed pigs and blocks, accumulate scores
    this.cleanDestroyedObjects();
  }

  private cleanDestroyedObjects(): void {
    // Process pigs
    for (let i = this.pigs.length - 1; i >= 0; i--) {
      const pig = this.pigs[i];
      if (pig.hp <= 0 || !pig.active) {
        const reward = pig.claimDestructionReward();
        this.pigs.splice(i, 1);

        if (reward) {
          this.addScore(reward.points);
          this.hud.showScorePopup(reward.x, reward.y, reward.points);
          SoundManager.playPigPop();
        }
      }
    }

    // Process blocks
    for (let i = this.blocks.length - 1; i >= 0; i--) {
      const block = this.blocks[i];
      if (block.hp <= 0 || !block.active) {
        const reward = block.claimDestructionReward();
        this.blocks.splice(i, 1);

        if (reward) {
          this.addScore(reward.points);
          this.hud.showScorePopup(reward.x, reward.y, reward.points);
        }
      }
    }

    // Immediate victory if all pigs destroyed!
    if (this.pigs.length === 0 && !this.isGameOver) {
      this.time.delayedCall(800, () => this.checkEndConditions());
    }
  }

  private addScore(pts: number): void {
    this.levelScore += pts;
    this.hud.updateScore(this.levelScore);
  }

  private resolveTurn(): void {
    if (this.isSettling || this.isGameOver) return;
    this.isSettling = true;
    this.cameras.main.stopFollow();

    if (this.currentBird) {
      this.currentBird.birdState = 'SETTLED';
    }

    if (this.flightTimeoutEvent) {
      this.flightTimeoutEvent.remove();
      this.flightTimeoutEvent = null;
    }

    // Delay 1.0s to let physical structures settle
    this.time.delayedCall(1000, () => {
      this.isSettling = false;
      this.checkEndConditions();
    });
  }

  private checkEndConditions(): void {
    if (this.isGameOver) return;

    if (this.pigs.length === 0) {
      // VICTORY!
      this.isGameOver = true;
      const unusedBirdsCount = (this.currentBird && (this.currentBird.birdState === 'IDLE_QUEUE' || this.currentBird.birdState === 'ON_SLING') ? 1 : 0) + this.birdQueue.length;
      const birdBonus = unusedBirdsCount * 10000;
      const finalScore = this.levelScore + birdBonus;

      // Determine 1-3 Stars
      let stars = 1;
      if (finalScore >= this.levelData.starThresholds[2]) {
        stars = 3;
      } else if (finalScore >= this.levelData.starThresholds[1]) {
        stars = 2;
      }

      // Save progress to LocalStorage
      const result = Storage.saveLevelResult(this.levelId, finalScore, stars);

      SoundManager.playVictoryFanfare();

      // Show Victory Modal
      Modals.showVictoryModal(
        this,
        this.levelId,
        this.levelScore,
        unusedBirdsCount,
        finalScore,
        stars,
        result.isNewHighScore,
        () => this.scene.restart({ levelId: Math.min(this.levelId + 1, 10) }), // Next Level
        () => this.scene.restart({ levelId: this.levelId }),                    // Replay
        () => this.scene.start('LevelSelectScene')                            // Level Select
      );
    } else if (this.birdQueue.length === 0 && (!this.currentBird || this.currentBird.birdState === 'SETTLED' || !this.currentBird.active)) {
      // FAILURE!
      this.isGameOver = true;
      SoundManager.playPigGiggle();

      Modals.showFailureModal(
        this,
        this.levelScore,
        () => this.scene.restart({ levelId: this.levelId }),
        () => this.scene.start('LevelSelectScene')
      );
    } else {
      // Load next bird for next turn
      this.loadNextBird();
    }
  }
}
