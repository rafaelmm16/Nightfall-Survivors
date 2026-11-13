export class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  private lastGemTime = 0;
  private gemPitchStep = 0;
  private lastHitTime = 0;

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

  playTone(opts: {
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

  playShoot(kind: 'wand' | 'whip' | 'lightning' | 'axe' = 'wand'): void {
    if (kind === 'whip') {
      this.playTone({ freq: 340, endFreq: 110, duration: 0.11, type: 'sawtooth', volume: 0.06 });
    } else if (kind === 'lightning') {
      this.playTone({ freq: 920, endFreq: 180, duration: 0.14, type: 'sawtooth', volume: 0.07 });
    } else if (kind === 'axe') {
      this.playTone({ freq: 240, endFreq: 130, duration: 0.12, type: 'triangle', volume: 0.07 });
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

