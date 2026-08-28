/**
 * Level data specifications for Happy Birds.
 * Handcrafted 10 levels with teaching progression:
 * 1. First Flight (Red)
 * 2. Glass Shatter (Blues + Red)
 * 3. Timber Destruction (Chuck + Red)
 * 4. Stone Wall (Bomb + Chuck + Red)
 * 5. Top Down Attack (Matilda + Blues + Red)
 * 6. TNT Reaction (Red + Chuck + Blues)
 * 7. Rolling Boulders (Chuck + Bomb + Red)
 * 8. Fortress of Joy (Blues + Bomb + Chuck + Red)
 * 9. Piggie Palace (Matilda + Bomb + Chuck + Blues + Red)
 * 10. Grand Finale (Red + Blues + Chuck + Bomb + Matilda)
 */

export type BirdType = 'red' | 'blues' | 'chuck' | 'bomb' | 'matilda';
export type PigType = 'small' | 'medium' | 'helmet';
export type MaterialType = 'glass' | 'wood' | 'stone' | 'tnt' | 'boulder';

export interface Position {
  x: number;
  y: number;
}

export interface PigConfig {
  type: PigType;
  x: number;
  y: number;
}

export interface BlockConfig {
  material: MaterialType;
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number; // in degrees
}

export interface LevelData {
  id: number;
  name: string;
  birdQueue: BirdType[];
  slingshotPos: Position;
  pigs: PigConfig[];
  blocks: BlockConfig[];
  starThresholds: [number, number, number]; // [1-star, 2-star, 3-star]
  groundY?: number; // optional custom ground Y level
}

export const LEVELS: LevelData[] = [
  // -------------------------------------------------------------
  // LEVEL 1: First Flight
  // Teaching: Red bird mechanics, basic wooden structure
  // -------------------------------------------------------------
  {
    id: 1,
    name: 'First Flight',
    birdQueue: ['red', 'red', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [15000, 25000, 35000],
    pigs: [
      { type: 'small', x: 850, y: 604 },
      { type: 'small', x: 850, y: 498 },
    ],
    blocks: [
      // Ground Wooden Pillars
      { material: 'wood', x: 800, y: 575, width: 20, height: 90 },
      { material: 'wood', x: 900, y: 575, width: 20, height: 90 },
      // Mid Plank
      { material: 'wood', x: 850, y: 522, width: 140, height: 16 },
      // Upper Wooden Pillars
      { material: 'wood', x: 810, y: 474, width: 16, height: 80 },
      { material: 'wood', x: 890, y: 474, width: 16, height: 80 },
      // Top Roof Plank
      { material: 'wood', x: 850, y: 426, width: 120, height: 16 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 2: Glass Shatter
  // Teaching: The Blues bird (shatters glass easily)
  // -------------------------------------------------------------
  {
    id: 2,
    name: 'Glass Shatter',
    birdQueue: ['blues', 'red', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [18000, 30000, 42000],
    pigs: [
      { type: 'small', x: 750, y: 604 },
      { type: 'small', x: 900, y: 604 },
      { type: 'small', x: 900, y: 500 },
    ],
    blocks: [
      // Left Glass Chamber
      { material: 'glass', x: 710, y: 575, width: 14, height: 90 },
      { material: 'glass', x: 790, y: 575, width: 14, height: 90 },
      { material: 'glass', x: 750, y: 523, width: 100, height: 14 },

      // Right Glass Tower (2 levels)
      { material: 'glass', x: 850, y: 575, width: 14, height: 90 },
      { material: 'glass', x: 950, y: 575, width: 14, height: 90 },
      { material: 'glass', x: 900, y: 523, width: 120, height: 14 },
      { material: 'glass', x: 865, y: 476, width: 14, height: 80 },
      { material: 'glass', x: 935, y: 476, width: 14, height: 80 },
      { material: 'glass', x: 900, y: 429, width: 90, height: 14 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 3: Timber Destruction
  // Teaching: Chuck (speed boost bird, cuts wood)
  // -------------------------------------------------------------
  {
    id: 3,
    name: 'Timber Destruction',
    birdQueue: ['chuck', 'red', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [20000, 36000, 52000],
    pigs: [
      { type: 'small', x: 850, y: 604 },
      { type: 'medium', x: 850, y: 480 },
      { type: 'small', x: 850, y: 367 },
    ],
    blocks: [
      // Tier 1 (Base)
      { material: 'wood', x: 790, y: 570, width: 18, height: 100 },
      { material: 'wood', x: 910, y: 570, width: 18, height: 100 },
      { material: 'wood', x: 850, y: 511, width: 150, height: 18 },
      // Tier 2 (Middle)
      { material: 'wood', x: 800, y: 452, width: 18, height: 100 },
      { material: 'wood', x: 900, y: 452, width: 18, height: 100 },
      { material: 'wood', x: 850, y: 393, width: 130, height: 18 },
      // Tier 3 (Top)
      { material: 'wood', x: 815, y: 333, width: 16, height: 100 },
      { material: 'wood', x: 885, y: 333, width: 16, height: 100 },
      { material: 'wood', x: 850, y: 275, width: 100, height: 16 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 4: Stone Wall
  // Teaching: Bomb (explosive bird, demolishes stone)
  // -------------------------------------------------------------
  {
    id: 4,
    name: 'Stone Wall',
    birdQueue: ['bomb', 'chuck', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [22000, 40000, 60000],
    pigs: [
      { type: 'medium', x: 770, y: 598 },
      { type: 'medium', x: 910, y: 598 },
      { type: 'medium', x: 840, y: 474 },
    ],
    blocks: [
      // Base Heavy Stone Bunker
      { material: 'stone', x: 710, y: 570, width: 30, height: 100 },
      { material: 'stone', x: 840, y: 570, width: 30, height: 100 },
      { material: 'stone', x: 970, y: 570, width: 30, height: 100 },
      { material: 'stone', x: 840, y: 508, width: 280, height: 24 },
      // Upper Stone Fortress
      { material: 'stone', x: 780, y: 456, width: 24, height: 80 },
      { material: 'stone', x: 900, y: 456, width: 24, height: 80 },
      { material: 'stone', x: 840, y: 406, width: 160, height: 20 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 5: Top Down Attack
  // Teaching: Matilda (egg drop from above)
  // -------------------------------------------------------------
  {
    id: 5,
    name: 'Top Down Attack',
    birdQueue: ['matilda', 'blues', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [25000, 45000, 65000],
    pigs: [
      { type: 'small', x: 800, y: 604 },
      { type: 'medium', x: 900, y: 598 },
      { type: 'small', x: 850, y: 604 },
    ],
    blocks: [
      // Front Heavy Frontal Shield (Blocks direct horizontal hits)
      { material: 'stone', x: 700, y: 540, width: 40, height: 160 },
      // Rear Heavy Wall
      { material: 'stone', x: 1000, y: 540, width: 30, height: 160 },
      // Solid Overhead Slab
      { material: 'stone', x: 850, y: 448, width: 330, height: 24 },
      // Top Glass Skylight Structure (Fragile entry point for Matilda egg)
      { material: 'glass', x: 810, y: 396, width: 16, height: 80 },
      { material: 'glass', x: 890, y: 396, width: 16, height: 80 },
      { material: 'glass', x: 850, y: 349, width: 100, height: 14 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 6: TNT Reaction
  // Teaching: Explosive chain reactions via TNT barrels
  // -------------------------------------------------------------
  {
    id: 6,
    name: 'TNT Reaction',
    birdQueue: ['red', 'chuck', 'blues'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [28000, 50000, 72000],
    pigs: [
      { type: 'small', x: 750, y: 486 },
      { type: 'medium', x: 950, y: 480 },
      { type: 'small', x: 850, y: 390 },
    ],
    blocks: [
      // Ground Supports mixed with TNT
      { material: 'wood', x: 720, y: 570, width: 20, height: 100 },
      { material: 'tnt', x: 780, y: 600, width: 40, height: 40 },
      { material: 'stone', x: 850, y: 570, width: 24, height: 100 },
      { material: 'tnt', x: 920, y: 600, width: 40, height: 40 },
      { material: 'wood', x: 980, y: 570, width: 20, height: 100 },
      // Platform 1
      { material: 'wood', x: 850, y: 511, width: 300, height: 18 },
      // Upper Pillars
      { material: 'glass', x: 790, y: 462, width: 16, height: 80 },
      { material: 'glass', x: 910, y: 462, width: 16, height: 80 },
      // Platform 2 & Top Roof
      { material: 'wood', x: 850, y: 414, width: 160, height: 16 },
      { material: 'glass', x: 820, y: 376, width: 14, height: 60 },
      { material: 'glass', x: 880, y: 376, width: 14, height: 60 },
      { material: 'glass', x: 850, y: 339, width: 90, height: 14 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 7: Rolling Boulders
  // Teaching: Rolling physics and boulder environmental hazards
  // -------------------------------------------------------------
  {
    id: 7,
    name: 'Rolling Boulders',
    birdQueue: ['chuck', 'bomb', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [30000, 55000, 80000],
    pigs: [
      { type: 'small', x: 800, y: 604 },
      { type: 'medium', x: 1050, y: 598 },
      { type: 'small', x: 1120, y: 604 },
    ],
    blocks: [
      // Sloped Wooden Ramp with Boulder on Top
      { material: 'wood', x: 650, y: 611, width: 200, height: 18 },
      { material: 'glass', x: 760, y: 590, width: 16, height: 60 },
      { material: 'boulder', x: 650, y: 577, width: 50, height: 50 },
      // Upper Boulder Shelf
      { material: 'stone', x: 900, y: 540, width: 160, height: 20 },
      { material: 'tnt', x: 860, y: 512, width: 36, height: 36 },
      { material: 'boulder', x: 930, y: 502, width: 56, height: 56 },
      // Lower Pig Shelters
      { material: 'wood', x: 835, y: 585, width: 70, height: 14, angle: 90 },
      { material: 'stone', x: 965, y: 585, width: 70, height: 18, angle: 90 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 8: Fortress of Joy
  // Teaching: Armored Helmet Pigs & Multi-material composite walls
  // -------------------------------------------------------------
  {
    id: 8,
    name: 'Fortress of Joy',
    birdQueue: ['blues', 'bomb', 'chuck', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [35000, 65000, 95000],
    pigs: [
      { type: 'small', x: 740, y: 604 },
      { type: 'helmet', x: 740, y: 452 },
      { type: 'medium', x: 940, y: 598 },
      { type: 'helmet', x: 840, y: 452 },
    ],
    blocks: [
      // Outer Glass Shield
      { material: 'glass', x: 680, y: 560, width: 14, height: 120 },
      // Ground Supports
      { material: 'stone', x: 780, y: 560, width: 26, height: 120 },
      { material: 'tnt', x: 840, y: 600, width: 40, height: 40 },
      { material: 'stone', x: 900, y: 560, width: 26, height: 120 },
      { material: 'wood', x: 990, y: 560, width: 20, height: 120 },
      // Central Deck
      { material: 'stone', x: 840, y: 489, width: 260, height: 22 },
      // Upper Wooden Citadel
      { material: 'wood', x: 790, y: 438, width: 18, height: 80 },
      { material: 'wood', x: 890, y: 438, width: 18, height: 80 },
      { material: 'wood', x: 840, y: 389, width: 130, height: 18 },
      // Top Glass Cupola
      { material: 'glass', x: 815, y: 355, width: 12, height: 50 },
      { material: 'glass', x: 865, y: 355, width: 12, height: 50 },
      { material: 'glass', x: 840, y: 324, width: 70, height: 12 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 9: Piggie Palace
  // Teaching: Complex twin-tower structure with 5 pigs & TNT core
  // -------------------------------------------------------------
  {
    id: 9,
    name: 'Piggie Palace',
    birdQueue: ['matilda', 'bomb', 'chuck', 'blues', 'red'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [40000, 75000, 110000],
    pigs: [
      { type: 'small', x: 730, y: 604 },
      { type: 'helmet', x: 840, y: 538 },
      { type: 'small', x: 950, y: 604 },
      { type: 'medium', x: 730, y: 458 },
      { type: 'helmet', x: 1060, y: 594 },
    ],
    blocks: [
      // Left Tower Base
      { material: 'stone', x: 680, y: 560, width: 24, height: 120 },
      { material: 'stone', x: 780, y: 560, width: 24, height: 120 },
      { material: 'stone', x: 730, y: 490, width: 130, height: 20 },

      // Center Courtyard & Bridge
      { material: 'tnt', x: 840, y: 600, width: 40, height: 40 },
      { material: 'wood', x: 840, y: 572, width: 96, height: 16 },

      // Right Tower Base
      { material: 'stone', x: 900, y: 560, width: 24, height: 120 },
      { material: 'stone', x: 1000, y: 560, width: 24, height: 120 },
      { material: 'stone', x: 950, y: 490, width: 130, height: 20 },

      // Upper Left Spire
      { material: 'wood', x: 700, y: 440, width: 16, height: 80 },
      { material: 'wood', x: 760, y: 440, width: 16, height: 80 },
      { material: 'wood', x: 730, y: 392, width: 90, height: 16 },

      // Upper Right Spire
      { material: 'glass', x: 920, y: 440, width: 14, height: 80 },
      { material: 'glass', x: 980, y: 440, width: 14, height: 80 },
      { material: 'glass', x: 950, y: 393, width: 90, height: 14 },

      // Central Royal Boulder Crest
      { material: 'boulder', x: 730, y: 360, width: 48, height: 48 },
    ],
  },

  // -------------------------------------------------------------
  // LEVEL 10: Grand Finale
  // Teaching: Massive multi-structure showcase level with 6 happy pigs & full bird queue
  // -------------------------------------------------------------
  {
    id: 10,
    name: 'Grand Finale',
    birdQueue: ['red', 'blues', 'chuck', 'bomb', 'matilda'],
    slingshotPos: { x: 200, y: 500 },
    starThresholds: [45000, 80000, 130000],
    pigs: [
      { type: 'small', x: 680, y: 604 },
      { type: 'helmet', x: 800, y: 450 },
      { type: 'medium', x: 920, y: 454 },
      { type: 'small', x: 1040, y: 604 },
      { type: 'helmet', x: 675, y: 458 },
      { type: 'medium', x: 1045, y: 462 },
    ],
    blocks: [
      // Outer Left Outpost
      { material: 'glass', x: 630, y: 560, width: 14, height: 120 },
      { material: 'wood', x: 720, y: 560, width: 18, height: 120 },
      { material: 'wood', x: 670, y: 492, width: 110, height: 16 },

      // Central Fortress Base
      { material: 'stone', x: 750, y: 560, width: 28, height: 120 },
      { material: 'tnt', x: 800, y: 600, width: 40, height: 40 },
      { material: 'stone', x: 860, y: 560, width: 28, height: 120 },
      { material: 'tnt', x: 920, y: 600, width: 40, height: 40 },
      { material: 'stone', x: 980, y: 560, width: 28, height: 120 },

      // Main Deck
      { material: 'stone', x: 860, y: 488, width: 270, height: 24 },

      // Middle Citadel Tier
      { material: 'wood', x: 760, y: 426, width: 20, height: 100 },
      { material: 'wood', x: 840, y: 426, width: 20, height: 100 },
      { material: 'wood', x: 960, y: 426, width: 20, height: 100 },
      { material: 'wood', x: 860, y: 367, width: 240, height: 18 },

      // Upper Crown Tier
      { material: 'tnt', x: 860, y: 340, width: 36, height: 36 },
      { material: 'glass', x: 800, y: 318, width: 14, height: 80 },
      { material: 'glass', x: 920, y: 318, width: 14, height: 80 },
      { material: 'stone', x: 860, y: 269, width: 160, height: 18 },
      { material: 'boulder', x: 860, y: 234, width: 52, height: 52 },

      // Outer Right Outpost
      { material: 'wood', x: 1080, y: 560, width: 20, height: 120 },
      { material: 'wood', x: 1010, y: 560, width: 20, height: 120 },
      { material: 'wood', x: 1045, y: 492, width: 100, height: 16 },
    ],
  },
];

/**
 * Helper to retrieve a level by ID.
 * Defaults to level 1 if requested level is not found.
 */
export function getLevelById(id: number): LevelData {
  const found = LEVELS.find((l) => l.id === id);
  return found || LEVELS[0];
}
