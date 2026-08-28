import { LevelData, BlockConfig, PigConfig, BirdType, MaterialType, PigType, getLevelById } from './levelData';

export interface MaterialProps {
  density: number;
  friction: number;
  restitution: number;
  hp: number;
  scoreValue: number;
}

export interface PigProps {
  radius: number;
  density: number;
  friction: number;
  restitution: number;
  hp: number;
  scoreValue: number;
}

export interface BirdProps {
  radius: number;
  density: number;
  friction: number;
  restitution: number;
}

export interface LoadedObjectData {
  id: string;
  type: 'block' | 'pig' | 'bird' | 'ground' | 'boundary' | 'slingshot';
  material?: MaterialType;
  pigType?: PigType;
  birdType?: BirdType;
  hp: number;
  maxHp: number;
  scoreValue: number;
}

export interface LoadedLevel {
  levelData: LevelData;
  ground: any;
  boundaries: any[];
  slingshot: {
    x: number;
    y: number;
    anchor: any;
  };
  pigs: any[];
  blocks: any[];
  birds: any[];
}

/**
 * Physical properties catalog per material type.
 * All materials enforce friction: 0.8 and restitution: 0.2 as specified.
 */
export const MATERIAL_PROPERTIES: Record<MaterialType, MaterialProps> = {
  glass: {
    density: 0.001,
    friction: 0.8,
    restitution: 0.2,
    hp: 35,
    scoreValue: 50,
  },
  wood: {
    density: 0.002,
    friction: 0.8,
    restitution: 0.2,
    hp: 85,
    scoreValue: 100,
  },
  stone: {
    density: 0.005,
    friction: 0.8,
    restitution: 0.2,
    hp: 200,
    scoreValue: 200,
  },
  tnt: {
    density: 0.002,
    friction: 0.8,
    restitution: 0.2,
    hp: 15,
    scoreValue: 500,
  },
  boulder: {
    density: 0.008,
    friction: 0.8,
    restitution: 0.2,
    hp: 300,
    scoreValue: 300,
  },
};

/**
 * Physical properties catalog per pig type.
 */
export const PIG_PROPERTIES: Record<PigType, PigProps> = {
  small: {
    radius: 16,
    density: 0.002,
    friction: 0.8,
    restitution: 0.2,
    hp: 50,
    scoreValue: 500,
  },
  medium: {
    radius: 22,
    density: 0.003,
    friction: 0.8,
    restitution: 0.2,
    hp: 100,
    scoreValue: 1000,
  },
  helmet: {
    radius: 26,
    density: 0.004,
    friction: 0.8,
    restitution: 0.2,
    hp: 220,
    scoreValue: 1500,
  },
};

/**
 * Physical properties catalog per bird type.
 */
export const BIRD_PROPERTIES: Record<BirdType, BirdProps> = {
  red: {
    radius: 18,
    density: 0.003,
    friction: 0.8,
    restitution: 0.2,
  },
  blues: {
    radius: 12,
    density: 0.002,
    friction: 0.8,
    restitution: 0.2,
  },
  chuck: {
    radius: 16,
    density: 0.003,
    friction: 0.8,
    restitution: 0.2,
  },
  bomb: {
    radius: 24,
    density: 0.006,
    friction: 0.8,
    restitution: 0.2,
  },
  matilda: {
    radius: 22,
    density: 0.004,
    friction: 0.8,
    restitution: 0.2,
  },
};

export class LevelLoader {
  public static getLevel(id: number): LevelData {
    return getLevelById(id);
  }
  /**
   * Instantiates all physics bodies and environment elements for a given level
   * into a Phaser Matter.js scene.
   *
   * @param scene Phaser.Scene instance (must have matter physics enabled)
   * @param levelData Definition of the level to instantiate
   * @param options Screen dimensions override (defaults to 1280x720)
   */
  public static loadLevel(
    scene: any,
    levelData: LevelData,
    options?: { width?: number; height?: number }
  ): LoadedLevel {
    const width = options?.width || 1280;
    const height = options?.height || 720;
    const groundY = levelData.groundY || 620;
    const groundHeight = 40;

    // 1. Instantiate Ground Shelf
    const groundBody = scene.matter.add.rectangle(
      width / 2,
      groundY,
      width * 1.5,
      groundHeight,
      {
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        label: 'ground',
      }
    );
    this.attachMetadata(groundBody, {
      id: 'ground',
      type: 'ground',
      hp: Infinity,
      maxHp: Infinity,
      scoreValue: 0,
    });

    // 2. Instantiate World Boundaries (Left, Right, Top)
    const boundaries: any[] = [];

    // Left wall
    const leftWall = scene.matter.add.rectangle(-20, height / 2, 40, height * 2, {
      isStatic: true,
      friction: 0.8,
      restitution: 0.2,
      label: 'boundary_left',
    });
    this.attachMetadata(leftWall, {
      id: 'boundary_left',
      type: 'boundary',
      hp: Infinity,
      maxHp: Infinity,
      scoreValue: 0,
    });
    boundaries.push(leftWall);

    // Right wall
    const rightWall = scene.matter.add.rectangle(
      width + 20,
      height / 2,
      40,
      height * 2,
      {
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        label: 'boundary_right',
      }
    );
    this.attachMetadata(rightWall, {
      id: 'boundary_right',
      type: 'boundary',
      hp: Infinity,
      maxHp: Infinity,
      scoreValue: 0,
    });
    boundaries.push(rightWall);

    // Ceiling wall
    const topWall = scene.matter.add.rectangle(
      width / 2,
      -300,
      width * 2,
      40,
      {
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        label: 'boundary_top',
      }
    );
    this.attachMetadata(topWall, {
      id: 'boundary_top',
      type: 'boundary',
      hp: Infinity,
      maxHp: Infinity,
      scoreValue: 0,
    });
    boundaries.push(topWall);

    // 3. Instantiate Slingshot Anchor
    const slingshotAnchor = scene.matter.add.rectangle(
      levelData.slingshotPos.x,
      levelData.slingshotPos.y + 40,
      20,
      80,
      {
        isStatic: true,
        isSensor: true,
        label: 'slingshot_anchor',
      }
    );
    this.attachMetadata(slingshotAnchor, {
      id: 'slingshot_anchor',
      type: 'slingshot',
      hp: Infinity,
      maxHp: Infinity,
      scoreValue: 0,
    });

    // 4. Instantiate Blocks
    const blocks: any[] = [];
    levelData.blocks.forEach((blockConfig, index) => {
      const blockBody = this.createBlockBody(scene, blockConfig, index);
      blocks.push(blockBody);
    });

    // 5. Instantiate Pigs
    const pigs: any[] = [];
    levelData.pigs.forEach((pigConfig, index) => {
      const pigBody = this.createPigBody(scene, pigConfig, index);
      pigs.push(pigBody);
    });

    // 6. Instantiate Bird Queue
    const birds: any[] = [];
    const queueStartX = levelData.slingshotPos.x - 50;
    const queueY = groundY - groundHeight / 2 - 18;

    levelData.birdQueue.forEach((birdType, index) => {
      // First bird sits in the slingshot pouch, remaining wait in line behind it
      const posX = index === 0 ? levelData.slingshotPos.x : queueStartX - (index - 1) * 40;
      const posY = index === 0 ? levelData.slingshotPos.y : queueY;
      const birdBody = this.createBirdBody(scene, birdType, posX, posY, index);
      birds.push(birdBody);
    });

    return {
      levelData,
      ground: groundBody,
      boundaries,
      slingshot: {
        x: levelData.slingshotPos.x,
        y: levelData.slingshotPos.y,
        anchor: slingshotAnchor,
      },
      pigs,
      blocks,
      birds,
    };
  }

  /**
   * Helper to create physics body for a block structure.
   */
  public static createBlockBody(
    scene: any,
    blockConfig: BlockConfig,
    index: number
  ): any {
    const matProps = MATERIAL_PROPERTIES[blockConfig.material];
    let body: any;

    if (blockConfig.material === 'boulder') {
      const radius = Math.max(blockConfig.width, blockConfig.height) / 2;
      body = scene.matter.add.circle(blockConfig.x, blockConfig.y, radius, {
        friction: matProps.friction,
        restitution: matProps.restitution,
        density: matProps.density,
        label: `block_boulder_${index}`,
      });
    } else {
      body = scene.matter.add.rectangle(
        blockConfig.x,
        blockConfig.y,
        blockConfig.width,
        blockConfig.height,
        {
          friction: matProps.friction,
          restitution: matProps.restitution,
          density: matProps.density,
          label: `block_${blockConfig.material}_${index}`,
        }
      );
    }

    if (blockConfig.angle && blockConfig.angle !== 0) {
      const radians = (blockConfig.angle * Math.PI) / 180;
      if (scene.matter.body && scene.matter.body.setAngle) {
        scene.matter.body.setAngle(body, radians);
      } else if (body.angle !== undefined) {
        body.angle = radians;
      }
    }

    this.attachMetadata(body, {
      id: `block_${blockConfig.material}_${index}`,
      type: 'block',
      material: blockConfig.material,
      hp: matProps.hp,
      maxHp: matProps.hp,
      scoreValue: matProps.scoreValue,
    });

    return body;
  }

  /**
   * Helper to create physics body for a pig target.
   */
  public static createPigBody(scene: any, pigConfig: PigConfig, index: number): any {
    const props = PIG_PROPERTIES[pigConfig.type];

    const body = scene.matter.add.circle(pigConfig.x, pigConfig.y, props.radius, {
      friction: props.friction,
      restitution: props.restitution,
      density: props.density,
      label: `pig_${pigConfig.type}_${index}`,
    });

    this.attachMetadata(body, {
      id: `pig_${pigConfig.type}_${index}`,
      type: 'pig',
      pigType: pigConfig.type,
      hp: props.hp,
      maxHp: props.hp,
      scoreValue: props.scoreValue,
    });

    return body;
  }

  /**
   * Helper to create physics body for a bird projectile.
   */
  public static createBirdBody(
    scene: any,
    birdType: BirdType,
    x: number,
    y: number,
    index: number
  ): any {
    const props = BIRD_PROPERTIES[birdType];

    // First bird is active/interactive; queued birds can start static or non-colliding
    const body = scene.matter.add.circle(x, y, props.radius, {
      friction: props.friction,
      restitution: props.restitution,
      density: props.density,
      isStatic: index > 0, // queued birds are static until loaded
      label: `bird_${birdType}_${index}`,
    });

    this.attachMetadata(body, {
      id: `bird_${birdType}_${index}`,
      type: 'bird',
      birdType,
      hp: 1,
      maxHp: 1,
      scoreValue: 0,
    });

    return body;
  }

  /**
   * Destroys all instantiated physics bodies for a level.
   */
  public static clearLevel(scene: any, loadedLevel: LoadedLevel): void {
    if (!scene || !scene.matter || !scene.matter.world) return;

    const safeRemove = (body: any) => {
      if (!body) return;
      if (scene.matter.world.remove) {
        scene.matter.world.remove(body);
      }
    };

    if (loadedLevel.ground) safeRemove(loadedLevel.ground);
    if (loadedLevel.slingshot?.anchor) safeRemove(loadedLevel.slingshot.anchor);

    loadedLevel.boundaries.forEach(safeRemove);
    loadedLevel.blocks.forEach(safeRemove);
    loadedLevel.pigs.forEach(safeRemove);
    loadedLevel.birds.forEach(safeRemove);
  }

  /**
   * Attaches custom game data properties onto Matter physics body / Phaser GameObject.
   */
  private static attachMetadata(body: any, data: LoadedObjectData): void {
    if (!body) return;
    body.customData = data;
    if (body.gameObject && typeof body.gameObject.setData === 'function') {
      Object.entries(data).forEach(([key, value]) => {
        body.gameObject.setData(key, value);
      });
    }
  }
}
