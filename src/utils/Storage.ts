export interface LevelData {
  unlocked: boolean;
  highScore: number;
  stars: number;
}

export interface SaveData {
  muted: boolean;
  levels: Record<number, LevelData>;
}

const STORAGE_KEY = 'happy_birds_save_v1';
const TOTAL_LEVELS = 10;

function getDefaultSaveData(): SaveData {
  const levels: Record<number, LevelData> = {};
  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    levels[i] = {
      unlocked: i === 1, // Level 1 is unlocked by default
      highScore: 0,
      stars: 0,
    };
  }
  return {
    muted: false,
    levels,
  };
}

export class Storage {
  public static getSaveData(): SaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultSaveData();
      const parsed = JSON.parse(raw) as SaveData;
      const defaultData = getDefaultSaveData();
      for (let i = 1; i <= TOTAL_LEVELS; i++) {
        if (!parsed.levels[i]) {
          parsed.levels[i] = defaultData.levels[i];
        }
      }
      return parsed;
    } catch (e) {
      console.warn('Failed to parse save data, returning defaults', e);
      return getDefaultSaveData();
    }
  }

  private static save(data: SaveData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to write to localStorage', e);
    }
  }

  public static isLevelUnlocked(levelId: number): boolean {
    if (levelId === 1) return true;
    const data = this.getSaveData();
    return !!data.levels[levelId]?.unlocked;
  }

  public static getStars(levelId: number): number {
    const data = this.getSaveData();
    return data.levels[levelId]?.stars || 0;
  }

  public static getHighScore(levelId: number): number {
    const data = this.getSaveData();
    return data.levels[levelId]?.highScore || 0;
  }

  public static getTotalStars(): number {
    const data = this.getSaveData();
    let sum = 0;
    for (let i = 1; i <= TOTAL_LEVELS; i++) {
      sum += data.levels[i]?.stars || 0;
    }
    return sum;
  }

  public static saveLevelResult(
    levelId: number,
    score: number,
    stars: number
  ): { isNewHighScore: boolean; newlyUnlockedNext: boolean } {
    const data = this.getSaveData();
    if (!data.levels[levelId]) {
      data.levels[levelId] = { unlocked: true, highScore: 0, stars: 0 };
    }

    const currentLevel = data.levels[levelId];
    let isNewHighScore = false;
    let newlyUnlockedNext = false;

    if (score > currentLevel.highScore) {
      currentLevel.highScore = score;
      isNewHighScore = true;
    }

    if (stars > currentLevel.stars) {
      currentLevel.stars = stars;
    }

    // Unlock next level if stars >= 1 and next level exists
    if (stars >= 1 && levelId < TOTAL_LEVELS) {
      const nextLevelId = levelId + 1;
      if (!data.levels[nextLevelId]) {
        data.levels[nextLevelId] = { unlocked: true, highScore: 0, stars: 0 };
        newlyUnlockedNext = true;
      } else if (!data.levels[nextLevelId].unlocked) {
        data.levels[nextLevelId].unlocked = true;
        newlyUnlockedNext = true;
      }
    }

    this.save(data);
    return { isNewHighScore, newlyUnlockedNext };
  }

  public static isMuted(): boolean {
    return this.getSaveData().muted;
  }

  public static setMuted(muted: boolean): void {
    const data = this.getSaveData();
    data.muted = muted;
    this.save(data);
  }

  public static resetProgress(): void {
    this.save(getDefaultSaveData());
  }
}
