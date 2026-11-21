import { Enemy, FloatingText, Particle, Pickup, Player, Projectile } from './entities';
import { DifficultyId, PassiveId, PermUpgradeId, WeaponId } from './data';

export type GameState = 'menu' | 'playing' | 'levelup' | 'chest' | 'paused' | 'gameover';
export type GameMode = 'timed' | 'infinite';

export const TIMED_MODE_DURATION = 600; // 10 minutos em segundos

export interface ChestRewardItem {
  title: string;
  subtitle: string;
  icon: string;
  isEvolution: boolean;
  kind?: 'weapon' | 'passive';
  itemId?: WeaponId | PassiveId;
}

export interface ChestReward {
  tier: 1 | 3 | 5;
  title: string;
  subtitle: string;
  icon: string;
  isEvolution: boolean;
  gold: number;
  heal: number;
  items: ChestRewardItem[];
}

export interface UpgradeChoice {
  kind: 'weapon' | 'passive';
  id: WeaponId | PassiveId;
  nextLevel: number;
  isNew: boolean;
  isEvolution?: boolean;
  name: string;
  icon: string;
  desc: string;
}

export interface HudSnapshot {
  charName: string;
  charIcon: string;
  hp: number;
  maxHp: number;
  damageMult: number;
  cooldownMult: number;
  speed: number;
  pickupRadius: number;
  level: number;
  xpPercent: number;
  elapsed: number;
  kills: number;
  gold: number;
  weapons: Array<{ id: WeaponId; level: number; damageDealt: number; evolved?: boolean }>;
  passives: Array<{ id: PassiveId; level: number }>;
  boss: { name: string; hpPercent: number } | null;
  difficulty: DifficultyId;
  mode: GameMode;
  worldDestroyed?: boolean;
  activeChallenge?: InGameChallenge | null;
}

export interface InGameChallenge {
  id: string;
  title: string;
  icon: string;
  kind: 'kills' | 'survive' | 'boss' | 'gold' | 'no_hit';
  target: number;
  progress: number;
  timeLeft: number;
  duration: number;
  rewardGold: number;
  rewardXp: number;
}

export interface DailyProgress {
  dateKey: string;
  progress: Record<string, number>;
  claimed: string[];
}

export interface VisualEffect {
  kind: 'whip' | 'lightning' | 'aura' | 'explosion';
  x: number;
  y: number;
  dir?: number;
  range?: number;
  radius?: number;
  evolved?: boolean;
  color?: string;
  life: number;
  maxLife: number;
}

export interface HighScore {
  time: number;
  kills: number;
  level: number;
}

export interface CareerStats {
  totalRuns: number;
  totalKills: number;
  totalTimeSec: number;
  totalBosses: number;
  bestLevel: number;
}

export interface PlayerSettings {
  selectedCharId: string;
  selectedDifficulty: DifficultyId;
  selectedMode: GameMode;
  muted: boolean;
}

export interface SavedRunState {
  version: number;
  savedAt: number;
  charId: string;
  difficulty: DifficultyId;
  mode: GameMode;
  elapsed: number;
  nextBossTime: number;
  bossCount: number;
  nextMiniBossTime: number;
  challengeCooldown: number;
  activeChallenge: InGameChallenge | null;
  pendingLevelUps: number;
  player: {
    x: number;
    y: number;
    hp: number;
    level: number;
    xp: number;
    xpToNext: number;
    kills: number;
    gold: number;
    facingX: number;
    facingY: number;
    weapons: Partial<Record<WeaponId, { level: number; damageDealt: number; evolved?: boolean }>>;
    passives: Partial<Record<PassiveId, number>>;
  };
}

export interface MetaProgress {
  totalGold: number;
  permUpgrades: Partial<Record<PermUpgradeId, number>>;
  unlockedChars: string[];
  unlockedWeapons: WeaponId[];
  daily?: DailyProgress;
  stats?: CareerStats;
}

export interface EngineState {
  state: GameState;
  difficulty: DifficultyId;
  mode: GameMode;
  worldDestroyed?: boolean;
  godMode?: boolean;
  player: Player | null;
  enemies: Enemy[];
  projectiles: Projectile[];
  pickups: Pickup[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  visualEffects: VisualEffect[];
  elapsed: number;
  spawnTimer: number;
  nextBossTime: number;
  bossCount: number;
  screenShake: number;
  orbAngle: number;
  bannerText: string;
  bannerTimer: number;
  keys: Record<string, boolean>;
  joyVec: { x: number; y: number; active: boolean };
  upgradeChoices: UpgradeChoice[];
  pendingLevelUps: number;
  hudTick: number;
  activeChallenge?: InGameChallenge | null;
  challengeCooldown?: number;
  nextMiniBossTime?: number;
}

export function getUpgradeCost(baseCost: number, costStep: number, currentLvl: number): number {
  return baseCost + currentLvl * costStep;
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

