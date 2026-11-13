import { Enemy, FloatingText, Particle, Pickup, Player, Projectile } from './entities';
import { DifficultyId, PassiveId, PermUpgradeId, WeaponId } from './data';

export type GameState = 'menu' | 'playing' | 'levelup' | 'chest' | 'paused' | 'gameover';

export interface ChestReward {
  title: string;
  subtitle: string;
  icon: string;
  isEvolution: boolean;
  gold: number;
  heal: number;
  kind?: 'weapon' | 'passive';
  itemId?: WeaponId | PassiveId;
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
}

export interface VisualEffect {
  kind: 'whip' | 'lightning' | 'aura' | 'explosion';
  x: number;
  y: number;
  dir?: number;
  range?: number;
  radius?: number;
  evolved?: boolean;
  life: number;
  maxLife: number;
}

export interface HighScore {
  time: number;
  kills: number;
  level: number;
}

export interface MetaProgress {
  totalGold: number;
  permUpgrades: Partial<Record<PermUpgradeId, number>>;
  unlockedChars: string[];
  unlockedWeapons: WeaponId[];
}

export interface EngineState {
  state: GameState;
  difficulty: DifficultyId;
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
  hudTick: number;
}

export function getUpgradeCost(baseCost: number, costStep: number, currentLvl: number): number {
  return baseCost + currentLvl * costStep;
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

