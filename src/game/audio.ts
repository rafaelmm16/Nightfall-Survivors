import { toneSynth } from './audio/toneLayer';
import { MapId } from './data';

export type MusicTrackId =
  | 'menu'
  | 'graveyard'
  | 'volcano'
  | 'glacier'
  | 'swamp'
  | 'cathedral'
  | 'abyss'
  | 'desert'
  | 'citadel'
  | 'blood_forest'
  | 'sunken_ruins'
  | 'boss'
  | 'eclipse_boss';

export type WeaponSoundKind =
  | 'wand'
  | 'whip'
  | 'lightning'
  | 'axe'
  | 'totem'
  | 'fire'
  | 'frost'
  | 'blade'
  | 'holy'
  | 'void'
  | 'poison'
  | 'bow';

interface TrackDef {
  id: MusicTrackId;
  label: string;
  stepMs: number; // 16th/8th-note grid duration in ms
  leadWave: OscillatorType;
  leadFilterHz: number;
  bassWave: OscillatorType;
  bassFilterHz: number;
  padWave: OscillatorType;
  padVol: number;
  drumIntensity: number; // 0 = no drums, 1 = standard, 1.35 = intense boss
  // 32-step sequences (0 = rest)
  melody: number[];
  counter: number[];
  bass: number[];
  chords: Array<[number, number, number] | null>; // triggered on steps 0, 8, 16, 24
  kickMask: number[]; // 16-step pattern looped
  snareMask: number[];
  hatMask: number[];
}

// Note frequency helpers (Hz)
const N = {
  C2: 65.41, Cs2: 69.3, D2: 73.42, Ds2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Gs2: 103.83, A2: 110.0, As2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, As3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, As4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0,
};

export const MUSIC_TRACKS: Record<MusicTrackId, TrackDef> = {
  menu: {
    id: 'menu',
    label: 'Santuário da Noite',
    stepMs: 320,
    leadWave: 'triangle',
    leadFilterHz: 1850,
    bassWave: 'sine',
    bassFilterHz: 320,
    padWave: 'triangle',
    padVol: 0.048,
    drumIntensity: 0.2,
    // Haunting D minor sanctuary bells & harpsichord phrasing
    melody: [
      N.D4, 0, N.A4, N.F4, 0, N.E4, N.D4, 0,
      N.As3, 0, N.F4, N.D4, 0, N.C4, N.A3, 0,
      N.G3, 0, N.D4, N.As4, 0, N.A4, N.G4, 0,
      N.A4, 0, N.E4, N.Cs4, 0, N.E4, N.D4, 0,
    ],
    counter: [
      0, N.F3, 0, 0, N.A3, 0, 0, N.F3,
      0, N.D3, 0, 0, N.F3, 0, 0, N.D3,
      0, N.As3, 0, 0, N.D4, 0, 0, N.As3,
      0, N.A3, 0, 0, N.Cs4, 0, 0, N.A3,
    ],
    bass: [
      N.D2, 0, 0, 0, N.D2, 0, 0, 0,
      N.As2, 0, 0, 0, N.As2, 0, 0, 0,
      N.G2, 0, 0, 0, N.G2, 0, 0, 0,
      N.A2, 0, 0, 0, N.A2, 0, N.Cs2, 0,
    ],
    chords: [
      [N.D3, N.F3, N.A3],
      [N.As2, N.D3, N.F3],
      [N.G2, N.As2, N.D3],
      [N.A2, N.Cs3, N.E3],
    ],
    kickMask: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snareMask: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    hatMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  },

  graveyard: {
    id: 'graveyard',
    label: 'Cemitério dos Esquecidos',
    stepMs: 225,
    leadWave: 'sawtooth',
    leadFilterHz: 1550,
    bassWave: 'triangle',
    bassFilterHz: 420,
    padWave: 'triangle',
    padVol: 0.036,
    drumIntensity: 0.9,
    // Baroque D harmonic minor gothic action motif
    melody: [
      N.D4, N.F4, N.A4, N.D5, N.C5, N.As4, N.A4, 0,
      N.G4, N.As4, N.D5, N.As4, N.A4, N.G4, N.F4, 0,
      N.E4, N.G4, N.As4, N.G4, N.F4, N.E4, N.D4, N.F4,
      N.E4, N.Cs4, N.A3, N.Cs4, N.E4, N.A4, N.G4, N.E4,
    ],
    counter: [
      0, 0, N.F3, 0, N.A3, 0, N.F3, 0,
      0, 0, N.G3, 0, N.As3, 0, N.G3, 0,
      0, 0, N.E3, 0, N.G3, 0, N.F3, 0,
      0, 0, N.A3, 0, N.Cs4, 0, N.A3, 0,
    ],
    bass: [
      N.D2, 0, N.D3, 0, N.D2, 0, N.A2, 0,
      N.G2, 0, N.G3, 0, N.G2, 0, N.D3, 0,
      N.As2, 0, N.As2, 0, N.G2, 0, N.G2, 0,
      N.A2, 0, N.A2, N.Cs3, N.E3, 0, N.A2, 0,
    ],
    chords: [
      [N.D3, N.F3, N.A3],
      [N.G2, N.As2, N.D3],
      [N.As2, N.D3, N.F3],
      [N.A2, N.Cs3, N.E3],
    ],
    kickMask: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatMask: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
  },

  volcano: {
    id: 'volcano',
    label: 'Cratera de Obsidiana',
    stepMs: 205,
    leadWave: 'sawtooth',
    leadFilterHz: 1950,
    bassWave: 'sawtooth',
    bassFilterHz: 480,
    padWave: 'sawtooth',
    padVol: 0.028,
    drumIntensity: 1.1,
    // Fiery A Phrygian Dominant driving riff
    melody: [
      N.A3, N.As3, N.Cs4, N.D4, N.E4, N.F4, N.E4, N.Cs4,
      N.D4, 0, N.E4, N.F4, N.G4, N.F4, N.E4, 0,
      N.A4, N.G4, N.F4, N.E4, N.D4, N.Cs4, N.As3, N.A3,
      N.As3, N.Cs4, N.E4, N.Cs4, N.As3, 0, N.A3, 0,
    ],
    counter: [
      N.E3, 0, 0, N.A3, 0, N.As3, 0, 0,
      N.F3, 0, 0, N.D3, 0, N.E3, 0, 0,
      N.Cs4, 0, N.A3, 0, N.F3, 0, N.E3, 0,
      N.G3, 0, N.F3, 0, N.E3, 0, N.Cs3, 0,
    ],
    bass: [
      N.A2, N.A2, 0, N.As2, N.A2, 0, N.E2, 0,
      N.D2, N.D2, 0, N.F2, N.E2, 0, N.D2, 0,
      N.A2, 0, N.As2, 0, N.Cs3, 0, N.A2, 0,
      N.G2, 0, N.F2, 0, N.E2, N.E2, N.As2, 0,
    ],
    chords: [
      [N.A2, N.Cs3, N.E3],
      [N.D3, N.F3, N.A3],
      [N.A2, N.Cs3, N.E3],
      [N.As2, N.D3, N.F3],
    ],
    kickMask: [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatMask: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
  },

  glacier: {
    id: 'glacier',
    label: 'Abismo Glacial',
    stepMs: 255,
    leadWave: 'triangle',
    leadFilterHz: 2600,
    bassWave: 'sine',
    bassFilterHz: 360,
    padWave: 'sine',
    padVol: 0.044,
    drumIntensity: 0.65,
    // Crystalline A Dorian icy shimmer
    melody: [
      N.E5, 0, N.C5, N.A4, 0, N.B4, N.D5, 0,
      N.Fs5, 0, N.E5, N.D5, 0, N.B4, N.A4, 0,
      N.G4, N.A4, N.B4, N.D5, N.E5, 0, N.D5, N.B4,
      N.C5, 0, N.B4, N.A4, 0, N.E4, N.A4, 0,
    ],
    counter: [
      0, N.A4, 0, 0, N.E4, 0, 0, N.A4,
      0, N.B4, 0, 0, N.Fs4, 0, 0, N.B4,
      0, N.G4, 0, 0, N.D4, 0, 0, N.G4,
      0, N.A4, 0, 0, N.E4, 0, 0, N.C4,
    ],
    bass: [
      N.A2, 0, 0, N.E3, 0, 0, N.A2, 0,
      N.Fs2, 0, 0, N.Cs3, 0, 0, N.Fs2, 0,
      N.G2, 0, 0, N.D3, 0, 0, N.G2, 0,
      N.E2, 0, 0, N.B2, 0, 0, N.E2, 0,
    ],
    chords: [
      [N.A3, N.C4, N.E4],
      [N.Fs3, N.A3, N.D4],
      [N.G3, N.B3, N.D4],
      [N.E3, N.G3, N.B3],
    ],
    kickMask: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatMask: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0],
  },

  swamp: {
    id: 'swamp',
    label: 'Pântano Sombrio',
    stepMs: 240,
    leadWave: 'triangle',
    leadFilterHz: 1350,
    bassWave: 'triangle',
    bassFilterHz: 340,
    padWave: 'triangle',
    padVol: 0.04,
    drumIntensity: 0.8,
    // Murky C minor / diminished eerie mire
    melody: [
      N.C4, 0, N.Ds4, N.Fs4, N.G4, 0, N.Fs4, N.Ds4,
      N.F4, 0, N.Gs4, N.G4, N.F4, 0, N.Ds4, 0,
      N.C4, N.D4, N.Ds4, N.G4, N.Gs4, 0, N.G4, N.Fs4,
      N.G4, 0, N.D4, N.B3, N.C4, 0, 0, 0,
    ],
    counter: [
      0, N.G3, 0, 0, N.Ds3, 0, 0, N.C3,
      0, N.F3, 0, 0, N.C3, 0, 0, N.Gs2,
      0, N.G3, 0, 0, N.Ds3, 0, 0, N.C3,
      0, N.G3, 0, 0, N.B2, 0, N.G2, 0,
    ],
    bass: [
      N.C2, 0, N.G2, 0, N.Fs2, 0, N.C2, 0,
      N.F2, 0, N.C3, 0, N.Gs2, 0, N.F2, 0,
      N.Ds2, 0, N.As2, 0, N.Gs2, 0, N.G2, 0,
      N.G2, 0, N.Fs2, 0, N.G2, 0, N.B2, 0,
    ],
    chords: [
      [N.C3, N.Ds3, N.G3],
      [N.F2, N.Gs2, N.C3],
      [N.Ds3, N.G3, N.As3],
      [N.G2, N.B2, N.D3],
    ],
    kickMask: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    hatMask: [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
  },

  cathedral: {
    id: 'cathedral',
    label: 'Catedral Carmesim',
    stepMs: 225,
    leadWave: 'sawtooth',
    leadFilterHz: 1950,
    bassWave: 'triangle',
    bassFilterHz: 420,
    padWave: 'triangle',
    padVol: 0.048,
    drumIntensity: 0.9,
    // Grand G minor gothic pipe-organ & Baroque countermelody
    melody: [
      N.G4, 0, N.As4, N.D5, N.C5, 0, N.As4, N.A4,
      N.As4, 0, N.G4, N.Fs4, N.G4, 0, N.D4, 0,
      N.Ds4, 0, N.G4, N.C5, N.As4, 0, N.A4, N.G4,
      N.Fs4, 0, N.A4, N.D5, N.A4, 0, N.Fs4, 0,
    ],
    counter: [
      0, N.D4, 0, 0, N.G4, 0, 0, N.D4,
      0, N.D4, 0, 0, N.As3, 0, 0, N.G3,
      0, N.C4, 0, 0, N.G3, 0, 0, N.Ds3,
      0, N.D4, 0, 0, N.Fs3, 0, N.D3, 0,
    ],
    bass: [
      N.G2, 0, N.D3, 0, N.G2, 0, N.Fs2, 0,
      N.G2, 0, N.As2, 0, N.D3, 0, N.G2, 0,
      N.Ds2, 0, N.As2, 0, N.C2, 0, N.G2, 0,
      N.D2, 0, N.A2, 0, N.D2, 0, N.Fs2, 0,
    ],
    chords: [
      [N.G3, N.As3, N.D4],
      [N.G3, N.As3, N.D4],
      [N.Ds3, N.G3, N.As3],
      [N.D3, N.Fs3, N.A3],
    ],
    kickMask: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatMask: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
  },

  abyss: {
    id: 'abyss',
    label: 'Abismo Astral',
    stepMs: 215,
    leadWave: 'triangle',
    leadFilterHz: 2350,
    bassWave: 'sawtooth',
    bassFilterHz: 390,
    padWave: 'sine',
    padVol: 0.052,
    drumIntensity: 0.95,
    // Ethereal F# minor cosmic arpeggio & deep synth pulse
    melody: [
      N.Fs4, N.A4, N.Cs5, 0, N.E5, 0, N.Cs5, N.B4,
      N.A4, 0, N.Gs4, N.Fs4, N.E4, 0, N.Fs4, 0,
      N.D4, N.Fs4, N.A4, 0, N.Cs5, 0, N.B4, N.A4,
      N.Gs4, 0, N.B4, N.Cs5, N.E5, 0, N.Cs5, 0,
    ],
    counter: [
      0, N.Cs4, 0, N.Fs4, 0, N.A4, 0, 0,
      0, N.Cs4, 0, N.E4, 0, N.Gs4, 0, 0,
      0, N.A3, 0, N.D4, 0, N.Fs4, 0, 0,
      0, N.Gs3, 0, N.Cs4, 0, N.E4, 0, 0,
    ],
    bass: [
      N.Fs2, 0, N.Fs2, 0, N.Cs3, 0, N.Fs2, 0,
      N.E2, 0, N.E2, 0, N.B2, 0, N.E2, 0,
      N.D2, 0, N.D2, 0, N.A2, 0, N.D2, 0,
      N.Cs2, 0, N.Cs2, 0, N.Gs2, 0, N.Cs2, 0,
    ],
    chords: [
      [N.Fs3, N.A3, N.Cs4],
      [N.E3, N.Gs3, N.B3],
      [N.D3, N.Fs3, N.A3],
      [N.Cs3, N.F3, N.Gs3],
    ],
    kickMask: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatMask: [1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1],
  },

  desert: {
    id: 'desert',
    label: 'Dunas do Crepúsculo',
    stepMs: 205,
    leadWave: 'sawtooth',
    leadFilterHz: 1950,
    bassWave: 'triangle',
    bassFilterHz: 420,
    padWave: 'sine',
    padVol: 0.044,
    drumIntensity: 0.9,
    // Hypnotic D Phrygian Dominant desert melody
    melody: [
      N.D4, 0, N.Ds4, N.Fs4, N.G4, 0, N.A4, 0,
      N.As4, N.A4, N.G4, N.Fs4, N.Ds4, 0, N.D4, 0,
      N.A4, 0, N.As4, N.A4, N.G4, 0, N.Fs4, N.G4,
      N.Ds4, 0, N.Fs4, N.Ds4, N.D4, 0, 0, 0,
    ],
    counter: [
      0, N.A3, 0, N.D4, 0, N.Ds4, 0, 0,
      0, N.G3, 0, N.As3, 0, N.A3, 0, 0,
      0, N.D4, 0, N.Fs4, 0, N.Ds4, 0, 0,
      0, N.A3, 0, N.D4, 0, 0, 0, 0,
    ],
    bass: [
      N.D2, 0, N.D2, N.A2, N.D2, 0, N.Ds2, 0,
      N.G2, 0, N.G2, N.D3, N.G2, 0, N.Fs2, 0,
      N.As2, 0, N.A2, 0, N.G2, 0, N.Fs2, 0,
      N.Ds2, 0, N.Ds2, 0, N.D2, 0, N.A2, 0,
    ],
    chords: [
      [N.D3, N.Fs3, N.A3],
      [N.Ds3, N.G3, N.As3],
      [N.G3, N.As3, N.D4],
      [N.D3, N.Fs3, N.A3],
    ],
    kickMask: [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0],
    hatMask: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
  },

  citadel: {
    id: 'citadel',
    label: 'Cidadela do Relâmpago',
    stepMs: 185,
    leadWave: 'square',
    leadFilterHz: 2600,
    bassWave: 'sawtooth',
    bassFilterHz: 520,
    padWave: 'triangle',
    padVol: 0.04,
    drumIntensity: 1.0,
    // High-voltage E minor storm arpeggio
    melody: [
      N.E4, N.G4, N.B4, N.E5, 0, N.D5, N.B4, N.G4,
      N.C5, 0, N.B4, N.A4, N.G4, 0, N.Fs4, 0,
      N.E4, N.B4, N.E5, 0, N.Fs5, 0, N.E5, N.D5,
      N.C5, N.B4, N.A4, N.G4, N.Fs4, 0, N.E4, 0,
    ],
    counter: [
      0, N.B3, 0, N.E4, 0, N.G4, 0, N.B3,
      0, N.C4, 0, N.E4, 0, N.D4, 0, N.B3,
      0, N.E4, 0, N.G4, 0, N.B4, 0, N.E4,
      0, N.A3, 0, N.C4, 0, N.B3, 0, 0,
    ],
    bass: [
      N.E2, N.E2, 0, N.B2, N.E2, 0, N.G2, 0,
      N.C2, N.C2, 0, N.G2, N.D2, 0, N.A2, 0,
      N.E2, N.E2, 0, N.B2, N.E2, 0, N.D2, 0,
      N.C2, 0, N.A2, 0, N.B2, 0, N.E2, 0,
    ],
    chords: [
      [N.E3, N.G3, N.B3],
      [N.C3, N.E3, N.G3],
      [N.D3, N.Fs3, N.A3],
      [N.B2, N.E3, N.Fs3],
    ],
    kickMask: [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatMask: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },

  blood_forest: {
    id: 'blood_forest',
    label: 'Floresta de Sangue',
    stepMs: 210,
    leadWave: 'sawtooth',
    leadFilterHz: 1800,
    bassWave: 'triangle',
    bassFilterHz: 400,
    padWave: 'triangle',
    padVol: 0.042,
    drumIntensity: 0.95,
    // Dark B harmonic minor crimson woodland hunt
    melody: [
      N.B4, 0, N.D5, N.Fs5, N.E5, 0, N.D5, N.Cs5,
      N.B4, 0, N.As4, N.B4, N.G4, 0, N.Fs4, 0,
      N.E4, N.G4, N.B4, N.D5, N.Cs5, 0, N.B4, N.A4,
      N.G4, 0, N.Fs4, N.As4, N.Cs5, 0, N.B4, 0,
    ],
    counter: [
      0, N.Fs4, 0, N.B3, 0, N.D4, 0, N.Fs4,
      0, N.G3, 0, N.B3, 0, N.D4, 0, N.G3,
      0, N.E3, 0, N.G3, 0, N.B3, 0, N.E3,
      0, N.Fs3, 0, N.As3, 0, N.Cs4, 0, N.Fs3,
    ],
    bass: [
      N.B2, 0, N.Fs2, 0, N.B2, 0, N.D3, 0,
      N.G2, 0, N.D3, 0, N.G2, 0, N.Fs2, 0,
      N.E2, 0, N.B2, 0, N.E2, 0, N.G2, 0,
      N.Fs2, 0, N.Cs3, 0, N.Fs2, 0, N.As2, 0,
    ],
    chords: [
      [N.B2, N.D3, N.Fs3],
      [N.G2, N.B2, N.D3],
      [N.E2, N.G2, N.B2],
      [N.Fs2, N.As2, N.Cs3],
    ],
    kickMask: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatMask: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1],
  },

  sunken_ruins: {
    id: 'sunken_ruins',
    label: 'Ruínas Submersas',
    stepMs: 235,
    leadWave: 'triangle',
    leadFilterHz: 2200,
    bassWave: 'sine',
    bassFilterHz: 350,
    padWave: 'sine',
    padVol: 0.05,
    drumIntensity: 0.78,
    // Deep oceanic E Dorian flowing abyssal chimes
    melody: [
      N.E4, N.G4, N.B4, 0, N.Cs5, 0, N.B4, N.A4,
      N.G4, 0, N.Fs4, N.E4, N.D4, 0, N.E4, 0,
      N.B4, N.A4, N.G4, 0, N.Fs4, 0, N.A4, N.G4,
      N.Fs4, 0, N.E4, N.D4, N.E4, 0, N.B3, 0,
    ],
    counter: [
      0, N.B3, 0, N.E4, 0, N.G4, 0, N.B3,
      0, N.A3, 0, N.D4, 0, N.Fs4, 0, N.A3,
      0, N.G3, 0, N.B3, 0, N.D4, 0, N.G3,
      0, N.Fs3, 0, N.A3, 0, N.B3, 0, 0,
    ],
    bass: [
      N.E2, 0, 0, N.B2, 0, 0, N.E2, 0,
      N.D2, 0, 0, N.A2, 0, 0, N.D2, 0,
      N.C2, 0, 0, N.G2, 0, 0, N.A2, 0,
      N.B2, 0, 0, N.Fs2, 0, 0, N.E2, 0,
    ],
    chords: [
      [N.E3, N.G3, N.B3],
      [N.D3, N.Fs3, N.A3],
      [N.C3, N.E3, N.G3],
      [N.B2, N.D3, N.Fs3],
    ],
    kickMask: [1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatMask: [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  },

  boss: {
    id: 'boss',
    label: 'Ira do Chefe',
    stepMs: 180,
    leadWave: 'sawtooth',
    leadFilterHz: 2250,
    bassWave: 'sawtooth',
    bassFilterHz: 540,
    padWave: 'sawtooth',
    padVol: 0.032,
    drumIntensity: 1.25,
    // Relentless A minor gothic boss duel
    melody: [
      N.A4, N.E4, N.A4, N.C5, N.B4, N.G4, N.B4, N.D5,
      N.C5, N.A4, N.E5, N.D5, N.C5, N.B4, N.A4, N.Gs4,
      N.A4, N.E4, N.F4, N.E4, N.D4, N.C4, N.B3, N.E4,
      N.Gs4, N.B4, N.E5, N.D5, N.C5, N.B4, N.Gs4, N.E4,
    ],
    counter: [
      N.A3, 0, N.C4, 0, N.G3, 0, N.B3, 0,
      N.F3, 0, N.A3, 0, N.E3, 0, N.Gs3, 0,
      N.A3, 0, N.F3, 0, N.D3, 0, N.E3, 0,
      N.E3, 0, N.Gs3, 0, N.B3, 0, N.E3, 0,
    ],
    bass: [
      N.A2, N.A2, N.E2, N.A2, N.G2, N.G2, N.D2, N.G2,
      N.F2, N.F2, N.C2, N.F2, N.E2, N.E2, N.Gs2, N.E2,
      N.A2, N.A2, N.F2, N.F2, N.D2, N.D2, N.E2, N.E2,
      N.E2, N.Gs2, N.B2, N.E3, N.E2, N.E2, N.Gs2, N.B2,
    ],
    chords: [
      [N.A2, N.C3, N.E3],
      [N.F2, N.A2, N.C3],
      [N.D2, N.F2, N.A2],
      [N.E2, N.Gs2, N.B2],
    ],
    kickMask: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0],
    snareMask: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1],
    hatMask: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },

  eclipse_boss: {
    id: 'eclipse_boss',
    label: 'O Senhor do Eclipse',
    stepMs: 168,
    leadWave: 'sawtooth',
    leadFilterHz: 2550,
    bassWave: 'sawtooth',
    bassFilterHz: 600,
    padWave: 'sawtooth',
    padVol: 0.038,
    drumIntensity: 1.4,
    // Apocalyptic D minor / tritone final boss climax
    melody: [
      N.D5, N.F5, N.E5, N.D5, N.Cs5, N.A4, N.D5, N.E5,
      N.F5, N.G5, N.F5, N.E5, N.D5, N.C5, N.As4, N.A4,
      N.As4, N.D5, N.C5, N.As4, N.A4, N.G4, N.F4, N.E4,
      N.D4, N.F4, N.A4, N.Cs5, N.E5, N.G5, N.F5, N.E5,
    ],
    counter: [
      N.D4, 0, N.A3, 0, N.Cs4, 0, N.A3, 0,
      N.As3, 0, N.F3, 0, N.A3, 0, N.F3, 0,
      N.G3, 0, N.D3, 0, N.F3, 0, N.D3, 0,
      N.A3, 0, N.Cs4, 0, N.E4, 0, N.A3, 0,
    ],
    bass: [
      N.D2, N.D2, N.A2, N.D2, N.Cs2, N.Cs2, N.A2, N.Cs2,
      N.As2, N.As2, N.F2, N.As2, N.A2, N.A2, N.E2, N.A2,
      N.G2, N.G2, N.D2, N.G2, N.F2, N.F2, N.C2, N.F2,
      N.A2, N.A2, N.Cs3, N.A2, N.E2, N.A2, N.Cs3, N.E3,
    ],
    chords: [
      [N.D3, N.F3, N.A3],
      [N.As2, N.D3, N.F3],
      [N.G2, N.As2, N.D3],
      [N.A2, N.Cs3, N.E3],
    ],
    kickMask: [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
    snareMask: [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1],
    hatMask: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public muted = false;
  public sfxVolume = 0.85;
  public musicVolume = 0.35;

  private musicDucked = false;
  private lastGemTime = 0;
  private gemPitchStep = 0;
  private lastHitTime = 0;
  private lastCritTime = 0;
  private lastDeathTime = 0;
  private lastShootByKind: Partial<Record<WeaponSoundKind, number>> = {};

  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;
  private bossMusicActive = false;
  private eclipseBossActive = false;
  private currentBiome: MapId = 'graveyard';
  private activeTrack: MusicTrackId = 'graveyard';
  private playingTrackId: MusicTrackId | null = null;

  init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupBuses();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.syncBusGains();
    toneSynth.init().catch(() => {});
  }

  private setupBuses(): void {
    if (!this.ctx) return;
    try {
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      comp.connect(this.ctx.destination);

      const mBus = this.ctx.createGain();
      const mFilter = this.ctx.createBiquadFilter();
      mFilter.type = 'lowpass';
      mFilter.frequency.value = 4600;
      mBus.connect(mFilter);
      mFilter.connect(comp);
      this.musicBus = mBus;

      const sBus = this.ctx.createGain();
      sBus.connect(comp);
      this.sfxBus = sBus;

      // Pre-compute 1.5s reusable white noise buffer for percussion & SFX
      const sr = this.ctx.sampleRate || 44100;
      const buf = this.ctx.createBuffer(1, Math.floor(sr * 1.5), sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      this.syncBusGains();
    } catch {}
  }

  private syncBusGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duckMult = this.musicDucked ? 0.38 : 1;
    const targetMusic = this.muted ? 0 : this.musicVolume * duckMult;
    const targetSfx = this.muted ? 0 : this.sfxVolume;
    try {
      this.musicBus?.gain.setTargetAtTime(targetMusic, now, 0.06);
      this.sfxBus?.gain.setTargetAtTime(targetSfx, now, 0.02);
    } catch {}
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    this.syncBusGains();
    toneSynth.setVolume(this.sfxVolume, this.muted);
    return this.muted;
  }

  setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.syncBusGains();
    toneSynth.setVolume(this.sfxVolume, this.muted);
  }

  setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.syncBusGains();
  }

  setMusicDucked(ducked: boolean): void {
    if (this.musicDucked === ducked) return;
    this.musicDucked = ducked;
    this.syncBusGains();
  }

  getActiveTrack(): MusicTrackId {
    return this.activeTrack;
  }

  isMusicPlaying(): boolean {
    return this.musicTimer !== null;
  }

  private resolveBiomeTrack(mapId: MapId): MusicTrackId {
    return mapId;
  }

  private resolveCombatTrack(): MusicTrackId {
    if (this.eclipseBossActive) return 'eclipse_boss';
    if (this.bossMusicActive) return 'boss';
    return this.resolveBiomeTrack(this.currentBiome);
  }

  setBossMusic(active: boolean, isEclipse = false): void {
    const nextEclipse = active && isEclipse;
    if (this.bossMusicActive === active && this.eclipseBossActive === nextEclipse) return;
    this.bossMusicActive = active;
    this.eclipseBossActive = nextEclipse;
    if (this.musicTimer && this.activeTrack !== 'menu') {
      const desired = this.resolveCombatTrack();
      if (desired !== this.playingTrackId) {
        this.startTrack(desired);
      }
    }
  }

  setBiomeMusic(mapId: MapId): void {
    this.currentBiome = mapId;
    if (this.musicTimer && this.activeTrack !== 'menu' && !this.bossMusicActive) {
      this.startTrack(this.resolveBiomeTrack(mapId));
    }
  }

  startMenuMusic(): void {
    this.bossMusicActive = false;
    this.eclipseBossActive = false;
    this.startTrack('menu');
  }

  startMusic(mapId?: MapId): void {
    if (mapId) this.currentBiome = mapId;
    this.startTrack(this.resolveCombatTrack());
  }

  startTrack(trackId: MusicTrackId): void {
    this.init();
    this.activeTrack = trackId;
    if (this.musicTimer && this.playingTrackId === trackId) return;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.playingTrackId = trackId;
    this.musicStep = 0;

    const track = MUSIC_TRACKS[trackId] || MUSIC_TRACKS.graveyard;
    this.musicTimer = setInterval(() => {
      if (this.muted || this.musicVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep(track, this.musicStep);
      this.musicStep = (this.musicStep + 1) % 32;
    }, track.stepMs);
  }

  stopMusic(): void {
    this.bossMusicActive = false;
    this.eclipseBossActive = false;
    this.playingTrackId = null;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicStep(track: TrackDef, step: number): void {
    if (!this.ctx || !this.musicBus) return;
    const stepSec = track.stepMs / 1000;

    // 1. Atmospheric Gothic Chord Pad (every 8 steps = 1 bar)
    if (step % 8 === 0) {
      const chord = track.chords[Math.floor(step / 8) % track.chords.length];
      if (chord) {
        for (const freq of chord) {
          this.playSynthNote({
            bus: 'music',
            freq,
            duration: stepSec * 7.6,
            attack: 0.14,
            type: track.padWave,
            filterHz: 950,
            volume: track.padVol * 0.45,
          });
        }
      }
    }

    // 2. Driving Bass / Organ Pedal
    const bassFreq = track.bass[step % track.bass.length];
    if (bassFreq > 0) {
      this.playSynthNote({
        bus: 'music',
        freq: bassFreq,
        duration: stepSec * 1.45,
        attack: 0.01,
        type: track.bassWave,
        filterHz: track.bassFilterHz,
        volume: 0.13,
      });
    }

    // 3. Lead Melody / Harpsichord / Bell
    const melFreq = track.melody[step % track.melody.length];
    if (melFreq > 0) {
      this.playSynthNote({
        bus: 'music',
        freq: melFreq,
        endFreq: melFreq * 0.998,
        duration: stepSec * 1.35,
        attack: 0.008,
        type: track.leadWave,
        filterHz: track.leadFilterHz,
        volume: 0.085,
      });
      // Subtle octave bell shimmer on strong beats for Glacier, Abyss, Sunken Ruins & Menu
      if (
        (track.id === 'glacier' ||
          track.id === 'abyss' ||
          track.id === 'sunken_ruins' ||
          track.id === 'menu') &&
        step % 4 === 0
      ) {
        this.playSynthNote({
          bus: 'music',
          freq: melFreq * 2,
          duration: stepSec * 1.1,
          attack: 0.005,
          type: 'sine',
          volume: 0.024,
        });
      }
    }

    // 4. Counter-melody arpeggio
    const counterFreq = track.counter[step % track.counter.length];
    if (counterFreq > 0) {
      this.playSynthNote({
        bus: 'music',
        freq: counterFreq,
        duration: stepSec * 0.95,
        attack: 0.006,
        type: 'triangle',
        filterHz: 1400,
        volume: 0.048,
      });
    }

    // 5. Percussion Layer
    if (track.drumIntensity > 0) {
      const pIdx = step % 16;
      const d = track.drumIntensity;
      if (track.kickMask[pIdx]) {
        this.playDrumKick(0.16 * Math.min(1.2, d));
      }
      if (track.snareMask[pIdx]) {
        this.playDrumSnare(0.08 * Math.min(1.25, d));
      }
      if (track.hatMask[pIdx]) {
        this.playDrumHat(0.028 * Math.min(1.2, d));
      }
    }
  }

  private playDrumKick(volume: number): void {
    if (!this.ctx || !this.musicBus) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.musicBus);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {}
  }

  private playDrumSnare(volume: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1750;
      filter.Q.value = 0.8;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      src.start(now, Math.random() * 0.4, 0.12);
    } catch {}
  }

  private playDrumHat(volume: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 6800;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      src.start(now, Math.random() * 0.5, 0.05);
    } catch {}
  }

  private playSynthNote(opts: {
    bus?: 'music' | 'sfx';
    freq: number;
    endFreq?: number | null;
    duration: number;
    attack?: number;
    type?: OscillatorType;
    filterHz?: number;
    filterQ?: number;
    volume?: number;
    delay?: number;
    detune?: number;
  }): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const targetBus = opts.bus === 'music' ? this.musicBus : this.sfxBus;
    if (!targetBus) return;
    const {
      freq,
      endFreq = null,
      duration,
      attack = 0.004,
      type = 'sine',
      filterHz,
      filterQ = 1,
      volume = 0.1,
      delay = 0,
      detune = 0,
    } = opts;
    if (volume <= 0.001) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), now);
      if (detune) osc.detune.setValueAtTime(detune, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      const atk = Math.min(attack, duration * 0.4);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(volume, now + atk);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      if (filterHz) {
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(filterHz, now);
        flt.Q.value = filterQ;
        osc.connect(flt);
        flt.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(targetBus);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    } catch {}
  }

  private playNoiseBurst(opts: {
    duration: number;
    volume?: number;
    filterType?: BiquadFilterType;
    freqStart?: number;
    freqEnd?: number;
    Q?: number;
    delay?: number;
    attack?: number;
  }): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running' || !this.sfxBus || !this.noiseBuffer) return;
    const {
      duration,
      volume = 0.12,
      filterType = 'bandpass',
      freqStart = 1200,
      freqEnd,
      Q = 1.2,
      delay = 0,
      attack = 0.005,
    } = opts;
    try {
      const now = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(Math.max(40, freqStart), now);
      if (freqEnd !== undefined) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      filter.Q.value = Q;

      const gain = this.ctx.createGain();
      const atk = Math.min(attack, duration * 0.35);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(volume, now + atk);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);
      src.start(now, Math.random() * 0.4, duration + 0.02);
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
    this.playSynthNote({
      bus: 'sfx',
      freq: opts.freq ?? 440,
      endFreq: opts.endFreq ?? null,
      duration: opts.duration ?? 0.1,
      type: opts.type ?? 'sine',
      volume: opts.volume ?? 0.1,
      delay: opts.delay ?? 0,
    });
  }

  // ==========================
  // PICKUPS & PROGRESSION SFX
  // ==========================

  playGem(): void {
    if (this.muted || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastGemTime < 34) return;
    if (now - this.lastGemTime < 380) {
      this.gemPitchStep = Math.min(12, this.gemPitchStep + 1);
    } else {
      this.gemPitchStep = 0;
    }
    this.lastGemTime = now;
    // Pentatonic chime steps for musical gem streaks
    const penta = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760, 1975.5, 2093, 2349.3];
    const baseFreq = penta[this.gemPitchStep % penta.length];
    this.playSynthNote({ freq: baseFreq, endFreq: baseFreq * 1.12, duration: 0.09, type: 'triangle', volume: 0.095 });
    this.playSynthNote({ freq: baseFreq * 2, duration: 0.06, type: 'sine', volume: 0.035 });
  }

  playCoin(): void {
    this.init();
    this.playSynthNote({ freq: 987.77, duration: 0.075, type: 'triangle', volume: 0.11 });
    this.playSynthNote({ freq: 1318.51, duration: 0.16, type: 'sine', volume: 0.12, delay: 0.055 });
    this.playSynthNote({ freq: 2637.02, duration: 0.11, type: 'sine', volume: 0.04, delay: 0.06 });
  }

  playChestTick(step = 0): void {
    this.init();
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const freq = scale[step % scale.length];
    this.playSynthNote({ freq, endFreq: freq * 1.06, duration: 0.055, type: 'triangle', volume: 0.09 });
  }

  playChestReveal(isBig = false): void {
    this.init();
    if (isBig) {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, i) => {
        this.playSynthNote({
          freq: f,
          duration: 0.36,
          attack: 0.012,
          type: i % 2 === 0 ? 'triangle' : 'sine',
          volume: 0.12,
          delay: i * 0.045,
        });
      });
    } else {
      this.playSynthNote({ freq: 659.25, duration: 0.14, type: 'triangle', volume: 0.12 });
      this.playSynthNote({ freq: 987.77, duration: 0.22, type: 'sine', volume: 0.11, delay: 0.05 });
    }
  }

  playFeverUp(tier: 1 | 2 | 3): void {
    this.init();
    const base = tier === 3 ? 659.25 : tier === 2 ? 523.25 : 440;
    const notes = [base, base * 1.25, base * 1.5, base * 2];
    notes.forEach((f, i) => {
      this.playSynthNote({
        freq: f,
        duration: 0.2,
        attack: 0.01,
        type: 'triangle',
        volume: 0.11,
        delay: i * 0.04,
      });
    });
  }

  playHeal(): void {
    this.init();
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.22, attack: 0.015, type: 'sine', volume: 0.1, delay: i * 0.05 });
    });
  }

  playMagnet(): void {
    this.init();
    this.playSynthNote({ freq: 220, endFreq: 880, duration: 0.34, type: 'triangle', filterHz: 2200, volume: 0.13 });
    this.playSynthNote({ freq: 440, endFreq: 1320, duration: 0.32, type: 'sine', volume: 0.07, delay: 0.06 });
  }

  playFreeze(): void {
    this.init();
    this.playNoiseBurst({ duration: 0.26, volume: 0.1, filterType: 'highpass', freqStart: 4200, freqEnd: 1800 });
    [1318.5, 1046.5, 880, 659.25].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.28, type: 'sine', volume: 0.09, delay: i * 0.045 });
    });
  }

  playNuke(): void {
    this.init();
    this.playSynthNote({ freq: 140, endFreq: 28, duration: 0.65, type: 'sawtooth', filterHz: 420, volume: 0.24 });
    this.playNoiseBurst({ duration: 0.55, volume: 0.2, filterType: 'lowpass', freqStart: 2200, freqEnd: 180 });
    [587.33, 880, 1174.66].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.55, type: 'triangle', volume: 0.09, delay: 0.05 + i * 0.04 });
    });
  }

  // ==========================
  // COMBAT & MOVEMENT SFX
  // ==========================

  playHit(heavy = false): void {
    if (this.muted || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastHitTime < 45) return;
    this.lastHitTime = now;
    const jitter = 0.92 + Math.random() * 0.16;
    this.playSynthNote({
      freq: (heavy ? 155 : 195) * jitter,
      endFreq: 55,
      duration: heavy ? 0.085 : 0.055,
      type: 'triangle',
      filterHz: 850,
      volume: heavy ? 0.11 : 0.07,
    });
    this.playNoiseBurst({
      duration: 0.04,
      volume: heavy ? 0.075 : 0.045,
      filterType: 'bandpass',
      freqStart: 1200 * jitter,
      Q: 1.4,
    });
  }

  playCrit(): void {
    if (this.muted || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastCritTime < 65) return;
    this.lastCritTime = now;
    const jitter = 0.96 + Math.random() * 0.08;
    this.playSynthNote({ freq: 210, endFreq: 68, duration: 0.09, type: 'sawtooth', filterHz: 900, volume: 0.13 });
    this.playSynthNote({ freq: 1180 * jitter, endFreq: 1640 * jitter, duration: 0.09, type: 'triangle', volume: 0.1 });
    this.playNoiseBurst({ duration: 0.05, volume: 0.08, filterType: 'highpass', freqStart: 3200 });
  }

  playEnemyDeath(isElite = false): void {
    if (this.muted || !this.ctx) return;
    const now = performance.now();
    if (!isElite && now - this.lastDeathTime < 60) return;
    this.lastDeathTime = now;
    if (isElite) {
      this.playSynthNote({ freq: 190, endFreq: 42, duration: 0.24, type: 'sawtooth', filterHz: 640, volume: 0.16 });
      this.playNoiseBurst({ duration: 0.18, volume: 0.12, filterType: 'bandpass', freqStart: 1100, freqEnd: 260 });
      this.playSynthNote({ freq: 587.33, endFreq: 880, duration: 0.18, type: 'triangle', volume: 0.08, delay: 0.04 });
    } else {
      const jitter = 0.9 + Math.random() * 0.2;
      this.playSynthNote({ freq: 145 * jitter, endFreq: 48, duration: 0.07, type: 'sine', volume: 0.065 });
      this.playNoiseBurst({ duration: 0.055, volume: 0.04, filterType: 'lowpass', freqStart: 950 });
    }
  }

  playBossDeath(): void {
    this.init();
    this.playSynthNote({ freq: 120, endFreq: 26, duration: 0.85, type: 'sawtooth', filterHz: 360, volume: 0.24 });
    this.playNoiseBurst({ duration: 0.7, volume: 0.2, filterType: 'lowpass', freqStart: 1800, freqEnd: 140 });
    const fanfare = [293.66, 369.99, 440, 587.33, 739.99];
    fanfare.forEach((f, i) => {
      this.playSynthNote({
        freq: f,
        duration: 0.42,
        attack: 0.015,
        type: 'triangle',
        filterHz: 2400,
        volume: 0.12,
        delay: 0.14 + i * 0.075,
      });
    });
  }

  playReaction(kind: 'thermal' | 'overload'): void {
    if (this.muted || !this.ctx) return;
    if (kind === 'thermal') {
      this.playNoiseBurst({ duration: 0.2, volume: 0.12, filterType: 'bandpass', freqStart: 2800, freqEnd: 650 });
      this.playSynthNote({ freq: 240, endFreq: 72, duration: 0.18, type: 'sawtooth', filterHz: 800, volume: 0.12 });
      this.playSynthNote({ freq: 1046.5, endFreq: 698.46, duration: 0.14, type: 'sine', volume: 0.08 });
    } else {
      this.playNoiseBurst({ duration: 0.16, volume: 0.11, filterType: 'highpass', freqStart: 2400 });
      this.playSynthNote({ freq: 880, endFreq: 260, duration: 0.15, type: 'sawtooth', filterHz: 2200, volume: 0.11 });
      this.playSynthNote({ freq: 1320, endFreq: 520, duration: 0.12, type: 'square', filterHz: 1800, volume: 0.05, delay: 0.03 });
    }
  }

  playPlayerHurt(): void {
    this.init();
    this.playSynthNote({ freq: 165, endFreq: 48, duration: 0.22, type: 'sawtooth', filterHz: 680, volume: 0.2 });
    this.playNoiseBurst({ duration: 0.14, volume: 0.14, filterType: 'lowpass', freqStart: 1200, freqEnd: 240 });
  }

  playParry(perfect = false): void {
    this.init();
    const base = perfect ? 1046.5 : 880;
    this.playSynthNote({ freq: base, endFreq: base * 1.48, duration: 0.22, type: 'triangle', volume: 0.16 });
    this.playSynthNote({ freq: base * 1.5, duration: 0.28, type: 'sine', volume: 0.11, delay: 0.025 });
    this.playNoiseBurst({ duration: 0.07, volume: 0.12, filterType: 'highpass', freqStart: 3600 });
    if (perfect) {
      this.playSynthNote({ freq: base * 2, duration: 0.34, type: 'sine', volume: 0.09, delay: 0.06 });
    }
  }

  playGraze(): void {
    if (this.muted || !this.ctx) return;
    this.playSynthNote({ freq: 720, endFreq: 1380, duration: 0.09, type: 'sine', volume: 0.09 });
    this.playNoiseBurst({ duration: 0.06, volume: 0.05, filterType: 'highpass', freqStart: 4200 });
  }

  playDash(): void {
    this.init();
    this.playNoiseBurst({ duration: 0.16, volume: 0.14, filterType: 'bandpass', freqStart: 2200, freqEnd: 460, Q: 0.9 });
    this.playSynthNote({ freq: 240, endFreq: 95, duration: 0.13, type: 'triangle', filterHz: 700, volume: 0.12 });
  }

  playUltimate(): void {
    this.init();
    // Deep sub shockwave + rising cosmic swell + radiant chord
    this.playSynthNote({ freq: 110, endFreq: 34, duration: 0.65, type: 'sawtooth', filterHz: 380, volume: 0.22 });
    this.playNoiseBurst({ duration: 0.45, volume: 0.18, filterType: 'bandpass', freqStart: 420, freqEnd: 2600 });
    const chord = [293.66, 440, 587.33, 880, 1174.66];
    chord.forEach((f, i) => {
      this.playSynthNote({
        freq: f,
        endFreq: f * 1.015,
        duration: 0.6,
        attack: 0.03,
        type: i % 2 === 0 ? 'triangle' : 'sine',
        filterHz: 3200,
        volume: 0.1,
        delay: 0.04 + i * 0.045,
      });
    });
  }

  playRevive(): void {
    this.init();
    this.playNoiseBurst({ duration: 0.38, volume: 0.14, filterType: 'bandpass', freqStart: 500, freqEnd: 2400 });
    [293.66, 369.99, 440, 587.33, 739.99, 880].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.45, attack: 0.015, type: 'triangle', volume: 0.11, delay: i * 0.055 });
    });
  }

  playBreakDestructible(): void {
    if (this.muted || !this.ctx) return;
    this.playNoiseBurst({ duration: 0.1, volume: 0.11, filterType: 'bandpass', freqStart: 1900, freqEnd: 750, Q: 1.5 });
    this.playSynthNote({ freq: 310, endFreq: 115, duration: 0.08, type: 'triangle', volume: 0.09 });
  }

  // ==========================
  // WEAPON SHOOT VOICES (12)
  // ==========================

  playShoot(kind: WeaponSoundKind = 'wand'): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = performance.now();
    const minGap = kind === 'lightning' || kind === 'totem' ? 85 : 58;
    if (now - (this.lastShootByKind[kind] ?? 0) < minGap) return;
    this.lastShootByKind[kind] = now;
    const j = 0.94 + Math.random() * 0.12;

    switch (kind) {
      case 'whip':
        this.playNoiseBurst({ duration: 0.11, volume: 0.11, filterType: 'bandpass', freqStart: 2800 * j, freqEnd: 620, Q: 1.4 });
        this.playSynthNote({ freq: 340 * j, endFreq: 105, duration: 0.1, type: 'sawtooth', filterHz: 1100, volume: 0.07 });
        break;
      case 'lightning':
        this.playNoiseBurst({ duration: 0.11, volume: 0.09, filterType: 'highpass', freqStart: 2600 });
        this.playSynthNote({ freq: 980 * j, endFreq: 190, duration: 0.13, type: 'sawtooth', filterHz: 2600, volume: 0.08 });
        break;
      case 'axe':
        this.playNoiseBurst({ duration: 0.1, volume: 0.075, filterType: 'bandpass', freqStart: 780 * j, freqEnd: 340 });
        this.playSynthNote({ freq: 230 * j, endFreq: 115, duration: 0.12, type: 'triangle', volume: 0.085 });
        break;
      case 'totem':
        this.playSynthNote({ freq: 196 * j, endFreq: 293.66 * j, duration: 0.18, type: 'triangle', filterHz: 1400, volume: 0.09 });
        this.playSynthNote({ freq: 392 * j, duration: 0.16, type: 'sine', volume: 0.05 });
        break;
      case 'fire':
        this.playNoiseBurst({ duration: 0.15, volume: 0.1, filterType: 'lowpass', freqStart: 1500 * j, freqEnd: 360 });
        this.playSynthNote({ freq: 190 * j, endFreq: 82, duration: 0.13, type: 'sawtooth', filterHz: 680, volume: 0.075 });
        break;
      case 'frost':
        this.playSynthNote({ freq: 1180 * j, endFreq: 860 * j, duration: 0.12, type: 'sine', volume: 0.07 });
        this.playSynthNote({ freq: 1760 * j, duration: 0.09, type: 'triangle', volume: 0.04, delay: 0.015 });
        break;
      case 'blade':
        this.playNoiseBurst({ duration: 0.075, volume: 0.08, filterType: 'highpass', freqStart: 3200 });
        this.playSynthNote({ freq: 740 * j, endFreq: 310, duration: 0.08, type: 'triangle', volume: 0.065 });
        break;
      case 'holy':
        this.playSynthNote({ freq: 587.33 * j, endFreq: 880 * j, duration: 0.14, type: 'triangle', volume: 0.075 });
        this.playSynthNote({ freq: 1174.66 * j, duration: 0.12, type: 'sine', volume: 0.04, delay: 0.02 });
        break;
      case 'void':
        this.playSynthNote({ freq: 165 * j, endFreq: 68, duration: 0.18, type: 'sawtooth', filterHz: 520, volume: 0.095 });
        this.playSynthNote({ freq: 330 * j, endFreq: 140, duration: 0.15, type: 'sine', volume: 0.05 });
        break;
      case 'poison':
        this.playSynthNote({ freq: 320 * j, endFreq: 560 * j, duration: 0.09, type: 'sine', volume: 0.075 });
        this.playNoiseBurst({ duration: 0.07, volume: 0.055, filterType: 'bandpass', freqStart: 1600, Q: 2.2 });
        break;
      case 'bow':
        this.playSynthNote({ freq: 420 * j, endFreq: 190, duration: 0.07, type: 'triangle', volume: 0.08 });
        this.playNoiseBurst({ duration: 0.055, volume: 0.06, filterType: 'highpass', freqStart: 2800 });
        break;
      case 'wand':
      default:
        this.playSynthNote({ freq: 660 * j, endFreq: 360 * j, duration: 0.075, type: 'sine', volume: 0.065 });
        this.playSynthNote({ freq: 990 * j, duration: 0.05, type: 'triangle', volume: 0.03 });
        break;
    }
  }

  // ==========================
  // FANFARES, EVENTS & UI SFX
  // ==========================

  playLevelUp(): void {
    this.init();
    toneSynth.playLevelUpChord();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playSynthNote({ freq: n, duration: 0.24, type: 'triangle', filterHz: 2800, volume: 0.12, delay: i * 0.065 });
      this.playSynthNote({ freq: n * 0.5, duration: 0.22, type: 'sine', volume: 0.05, delay: i * 0.065 });
    });
  }

  playChest(): void {
    this.init();
    toneSynth.playChestFanfare();
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => {
      this.playSynthNote({ freq: n, duration: 0.28, type: 'triangle', volume: 0.12, delay: i * 0.058 });
      this.playSynthNote({ freq: n * 2, duration: 0.18, type: 'sine', volume: 0.038, delay: i * 0.058 + 0.02 });
    });
  }

  playEvolution(): void {
    this.init();
    const notes = [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playSynthNote({
        freq: n,
        duration: 0.36,
        attack: 0.012,
        type: i < 3 ? 'sawtooth' : 'triangle',
        filterHz: 2400,
        volume: 0.11,
        delay: i * 0.055,
      });
    });
  }

  playFusion(): void {
    this.init();
    this.playSynthNote({ freq: 146.83, endFreq: 73.42, duration: 0.7, type: 'sawtooth', filterHz: 480, volume: 0.16 });
    const cascade = [329.63, 415.3, 493.88, 659.25, 830.61, 987.77, 1318.51];
    cascade.forEach((n, i) => {
      this.playSynthNote({
        freq: n,
        duration: 0.45,
        attack: 0.015,
        type: 'triangle',
        filterHz: 3200,
        volume: 0.11,
        delay: 0.04 + i * 0.058,
      });
      this.playSynthNote({ freq: n * 1.5, duration: 0.28, type: 'sine', volume: 0.04, delay: 0.08 + i * 0.058 });
    });
  }

  playShrine(): void {
    this.init();
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.42, attack: 0.02, type: 'triangle', filterHz: 2000, volume: 0.1, delay: i * 0.065 });
    });
  }

  playMerchantAppear(): void {
    this.init();
    [659.25, 783.99, 987.77].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.32, type: 'sine', volume: 0.1, delay: i * 0.09 });
    });
  }

  playNightEvent(): void {
    this.init();
    this.playSynthNote({ freq: 130.81, endFreq: 98, duration: 0.65, type: 'sawtooth', filterHz: 520, volume: 0.18 });
    this.playSynthNote({ freq: 196, endFreq: 185, duration: 0.65, type: 'triangle', filterHz: 750, volume: 0.11, delay: 0.08 });
    this.playNoiseBurst({ duration: 0.45, volume: 0.1, filterType: 'lowpass', freqStart: 700, freqEnd: 220 });
  }

  playComboMilestone(): void {
    if (this.muted || !this.ctx) return;
    [587.33, 739.99, 880].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.2, type: 'triangle', volume: 0.1, delay: i * 0.045 });
    });
  }

  playBossWarning(): void {
    this.init();
    toneSynth.playBossHorn();
    // Dual dark cathedral war-horn strikes
    for (let k = 0; k < 2; k++) {
      const d = k * 0.46;
      this.playSynthNote({ freq: 110, endFreq: 82.41, duration: 0.42, type: 'sawtooth', filterHz: 620, volume: 0.18, delay: d });
      this.playSynthNote({ freq: 164.81, endFreq: 155.56, duration: 0.4, type: 'sawtooth', filterHz: 780, volume: 0.09, delay: d });
    }
  }

  playVictory(): void {
    this.init();
    const notes = [293.66, 369.99, 440, 587.33, 554.37, 587.33, 739.99, 880];
    const delays = [0, 0.11, 0.22, 0.34, 0.52, 0.64, 0.78, 0.94];
    notes.forEach((f, i) => {
      this.playSynthNote({
        freq: f,
        duration: i === notes.length - 1 ? 0.75 : 0.26,
        attack: 0.012,
        type: 'triangle',
        filterHz: 2800,
        volume: 0.13,
        delay: delays[i],
      });
      this.playSynthNote({
        freq: f * 0.5,
        duration: i === notes.length - 1 ? 0.75 : 0.22,
        type: 'sine',
        volume: 0.06,
        delay: delays[i],
      });
    });
  }

  playGameOver(): void {
    this.init();
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playSynthNote({
        freq: n,
        endFreq: n * 0.985,
        duration: i === notes.length - 1 ? 0.6 : 0.32,
        attack: 0.015,
        type: 'sawtooth',
        filterHz: 950,
        volume: 0.12,
        delay: i * 0.16,
      });
    });
  }

  playUiClick(): void {
    this.init();
    this.playSynthNote({ freq: 540, endFreq: 380, duration: 0.04, type: 'triangle', volume: 0.065 });
  }

  playBuy(): void {
    this.init();
    this.playSynthNote({ freq: 783.99, duration: 0.08, type: 'triangle', volume: 0.11 });
    this.playSynthNote({ freq: 1174.66, duration: 0.16, type: 'triangle', volume: 0.12, delay: 0.06 });
    this.playSynthNote({ freq: 1567.98, duration: 0.14, type: 'sine', volume: 0.06, delay: 0.1 });
  }

  playReroll(): void {
    this.init();
    [420, 520, 660, 820].forEach((f, i) => {
      this.playSynthNote({ freq: f, duration: 0.055, type: 'triangle', volume: 0.08, delay: i * 0.032 });
    });
  }

  playBanish(): void {
    this.init();
    this.playSynthNote({ freq: 260, endFreq: 92, duration: 0.18, type: 'sawtooth', filterHz: 750, volume: 0.12 });
    this.playNoiseBurst({ duration: 0.12, volume: 0.08, filterType: 'lowpass', freqStart: 900 });
  }
}

export const gameAudio = new SoundEngine();
