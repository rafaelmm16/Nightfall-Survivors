import { Enemy, FloatingText, Particle, Pickup, Player, Projectile } from './entities';
import { AchievementDef, ArcanaId, CurseId, DifficultyId, MapId, PassiveId, PermUpgradeId, WeaponId } from './data';

export type GameState = 'menu' | 'playing' | 'levelup' | 'chest' | 'merchant' | 'paused' | 'gameover';
export type GameMode = 'timed' | 'infinite' | 'boss_rush' | 'hyper' | 'daily_seed';
export type AuraSkinId =
  | 'default'
  | 'crimson'
  | 'gold'
  | 'spectral'
  | 'void'
  | 'emerald'
  | 'celestial'
  | 'frost_crown'
  | 'phantom_rose'
  | 'eclipse';
export type TrailSkinId =
  | 'none'
  | 'embers'
  | 'frost'
  | 'void_mist'
  | 'golden_sparks'
  | 'blood_steps'
  | 'lightning_arc'
  | 'shadow_smoke'
  | 'sakura_petals';
export type DamageStyleId =
  | 'classic'
  | 'neon'
  | 'gold_royal'
  | 'crimson_crit'
  | 'frostbite'
  | 'emerald_venom'
  | 'eclipse_flame';
export type DashStyleId =
  | 'classic'
  | 'crimson_blink'
  | 'thunder_step'
  | 'shadow_clone'
  | 'solar_flare'
  | 'glacial_slide';
export type KillEffectId =
  | 'classic'
  | 'soul_burst'
  | 'crimson_mist'
  | 'golden_shatter'
  | 'void_implosion'
  | 'solar_ash';
export type AccessorySkinId =
  | 'none'
  | 'royal_crown'
  | 'angel_halo'
  | 'demon_horns'
  | 'frost_tiara'
  | 'eclipse_wings'
  | 'void_mantle';
export type ExpeditionBuffId =
  | 'fury_elixir'
  | 'arcane_seed'
  | 'fortune_charm'
  | 'iron_aegis'
  | 'midas_crown'
  | 'swift_boots'
  | 'phoenix_feather'
  | 'titan_blade';

export interface ExpeditionBuffDef {
  id: ExpeditionBuffId;
  name: string;
  icon: string;
  cost: number;
  description: string;
}

export const EXPEDITION_BUFFS: ExpeditionBuffDef[] = [
  {
    id: 'fury_elixir',
    name: 'Elixir de Fúria',
    icon: '🔥',
    cost: 75,
    description: '+20% Dano Global durante toda a próxima expedição.',
  },
  {
    id: 'arcane_seed',
    name: 'Semente Suprema',
    icon: '⚡',
    cost: 100,
    description: 'Comece com +50% de carga na Supernova Astral e +1 Reroll extra.',
  },
  {
    id: 'fortune_charm',
    name: 'Amuleto da Fortuna',
    icon: '💎',
    cost: 90,
    description: '+35% XP e +35% Ouro ganhos durante toda a próxima expedição.',
  },
  {
    id: 'iron_aegis',
    name: 'Égide de Ferro',
    icon: '🛡️',
    cost: 80,
    description: '+40 HP Máximo e +2 de Armadura na próxima expedição.',
  },
  {
    id: 'midas_crown',
    name: 'Coroa de Midas',
    icon: '👑',
    cost: 85,
    description: 'Comece com 150 🪙 na partida (ativa Poder de Midas + ouro para poções/rerolls).',
  },
  {
    id: 'swift_boots',
    name: 'Elixir de Vento',
    icon: '🥾',
    cost: 65,
    description: '+18% Velocidade de Movimento e -25% recarga do Dash na próxima expedição.',
  },
  {
    id: 'phoenix_feather',
    name: 'Pena da Fênix',
    icon: '🪶',
    cost: 120,
    description: 'Concede +1 Ressurreição automática extra na próxima expedição.',
  },
  {
    id: 'titan_blade',
    name: 'Lâmina Titânica',
    icon: '⚔️',
    cost: 110,
    description: '+30% de Área de Efeito e +12% de Chance Crítica na próxima expedição.',
  },
];

export type AutoPickMode = 'off' | 'full_slots_smart' | 'all_smart' | 'all_random';

export interface GameSettings {
  musicVol: number;
  sfxVol: number;
  showDamageNumbers: boolean;
  screenShake: boolean;
  reducedParticles: boolean;
  autoPickFullSlots?: boolean;
  autoPickMode?: AutoPickMode;
  mobileLeftHanded?: boolean;
  mobileJoystickMode?: 'floating' | 'fixed';
  mobileButtonScale?: number;
  auraSkin: AuraSkinId;
  trailSkin?: TrailSkinId;
  damageStyle?: DamageStyleId;
  dashStyle?: DashStyleId;
  killEffect?: KillEffectId;
  accessorySkin?: AccessorySkinId;
}

export const DEFAULT_SETTINGS: GameSettings = {
  musicVol: 0.35,
  sfxVol: 0.85,
  showDamageNumbers: true,
  screenShake: true,
  reducedParticles: false,
  autoPickFullSlots: false,
  autoPickMode: 'off',
  mobileLeftHanded: false,
  mobileJoystickMode: 'floating',
  mobileButtonScale: 1,
  auraSkin: 'default',
  trailSkin: 'none',
  damageStyle: 'classic',
  dashStyle: 'classic',
  killEffect: 'classic',
  accessorySkin: 'none',
};

export function resolveAutoPickMode(settings?: Partial<GameSettings>): AutoPickMode {
  if (settings?.autoPickMode) return settings.autoPickMode;
  if (settings?.autoPickFullSlots) return 'full_slots_smart';
  return 'off';
}

export const TIMED_MODE_DURATION = 600; // 10 minutos em segundos
export const HYPER_MODE_DURATION = 300; // 5 minutos em segundos

export interface ChestRewardItem {
  title: string;
  subtitle: string;
  icon: string;
  isEvolution: boolean;
  kind?: 'weapon' | 'passive';
  itemId?: WeaponId | PassiveId;
  fusionConsume?: WeaponId[];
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
  fusionConsume?: WeaponId[];
  name: string;
  icon: string;
  desc: string;
}

export type AdaptiveTier = 'calm' | 'balanced' | 'intense' | 'frenzied' | 'apex';

export interface AdaptiveDifficultyState {
  intensity: number;
  targetIntensity: number;
  playerPowerScore: number;
  pressureScore: number;
  recentDamageTaken: number;
  recentHits: number;
  timeSinceLastHit: number;
  recentKillRate: number;
  killsWindow: number;
  windowTimer: number;
  tier: AdaptiveTier;
  label: string;
}

export interface AdaptiveMultipliers {
  intensity: number;
  hpMult: number;
  dmgMult: number;
  speedMult: number;
  spawnMult: number;
  healDropBonus: number;
  tier: AdaptiveTier;
  label: string;
}

export interface HudSnapshot {
  charName: string;
  charIcon: string;
  hp: number;
  maxHp: number;
  shield?: number;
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
  mapId?: MapId;
  curses?: CurseId[];
  arcanas?: ArcanaId[];
  worldDestroyed?: boolean;
  activeChallenge?: InGameChallenge | null;
  dashCooldown?: number;
  dashMaxCooldown?: number;
  furyTimer?: number;
  freezeTimer?: number;
  revivalsLeft?: number;
  combo?: number;
  maxCombo?: number;
  comboTimer?: number;
  comboFeverTier?: 0 | 1 | 2 | 3;
  ultCharge?: number;
  nightEvent?: NightEvent | null;
  armor?: number;
  regen?: number;
  critChance?: number;
  parryChance?: number;
  areaMult?: number;
  xpMult?: number;
  goldMult?: number;
  adaptiveIntensity?: number;
  adaptiveTier?: AdaptiveTier;
  adaptiveLabel?: string;
  bounty?: {
    name: string;
    timeLeft: number;
    duration: number;
    hpPercent: number;
  } | null;
}

export type VolatileTrapKind = 'fire_keg' | 'frost_crystal' | 'storm_coil' | 'void_mine';

export interface VolatileTrap {
  id: string;
  kind: VolatileTrapKind;
  x: number;
  y: number;
  radius: number;
  blastRadius: number;
  life: number;
  maxLife: number;
  primedTimer?: number;
  chainDepth?: number;
}

export interface BountyContract {
  enemyName: string;
  timeLeft: number;
  duration: number;
  rewardGold: number;
}

export type NightEventKind =
  | 'blood_moon'
  | 'swarm'
  | 'arcane_storm'
  | 'meteor_rain'
  | 'treasure_rush'
  | 'eclipse_rift';

export interface NightEvent {
  kind: NightEventKind;
  title: string;
  subtitle?: string;
  icon: string;
  timeLeft: number;
  duration: number;
  midWaveTriggered?: boolean;
}

export interface Destructible {
  id: string;
  kind: 'urn' | 'crate';
  x: number;
  y: number;
  radius: number;
  hp: number;
}

export interface MapShrine {
  id: string;
  kind: 'fury' | 'heal' | 'gold' | 'chaos' | 'magnet' | 'overdrive';
  x: number;
  y: number;
  radius: number;
  progress: number;
  duration: number;
}

export interface BiomeZone {
  id: string;
  kind:
    | 'magma'
    | 'frost'
    | 'acid'
    | 'spirit'
    | 'sanctified'
    | 'void_well'
    | 'sandstorm'
    | 'storm_spire'
    | 'blood_bloom'
    | 'tidal_surge';
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface RunHistoryEntry {
  date: string;
  charName: string;
  mapName: string;
  elapsed: number;
  kills: number;
  level: number;
  gold: number;
}

export interface InGameChallenge {
  id: string;
  title: string;
  icon: string;
  kind: 'kills' | 'survive' | 'boss' | 'gold' | 'no_hit' | 'destructibles' | 'shrine' | 'combo';
  target: number;
  progress: number;
  timeLeft: number;
  duration: number;
  rewardGold: number;
  rewardXp: number;
}

export const DAILY_BONUS_GOLD = 320;
export const DAILY_STREAK_REWARDS = [75, 110, 150, 200, 260, 340, 500] as const;

export interface DailyProgress {
  dateKey: string;
  progress: Record<string, number>;
  claimed: string[];
  customIds?: string[];
  rerollsUsed?: number;
  bonusClaimed?: boolean;
  streakCount?: number;
  lastStreakDate?: string;
  streakClaimedDate?: string;
}

export interface WeeklyProgress {
  weekKey: string;
  progress: Record<string, number>;
  claimed: string[];
  bonusClaimed?: boolean;
}

export interface AchievementProgress {
  claimed: string[];
  stats: {
    totalKills: number;
    totalBosses: number;
    totalEvos: number;
    maxElapsed: number;
    maxCombo?: number;
    maxLevel?: number;
    curseSurvived?: number;
    totalRuns?: number;
    totalGoldEarned?: number;
  };
}

export interface EnemyProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  color: string;
}

export interface GroundTelegraph {
  x: number;
  y: number;
  radius: number;
  timeLeft: number;
  maxTime: number;
  damage: number;
}

export interface VisualEffect {
  kind: 'whip' | 'claw' | 'lightning' | 'aura' | 'explosion' | 'chain' | 'beam';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  dir?: number;
  angle?: number;
  range?: number;
  radius?: number;
  evolved?: boolean;
  style?: 'fire' | 'frost' | 'poison' | 'holy' | 'arcane' | 'blood' | 'star' | 'prism';
  color?: string;
  life: number;
  maxLife: number;
}

export interface HighScore {
  time: number;
  kills: number;
  level: number;
}

export type TalentId =
  | 'carnage_1'
  | 'carnage_2'
  | 'carnage_2b'
  | 'carnage_3'
  | 'carnage_3b'
  | 'carnage_key'
  | 'bastion_1'
  | 'bastion_2'
  | 'bastion_2b'
  | 'bastion_3'
  | 'bastion_3b'
  | 'bastion_key'
  | 'arcane_1'
  | 'arcane_2'
  | 'arcane_2b'
  | 'arcane_3'
  | 'arcane_3b'
  | 'arcane_key'
  | 'shadow_1'
  | 'shadow_2'
  | 'shadow_2b'
  | 'shadow_3'
  | 'shadow_3b'
  | 'shadow_key'
  | 'blood_1'
  | 'blood_2'
  | 'blood_2b'
  | 'blood_3'
  | 'blood_3b'
  | 'blood_key'
  | 'tempest_1'
  | 'tempest_2'
  | 'tempest_2b'
  | 'tempest_3'
  | 'tempest_3b'
  | 'tempest_key'
  | 'eclipse_1'
  | 'eclipse_2'
  | 'eclipse_2b'
  | 'eclipse_3'
  | 'eclipse_3b'
  | 'eclipse_key'
  | 'vanguard_1'
  | 'vanguard_2'
  | 'vanguard_2b'
  | 'vanguard_3'
  | 'vanguard_3b'
  | 'vanguard_key';

export type MerchantOfferId =
  | 'explosive_crits'
  | 'cosmic_magnet'
  | 'blood_pact'
  | 'guaranteed_chest'
  | 'supreme_elixir'
  | 'weapon_forge'
  | 'ult_overcharge'
  | 'xp_tome'
  | 'vampiric_edge'
  | 'haste_hourglass';

export type MerchantOfferRarity = 'common' | 'rare' | 'mythic' | 'pact';

export interface MerchantOffer {
  id: MerchantOfferId;
  name: string;
  icon: string;
  cost: number;
  originalCost?: number;
  discountPercent?: number;
  rarity?: MerchantOfferRarity;
  category?: string;
  description: string;
  bought?: boolean;
}

export interface WanderingMerchant {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  offers: MerchantOffer[];
  rerollsUsed?: number;
}

export interface EclipsePillar {
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
}

export interface EclipseArena {
  cx: number;
  cy: number;
  radius: number;
  phase: 1 | 2 | 3;
  laserAngle: number;
  laserWarmup?: number;
  specialTimer?: number;
  pillars: EclipsePillar[];
}

export interface HeroMasteryEntry {
  xp: number;
  runs: number;
  wins: number;
  kills: number;
  bestTime: number;
}

export interface MetaProgress {
  totalGold: number;
  permUpgrades: Partial<Record<PermUpgradeId, number>>;
  unlockedChars: string[];
  unlockedWeapons: WeaponId[];
  unlockedAuras?: AuraSkinId[];
  unlockedTrails?: TrailSkinId[];
  unlockedDamageStyles?: DamageStyleId[];
  unlockedDashStyles?: DashStyleId[];
  unlockedKillEffects?: KillEffectId[];
  unlockedAccessories?: AccessorySkinId[];
  unlockedTalents?: TalentId[];
  expeditionBuffs?: ExpeditionBuffId[];
  charMastery?: Record<string, HeroMasteryEntry>;
  settings?: Partial<GameSettings>;
  daily?: DailyProgress;
  weekly?: WeeklyProgress;
  achievements?: AchievementProgress;
}

export interface EngineState {
  state: GameState;
  difficulty: DifficultyId;
  mode: GameMode;
  mapId?: MapId;
  curses?: CurseId[];
  arcanas?: ArcanaId[];
  settings?: GameSettings;
  freezeTimer?: number;
  maxCombo?: number;
  worldDestroyed?: boolean;
  player: Player | null;
  player2?: Player | null;
  coOpMode?: boolean;
  isTouch?: boolean;
  dailyMutators?: string[];
  unlockedTalents?: TalentId[];
  merchant?: WanderingMerchant | null;
  nextMerchantTime?: number;
  eclipseArena?: EclipseArena | null;
  finalBossSpawned?: boolean;
  finalBossDefeated?: boolean;
  echoBuffTimer?: number;
  parryHasteTimer?: number;
  relics?: string[];
  enemies: Enemy[];
  projectiles: Projectile[];
  enemyProjectiles?: EnemyProjectile[];
  telegraphs?: GroundTelegraph[];
  pickups: Pickup[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  visualEffects: VisualEffect[];
  elapsed: number;
  spawnTimer: number;
  nextBossTime: number;
  bossCount: number;
  screenShake: number;
  screenFlash?: { color: string; alpha: number } | null;
  hitstopTimer?: number;
  hitstopCooldown?: number;
  orbAngle: number;
  bannerText: string;
  bannerTimer: number;
  keys: Record<string, boolean>;
  joyVec: { x: number; y: number; active: boolean };
  upgradeChoices: UpgradeChoice[];
  pendingLevelUps?: number;
  hudTick: number;
  activeChallenge?: InGameChallenge | null;
  lastChallengeId?: string;
  challengeCooldown?: number;
  nextMiniBossTime?: number;
  rerollsLeft?: number;
  paidRerollsUsed?: number;
  banishesLeft?: number;
  banishedIds?: string[];
  shrines?: MapShrine[];
  volatileTraps?: VolatileTrap[];
  nextVolatileTrapTime?: number;
  bounty?: BountyContract | null;
  nextBountyTime?: number;
  biomeZones?: BiomeZone[];
  familiarTimer?: number;
  familiarPos?: { x: number; y: number };
  familiarShots?: number;
  destructibles?: Destructible[];
  nightEvent?: NightEvent | null;
  nextNightEventTime?: number;
  lastNightEventKind?: NightEventKind;
  comboCount?: number;
  comboTimer?: number;
  ultCharge?: number;
  nextGoblinTime?: number;
  nextFormationTime?: number;
  formationCount?: number;
  adaptive?: AdaptiveDifficultyState;
}

export function getUpgradeCost(baseCost: number, costStep: number, currentLvl: number): number {
  return baseCost + currentLvl * costStep;
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatMissionValue(kind: string, value: number): string {
  const safe = Math.max(0, Math.floor(value));
  if (kind === 'survive_sec' || kind === 'maxElapsed' || kind === 'curseSurvived' || kind === 'elapsed') {
    return formatTime(safe);
  }
  return safe.toLocaleString('pt-BR');
}

export function getAchievementValue(ach: AchievementDef, meta: MetaProgress): number {
  const stats = meta.achievements?.stats ?? {
    totalKills: 0,
    totalBosses: 0,
    totalEvos: 0,
    maxElapsed: 0,
  };
  switch (ach.kind) {
    case 'totalKills':
      return stats.totalKills;
    case 'totalBosses':
      return stats.totalBosses;
    case 'totalEvos':
      return stats.totalEvos;
    case 'maxElapsed':
      return stats.maxElapsed;
    case 'maxCombo':
      return stats.maxCombo ?? 0;
    case 'unlockedWeapons':
      return meta.unlockedWeapons.length;
    case 'unlockedChars':
      return meta.unlockedChars.length;
    case 'unlockedTalents':
      return (meta.unlockedTalents ?? []).length;
    case 'totalRuns':
      return stats.totalRuns ?? 0;
    case 'maxLevel':
      return stats.maxLevel ?? 0;
    case 'curseSurvived':
      return stats.curseSurvived ?? 0;
    case 'totalGold':
    default:
      return Math.max(meta.totalGold, stats.totalGoldEarned ?? 0);
  }
}

