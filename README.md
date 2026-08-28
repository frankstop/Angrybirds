# Happy Birds (Angry Birds 1-for-1 Showcase Clone)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-blue)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.80%2B-red)](https://phaser.io/)
[![Matter.js](https://img.shields.io/badge/Matter.js-0.19-green)](https://brm.io/matter-js/)

**Happy Birds** is a 1-for-1 faithful physics puzzle clone showcase of the classic 2009 *Angry Birds* game, built using **Phaser 4 + TypeScript + Matter.js**. 

The signature twist of this showcase is that the birds and pigs are joyfully **happy**! All underlying mechanics, slingshot controls, bird abilities, material strengths, structural destructibility, kinetic impulse damage, scoring, 10,000pt unused bird bonuses, star ratings, camera motion, and level progression strictly mirror the original game design specification.

---

## 🎮 Play Online

Try the live playable web version hosted on GitHub Pages:
**[https://frankstop.github.io/Angrybirds/](https://frankstop.github.io/Angrybirds/)**

---

## ✨ Features

- **Happy Character Roster & Special Abilities**:
  - **Happy Red**: Baseline projectile with strong direct impact force.
  - **Happy Blues**: Mid-flight screen tap splits 1 bird into 3 spreading projectiles (-15°, 0°, +15°) to shatter brittle Glass/Ice.
  - **Happy Chuck**: Mid-flight tap triggers a sudden 2.5x speed acceleration dash forward to penetrate Wood beams.
  - **Happy Bomb**: Heavy stone breaker that explodes on tap or 2.0s post-impact with radial shockwave forces.
  - **Happy Matilda**: Mid-flight tap drops an explosive egg downward while her body recoils violently upward and forward.
- **Dynamic Physics & Destructibility**:
  - Ballistic gravity, elastic slingshot rubber bands, pull vector limits, and trajectory prediction arc preview.
  - Trajectory trail retention (records previous shot flight path for aim adjustment).
  - Realistic Matter.js rigid body mechanics (gravity, friction 0.8, restitution 0.2, torque, angular momentum, stack stability).
  - Kinetic damage model (\(\text{damage} = \text{relativeVelocity} \times \text{mass} \times 1.2\)).
  - Glass, Wood, Stone, TNT explosion barrels, and Boulders with cracking overlays and particle debris bursts.
  - Pig damage states (wobble, happy bruise expressions, defeat pops).
- **10 Handcrafted Puzzle Levels**:
  - Full Angry Birds teaching sequence ranging from simple wooden towers to complex multi-structure pig castles with TNT chain reactions.
- **Progression & UI/UX**:
  - Main Menu, Episode Card Select ("Poached Eggs"), 10-level grid with 1–3 star ratings, high score persistence (`localStorage`).
  - 10,000 points bonus per unused bird upon level victory.
  - Victory modal with 1–3 star popping animations and `canvas-confetti` bursts.
  - Failure modal with cheerful pig prompts and instant replay access.
- **Zero External Assets (Procedural Engine)**:
  - Procedural HTML5 Canvas vector texture generator for all characters, blocks, TNT, backgrounds, and UI icons.
  - Custom Web Audio API synthesizer for slingshot creaks, launch whooshes, bird chirps, ability SFX, material crunches, explosions, pig giggles, star chimes, and victory fanfares.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js (v18+)
- npm / pnpm / yarn

### Installation
```bash
# Clone repository
git clone https://github.com/frankstop/Angrybirds.git
cd Angrybirds

# Install dependencies
npm install

# Start Vite local dev server
npm run dev # or npx vite --port 3000
```
Open `http://localhost:3000` in your web browser.

### Production Build
```bash
# Type check and build bundle
npm run build # or npx vite build
```

---

## 🛠️ Architecture

```
src/
├── assets/
│   └── AssetGenerator.ts       # Procedural Canvas vector texture generator
├── audio/
│   └── SoundManager.ts         # Web Audio API synthesizer & sound manager
├── levels/
│   ├── levelData.ts            # 10 handcrafted level definitions & star thresholds
│   └── LevelLoader.ts          # Matter.js physics level loader
├── objects/
│   ├── Bird.ts                 # Red, Blues, Chuck, Bomb, Matilda classes
│   ├── Slingshot.ts            # Drag controller, rubber bands & trajectory trail
│   ├── Block.ts                # Glass, Wood, Stone, TNT, Boulder objects
│   └── Pig.ts                  # Small, Medium, Helmet pig objects
├── physics/
│   ├── DamageSystem.ts         # Kinetic impact damage & explosion radial force
│   └── TrajectoryPredictor.ts  # Ballistic arc math & preview rendering
├── scenes/
│   ├── BootScene.ts            # Preloader & asset generation phase
│   ├── MenuScene.ts            # Animated main menu with parallax hills
│   ├── LevelSelectScene.ts     # Level selection grid & star progress
│   └── GameScene.ts            # Core gameplay scene & turn resolution
├── ui/
│   ├── HUD.ts                  # Score counter, high score, pause button
│   └── Modals.ts               # Victory & Failure overlays with confetti
└── utils/
    └── Storage.ts              # LocalStorage progress persistence
```

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
