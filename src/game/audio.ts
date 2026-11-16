export class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  public sfxVolume = 0.85;
  public musicVolume = 0.35;
  private lastGemTime = 0;
  private gemPitchStep = 0;
  private lastHitTime = 0;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;
  private bossMusicActive = false;

  init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
  }

  setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
  }

  setBossMusic(active: boolean): void {
    this.bossMusicActive = active;
  }

  startMusic(): void {
    this.init();
    if (this.musicTimer) return;
    // Dark Gothic minor arpeggio + sub-bass pulse
    const calmNotes = [110, 130.81, 164.81, 196, 164.81, 130.81, 146.83, 174.61];
    const bossNotes = [110, 116.54, 146.83, 164.81, 174.61, 164.81, 146.83, 116.54];
    this.musicTimer = setInterval(() => {
      if (this.muted || this.musicVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running') return;
      const scale = this.bossMusicActive ? bossNotes : calmNotes;
      const freq = scale[this.musicStep % scale.length];
      const bassVol = 0.045 * this.musicVolume;
      const leadVol = (this.bossMusicActive ? 0.045 : 0.03) * this.musicVolume;
      if (this.musicStep % 2 === 0) {
        this.playRawTone({
          freq: freq * 0.5,
          duration: 0.42,
          type: 'triangle',
          volume: bassVol,
        });
      }
      this.playRawTone({
        freq,
        endFreq: freq * 0.995,
        duration: this.bossMusicActive ? 0.24 : 0.34,
        type: this.bossMusicActive ? 'sawtooth' : 'sine',
        volume: leadVol,
      });
      this.musicStep++;
    }, 340);
  }

  stopMusic(): void {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playRawTone(opts: {
    freq?: number;
    endFreq?: number | null;
    duration?: number;
    type?: OscillatorType;
    volume?: number;
    delay?: number;
  }): void {
    if (this.muted || !this.ctx) return;
    const {
      freq = 440,
      endFreq = null,
      duration = 0.1,
      type = 'sine',
      volume = 0.1,
      delay = 0,
    } = opts;
    if (volume <= 0.0005) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playTone(opts: {
    freq?: number;
    endFreq?: number | null;
    duration?: number;
    type?: OscillatorType;
    volume?: number;
    delay?: number;
  }): void {
    this.playRawTone({ ...opts, volume: (opts.volume ?? 0.1) * this.sfxVolume });
  }

  playGem(): void {
    if (this.muted || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastGemTime < 32) return;
    if (now - this.lastGemTime < 350) {
      this.gemPitchStep = Math.min(12, this.gemPitchStep + 1);
    } else {
      this.gemPitchStep = 0;
    }
    this.lastGemTime = now;
    const baseFreq = 520 * Math.pow(1.06, this.gemPitchStep);
    this.playTone({ freq: baseFreq, endFreq: baseFreq * 1.25, duration: 0.08, type: 'triangle', volume: 0.08 });
  }

  playHit(): void {
    if (this.muted || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastHitTime < 45) return;
    this.lastHitTime = now;
    this.playTone({ freq: 160, endFreq: 65, duration: 0.06, type: 'square', volume: 0.05 });
  }

  playPlayerHurt(): void {
    this.playTone({ freq: 140, endFreq: 55, duration: 0.18, type: 'sawtooth', volume: 0.14 });
  }

  playShoot(kind: 'wand' | 'whip' | 'lightning' | 'axe' | 'totem' = 'wand'): void {
    if (kind === 'whip') {
      this.playTone({ freq: 340, endFreq: 110, duration: 0.11, type: 'sawtooth', volume: 0.06 });
    } else if (kind === 'lightning') {
      this.playTone({ freq: 920, endFreq: 180, duration: 0.14, type: 'sawtooth', volume: 0.07 });
    } else if (kind === 'axe') {
      this.playTone({ freq: 240, endFreq: 130, duration: 0.12, type: 'triangle', volume: 0.07 });
    } else if (kind === 'totem') {
      this.playTone({ freq: 196, endFreq: 293.66, duration: 0.16, type: 'triangle', volume: 0.08 });
    } else {
      this.playTone({ freq: 640, endFreq: 320, duration: 0.07, type: 'sine', volume: 0.05 });
    }
  }

  playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone({ freq: n, duration: 0.18, type: 'triangle', volume: 0.11, delay: i * 0.07 });
    });
  }

  playChest(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => {
      this.playTone({ freq: n, duration: 0.2, type: 'sine', volume: 0.12, delay: i * 0.06 });
    });
  }

  playBossWarning(): void {
    this.playTone({ freq: 110, endFreq: 85, duration: 0.45, type: 'sawtooth', volume: 0.14 });
    this.playTone({ freq: 110, endFreq: 85, duration: 0.45, type: 'sawtooth', volume: 0.14, delay: 0.5 });
  }

  playGameOver(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone({ freq: n, duration: 0.28, type: 'sawtooth', volume: 0.1, delay: i * 0.14 });
    });
  }
}

export const gameAudio = new SoundEngine();

