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

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailySeedConfig(dateKey: string): DailySeedConfig {
  const seed = hashString(`nightfall_daily_${dateKey}`);
  const char = CHARACTERS[seed % CHARACTERS.length];
  const map = MAPS[(seed >>> 4) % MAPS.length];
  const diffs: DifficultyId[] = ['normal', 'hard', 'nightmare'];
  const difficulty = diffs[(seed >>> 8) % diffs.length];

  const m1Idx = (seed >>> 12) % DAILY_MUTATORS.length;
  let m2Idx = (seed >>> 16) % DAILY_MUTATORS.length;
  if (m2Idx === m1Idx) m2Idx = (m1Idx + 1) % DAILY_MUTATORS.length;

  return {
    dateKey,
    seed,
    charId: char.id,
    mapId: map.id,
    difficulty,
    mutators: [DAILY_MUTATORS[m1Idx], DAILY_MUTATORS[m2Idx]],
  };
}
