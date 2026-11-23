import { MapId } from './data';

const BIOME_SCALES: Record<MapId, { notes: number[]; tempoMs: number; wave: OscillatorType; bassWave: OscillatorType }> = {
  graveyard: {
    // Gothic D Minor / Harmonic Minor arpeggio
    notes: [146.83, 174.61, 220, 261.63, 220, 174.61, 164.81, 138.59],
    tempoMs: 340,
    wave: 'sine',
    bassWave: 'triangle',
  },
  volcano: {
    // Phrygian Dominant fiery tension
    notes: [110, 116.54, 138.59, 146.83, 164.81, 174.61, 164.81, 138.59],
    tempoMs: 280,
    wave: 'sawtooth',
    bassWave: 'sawtooth',
  },
  glacier: {
    // Crystalline Dorian high shimmer
    notes: [220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 246.94],
    tempoMs: 360,
    wave: 'triangle',
    bassWave: 'sine',
  },
  swamp: {
    // Chromatic eerie mire theme
    notes: [130.81, 155.56, 185, 196, 185, 155.56, 146.83, 123.47],
    tempoMs: 320,
    wave: 'triangle',
    bassWave: 'triangle',
  },
};

const BOSS_NOTES = [110, 116.54, 146.83, 164.81, 174.61, 220, 174.61, 116.54];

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
  private currentBiome: MapId = 'graveyard';
  private zzfxMod: typeof import('zzfx') | null = null;

  init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx || this.ctx.state === 'closed') {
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
    if (this.zzfxMod?.ZZFX?.audioContext?.state === 'suspended') {
      this.zzfxMod.ZZFX.audioContext.resume().catch(() => {});
    }
    if (!this.zzfxMod) {
      import('zzfx')
        .then((m) => {
          this.zzfxMod = m;
        })
        .catch(() => {});
    }
  }

  private playZzfx(params: Array<number | undefined>): void {
    if (this.muted || this.sfxVolume <= 0.01 || typeof window === 'undefined') return;
    if (!this.zzfxMod) return;
    try {
      const { ZZFX } = this.zzfxMod;
      if (ZZFX.audioContext && ZZFX.audioContext.state !== 'running') {
        if (ZZFX.audioContext.state === 'suspended') {
          ZZFX.audioContext.resume().catch(() => {});
        }
        return;
      }
      const samples = ZZFX.buildSamples(...params);
      ZZFX.playSamples([samples], this.sfxVolume);
    } catch {}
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

  setBiomeMusic(mapId: MapId): void {
    if (this.currentBiome === mapId) return;
    this.currentBiome = mapId;
    if (this.musicTimer) {
      this.stopMusic();
      this.startMusic(mapId);
    }
  }

  startMusic(mapId?: MapId): void {
    this.init();
    if (mapId) this.currentBiome = mapId;
    if (this.musicTimer) return;
    const biomeCfg = BIOME_SCALES[this.currentBiome] || BIOME_SCALES.graveyard;

    this.musicTimer = setInterval(() => {
      if (this.muted || this.musicVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running') return;
      const cfg = BIOME_SCALES[this.currentBiome] || BIOME_SCALES.graveyard;
      const scale = this.bossMusicActive ? BOSS_NOTES : cfg.notes;
      const freq = scale[this.musicStep % scale.length];
      const bassVol = 0.045 * this.musicVolume;
      const leadVol = (this.bossMusicActive ? 0.048 : 0.032) * this.musicVolume;

      if (this.musicStep % 2 === 0) {
        this.playRawTone({
          freq: freq * 0.5,
          duration: 0.42,
          type: this.bossMusicActive ? 'sawtooth' : cfg.bassWave,
          volume: bassVol,
        });
      }
      this.playRawTone({
        freq,
        endFreq: freq * 0.995,
        duration: this.bossMusicActive ? 0.24 : 0.34,
        type: this.bossMusicActive ? 'sawtooth' : cfg.wave,
        volume: leadVol,
      });
      this.musicStep++;
    }, biomeCfg.tempoMs);
  }

  stopMusic(): void {
    this.bossMusicActive = false;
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
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const {
      freq = 440,
      endFreq = null,
      duration = 0.1,
      type = 'sine',
      volume = 0.1,
      delay = 0,
    } = opts;
    if (volume <= 0.002) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {}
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
    if (this.zzfxMod) {
      this.playZzfx([0.35, 0.08, 150, 0.003, 0.01, 0.05, 1, 1.2, -12, 0, 0, 0, 0, 0.4]);
    } else {
      this.playTone({ freq: 160, endFreq: 65, duration: 0.06, type: 'square', volume: 0.05 });
    }
  }

  playPlayerHurt(): void {
    if (this.zzfxMod) {
      this.playZzfx([0.7, 0.05, 145, 0.01, 0.04, 0.16, 2, 1.5, -6, 0, 0, 0, 0, 0.6, 0, 0.2]);
    } else {
      this.playTone({ freq: 140, endFreq: 55, duration: 0.18, type: 'sawtooth', volume: 0.14 });
    }
  }

  playParry(): void {
    if (this.zzfxMod) {
      this.playZzfx([0.8, 0.02, 880, 0.002, 0.05, 0.22, 1, 1.8, 4, 0, 320, 0.04, 0, 0.1]);
    } else {
      this.playTone({ freq: 880, endFreq: 1320, duration: 0.16, type: 'triangle', volume: 0.14 });
    }
  }

  playShoot(kind: 'wand' | 'whip' | 'lightning' | 'axe' | 'totem' = 'wand'): void {
    if (kind === 'whip') {
      if (this.zzfxMod) {
        this.playZzfx([0.45, 0.06, 320, 0.005, 0.02, 0.09, 2, 1.2, -15, 0, 0, 0, 0, 0.5]);
      } else {
        this.playTone({ freq: 340, endFreq: 110, duration: 0.11, type: 'sawtooth', volume: 0.06 });
      }
    } else if (kind === 'lightning') {
      if (this.zzfxMod) {
        this.playZzfx([0.55, 0.08, 720, 0.003, 0.03, 0.14, 3, 1.4, -18, 0, 0, 0, 0, 0.7, 18]);
      } else {
        this.playTone({ freq: 920, endFreq: 180, duration: 0.14, type: 'sawtooth', volume: 0.07 });
      }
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
