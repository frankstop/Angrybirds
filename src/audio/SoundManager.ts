/**
 * SoundManager
 * Web Audio API synthesizer and audio manager for Happy Birds.
 * Generates custom synthesized SFX and background music procedurally with zero external audio assets.
 */
export class SoundManager {
  private static instance: SoundManager;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;

  private isMuted: boolean = false;
  private masterVol: number = 0.8;
  private sfxVol: number = 0.9;
  private bgmVol: number = 0.5;

  private bgmTimer: number | null = null;
  private bgmPlaying: boolean = false;

  private constructor() {
    this.initAudioContext();
  }

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  /**
   * Initialize AudioContext and setup unlock handlers for browser autoplay restrictions.
   */
  private initAudioContext(): void {
    if (typeof window === 'undefined') return;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;

      this.ctx = new AudioCtxClass();

      // Master Gain Nodes
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVol;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol;
      this.sfxGain.connect(this.masterGain);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmVol;
      this.bgmGain.connect(this.masterGain);

      // User interaction listener to resume context if suspended
      const unlockAudio = () => {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('touchstart', unlockAudio);
      };

      window.addEventListener('pointerdown', unlockAudio);
      window.addEventListener('keydown', unlockAudio);
      window.addEventListener('touchstart', unlockAudio);
    } catch (e) {
      console.warn('Web Audio API not supported in this environment', e);
    }
  }

  /**
   * Ensure AudioContext is active before playing sound.
   */
  public resumeContext(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // ==========================================
  // VOLUME & MUTE CONTROLS
  // ==========================================

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : this.masterVol, this.ctx.currentTime);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setMasterVolume(vol: number): void {
    this.masterVol = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.masterVol, this.ctx.currentTime);
    }
  }

  public setSfxVolume(vol: number): void {
    this.sfxVol = Math.max(0, Math.min(1, vol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.sfxVol, this.ctx.currentTime);
    }
  }

  public setBgmVolume(vol: number): void {
    this.bgmVol = Math.max(0, Math.min(1, vol));
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(this.bgmVol, this.ctx.currentTime);
    }
  }

  // ==========================================
  // NOISE BUFFER HELPER
  // ==========================================

  private createNoiseBuffer(duration: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // ==========================================
  // SFX IMPLEMENTATIONS
  // ==========================================

  /**
   * Slingshot Stretch: Creaking pitch string tension sound
   */
  public playSlingshotStretch(pullRatio: number = 0.5): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    const baseFreq = 120 + pullRatio * 180;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq + 40, now + 0.08);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * Slingshot Release: Whoosh launch sound
   */
  public playSlingshotRelease(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const noiseBuffer = this.createNoiseBuffer(0.2);
    if (!noiseBuffer) return;

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.18);
    filter.Q.value = 3.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
    noise.stop(now + 0.18);
  }

  /**
   * Bird Launch Chirp
   */
  public playBirdLaunch(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1600, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(1000, now + 0.16);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  /**
   * Ability: Blues Split Chime
   */
  public playBluesSplit(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const freqs = [1046.5, 1318.5, 1567.98]; // C6, E6, G6
    freqs.forEach((freq, idx) => {
      const now = this.ctx!.currentTime + idx * 0.04;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.15);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now);
      osc.stop(now + 0.15);
    });
  }

  /**
   * Ability: Chuck Acceleration Zoom
   */
  public playChuckBoost(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.25);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  /**
   * Ability: Bomb Fuse Spark & Boom
   */
  public playBombFuse(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const noiseBuffer = this.createNoiseBuffer(0.3);
    if (!noiseBuffer) return;

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3000, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
    noise.stop(now + 0.3);
  }

  public playBombBoom(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;

    // Sub-bass Boom
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.5);

    // Explosive Noise Burst
    const noiseBuffer = this.createNoiseBuffer(0.4);
    if (noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, now);
      filter.frequency.linearRampToValueAtTime(100, now + 0.4);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.6, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);

      noise.start(now);
      noise.stop(now + 0.4);
    }
  }

  /**
   * Ability: Matilda Egg Drop & Pop
   */
  public playMatildaEggDrop(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;

    // Whistle Slide
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.15);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.15);

    // Egg Pop
    const popTime = now + 0.12;
    const popOsc = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();

    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(350, popTime);
    popOsc.frequency.exponentialRampToValueAtTime(700, popTime + 0.08);

    popGain.gain.setValueAtTime(0.4, popTime);
    popGain.gain.exponentialRampToValueAtTime(0.01, popTime + 0.08);

    popOsc.connect(popGain);
    popGain.connect(this.sfxGain);

    popOsc.start(popTime);
    popOsc.stop(popTime + 0.08);
  }

  /**
   * Material Impact: Glass Shatter (High Chime)
   */
  public playGlassShatter(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const freqs = [2400, 3200, 4800, 6000];

    freqs.forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq + Math.random() * 200, now);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  /**
   * Material Impact: Wood Crunch
   */
  public playWoodCrunch(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.1);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * Material Impact: Stone Thud
   */
  public playStoneThud(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.15);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Material Impact: TNT Explosion Boom
   */
  public playTntExplosion(): void {
    this.playBombBoom();
  }

  /**
   * Pig SFX: Giggle / Oink
   */
  public playPigGiggle(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.linearRampToValueAtTime(650, now + 0.06);
    osc.frequency.linearRampToValueAtTime(500, now + 0.12);
    osc.frequency.linearRampToValueAtTime(720, now + 0.18);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.22);
  }

  /**
   * Pig Defeat Pop
   */
  public playPigDefeat(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * Victory Fanfare & Star Chimes
   */
  public playStarChime(starCount: number = 1): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const pitches = [523.25, 659.25, 783.99]; // C5, E5, G5
    const pitch = pitches[Math.min(starCount - 1, 2)];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 2, now + 0.3);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  public playVictoryFanfare(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    this.resumeContext();

    const notes = [
      { f: 523.25, d: 0.12 }, // C5
      { f: 659.25, d: 0.12 }, // E5
      { f: 783.99, d: 0.12 }, // G5
      { f: 1046.50, d: 0.35 }, // C6
    ];

    let t = this.ctx.currentTime;
    notes.forEach((n) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, t);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + n.d);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(t);
      osc.stop(t + n.d);
      t += n.d * 0.9;
    });
  }

  // ==========================================
  // BACKGROUND MUSIC LOOP
  // ==========================================

  public startBgm(): void {
    if (this.bgmPlaying || !this.ctx || !this.bgmGain) return;
    this.bgmPlaying = true;
    this.resumeContext();

    const melody = [
      261.63, 329.63, 392.00, 523.25,
      349.23, 440.00, 523.25, 698.46,
      392.00, 493.88, 587.33, 783.99,
      523.25, 392.00, 329.63, 261.63,
    ];

    let noteIdx = 0;
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmPlaying || !this.ctx || !this.bgmGain || this.isMuted) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(melody[noteIdx], now);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(now);
      osc.stop(now + 0.22);

      noteIdx = (noteIdx + 1) % melody.length;
    }, 250);
  }

  public playClick(): void {
    this.playSlingshotStretch(0.2);
  }

  public playSlingshotPull(ratio: number = 0.5): void {
    this.playSlingshotStretch(ratio);
  }

  public playLaunch(): void {
    this.playSlingshotRelease();
    this.playBirdLaunch();
  }

  public playAbility(type: string): void {
    switch (type.toLowerCase()) {
      case 'blue':
      case 'blues':
        this.playBluesSplit();
        break;
      case 'chuck':
      case 'yellow':
        this.playChuckBoost();
        break;
      case 'bomb':
      case 'black':
        this.playBombBoom();
        break;
      case 'matilda':
      case 'white':
        this.playMatildaEggDrop();
        break;
      case 'red':
      default:
        this.playBirdLaunch();
        break;
    }
  }

  public playImpact(mat: 'glass' | 'wood' | 'stone' | 'tnt' | 'ice'): void {
    switch (mat) {
      case 'glass':
      case 'ice':
        this.playGlassShatter();
        break;
      case 'wood':
        this.playWoodCrunch();
        break;
      case 'stone':
        this.playStoneThud();
        break;
      case 'tnt':
        this.playTntExplosion();
        break;
      default:
        this.playWoodCrunch();
        break;
    }
  }

  public playPigPop(): void {
    this.playPigDefeat();
  }

  public playStar(starIndex: number = 1): void {
    this.playStarChime(starIndex);
  }

  public playVictory(): void {
    this.playVictoryFanfare();
  }

  public playFailure(): void {
    this.playPigGiggle();
  }

  // Static helper to call singleton methods directly
  public static playClick(): void { SoundManager.getInstance().playClick(); }
  public static playSlingshotPull(ratio: number = 0.5): void { SoundManager.getInstance().playSlingshotPull(ratio); }
  public static playLaunch(): void { SoundManager.getInstance().playLaunch(); }
  public static playAbility(type: string): void { SoundManager.getInstance().playAbility(type); }
  public static playImpact(mat: any): void { SoundManager.getInstance().playImpact(mat); }
  public static playPigPop(): void { SoundManager.getInstance().playPigPop(); }
  public static playPigGiggle(): void { SoundManager.getInstance().playPigGiggle(); }
  public static playStarChime(starIndex: number = 1): void { SoundManager.getInstance().playStarChime(starIndex); }
  public static playStar(starIndex: number = 1): void { SoundManager.getInstance().playStar(starIndex); }
  public static playVictoryFanfare(): void { SoundManager.getInstance().playVictoryFanfare(); }
  public static playVictory(): void { SoundManager.getInstance().playVictory(); }
  public static playFailure(): void { SoundManager.getInstance().playFailure(); }
  public static toggleMute(): boolean { return SoundManager.getInstance().toggleMute(); }
}

export const soundManager = SoundManager.getInstance();

