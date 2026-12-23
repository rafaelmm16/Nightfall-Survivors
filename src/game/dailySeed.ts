import { uniformFloat64 } from 'pure-rand/distribution/uniformFloat64';
import { uniformInt } from 'pure-rand/distribution/uniformInt';
import { xoroshiro128plus } from 'pure-rand/generator/xoroshiro128plus';
import { CHARACTERS, DifficultyId, MapId, MAPS } from './data';

export interface DailyMutatorDef {
  id: 'turbo_speed' | 'arcane_haste' | 'gold_rush' | 'crit_frenzy' | 'giant_aoe';
  name: string;
  icon: string;
  description: string;
}

export const DAILY_MUTATORS: DailyMutatorDef[] = [
  { id: 'turbo_speed', name: 'Velocidade Turbo', icon: '⚡', description: '+30% Velocidade do Herói e +15% dos Inimigos' },
  { id: 'arcane_haste', name: 'Aceleração Arcana', icon: '⏳', description: '-30% Tempo de Recarga de todas as armas' },
  { id: 'gold_rush', name: 'Febre do Ouro', icon: '🪙', description: '+60% Ouro obtido na corrida diária' },
  { id: 'crit_frenzy', name: 'Frenesi Crítico', icon: '🎯', description: '+25% Chance de Golpe Crítico' },
  { id: 'giant_aoe', name: 'Impacto Colossal', icon: '💥', description: '+35% Área de Efeito em todas as armas' },
];

export interface DailySeedConfig {
  dateKey: string;
  seed: number;
  charId: string;
  mapId: MapId;
  difficulty: DifficultyId;
  mutators: DailyMutatorDef[];
}

export interface SeededRng {
  int: (min: number, max: number) => number;
  float: () => number;
  pick: <T>(items: readonly T[]) => T;
  shuffle: <T>(items: readonly T[]) => T[];
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministic PRNG powered by pure-rand (xoroshiro128+) for fair Daily Seeds & procedural rolls.
 */
export function createSeededRng(seed: number): SeededRng {
  const rng = xoroshiro128plus(seed);
  const int = (min: number, max: number): number => uniformInt(rng, min, max);
  const float = (): number => uniformFloat64(rng);
  const pick = <T,>(items: readonly T[]): T => items[int(0, items.length - 1)];
  const shuffle = <T,>(items: readonly T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { int, float, pick, shuffle };
}

export function getDailySeedConfig(dateKey: string): DailySeedConfig {
  const seed = hashString(`nightfall_daily_${dateKey}`);
  const rng = createSeededRng(seed);

  const char = rng.pick(CHARACTERS);
  const map = rng.pick(MAPS);
  const diffs: DifficultyId[] = ['normal', 'hard', 'nightmare'];
  const difficulty = rng.pick(diffs);
  const mutators = rng.shuffle(DAILY_MUTATORS).slice(0, 2);

  return {
    dateKey,
    seed,
    charId: char.id,
    mapId: map.id,
    difficulty,
    mutators,
  };
}
