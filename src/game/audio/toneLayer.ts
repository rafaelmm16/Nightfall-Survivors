'use client';

import type * as ToneType from 'tone';

/**
 * Lazy-loaded Tone.js polyphonic synthesizer for rich harmonic stingers
 * (level-up fanfare, chest/evolution chimes, boss warnings, parry resonance).
 * Safe for SSR and Node unit tests (no-op until initialized on browser gesture).
 */
class ToneSynthLayer {
  private tone: typeof ToneType | null = null;
  private poly: ToneType.PolySynth | null = null;
  private bass: ToneType.Synth | null = null;
  private loading = false;
  private volume = 0.7;
  private muted = false;

  async init(): Promise<void> {
    if (typeof window === 'undefined' || this.poly || this.loading) return;
    this.loading = true;
    try {
      const Tone = await import('tone');
      await Tone.start();
      const reverb = new Tone.Reverb({ decay: 1.8, wet: 0.32 }).toDestination();
      const poly = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.015, decay: 0.24, sustain: 0.12, release: 0.45 },
      }).connect(reverb);
      poly.volume.value = -12;

      const bass = new Tone.Synth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.02, decay: 0.35, sustain: 0.1, release: 0.5 },
      }).connect(reverb);
      bass.volume.value = -14;

      this.tone = Tone;
      this.poly = poly;
      this.bass = bass;
      this.applyVolume();
    } catch {
      // Fallback silently to existing ZzFX / Web Audio layer
    } finally {
      this.loading = false;
    }
  }

  setVolume(vol: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = muted;
    this.applyVolume();
  }

  private applyVolume(): void {
    if (!this.poly || !this.bass) return;
    if (this.muted || this.volume <= 0.01) {
      this.poly.volume.value = -Infinity;
      this.bass.volume.value = -Infinity;
      return;
    }
    const db = -24 + this.volume * 16;
    this.poly.volume.value = db;
    this.bass.volume.value = db - 2;
  }

  playLevelUpChord(): void {
    if (!this.poly || !this.tone || this.muted || this.volume <= 0.01) return;
    try {
      const now = this.tone.now();
      this.poly.triggerAttackRelease(['D4', 'F4', 'A4', 'D5'], '8n', now);
      this.poly.triggerAttackRelease(['F5'], '4n', now + 0.09);
    } catch {}
  }

  playChestFanfare(): void {
    if (!this.poly || !this.tone || this.muted || this.volume <= 0.01) return;
    try {
      const now = this.tone.now();
      this.poly.triggerAttackRelease(['A4', 'C#5'], '16n', now);
      this.poly.triggerAttackRelease(['E5', 'A5'], '4n', now + 0.08);
    } catch {}
  }

  playBossHorn(): void {
    if (!this.bass || !this.tone || this.muted || this.volume <= 0.01) return;
    try {
      const now = this.tone.now();
      this.bass.triggerAttackRelease('D2', '4n', now);
      this.bass.triggerAttackRelease('C#2', '2n', now + 0.18);
    } catch {}
  }
}

export const toneSynth = new ToneSynthLayer();
