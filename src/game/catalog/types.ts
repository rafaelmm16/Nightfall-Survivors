export type WeaponId =
  | 'whip'
  | 'wand'
  | 'orbs'
  | 'axe'
  | 'aura'
  | 'lightning'
  | 'dagger'
  | 'fireball'
  | 'hammer'
  | 'scythe'
  | 'frost'
  | 'boomerang'
  | 'poison'
  | 'spear'
  | 'meteor'
  | 'crossbow'
  | 'totem'
  | 'thermo_orb'
  | 'crimson_reap'
  | 'soul_chain'
  | 'mirror_blade'
  | 'eclipse_nova'
  | 'chakram'
  | 'soul_vortex'
  | 'nova_pulse'
  | 'blood_lance'
  | 'celestial_lance'
  | 'holy_sword'
  | 'void_orb'
  | 'ember_fan'
  | 'rune_turret'
  | 'phantom_claw'
  | 'storm_javelin'
  | 'lunar_disc'
  | 'plague_flask'
  | 'solar_eclipse'
  | 'abyssal_storm'
  | 'grimoire_beam'
  | 'sawblade'
  | 'gravity_bell'
  | 'prism_turret'
  | 'apocalypse_beam'
  | 'blood_saw'
  | 'chrono_eclipse'
  | 'starfall'
  | 'frost_scythe'
  | 'thunder_bell'
  | 'astral_tempest'
  | 'glacial_reaper'
  | 'phantom_cards'
  | 'inferno_mortar';

export type CurseId = 'frenzy' | 'glass' | 'no_heal' | 'titan_foes' | 'swift_night' | 'blood_tithe';
export type ArcanaId =
  | 'multishot'
  | 'cataclysm'
  | 'harvest'
  | 'wind_fury'
  | 'vampiric_frenzy'
  | 'chrono_echo'
  | 'midas_touch'
  | 'titan_aegis';

export type PassiveId =
  | 'boots'
  | 'heart'
  | 'tome'
  | 'magnet'
  | 'gauntlet'
  | 'armor'
  | 'clover'
  | 'crown'
  | 'area'
  | 'revival'
  | 'dash'
  | 'vampirism'
  | 'rage_charm'
  | 'thorns'
  | 'familiar'
  | 'parry_shield'
  | 'crit_dmg'
  | 'projectile_speed'
  | 'greed_coin'
  | 'duration'
  | 'echo_crystal'
  | 'berserk_totem'
  | 'soul_lantern';

export type EnemyId =
  | 'bat'
  | 'spider'
  | 'skeleton'
  | 'cultist'
  | 'zombie'
  | 'wraith'
  | 'gargoyle'
  | 'demon'
  | 'werewolf'
  | 'hellhound'
  | 'lich_acolyte'
  | 'bomber'
  | 'summoner'
  | 'banshee'
  | 'knight'
  | 'leech'
  | 'treasure_goblin'
  | 'boss_vampire'
  | 'boss_necromancer'
  | 'boss_golem'
  | 'boss_dragon'
  | 'boss_reaper'
  | 'boss_hydra'
  | 'boss_eclipse';

export type DifficultyId = 'easy' | 'normal' | 'hard' | 'nightmare';
export type MapId =
  | 'graveyard'
  | 'volcano'
  | 'glacier'
  | 'swamp'
  | 'cathedral'
  | 'abyss'
  | 'desert'
  | 'citadel'
  | 'blood_forest'
  | 'sunken_ruins';
export type PermUpgradeId =
  | 'might'
  | 'vitality'
  | 'agility'
  | 'haste'
  | 'greedMagnet'
  | 'recovery'
  | 'armorPerm'
  | 'wisdom'
  | 'fortune'
  | 'parryPerm'
  | 'blastPerm'
  | 'ultPerm'
  | 'rerollPerm'
  | 'banishPerm'
  | 'dashPerm'
  | 'critDmgPerm'
  | 'projSpeedPerm'
  | 'lifestealPerm'
  | 'thornsPerm'
  | 'curseGreedPerm';

export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  icon: string;
  color: string;
  description: string;
  enemyHpMult: number;
  enemyDmgMult: number;
  enemySpeedMult: number;
  spawnRateMult: number;
  goldMult: number;
}

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  icon: string;
  color: string;
  startWeapon: WeaponId;
  bonusText: string;
  ultimate: {
    name: string;
    icon: string;
    description: string;
  };
  unlockHint?: string;
  unlockCost?: number;
  stats: {
    maxHp: number;
    speed: number;
    damageMult: number;
    cooldownMult: number;
    pickupRadius: number;
    regen?: number;
  };
}

export interface WeaponStats {
  damage: number;
  cooldown?: number;
  range?: number;
  bothSides?: boolean;
  count?: number;
  speed?: number;
  pierce?: number;
  radius?: number;
  rotSpeed?: number;
  interval?: number;
  aoeRadius?: number;
}

export interface WeaponEvolutionDef {
  name: string;
  icon: string;
  passive: PassiveId;
  description: string;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  icon: string;
  maxLevel: number;
  description: string;
  unlockHint?: string;
  unlockCost?: number;
  fusionOnly?: boolean;
  evolution: WeaponEvolutionDef;
  levelDesc: string[];
  getStats: (lvl: number, evolved?: boolean) => WeaponStats;
}

export interface PassiveDef {
  id: PassiveId;
  name: string;
  icon: string;
  maxLevel: number;
  description: string;
}

export interface EnemyTypeDef {
  id: EnemyId;
  name: string;
  icon: string;
  radius: number;
  hp: number;
  speed: number;
  damage: number;
  xp: number;
  color: string;
  eyeColor: string;
  behavior: string;
  description: string;
  isBoss?: boolean;
}

export interface PermUpgradeDef {
  id: PermUpgradeId;
  name: string;
  icon: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  description: string;
}

export interface DailyChallengeDef {
  id: string;
  title: string;
  icon: string;
  kind: 'kills' | 'bosses' | 'gold' | 'elapsed' | 'level' | 'survive_sec' | 'evos' | 'combo' | 'runs' | 'shrines';
  target: number;
  rewardGold: number;
  tier?: 'common' | 'rare' | 'epic';
}

export interface HunterRankDef {
  level: number;
  title: string;
  minAchievements: number;
  goldBonusPct: number;
  xpBonusPct: number;
  damageBonusPct: number;
  maxHpBonus: number;
}

export interface MapDef {
  id: MapId;
  name: string;
  icon: string;
  subtitle: string;
  atmosphere?: string;
  hazardLabel?: string;
  bgBase: string;
  bgAlt: string;
  gridColor: string;
  accentColor: string;
  goldMult: number;
  xpMult: number;
  enemyDmgMult: number;
  enemySpeedMult: number;
}

export type AchievementCategory = 'combat' | 'survival' | 'arsenal' | 'mastery';
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'mythic';

export interface AchievementDef {
  id: string;
  title: string;
  description?: string;
  icon: string;
  category: AchievementCategory;
  tier: AchievementTier;
  kind:
    | 'totalKills'
    | 'totalBosses'
    | 'totalEvos'
    | 'maxElapsed'
    | 'totalGold'
    | 'maxCombo'
    | 'unlockedWeapons'
    | 'maxLevel'
    | 'curseSurvived'
    | 'totalRuns'
    | 'unlockedChars'
    | 'unlockedTalents';
  target: number;
  rewardGold: number;
}

export interface AuraSkinDef {
  id:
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
  name: string;
  color: string;
  secondaryColor?: string;
  cost: number;
  description?: string;
}

export interface DashStyleDef {
  id: 'classic' | 'crimson_blink' | 'thunder_step' | 'shadow_clone' | 'solar_flare' | 'glacial_slide';
  name: string;
  color: string;
  secondaryColor: string;
  cost: number;
  description: string;
}

export interface KillEffectDef {
  id: 'classic' | 'soul_burst' | 'crimson_mist' | 'golden_shatter' | 'void_implosion' | 'solar_ash';
  name: string;
  color: string;
  secondaryColor: string;
  cost: number;
  description: string;
}

export interface CurseDef {
  id: CurseId;
  name: string;
  icon: string;
  description: string;
}

export interface ArcanaDef {
  id: ArcanaId;
  name: string;
  icon: string;
  description: string;
}
