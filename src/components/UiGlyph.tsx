'use client';

import {
  Activity,
  Award,
  BookOpen,
  Clock,
  Coins,
  Crosshair,
  Crown,
  Droplets,
  Flame,
  FlaskConical,
  Footprints,
  Gem,
  Hammer,
  Heart,
  Hourglass,
  Infinity as InfinityIcon,
  Layers,
  Magnet,
  Moon,
  Mountain,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  Target,
  Trees,
  Trophy,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import { GameIcon } from './GameIcon';

export function BiomeIcon({ id, size = 14 }: { id: string; size?: number }) {
  switch (id) {
    case 'volcano':
      return <Flame size={size} strokeWidth={2} />;
    case 'glacier':
      return <Snowflake size={size} strokeWidth={2} />;
    case 'swamp':
      return <FlaskConical size={size} strokeWidth={2} />;
    case 'cathedral':
      return <Crown size={size} strokeWidth={2} />;
    case 'abyss':
      return <Sparkles size={size} strokeWidth={2} />;
    case 'desert':
      return <Wind size={size} strokeWidth={2} />;
    case 'citadel':
      return <Zap size={size} strokeWidth={2} />;
    case 'blood_forest':
      return <Droplets size={size} strokeWidth={2} />;
    case 'sunken_ruins':
      return <Waves size={size} strokeWidth={2} />;
    default:
      return <Moon size={size} strokeWidth={2} />;
  }
}

export function ModeIcon({ id, size = 14 }: { id: string; size?: number }) {
  switch (id) {
    case 'timed':
      return <Hourglass size={size} strokeWidth={2} />;
    case 'infinite':
      return <InfinityIcon size={size} strokeWidth={2} />;
    case 'boss_rush':
      return <Crown size={size} strokeWidth={2} />;
    case 'hyper':
      return <Zap size={size} strokeWidth={2} />;
    case 'daily_seed':
      return <Trophy size={size} strokeWidth={2} />;
    default:
      return <Clock size={size} strokeWidth={2} />;
  }
}

export function DifficultyIcon({ id, size = 13 }: { id: string; size?: number }) {
  switch (id) {
    case 'easy':
      return <Trees size={size} strokeWidth={2} />;
    case 'normal':
      return <Swords size={size} strokeWidth={2} />;
    case 'hard':
      return <Flame size={size} strokeWidth={2} />;
    case 'nightmare':
      return <Skull size={size} strokeWidth={2} />;
    default:
      return <Swords size={size} strokeWidth={2} />;
  }
}

export function CurseIcon({ id, size = 13 }: { id: string; size?: number }) {
  switch (id) {
    case 'frenzy':
      return <Flame size={size} strokeWidth={2} />;
    case 'glass':
      return <Gem size={size} strokeWidth={2} />;
    case 'no_heal':
      return <Droplets size={size} strokeWidth={2} />;
    case 'titan_foes':
      return <Mountain size={size} strokeWidth={2} />;
    case 'swift_night':
      return <Wind size={size} strokeWidth={2} />;
    case 'blood_tithe':
      return <Skull size={size} strokeWidth={2} />;
    default:
      return <Skull size={size} strokeWidth={2} />;
  }
}

export function ArcanaIcon({ id, size = 14 }: { id: string; size?: number }) {
  switch (id) {
    case 'multishot':
      return <Layers size={size} strokeWidth={2} />;
    case 'cataclysm':
      return <Flame size={size} strokeWidth={2} />;
    case 'harvest':
      return <Droplets size={size} strokeWidth={2} />;
    case 'wind_fury':
      return <Wind size={size} strokeWidth={2} />;
    case 'vampiric_frenzy':
      return <Heart size={size} strokeWidth={2} />;
    case 'chrono_echo':
      return <Hourglass size={size} strokeWidth={2} />;
    case 'midas_touch':
      return <Coins size={size} strokeWidth={2} />;
    case 'titan_aegis':
      return <Shield size={size} strokeWidth={2} />;
    default:
      return <Sparkles size={size} strokeWidth={2} />;
  }
}

export function UltimateIcon({ charId, size = 20 }: { charId: string; size?: number }) {
  switch (charId) {
    case 'alaric':
      return <Droplets size={size} strokeWidth={1.8} />;
    case 'lyra':
      return <Sparkles size={size} strokeWidth={1.8} />;
    case 'gideon':
      return <Shield size={size} strokeWidth={1.8} />;
    case 'vesper':
      return <Swords size={size} strokeWidth={1.8} />;
    case 'ignis':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'aurelia':
      return <Zap size={size} strokeWidth={1.8} />;
    case 'selene':
      return <Snowflake size={size} strokeWidth={1.8} />;
    case 'moros':
      return <Moon size={size} strokeWidth={1.8} />;
    case 'kaelen':
      return <Activity size={size} strokeWidth={1.8} />;
    case 'seraphina':
      return <Crosshair size={size} strokeWidth={1.8} />;
    case 'valerius':
      return <Shield size={size} strokeWidth={1.8} />;
    case 'pyra':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'orion':
      return <Moon size={size} strokeWidth={1.8} />;
    case 'freya':
      return <Snowflake size={size} strokeWidth={1.8} />;
    case 'nyx':
      return <Zap size={size} strokeWidth={1.8} />;
    case 'draven':
      return <Target size={size} strokeWidth={1.8} />;
    case 'isolde':
      return <Wind size={size} strokeWidth={1.8} />;
    default:
      return <Zap size={size} strokeWidth={1.8} />;
  }
}

export function TalentBranchIcon({ id, size = 15 }: { id: string; size?: number }) {
  switch (id) {
    case 'carnage':
      return <Swords size={size} strokeWidth={2} />;
    case 'bastion':
      return <Shield size={size} strokeWidth={2} />;
    case 'shadow':
      return <Wind size={size} strokeWidth={2} />;
    case 'blood':
      return <Droplets size={size} strokeWidth={2} />;
    case 'tempest':
      return <Zap size={size} strokeWidth={2} />;
    case 'eclipse':
      return <Moon size={size} strokeWidth={2} />;
    case 'vanguard':
      return <Award size={size} strokeWidth={2} />;
    default:
      return <Sparkles size={size} strokeWidth={2} />;
  }
}

export function TalentNodeIcon({ id, size = 20 }: { id: string; size?: number }) {
  switch (id) {
    case 'carnage_1':
      return <Swords size={size} strokeWidth={1.8} />;
    case 'carnage_2':
      return <Crosshair size={size} strokeWidth={1.8} />;
    case 'carnage_2b':
      return <Skull size={size} strokeWidth={1.8} />;
    case 'carnage_3':
      return <Target size={size} strokeWidth={1.8} />;
    case 'carnage_3b':
      return <Trophy size={size} strokeWidth={1.8} />;
    case 'carnage_key':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'bastion_1':
      return <Shield size={size} strokeWidth={1.8} />;
    case 'bastion_2':
      return <Mountain size={size} strokeWidth={1.8} />;
    case 'bastion_2b':
      return <Heart size={size} strokeWidth={1.8} />;
    case 'bastion_3':
      return <Layers size={size} strokeWidth={1.8} />;
    case 'bastion_3b':
      return <Activity size={size} strokeWidth={1.8} />;
    case 'bastion_key':
      return <Award size={size} strokeWidth={1.8} />;
    case 'arcane_1':
      return <Hourglass size={size} strokeWidth={1.8} />;
    case 'arcane_2':
      return <Zap size={size} strokeWidth={1.8} />;
    case 'arcane_2b':
      return <Target size={size} strokeWidth={1.8} />;
    case 'arcane_3':
      return <Gem size={size} strokeWidth={1.8} />;
    case 'arcane_3b':
      return <Clock size={size} strokeWidth={1.8} />;
    case 'arcane_key':
      return <Sparkles size={size} strokeWidth={1.8} />;
    case 'shadow_1':
      return <Footprints size={size} strokeWidth={1.8} />;
    case 'shadow_2':
      return <Coins size={size} strokeWidth={1.8} />;
    case 'shadow_2b':
      return <Magnet size={size} strokeWidth={1.8} />;
    case 'shadow_3':
      return <Crown size={size} strokeWidth={1.8} />;
    case 'shadow_3b':
      return <Wind size={size} strokeWidth={1.8} />;
    case 'shadow_key':
      return <Moon size={size} strokeWidth={1.8} />;
    case 'blood_1':
      return <Droplets size={size} strokeWidth={1.8} />;
    case 'blood_2':
      return <Swords size={size} strokeWidth={1.8} />;
    case 'blood_2b':
      return <FlaskConical size={size} strokeWidth={1.8} />;
    case 'blood_3':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'eclipse_1':
      return <Moon size={size} strokeWidth={1.8} />;
    case 'eclipse_2':
      return <Crosshair size={size} strokeWidth={1.8} />;
    case 'eclipse_2b':
      return <Coins size={size} strokeWidth={1.8} />;
    case 'eclipse_3':
      return <Target size={size} strokeWidth={1.8} />;
    case 'eclipse_3b':
      return <Crown size={size} strokeWidth={1.8} />;
    case 'eclipse_key':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'vanguard_1':
      return <Footprints size={size} strokeWidth={1.8} />;
    case 'vanguard_2':
      return <Shield size={size} strokeWidth={1.8} />;
    case 'vanguard_2b':
      return <Clock size={size} strokeWidth={1.8} />;
    case 'vanguard_3':
      return <Heart size={size} strokeWidth={1.8} />;
    case 'vanguard_3b':
      return <Gem size={size} strokeWidth={1.8} />;
    case 'vanguard_key':
      return <Award size={size} strokeWidth={1.8} />;
    case 'blood_3b':
      return <Heart size={size} strokeWidth={1.8} />;
    case 'blood_key':
      return <Skull size={size} strokeWidth={1.8} />;
    case 'tempest_1':
      return <Wind size={size} strokeWidth={1.8} />;
    case 'tempest_2':
      return <Crosshair size={size} strokeWidth={1.8} />;
    case 'tempest_2b':
      return <Snowflake size={size} strokeWidth={1.8} />;
    case 'tempest_3':
      return <Activity size={size} strokeWidth={1.8} />;
    case 'tempest_3b':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'tempest_key':
      return <Zap size={size} strokeWidth={1.8} />;
    default:
      return <Sparkles size={size} strokeWidth={1.8} />;
  }
}

export function ExpeditionBuffIcon({ id, size = 18 }: { id: string; size?: number }) {
  switch (id) {
    case 'fury_elixir':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'iron_aegis':
      return <GameIcon kind="passive" id="armor" size={size} />;
    case 'arcane_seed':
      return <GameIcon kind="passive" id="tome" size={size} />;
    case 'fortune_charm':
      return <GameIcon kind="passive" id="clover" size={size} />;
    case 'midas_crown':
      return <GameIcon kind="passive" id="crown" size={size} />;
    case 'swift_boots':
      return <GameIcon kind="passive" id="boots" size={size} />;
    case 'phoenix_feather':
      return <GameIcon kind="passive" id="revival" size={size} />;
    case 'titan_blade':
      return <GameIcon kind="weapon" id="axe" size={size} />;
    default:
      return <Flame size={size} strokeWidth={1.8} />;
  }
}

export function MerchantOfferIcon({ id, size = 18 }: { id: string; size?: number }) {
  switch (id) {
    case 'explosive_crits':
      return <Flame size={size} strokeWidth={1.8} />;
    case 'vampiric_edge':
      return <Heart size={size} strokeWidth={1.8} />;
    case 'haste_hourglass':
      return <Hourglass size={size} strokeWidth={1.8} />;
    case 'cosmic_magnet':
      return <Magnet size={size} strokeWidth={1.8} />;
    case 'blood_pact':
      return <Droplets size={size} strokeWidth={1.8} />;
    case 'guaranteed_chest':
      return <GameIcon kind="pickup" id="chest" size={size} />;
    case 'weapon_forge':
      return <Hammer size={size} strokeWidth={1.8} />;
    case 'xp_tome':
      return <BookOpen size={size} strokeWidth={1.8} />;
    case 'ult_overcharge':
      return <Zap size={size} strokeWidth={1.8} />;
    case 'supreme_elixir':
      return <FlaskConical size={size} strokeWidth={1.8} />;
    default:
      return <Coins size={size} strokeWidth={1.8} />;
  }
}

export function NightEventIcon({ kind, size = 14 }: { kind: string; size?: number }) {
  switch (kind) {
    case 'blood_moon':
      return <Droplets size={size} strokeWidth={2} />;
    case 'swarm':
      return <Skull size={size} strokeWidth={2} />;
    case 'arcane_storm':
      return <Zap size={size} strokeWidth={2} />;
    case 'meteor_rain':
      return <Flame size={size} strokeWidth={2} />;
    case 'treasure_rush':
      return <Coins size={size} strokeWidth={2} />;
    case 'eclipse_rift':
      return <Moon size={size} strokeWidth={2} />;
    default:
      return <Sparkles size={size} strokeWidth={2} />;
  }
}

export function ChallengeKindIcon({ kind, size = 15 }: { kind: string; size?: number }) {
  switch (kind) {
    case 'kills':
    case 'totalKills':
      return <Skull size={size} strokeWidth={2} />;
    case 'survive_sec':
    case 'survive':
    case 'maxElapsed':
      return <Hourglass size={size} strokeWidth={2} />;
    case 'bosses':
    case 'boss':
    case 'totalBosses':
      return <Crown size={size} strokeWidth={2} />;
    case 'gold':
    case 'totalGold':
      return <GameIcon kind="pickup" id="gold" size={size} />;
    case 'level':
    case 'maxLevel':
      return <Award size={size} strokeWidth={2} />;
    case 'totalEvos':
    case 'evos':
      return <Zap size={size} strokeWidth={2} />;
    case 'maxCombo':
    case 'combo':
      return <Flame size={size} strokeWidth={2} />;
    case 'curseSurvived':
      return <Droplets size={size} strokeWidth={2} />;
    case 'unlockedWeapons':
      return <Swords size={size} strokeWidth={2} />;
    case 'unlockedChars':
      return <Trophy size={size} strokeWidth={2} />;
    case 'unlockedTalents':
      return <Sparkles size={size} strokeWidth={2} />;
    case 'totalRuns':
    case 'runs':
      return <Clock size={size} strokeWidth={2} />;
    case 'no_hit':
      return <Shield size={size} strokeWidth={2} />;
    case 'shrine':
    case 'shrines':
      return <Flame size={size} strokeWidth={2} />;
    default:
      return <Target size={size} strokeWidth={2} />;
  }
}

export function TrailGlyph({ size = 18, color }: { size?: number; color?: string }) {
  return <Footprints size={size} strokeWidth={1.8} style={color ? { color } : undefined} />;
}

export function HeartGlyph({ size = 13 }: { size?: number }) {
  return <Heart size={size} strokeWidth={2.2} />;
}
