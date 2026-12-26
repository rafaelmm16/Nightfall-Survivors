'use client';

import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  Coins,
  Compass,
  Dices,
  Eye,
  Flame,
  Gamepad2,
  Gift,
  Heart,
  HelpCircle,
  Lock,
  MoreHorizontal,
  Settings,
  ShieldAlert,
  Sliders,
  Sparkles,
  Swords,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { canUnlockTalent, isBranchMastered, TALENT_NODES, TalentBranchId } from '@/game/constellation';
import { getDailySeedConfig } from '@/game/dailySeed';
import {
  ACHIEVEMENTS,
  ARCANAS,
  ArcanaId,
  AURA_SKINS,
  CHARACTERS,
  CURSES,
  CurseId,
  DIFFICULTIES,
  DifficultyId,
  getDailyChallengesForDate,
  getHeroMasteryProgress,
  getHunterRankProgress,
  getWeeklyChallengesForWeek,
  MapId,
  MAPS,
  PASSIVES,
  PERM_UPGRADES,
  PermUpgradeId,
  WEAPONS,
  WeaponId,
} from '@/game/data';
import { getTodayKey, getWeekKey } from '@/game/storage';
import {
  AccessorySkinId,
  AuraSkinId,
  DamageStyleId,
  DashStyleId,
  DEFAULT_SETTINGS,
  EXPEDITION_BUFFS,
  ExpeditionBuffId,
  formatTime,
  GameMode,
  GameSettings,
  getAchievementValue,
  getUpgradeCost,
  HighScore,
  KillEffectId,
  MetaProgress,
  resolveAutoPickMode,
  RunHistoryEntry,
  TalentId,
  TrailSkinId,
} from '@/game/types';
import { GameIcon } from './GameIcon';
import {
  ArcanaIcon,
  BiomeIcon,
  CurseIcon,
  DifficultyIcon,
  ExpeditionBuffIcon,
  ModeIcon,
  UltimateIcon,
} from './UiGlyph';
import { BestiaryTab } from './menu/BestiaryTab';
import { CodexTab } from './menu/CodexTab';
import { ConstellationTab } from './menu/ConstellationTab';
import { DailyTab } from './menu/DailyTab';
import { MenuAmbientParticles } from './menu/MenuAmbientParticles';
import { ControlsTab, SettingsTab, StatsTab } from './menu/MenuPopovers';
import { ShopSectionId, ShopTab } from './menu/ShopTab';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { FloatingTooltip } from './ui/FloatingTooltip';

interface MainMenuProps {
  initialTab?: 'play' | 'shop';
  onConsumedInitialTab?: () => void;
  selectedCharId: string;
  onSelectChar: (id: string) => void;
  selectedDifficulty: DifficultyId;
  onSelectDifficulty: (id: DifficultyId) => void;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  selectedMapId: MapId;
  onSelectMap: (mapId: MapId) => void;
  selectedCurses: CurseId[];
  onToggleCurse: (id: CurseId) => void;
  onSetCurses?: (curses: CurseId[]) => void;
  selectedArcana?: ArcanaId;
  onSelectArcana?: (id: ArcanaId) => void;
  meta: MetaProgress;
  highScore: HighScore | null;
  runHistory: RunHistoryEntry[];
  onStartGame: () => void;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyAuraSkin?: (id: AuraSkinId) => void;
  onBuyTrailSkin?: (id: TrailSkinId) => void;
  onBuyDamageStyle?: (id: DamageStyleId) => void;
  onBuyDashStyle?: (id: DashStyleId) => void;
  onBuyKillEffect?: (id: KillEffectId) => void;
  onBuyAccessorySkin?: (id: AccessorySkinId) => void;
  onRandomizeCustomization?: () => void;
  onResetCustomization?: () => void;
  onBuyExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onRefundExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onBuyTalent?: (id: TalentId) => void;
  onRefundTalent?: (id: TalentId) => void;
  onBuyBranchTalents?: (branchId: TalentBranchId) => void;
  onRefundBranchTalents?: (branchId: TalentBranchId) => void;
  onRefundAllTalents?: () => void;
  coOpMode?: boolean;
  onToggleCoOp?: () => void;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
  onClaimDaily: (id: string) => void;
  onClaimDailyBonus?: () => void;
  onClaimDailyStreak?: () => void;
  onClaimWeekly?: (id: string) => void;
  onClaimWeeklyBonus?: () => void;
  onRerollDaily?: (id: string) => void;
  onClaimAchievement: (id: string) => void;
  onClaimAllRewards?: () => void;
  onExportSave: () => void;
  onImportSave: () => void;
}

const CHAR_ARCHETYPE: Record<string, { style: string; badge: string; beginnerFriendly?: boolean }> = {
  alaric: { style: 'Combate Direto', badge: 'Equilibrado', beginnerFriendly: true },
  lyra: { style: 'Magia Contínua', badge: 'Recarga Rápida' },
  gideon: { style: 'Alta Resistência', badge: 'Tanque · Cura', beginnerFriendly: true },
  vesper: { style: 'Mobilidade Extrema', badge: 'Veloz' },
  ignis: { style: 'Explosão em Área', badge: 'Alto Dano' },
  aurelia: { style: 'Escudo & Raios', badge: 'Resistente' },
  selene: { style: 'Controle de Horda', badge: 'Congelamento' },
  moros: { style: 'Ceifa Crítica', badge: 'Execução' },
  kaelen: { style: 'Dreno & Correntes', badge: 'Controle' },
  seraphina: { style: 'Lâminas Múltiplas', badge: 'Ricochete' },
  valerius: { style: 'Vanguarda Sagrada', badge: 'Escudo · Ondas' },
  pyra: { style: 'Rajada Ígnea', badge: 'Velocidade · Fogo' },
  orion: { style: 'Bombardeio Astral', badge: 'Área · Coleta' },
  freya: { style: 'Valquíria Ártica', badge: 'Escudo · Gelo' },
  nyx: { style: 'Tempestade Voltaica', badge: 'Recarga · Cadeia' },
  draven: { style: 'Gravidade & Vazio', badge: 'Área · Controle' },
  isolde: { style: 'Frenesi Cortante', badge: 'Ricochete · Fúria' },
};

const MAP_SHORT_LABELS: Record<MapId, { label: string; tag: string }> = {
  graveyard: { label: 'Cemitério', tag: 'Equilibrado' },
  volcano: { label: 'Cripta Vulcânica', tag: '+25% Ouro' },
  glacier: { label: 'Picos Glaciais', tag: '+20% XP' },
  swamp: { label: 'Pântano Maldito', tag: '+30% XP · +15% Ouro' },
  cathedral: { label: 'Catedral Carmesim', tag: '+25% XP · +20% Ouro' },
  abyss: { label: 'Abismo Astral', tag: '+35% XP · +30% Ouro' },
  desert: { label: 'Dunas do Crepúsculo', tag: '+30% Ouro · +15% XP' },
  citadel: { label: 'Cidadela do Relâmpago', tag: '+40% XP · +35% Ouro' },
  blood_forest: { label: 'Floresta de Sangue', tag: '+30% Ouro · +25% XP' },
  sunken_ruins: { label: 'Ruínas Submersas', tag: '+40% XP · +20% Ouro' },
};

type MenuTabId =
  | 'play'
  | 'shop'
  | 'talents'
  | 'daily'
  | 'codex'
  | 'bestiary'
  | 'stats'
  | 'controls'
  | 'settings';

const TAB_TITLES: Record<MenuTabId, string> = {
  play: 'Santuário da Caçada',
  shop: 'Mercador & Forja',
  talents: 'Constelações de Talentos',
  daily: 'Missões & Conquistas',
  codex: 'Grimório de Armas',
  bestiary: 'Bestiário Noturno',
  stats: 'Crônicas & Recordes',
  controls: 'Guia do Caçador',
  settings: 'Configurações',
};

export function MainMenu({
  initialTab,
  onConsumedInitialTab,
  selectedCharId,
  onSelectChar,
  selectedDifficulty,
  onSelectDifficulty,
  selectedMode,
  onSelectMode,
  selectedMapId,
  onSelectMap,
  selectedCurses,
  onToggleCurse,
  onSetCurses,
  selectedArcana = 'multishot',
  onSelectArcana,
  meta,
  highScore,
  runHistory,
  onStartGame,
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onBuyAuraSkin,
  onBuyTrailSkin,
  onBuyDamageStyle,
  onBuyDashStyle,
  onBuyKillEffect,
  onBuyAccessorySkin,
  onRandomizeCustomization,
  onResetCustomization,
  onBuyExpeditionBuff,
  onRefundExpeditionBuff,
  onBuyTalent,
  onRefundTalent,
  onBuyBranchTalents,
  onRefundBranchTalents,
  onRefundAllTalents,
  coOpMode = false,
  onToggleCoOp,
  onUpdateSettings,
  onClaimDaily,
  onClaimDailyBonus,
  onClaimDailyStreak,
  onClaimWeekly,
  onClaimWeeklyBonus,
  onRerollDaily,
  onClaimAchievement,
  onClaimAllRewards,
  onExportSave,
  onImportSave,
}: MainMenuProps) {
  const [menuTab, setMenuTab] = useState<MenuTabId>(initialTab ?? 'play');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const swipeStartXRef = useRef<number | null>(null);
  const [shopInitialSection, setShopInitialSection] = useState<ShopSectionId>('blessings');
  const [rosterFilter, setRosterFilter] = useState<'all' | 'unlocked' | 'recruit'>('all');
  const [inspectedCharId, setInspectedCharId] = useState<string | null>(null);
  const [expeditionTab, setExpeditionTab] = useState<'basics' | 'modifiers'>('basics');
  const settings: GameSettings = { ...DEFAULT_SETTINGS, ...meta.settings };

  useEffect(() => {
    if (initialTab) {
      setMenuTab(initialTab);
      onConsumedInitialTab?.();
    }
  }, [initialTab, onConsumedInitialTab]);

  const selectMobileTab = (tab: MenuTabId) => {
    setMobileMoreOpen(false);
    setMenuTab(tab);
  };

  const handleAltarSwipeStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    swipeStartXRef.current = e.touches[0].clientX;
  };

  const handleAltarSwipeEnd = (e: React.TouchEvent) => {
    if (swipeStartXRef.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(dx) < 42 || filteredChars.length < 2) return;
    const curIdx = filteredChars.findIndex((c) => c.id === inspectedChar.id);
    const nextIdx =
      dx < 0
        ? (curIdx + 1) % filteredChars.length
        : (curIdx - 1 + filteredChars.length) % filteredChars.length;
    const nextChar = filteredChars[nextIdx];
    if (!nextChar) return;
    if (meta.unlockedChars.includes(nextChar.id)) {
      onSelectChar(nextChar.id);
      setInspectedCharId(null);
    } else {
      setInspectedCharId(nextChar.id);
    }
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
  };

  const openShopAt = (section: ShopSectionId) => {
    setShopInitialSection(section);
    setMenuTab('shop');
  };

  const currentAutoPickMode = resolveAutoPickMode(settings);

  const randomizeEverything = () => {
    const unlocked = CHARACTERS.filter((c) => meta.unlockedChars.includes(c.id));
    const charPick =
      unlocked.length > 0 ? unlocked[Math.floor(Math.random() * unlocked.length)] : CHARACTERS[0];
    onSelectChar(charPick.id);
    setInspectedCharId(null);

    const mapPick = MAPS[Math.floor(Math.random() * MAPS.length)];
    onSelectMap(mapPick.id);

    const modes: GameMode[] = ['timed', 'infinite', 'boss_rush', 'hyper'];
    const modePick = modes[Math.floor(Math.random() * modes.length)];
    onSelectMode(modePick);

    const diffPick = DIFFICULTIES[Math.floor(Math.random() * DIFFICULTIES.length)];
    onSelectDifficulty(diffPick.id);

    const arcPick = ARCANAS[Math.floor(Math.random() * ARCANAS.length)];
    onSelectArcana?.(arcPick.id);

    let rolledCurses: CurseId[] = [];
    if (onSetCurses) {
      const roll = Math.random();
      const curseCount = roll < 0.45 ? 0 : roll < 0.8 ? 1 : 2;
      const shuffledCurses = [...CURSES].sort(() => Math.random() - 0.5);
      rolledCurses = shuffledCurses.slice(0, curseCount).map((c) => c.id);
      onSetCurses(rolledCurses);
    }

    toast.success(`Caçada sorteada: ${charPick.name} · ${MAP_SHORT_LABELS[mapPick.id]?.label ?? mapPick.name} · ${diffPick.name}`, {
      description: `${arcPick.name}${rolledCurses.length > 0 ? ` · ${rolledCurses.length} maldição(ões)` : ' · Sem maldições'}`,
    });
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const inInput = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (inInput) return;

      if (e.key === 'Escape' && menuTab !== 'play') {
        e.preventDefault();
        setMenuTab('play');
      } else if (e.key === 'Enter' && menuTab === 'play' && tag !== 'button') {
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuTab, onStartGame]);

  const todayKey = getTodayKey();
  const weekKey = getWeekKey();
  const dailySeed = getDailySeedConfig(todayKey);
  const dailyState =
    meta.daily && meta.daily.dateKey === todayKey
      ? meta.daily
      : {
          dateKey: todayKey,
          progress: {},
          claimed: [],
          streakCount: meta.daily?.streakCount,
          lastStreakDate: meta.daily?.lastStreakDate,
          streakClaimedDate: meta.daily?.streakClaimedDate,
        };
  const weeklyState =
    meta.weekly && meta.weekly.weekKey === weekKey
      ? meta.weekly
      : { weekKey, progress: {}, claimed: [] };
  const dailyChallenges = getDailyChallengesForDate(todayKey, dailyState.customIds);
  const weeklyChallenges = getWeeklyChallengesForWeek(weekKey);
  const claimableDaily = dailyChallenges.filter(
    (c) => (dailyState.progress[c.id] || 0) >= c.target && !dailyState.claimed.includes(c.id)
  ).length;
  const allDailyDone =
    dailyChallenges.length > 0 &&
    dailyChallenges.every(
      (c) => dailyState.claimed.includes(c.id) || (dailyState.progress[c.id] || 0) >= c.target
    );
  const claimableDailyBonus = allDailyDone && !dailyState.bonusClaimed ? 1 : 0;
  const claimableWeekly = weeklyChallenges.filter(
    (c) => (weeklyState.progress[c.id] || 0) >= c.target && !weeklyState.claimed.includes(c.id)
  ).length;
  const allWeeklyDone =
    weeklyChallenges.length > 0 &&
    weeklyChallenges.every(
      (c) => weeklyState.claimed.includes(c.id) || (weeklyState.progress[c.id] || 0) >= c.target
    );
  const claimableWeeklyBonus = allWeeklyDone && !weeklyState.bonusClaimed ? 1 : 0;
  const claimableStreak = dailyState.streakClaimedDate !== todayKey ? 1 : 0;
  const achClaimed = meta.achievements?.claimed ?? [];
  const claimableAch = ACHIEVEMENTS.filter(
    (ach) => !achClaimed.includes(ach.id) && getAchievementValue(ach, meta) >= ach.target
  ).length;
  const claimableCount =
    claimableDaily + claimableDailyBonus + claimableWeekly + claimableWeeklyBonus + claimableStreak + claimableAch;
  const hunterRankBonus = getHunterRankProgress(achClaimed.length).current;

  const unlockedTalents = meta.unlockedTalents ?? [];
  const hasAffordableTalent = TALENT_NODES.some(
    (t) => canUnlockTalent(t.id, unlockedTalents) && meta.totalGold >= t.cost
  );

  const hasAffordableShop =
    PERM_UPGRADES.some((u) => {
      const lvl = meta.permUpgrades[u.id] || 0;
      return lvl < u.maxLevel && meta.totalGold >= getUpgradeCost(u.baseCost, u.costStep, lvl);
    }) ||
    CHARACTERS.some(
      (c) =>
        (c.unlockCost ?? 0) > 0 &&
        !meta.unlockedChars.includes(c.id) &&
        meta.totalGold >= (c.unlockCost ?? 0)
    ) ||
    Object.values(WEAPONS).some(
      (w) =>
        (w.unlockCost ?? 0) > 0 &&
        !meta.unlockedWeapons.includes(w.id) &&
        meta.totalGold >= (w.unlockCost ?? 0)
    );

  const recruitableCount = CHARACTERS.filter(
    (c) => (c.unlockCost ?? 0) > 0 && !meta.unlockedChars.includes(c.id)
  ).length;

  useEffect(() => {
    if (rosterFilter === 'recruit' && recruitableCount === 0) {
      setRosterFilter('all');
    }
  }, [recruitableCount, rosterFilter]);

  const filteredChars = CHARACTERS.filter((c) => {
    const isUnlocked = meta.unlockedChars.includes(c.id);
    if (rosterFilter === 'unlocked') return isUnlocked;
    if (rosterFilter === 'recruit') return !isUnlocked && (c.unlockCost ?? 0) > 0;
    return true;
  });

  const effectiveMapId = selectedMode === 'daily_seed' ? dailySeed.mapId : selectedMapId;
  const effectiveDifficulty = selectedMode === 'daily_seed' ? dailySeed.difficulty : selectedDifficulty;
  const activeMap = MAPS.find((m) => m.id === effectiveMapId) || MAPS[0];
  const activeDiff = DIFFICULTIES.find((d) => d.id === effectiveDifficulty) || DIFFICULTIES[1];
  const activeArcana = ARCANAS.find((a) => a.id === selectedArcana) || ARCANAS[0];
  const selectedChar = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
  const inspectedChar =
    (inspectedCharId && CHARACTERS.find((c) => c.id === inspectedCharId)) || selectedChar;
  const isInspectedUnlocked = meta.unlockedChars.includes(inspectedChar.id);
  const inspectedCost = inspectedChar.unlockCost ?? 0;
  const canRecruitInspected =
    !isInspectedUnlocked && inspectedCost > 0 && meta.totalGold >= inspectedCost;
  const inspectedArchetype = CHAR_ARCHETYPE[inspectedChar.id] || {
    style: inspectedChar.title,
    badge: 'Caçador',
  };

  const startWeapon = WEAPONS[inspectedChar.startWeapon];
  const evoPassive = PASSIVES[startWeapon.evolution.passive];
  const equippedAura =
    AURA_SKINS.find((a) => a.id === (settings.auraSkin || 'default')) || AURA_SKINS[0];

  // Effective stats including Shop Blessings + Constellation Talents & Masteries
  const hpBonus =
    (meta.permUpgrades.vitality || 0) * 15 +
    (unlockedTalents.includes('bastion_1') ? 20 : 0) +
    (unlockedTalents.includes('blood_2b') ? 25 : 0) +
    (isBranchMastered('bastion', unlockedTalents) ? 30 : 0);
  const effHp = inspectedChar.stats.maxHp + hpBonus;

  const baseDmg = Math.round(inspectedChar.stats.damageMult * 100);
  const effDmg = Math.round(
    inspectedChar.stats.damageMult *
      (1 + (meta.permUpgrades.might || 0) * 0.05) *
      (unlockedTalents.includes('carnage_1') ? 1.08 : 1) *
      (isBranchMastered('carnage', unlockedTalents) ? 1.1 : 1) *
      (isBranchMastered('blood', unlockedTalents) ? 1.12 : 1) *
      100
  );
  const dmgBonus = effDmg - baseDmg;

  const baseSpd = Math.round(inspectedChar.stats.speed);
  const effSpd = Math.round(
    inspectedChar.stats.speed *
      (1 + (meta.permUpgrades.agility || 0) * 0.05) *
      (unlockedTalents.includes('shadow_1') ? 1.1 : 1)
  );
  const spdBonus = effSpd - baseSpd;

  const baseCd = Math.round(inspectedChar.stats.cooldownMult * 100);
  const effCd = Math.round(
    inspectedChar.stats.cooldownMult *
      Math.pow(0.96, meta.permUpgrades.haste || 0) *
      (unlockedTalents.includes('arcane_1') ? 0.94 : 1) *
      (unlockedTalents.includes('arcane_3b') ? 0.94 : 1) *
      100
  );
  const cdSaved = baseCd - effCd;

  const hpPct = Math.min(100, Math.round((effHp / 260) * 100));
  const dmgPct = Math.min(100, Math.round((effDmg / 185) * 100));
  const spdPct = Math.min(100, Math.round((effSpd / 270) * 100));
  const cdPct = Math.min(100, Math.round(((130 - effCd) / 68) * 100));

  const modeLabel =
    selectedMode === 'timed'
      ? 'Caçada 10m'
      : selectedMode === 'hyper'
        ? 'Hiper 5m'
        : selectedMode === 'boss_rush'
          ? 'Boss Rush'
          : selectedMode === 'daily_seed'
            ? 'Corrida Diária'
            : 'Sem Fim';

  // Live Expedition Risk & Reward Intel
  const activeExpBuffs = meta.expeditionBuffs ?? [];
  const permGoldMult =
    1 + (meta.permUpgrades.fortune || 0) * 0.06 + (meta.permUpgrades.curseGreedPerm || 0) * 0.08;
  const permXpMult =
    1 + (meta.permUpgrades.wisdom || 0) * 0.06 + (meta.permUpgrades.curseGreedPerm || 0) * 0.04;
  const forgeFortuneMult = activeExpBuffs.includes('fortune_charm') ? 1.35 : 1;
  const shadowMastered = isBranchMastered('shadow', unlockedTalents);

  const selectedHeroMastery = getHeroMasteryProgress(
    meta.charMastery?.[selectedChar.id]?.xp ?? 0
  );
  const totalGoldMult =
    activeMap.goldMult *
    activeDiff.goldMult *
    permGoldMult *
    forgeFortuneMult *
    (1 + selectedHeroMastery.goldXpBonusPct / 100) *
    (1 + hunterRankBonus.goldBonusPct / 100) *
    (selectedArcana === 'midas_touch' ? 1.35 : 1) *
    (selectedCurses.includes('frenzy') ? 1.3 : 1) *
    (selectedCurses.includes('titan_foes') ? 1.35 : 1) *
    (selectedCurses.includes('blood_tithe') ? 1.4 : 1) *
    (selectedMode === 'daily_seed' && dailySeed.mutators.some((m) => m.id === 'gold_rush')
      ? 1.6
      : 1) *
    (unlockedTalents.includes('shadow_2') ? 1.2 : 1) *
    (unlockedTalents.includes('eclipse_2b') ? 1.18 : 1) *
    (shadowMastered ? 1.15 : 1) *
    (isBranchMastered('eclipse', unlockedTalents) ? 1.15 : 1);

  const totalXpMult =
    activeMap.xpMult *
    permXpMult *
    forgeFortuneMult *
    (1 + selectedHeroMastery.goldXpBonusPct / 100) *
    (1 + hunterRankBonus.xpBonusPct / 100) *
    (selectedArcana === 'midas_touch' ? 1.2 : 1) *
    (selectedCurses.includes('no_heal') ? 1.25 : 1) *
    (selectedCurses.includes('swift_night') ? 1.3 : 1) *
    (selectedCurses.includes('blood_tithe') ? 1.2 : 1) *
    (unlockedTalents.includes('shadow_2') ? 1.12 : 1) *
    (unlockedTalents.includes('eclipse_2b') ? 1.12 : 1) *
    (shadowMastered ? 1.15 : 1) *
    (isBranchMastered('vanguard', unlockedTalents) ? 1.15 : 1);

  const threatScore =
    activeDiff.enemyHpMult * activeDiff.enemyDmgMult * activeMap.enemyDmgMult +
    selectedCurses.length * 0.45 +
    (selectedMode === 'boss_rush' ? 0.45 : 0);

  const threatMeta =
    threatScore < 0.85
      ? { label: 'Suave', tone: 'low' }
      : threatScore < 1.35
        ? { label: 'Adaptativa', tone: 'balanced' }
        : threatScore < 2.15
          ? { label: 'Elevada', tone: 'high' }
          : threatScore < 2.95
            ? { label: 'Extrema', tone: 'extreme' }
            : { label: 'Lendária', tone: 'nightmare' };

  const activeBuffCount = meta.expeditionBuffs?.length ?? 0;
  const activeModifierBadges =
    selectedCurses.length + (coOpMode ? 1 : 0) + (activeBuffCount > 0 ? 1 : 0);
  const isFirstTimePlayer = runHistory.length === 0 && meta.totalGold === 0;

  return (
    <div className="mm-root">
      <div className="mm-vignette" />
      <MenuAmbientParticles mapId={selectedMapId} reducedParticles={Boolean(settings.reducedParticles)} />

      {/* LEFT VERTICAL GOTHIC NAVIGATION RAIL */}
      <aside className="mm-rail" aria-label="Navegação Principal">
        <div className="mm-rail-crest" title="Nightfall Survivors">
          <GameIcon kind="weapon" id="scythe" size={24} />
        </div>

        <nav className="mm-rail-nav">
          <button
            type="button"
            className={`mm-rail-item ${menuTab === 'play' ? 'active' : ''}`}
            onClick={() => setMenuTab('play')}
          >
            <GameIcon kind="weapon" id="dagger" size={18} />
            <span>Caçada</span>
          </button>

          <button
            type="button"
            className={`mm-rail-item ${menuTab === 'shop' ? 'active' : ''}`}
            onClick={() => openShopAt('blessings')}
          >
            <GameIcon kind="pickup" id="chest" size={18} />
            <span>Mercador</span>
            {hasAffordableShop && <em className="mm-rail-badge">!</em>}
          </button>

          <button
            type="button"
            className={`mm-rail-item ${menuTab === 'talents' ? 'active' : ''}`}
            onClick={() => setMenuTab('talents')}
          >
            <Sparkles size={17} />
            <span>Talentos</span>
            {hasAffordableTalent && <em className="mm-rail-badge">!</em>}
          </button>

          <button
            type="button"
            className={`mm-rail-item ${menuTab === 'daily' ? 'active' : ''}`}
            onClick={() => setMenuTab('daily')}
          >
            <GameIcon kind="pickup" id="xp_purple" size={18} />
            <span>Missões</span>
            {claimableCount > 0 && <em className="mm-rail-badge count">{claimableCount}</em>}
          </button>

          <span className="mm-rail-sep" aria-hidden="true" />

          <button
            type="button"
            className={`mm-rail-item ${menuTab === 'codex' ? 'active' : ''}`}
            onClick={() => setMenuTab('codex')}
          >
            <GameIcon kind="passive" id="tome" size={18} />
            <span>Grimório</span>
          </button>

          <button
            type="button"
            className={`mm-rail-item ${menuTab === 'bestiary' ? 'active' : ''}`}
            onClick={() => setMenuTab('bestiary')}
          >
            <GameIcon kind="enemy" id="skeleton" size={18} />
            <span>Bestiário</span>
          </button>
        </nav>

        <div className="mm-rail-utils">
          <button
            type="button"
            className={`mm-rail-util ${menuTab === 'stats' ? 'active' : ''}`}
            onClick={() => setMenuTab('stats')}
            title="Histórico e Recordes"
          >
            <BarChart3 size={16} />
            <span className="mm-rail-util-label">Recordes</span>
          </button>
          <button
            type="button"
            className={`mm-rail-util ${menuTab === 'controls' ? 'active' : ''}`}
            onClick={() => setMenuTab('controls')}
            title="Guia de Controles e Mecânicas"
          >
            <HelpCircle size={16} />
            <span className="mm-rail-util-label">Guia</span>
          </button>
          <button
            type="button"
            className={`mm-rail-util ${menuTab === 'settings' ? 'active' : ''}`}
            onClick={() => setMenuTab('settings')}
            title="Configurações"
          >
            <Settings size={16} />
            <span className="mm-rail-util-label">Config</span>
          </button>
        </div>
      </aside>

      {/* RIGHT WORKSPACE SHELL */}
      <div className="mm-workspace">
        {/* MINIMAL TOP TITLE & RESOURCE STRIP */}
        <header className="mm-header-strip">
          <div className="mm-title-block">
            <h1>NIGHTFALL SURVIVORS</h1>
            <span className="mm-title-sub">
              {TAB_TITLES[menuTab]}
              {menuTab === 'play' && selectedMode === 'daily_seed'
                ? ` · Semente ${todayKey}`
                : ''}
            </span>
          </div>

          <div className="mm-header-right">
            {highScore && highScore.time > 0 && (
              <button
                type="button"
                className="mm-record-chip"
                onClick={() => setMenuTab('stats')}
                title="Melhor tempo de sobrevivência"
              >
                <Clock size={12} />
                <span>{formatTime(highScore.time)}</span>
              </button>
            )}

            <FloatingTooltip
              placement="bottom-end"
              content={
                <div>
                  <strong>Cofre de Ouro</strong> — Use na Forja ou na Constelação de Talentos.
                </div>
              }
            >
              <div className="mm-gold-vault">
                <GameIcon kind="pickup" id="gold" size={18} />
                <strong>
                  <AnimatedNumber value={meta.totalGold} />
                </strong>
              </div>
            </FloatingTooltip>
          </div>
        </header>

        <main className="mm-stage">
          {menuTab === 'play' && (
            <div className="mm-sanctuary">
              {/* LEFT + CENTER: GRAND HERO ALTAR + HORIZONTAL PORTRAIT DOCK */}
              <div className="mm-sanctuary-main">
                {/* GRAND HERO ALTAR */}
                <section
                  className={`mm-altar-stage ${!isInspectedUnlocked ? 'is-preview' : ''}`}
                  style={{ '--hero-color': inspectedChar.color } as React.CSSProperties}
                  onTouchStart={handleAltarSwipeStart}
                  onTouchEnd={handleAltarSwipeEnd}
                >
                  {/* Visual Pedestal + Hero Identity */}
                  <div className="mm-altar-hero-col">
                    {!isInspectedUnlocked && (
                      <div className="mm-altar-status-row">
                        <span className="mm-hero-state-pill locked">
                          <Lock size={11} /> Prévia
                        </span>
                      </div>
                    )}

                    <div
                      className="mm-altar-dais"
                      style={
                        equippedAura.id !== 'default'
                          ? { borderColor: equippedAura.color }
                          : undefined
                      }
                    >
                      <div className="mm-altar-rune-ring" />
                      <div className="mm-altar-plinth" />
                      <div className="mm-hero-figure">
                        <GameIcon kind="char" id={inspectedChar.id} size={108} />
                      </div>
                    </div>

                    <div className="mm-altar-identity">
                      <span className="mm-showcase-role">{inspectedChar.title}</span>
                      <h2 className="mm-altar-name">{inspectedChar.name}</h2>
                      <div className="mm-showcase-passive">
                        <strong>Passiva:</strong> {inspectedChar.bonusText}
                      </div>
                    </div>
                  </div>

                  {/* Hero Arsenal, Ultimate & Live Attributes */}
                  <div className="mm-altar-kit-col">
                    {!isInspectedUnlocked && (
                      <div className="mm-preview-callout">
                        {inspectedCost > 0 ? (
                          <>
                            <div className="mm-preview-callout-text">
                              <strong>Recrutar Caçador</strong>
                              <span>
                                {canRecruitInspected
                                  ? `Desbloqueie ${inspectedChar.name} agora com seu ouro.`
                                  : `Faltam ${(inspectedCost - meta.totalGold).toLocaleString('pt-BR')} de Ouro.`}
                              </span>
                            </div>
                            <div className="mm-preview-callout-actions">
                              <button
                                type="button"
                                className={`mm-recruit-btn ${canRecruitInspected ? 'ready' : ''}`}
                                disabled={!canRecruitInspected}
                                onClick={() => {
                                  onBuyCharacter(inspectedChar.id);
                                  setInspectedCharId(null);
                                }}
                              >
                                <GameIcon kind="pickup" id="gold" size={13} />
                                <span>Recrutar ({inspectedCost})</span>
                              </button>
                              <button
                                type="button"
                                className="mm-back-hero-btn"
                                onClick={() => setInspectedCharId(null)}
                              >
                                Voltar p/ {selectedChar.name}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="mm-preview-callout-text">
                              <strong>Requisito de Desbloqueio</strong>
                              <span>
                                {inspectedChar.unlockHint || 'Conclua o desafio correspondente.'}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="mm-back-hero-btn"
                              onClick={() => setInspectedCharId(null)}
                            >
                              Voltar p/ {selectedChar.name}
                            </button>
                          </>
                        )}
                      </div>
                    )}

                    <div className="mm-weapon-card">
                      <div className="mm-weapon-frame">
                        <GameIcon kind="weapon" id={startWeapon.id} size={32} />
                      </div>
                      <div className="mm-weapon-info">
                        <div className="mm-weapon-head">
                          <span>ARMA INICIAL</span>
                          <strong>{startWeapon.name}</strong>
                        </div>
                        <p>{startWeapon.description}</p>
                        <div
                          className="mm-weapon-evo-hint"
                          title="Combine no nível 8 para despertar a forma evoluída"
                        >
                          <GameIcon kind="passive" id={startWeapon.evolution.passive} size={13} />
                          <span>
                            Nv 8 + <strong>{evoPassive.name}</strong> →
                          </span>
                          <GameIcon kind="weapon" id={startWeapon.id} evolved size={15} />
                          <span>{startWeapon.evolution.name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mm-weapon-card ultimate">
                      <div
                        className="mm-weapon-frame"
                        style={{
                          color: inspectedChar.color,
                          borderColor: `${inspectedChar.color}66`,
                        }}
                      >
                        <UltimateIcon charId={inspectedChar.id} size={22} />
                      </div>
                      <div className="mm-weapon-info">
                        <div className="mm-weapon-head">
                          <span>ESPECIAL · Q / E</span>
                          <strong>{inspectedChar.ultimate.name}</strong>
                        </div>
                        <p>{inspectedChar.ultimate.description}</p>
                      </div>
                    </div>

                    <div className="mm-stats-grid-2x2">
                      <div
                        className="mm-stat-card"
                        title={`Base: ${inspectedChar.stats.maxHp} · Bônus permanentes: +${hpBonus}`}
                      >
                        <div className="mm-stat-label">
                          <span>
                            <Heart size={11} /> Vitalidade
                          </span>
                          <div className="mm-stat-val-group">
                            <strong>{effHp}</strong>
                            {hpBonus > 0 && <em className="mm-stat-delta">+{hpBonus}</em>}
                          </div>
                        </div>
                        <div className="mm-stat-track">
                          <div className="mm-stat-fill hp" style={{ width: `${hpPct}%` }} />
                        </div>
                      </div>

                      <div
                        className="mm-stat-card"
                        title={`Base: ${baseDmg}% · Bônus permanentes: +${dmgBonus}%`}
                      >
                        <div className="mm-stat-label">
                          <span>
                            <Swords size={11} /> Dano
                          </span>
                          <div className="mm-stat-val-group">
                            <strong>{effDmg}%</strong>
                            {dmgBonus > 0 && <em className="mm-stat-delta">+{dmgBonus}%</em>}
                          </div>
                        </div>
                        <div className="mm-stat-track">
                          <div className="mm-stat-fill dmg" style={{ width: `${dmgPct}%` }} />
                        </div>
                      </div>

                      <div
                        className="mm-stat-card"
                        title={`Base: ${baseSpd} · Bônus permanentes: +${spdBonus}`}
                      >
                        <div className="mm-stat-label">
                          <span>
                            <Wind size={11} /> Velocidade
                          </span>
                          <div className="mm-stat-val-group">
                            <strong>{effSpd}</strong>
                            {spdBonus > 0 && <em className="mm-stat-delta">+{spdBonus}</em>}
                          </div>
                        </div>
                        <div className="mm-stat-track">
                          <div className="mm-stat-fill spd" style={{ width: `${spdPct}%` }} />
                        </div>
                      </div>

                      <div
                        className="mm-stat-card"
                        title={`Base: ${baseCd}% · Redução permanente: -${cdSaved}%`}
                      >
                        <div className="mm-stat-label">
                          <span>
                            <Clock size={11} /> Recarga
                          </span>
                          <div className="mm-stat-val-group">
                            <strong>{effCd}%</strong>
                            {cdSaved > 0 && <em className="mm-stat-delta">-{cdSaved}%</em>}
                          </div>
                        </div>
                        <div className="mm-stat-track">
                          <div className="mm-stat-fill cd" style={{ width: `${cdPct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* BOTTOM HORIZONTAL PORTRAIT DOCK — ALL HEROES AT A GLANCE */}
                <section className="mm-roster-dock">
                  <div className="mm-roster-dock-head">
                    <div className="mm-roster-dock-left">
                      <h3>Caçadores</h3>
                      <div className="mm-filter-bar" role="tablist" aria-label="Filtrar caçadores">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={rosterFilter === 'all'}
                          className={`mm-filter-chip ${rosterFilter === 'all' ? 'active' : ''}`}
                          onClick={() => setRosterFilter('all')}
                        >
                          Todos ({CHARACTERS.length})
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={rosterFilter === 'unlocked'}
                          className={`mm-filter-chip ${rosterFilter === 'unlocked' ? 'active' : ''}`}
                          onClick={() => setRosterFilter('unlocked')}
                        >
                          Liberados ({meta.unlockedChars.length})
                        </button>
                        {recruitableCount > 0 && (
                          <button
                            type="button"
                            role="tab"
                            aria-selected={rosterFilter === 'recruit'}
                            className={`mm-filter-chip ${rosterFilter === 'recruit' ? 'active' : ''}`}
                            onClick={() => setRosterFilter('recruit')}
                          >
                            Recrutar ({recruitableCount})
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mm-dice-btn"
                      onClick={randomizeEverything}
                      title="Sortear tudo: Caçador, Cenário, Modo, Dificuldade, Arcano e Maldições"
                    >
                      <Dices size={13} />
                      <span>Tudo Aleatório</span>
                    </button>
                  </div>

                  <div className="mm-portrait-grid">
                    {filteredChars.map((c) => {
                      const w = WEAPONS[c.startWeapon];
                      const isUnlocked = meta.unlockedChars.includes(c.id);
                      const isSelected = c.id === selectedChar.id && isUnlocked;
                      const isInspecting = !isUnlocked && inspectedChar.id === c.id;
                      const buyCost = c.unlockCost ?? 0;
                      const canBuyChar = !isUnlocked && buyCost > 0 && meta.totalGold >= buyCost;
                      const arch = CHAR_ARCHETYPE[c.id];
                      const charMast = getHeroMasteryProgress(meta.charMastery?.[c.id]?.xp ?? 0);

                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`mm-portrait-tile ${isSelected ? 'selected' : ''} ${
                            isInspecting ? 'inspecting' : ''
                          } ${!isUnlocked ? 'locked' : ''} ${canBuyChar ? 'can-buy' : ''}`}
                          style={{ '--hero-color': c.color } as React.CSSProperties}
                          title={`${c.name} — ${c.title} (${w.name})`}
                          onClick={() => {
                            if (isUnlocked) {
                              onSelectChar(c.id);
                              setInspectedCharId(null);
                            } else {
                              setInspectedCharId(c.id);
                            }
                          }}
                        >
                          <div className="mm-portrait-frame">
                            <GameIcon kind="char" id={c.id} size={40} />
                            {isSelected && (
                              <span className="mm-active-pip" title="Caçador equipado">
                                <Check size={10} strokeWidth={3} />
                              </span>
                            )}
                            {isInspecting && (
                              <span className="mm-inspect-pip" title="Visualizando prévia">
                                <Eye size={10} />
                              </span>
                            )}
                            {!isUnlocked && !isInspecting && (
                              <span className="mm-lock-pip" title="Bloqueado">
                                <Lock size={10} />
                              </span>
                            )}
                            {isFirstTimePlayer &&
                              isUnlocked &&
                              arch?.beginnerFriendly &&
                              !isSelected && <span className="mm-rec-pip">Ideal</span>}
                          </div>

                          <div className="mm-portrait-name">
                            {c.name}
                            {isUnlocked && charMast.level > 1 && (
                              <span
                                style={{
                                  marginLeft: 4,
                                  fontSize: 9.5,
                                  color: '#fbbf24',
                                  fontWeight: 800,
                                }}
                                title={`Maestria Nv.${charMast.level} (+${charMast.damageBonusPct}% Dano, +${charMast.maxHpBonus} HP, +${charMast.goldXpBonusPct}% Ouro/XP)`}
                              >
                                ★{charMast.level}
                              </span>
                            )}
                          </div>
                          {isUnlocked ? (
                            <div className="mm-portrait-sub">
                              <GameIcon kind="weapon" id={w.id} size={11} />
                              <span>{w.name}</span>
                            </div>
                          ) : buyCost > 0 ? (
                            <div className={`mm-portrait-sub gold ${canBuyChar ? 'ready' : ''}`}>
                              <GameIcon kind="pickup" id="gold" size={10} />
                              <span>{buyCost}</span>
                            </div>
                          ) : (
                            <div className="mm-portrait-sub locked-txt">Desafio</div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: FORGED EXPEDITION TOME & LAUNCH DOCK */}
              <aside className="mm-expedition-panel">
                <div className="mm-expedition-head">
                  <h2>Expedição</h2>
                  <div className="mm-exp-tabs" role="tablist" aria-label="Configuração da expedição">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={expeditionTab === 'basics'}
                      className={`mm-exp-tab ${expeditionTab === 'basics' ? 'active' : ''}`}
                      onClick={() => setExpeditionTab('basics')}
                    >
                      <Compass size={12} />
                      <span>Mapa</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={expeditionTab === 'modifiers'}
                      className={`mm-exp-tab ${expeditionTab === 'modifiers' ? 'active' : ''}`}
                      onClick={() => setExpeditionTab('modifiers')}
                    >
                      <Sliders size={12} />
                      <span>Rituais</span>
                      {activeModifierBadges > 0 && (
                        <em className="mm-mini-badge">{activeModifierBadges}</em>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mm-exp-scroll">
                  {expeditionTab === 'basics' ? (
                    <>
                      <div className="mm-exp-group">
                        <div className="mm-exp-head">
                          <span className="mm-section-label">Cenário</span>
                          <small>{activeMap.name}</small>
                        </div>
                        <div className="mm-biome-grid">
                          {MAPS.map((m) => {
                            const active = effectiveMapId === m.id;
                            const shortInfo = MAP_SHORT_LABELS[m.id];
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  if (selectedMode === 'daily_seed') onSelectMode('timed');
                                  onSelectMap(m.id);
                                }}
                                className={`mm-exp-card ${active ? 'active' : ''}`}
                                style={{ '--accent-color': m.accentColor } as React.CSSProperties}
                              >
                                <div className="mm-exp-card-title">
                                  <BiomeIcon id={m.id} size={13} />
                                  <strong>{shortInfo?.label ?? m.name}</strong>
                                </div>
                                <small>{shortInfo?.tag ?? m.subtitle}</small>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mm-exp-group">
                        <div className="mm-exp-head">
                          <span className="mm-section-label">Modo de Jogo</span>
                          <small>{modeLabel}</small>
                        </div>
                        <div className="mm-biome-grid">
                          <button
                            type="button"
                            onClick={() => onSelectMode('timed')}
                            className={`mm-exp-card ${selectedMode === 'timed' ? 'active' : ''}`}
                          >
                            <div className="mm-exp-card-title">
                              <ModeIcon id="timed" size={13} />
                              <strong>Caçada (10m)</strong>
                            </div>
                            <small>Clímax no Chefe Final</small>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectMode('infinite')}
                            className={`mm-exp-card ${selectedMode === 'infinite' ? 'active' : ''}`}
                          >
                            <div className="mm-exp-card-title">
                              <ModeIcon id="infinite" size={13} />
                              <strong>Sem Fim</strong>
                            </div>
                            <small>Escala infinita</small>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectMode('boss_rush')}
                            className={`mm-exp-card ${selectedMode === 'boss_rush' ? 'active' : ''}`}
                          >
                            <div className="mm-exp-card-title">
                              <ModeIcon id="boss_rush" size={13} />
                              <strong>Boss Rush</strong>
                            </div>
                            <small>Chefe a cada 25s</small>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectMode('hyper')}
                            className={`mm-exp-card ${selectedMode === 'hyper' ? 'active' : ''}`}
                          >
                            <div className="mm-exp-card-title">
                              <ModeIcon id="hyper" size={13} />
                              <strong>Modo Hiper</strong>
                            </div>
                            <small>5m · +35% Vel</small>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectMode('daily_seed');
                              onSelectMap(dailySeed.mapId);
                              onSelectDifficulty(dailySeed.difficulty);
                            }}
                            className={`mm-exp-card full-span daily-card ${
                              selectedMode === 'daily_seed' ? 'active' : ''
                            }`}
                          >
                            <div className="mm-exp-card-title">
                              <ModeIcon id="daily_seed" size={13} />
                              <strong>Corrida Diária</strong>
                              <span className="mm-date-tag">{todayKey}</span>
                            </div>
                            <small>
                              Mutadores: {dailySeed.mutators.map((m) => m.name).join(' · ')}
                            </small>
                          </button>
                        </div>
                      </div>

                      <div className="mm-exp-group">
                        <div className="mm-exp-head">
                          <span className="mm-section-label">Dificuldade · Adaptativa</span>
                          <small>{activeDiff.name}</small>
                        </div>
                        <div className="mm-diff-strip">
                          {DIFFICULTIES.map((diff) => {
                            const active = diff.id === effectiveDifficulty;
                            const goldBonus = Math.round((diff.goldMult - 1) * 100);
                            return (
                              <button
                                key={diff.id}
                                type="button"
                                onClick={() => {
                                  if (selectedMode === 'daily_seed') onSelectMode('timed');
                                  onSelectDifficulty(diff.id);
                                }}
                                className={`mm-diff-chip ${active ? 'active' : ''}`}
                                style={{ '--diff-color': diff.color } as React.CSSProperties}
                                title={diff.description}
                              >
                                <span>
                                  <DifficultyIcon id={diff.id} size={12} />
                                  {diff.name}
                                </span>
                                <small>
                                  {goldBonus > 0
                                    ? `+${goldBonus}%`
                                    : goldBonus < 0
                                      ? `${goldBonus}%`
                                      : 'Padrão'}
                                </small>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="mm-mod-summary-btn"
                        onClick={() => setExpeditionTab('modifiers')}
                      >
                        <div className="mm-mod-summary-left">
                          <span className="mm-mod-summary-title">
                            <Sliders size={11} /> Rituais & Extras
                          </span>
                          <div className="mm-mod-summary-pills">
                            <span>{activeArcana.name.replace('Arcano ', '')}</span>
                            <span>
                              {selectedCurses.length > 0
                                ? `${selectedCurses.length} Maldição(ões)`
                                : 'Sem maldições'}
                            </span>
                            {coOpMode && <span className="accent">Co-op 2P</span>}
                            {activeBuffCount > 0 && (
                              <span className="accent">{activeBuffCount} Forja</span>
                            )}
                          </div>
                        </div>
                        <span className="mm-mod-summary-go">
                          Abrir <ArrowRight size={12} />
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      {onSelectArcana && (
                        <div className="mm-exp-group">
                          <div className="mm-exp-head">
                            <span className="mm-section-label">Carta de Arcano</span>
                            <small>1 poder passivo ativo</small>
                          </div>
                          <div className="mm-biome-grid">
                            {ARCANAS.map((a) => {
                              const active = selectedArcana === a.id;
                              return (
                                <button
                                  key={a.id}
                                  type="button"
                                  onClick={() => onSelectArcana(a.id)}
                                  className={`mm-exp-card ${active ? 'active' : ''}`}
                                >
                                  <div className="mm-exp-card-title">
                                    <ArcanaIcon id={a.id} size={13} />
                                    <strong>{a.name.replace('Arcano ', '')}</strong>
                                  </div>
                                  <small>{a.description}</small>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="mm-exp-group">
                        <div className="mm-exp-head">
                          <span className="mm-section-label">Maldições de Risco</span>
                          <small>
                            {selectedCurses.length > 0
                              ? `${selectedCurses.length} ativa(s)`
                              : 'Opcional'}
                          </small>
                        </div>
                        <div className="mm-curse-strip">
                          {CURSES.map((c) => {
                            const active = selectedCurses.includes(c.id);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => onToggleCurse(c.id)}
                                className={`mm-curse-chip ${active ? 'active' : ''}`}
                              >
                                <strong>
                                  <CurseIcon id={c.id} size={12} />
                                  {c.name}
                                </strong>
                                <small>{c.description}</small>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {onToggleCoOp && (
                        <div className="mm-exp-group">
                          <div className="mm-exp-head">
                            <span className="mm-section-label">Multijogador Local</span>
                            <small>{coOpMode ? '2 Jogadores' : 'Solo'}</small>
                          </div>
                          <button
                            type="button"
                            onClick={onToggleCoOp}
                            className={`mm-curse-chip mm-coop-toggle ${coOpMode ? 'active' : ''}`}
                          >
                            <strong>
                              <Gamepad2 size={13} />
                              Co-op Local 2P: {coOpMode ? 'Ativo' : 'Desativado'}
                            </strong>
                            <small>P1: WASD / Controle · P2: Setas</small>
                          </button>
                        </div>
                      )}

                      <div className="mm-exp-group">
                        <div className="mm-exp-head">
                          <span className="mm-section-label">Forja de Expedição</span>
                          <small>{activeBuffCount} equipado(s)</small>
                        </div>
                        <div className="mm-forge-shortcut-card">
                          {activeBuffCount > 0 ? (
                            <div className="mm-active-buffs-row">
                              {meta.expeditionBuffs!.map((bId) => {
                                const b = EXPEDITION_BUFFS.find((x) => x.id === bId);
                                if (!b) return null;
                                return (
                                  <span key={bId} title={b.description} className="mm-active-buff-tag">
                                    <ExpeditionBuffIcon id={b.id} size={13} />
                                    {b.name}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <p>Elixires de uso único para reforçar expedições difíceis.</p>
                          )}
                          <button
                            type="button"
                            className="mm-forge-go-btn"
                            onClick={() => openShopAt('expedition')}
                          >
                            <Flame size={12} />
                            <span>Forja</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* ANCHORED TELEMETRY & LAUNCH PLATE */}
                <div className="mm-launch-dock">
                  <div className="mm-expedition-intel" aria-label="Resumo de risco e recompensas">
                    <div className="mm-intel-pill">
                      <span>Ouro</span>
                      <strong className={totalGoldMult > 1 ? 'gold' : ''}>
                        ×{totalGoldMult.toFixed(2)}
                      </strong>
                    </div>
                    <div className="mm-intel-pill">
                      <span>XP</span>
                      <strong className={totalXpMult > 1 ? 'cyan' : ''}>
                        ×{totalXpMult.toFixed(2)}
                      </strong>
                    </div>
                    <div className={`mm-intel-pill threat-${threatMeta.tone}`}>
                      <span>
                        <ShieldAlert size={11} /> Ameaça
                      </span>
                      <strong>{threatMeta.label}</strong>
                    </div>
                  </div>

                  {activeBuffCount > 0 && expeditionTab === 'basics' && (
                    <div className="mm-active-buffs-row">
                      {meta.expeditionBuffs!.map((bId) => {
                        const b = EXPEDITION_BUFFS.find((x) => x.id === bId);
                        if (!b) return null;
                        return (
                          <span key={bId} title={b.description} className="mm-active-buff-tag">
                            <ExpeditionBuffIcon id={b.id} size={12} />
                            {b.name}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="mm-auto-random-row">
                    <button
                      type="button"
                      className="mm-auto-random-btn"
                      onClick={randomizeEverything}
                      title="Sortear Caçador, Cenário, Modo, Dificuldade, Arcano e Maldições"
                    >
                      <Dices size={13} />
                      <span>Sortear Tudo</span>
                    </button>
                    {onUpdateSettings && (
                      <button
                        type="button"
                        className={`mm-auto-random-btn ${currentAutoPickMode !== 'off' ? 'active' : ''}`}
                        onClick={() => {
                          const next = currentAutoPickMode === 'all_random' ? 'off' : 'all_random';
                          onUpdateSettings({
                            autoPickMode: next,
                            autoPickFullSlots: next !== 'off',
                          });
                        }}
                        title="Escolher automaticamente e aleatoriamente todas as dádivas ao subir de nível e coletar baús"
                      >
                        <Sparkles size={13} />
                        <span>
                          {currentAutoPickMode === 'all_random'
                            ? 'Auto Aleatório: ON'
                            : currentAutoPickMode === 'all_smart'
                              ? 'Auto Tudo: ON'
                              : currentAutoPickMode === 'full_slots_smart'
                                ? 'Auto 6/6: ON'
                                : 'Auto Aleatório: OFF'}
                        </span>
                      </button>
                    )}
                  </div>

                  <button type="button" className="mm-launch-btn" onClick={onStartGame}>
                    <span className="mm-launch-title">
                      <Swords size={16} />
                      INICIAR CAÇADA
                      <kbd className="mm-launch-kbd">Enter</kbd>
                    </span>
                    <small className="mm-launch-sub">
                      {selectedChar.name}
                      {selectedHeroMastery.level > 1 ? ` ★${selectedHeroMastery.level}` : ''} ·{' '}
                      {MAP_SHORT_LABELS[activeMap.id]?.label ?? activeMap.name} · {activeDiff.name}{' '}
                      · {modeLabel}
                      {coOpMode ? ' · Co-op 2P' : ''}
                    </small>
                  </button>
                </div>
              </aside>
            </div>
          )}

          {menuTab === 'shop' && (
            <ShopTab
              key={shopInitialSection}
              meta={meta}
              selectedCharId={selectedChar.id}
              initialSection={shopInitialSection}
              onBuyUpgrade={onBuyUpgrade}
              onRefundAll={onRefundAll}
              onBuyCharacter={onBuyCharacter}
              onBuyWeapon={onBuyWeapon}
              onBuyAuraSkin={onBuyAuraSkin}
              onBuyTrailSkin={onBuyTrailSkin}
              onBuyDamageStyle={onBuyDamageStyle}
              onBuyDashStyle={onBuyDashStyle}
              onBuyKillEffect={onBuyKillEffect}
              onBuyAccessorySkin={onBuyAccessorySkin}
              onRandomizeCustomization={onRandomizeCustomization}
              onResetCustomization={onResetCustomization}
              onBuyExpeditionBuff={onBuyExpeditionBuff}
              onRefundExpeditionBuff={onRefundExpeditionBuff}
            />
          )}

          {menuTab === 'talents' && onBuyTalent && onRefundAllTalents && (
            <ConstellationTab
              meta={meta}
              onBuyTalent={onBuyTalent}
              onRefundTalent={onRefundTalent}
              onBuyBranchTalents={onBuyBranchTalents}
              onRefundBranchTalents={onRefundBranchTalents}
              onRefundAllTalents={onRefundAllTalents}
            />
          )}

          {menuTab === 'daily' && (
            <DailyTab
              todayKey={todayKey}
              weekKey={weekKey}
              dailyChallenges={dailyChallenges}
              dailyState={dailyState}
              weeklyChallenges={weeklyChallenges}
              weeklyState={weeklyState}
              meta={meta}
              onClaimDaily={onClaimDaily}
              onClaimDailyBonus={onClaimDailyBonus}
              onClaimDailyStreak={onClaimDailyStreak}
              onClaimWeekly={onClaimWeekly}
              onClaimWeeklyBonus={onClaimWeeklyBonus}
              onRerollDaily={onRerollDaily}
              onClaimAchievement={onClaimAchievement}
              onClaimAllRewards={onClaimAllRewards}
              onExportSave={onExportSave}
              onImportSave={onImportSave}
            />
          )}

          {menuTab === 'codex' && <CodexTab meta={meta} />}

          {menuTab === 'bestiary' && <BestiaryTab activeDiff={activeDiff} />}

          {menuTab === 'stats' && (
            <StatsTab meta={meta} highScore={highScore} runHistory={runHistory} />
          )}

          {menuTab === 'controls' && <ControlsTab />}

          {menuTab === 'settings' && (
            <SettingsTab
              settings={settings}
              onUpdateSettings={onUpdateSettings}
              onExportSave={onExportSave}
              onImportSave={onImportSave}
            />
          )}
        </main>

        <footer className={`mm-bottom-bar ${menuTab === 'play' ? 'mobile-only' : ''}`}>
          <div className="mm-bottom-summary">
            <div className="mm-bottom-avatar" style={{ borderColor: selectedChar.color }}>
              <GameIcon kind="char" id={selectedChar.id} size={24} />
            </div>
            <div>
              <strong>{selectedChar.name}</strong>
              <small>
                {MAP_SHORT_LABELS[activeMap.id]?.label ?? activeMap.name} · {activeDiff.name} ·{' '}
                {modeLabel}
                {coOpMode ? ' · Co-op 2P' : ''}
              </small>
            </div>
          </div>
          <div className="mm-bottom-actions">
            {menuTab !== 'play' && (
              <button
                type="button"
                className="mm-back-to-play-btn"
                onClick={() => setMenuTab('play')}
              >
                Voltar à Caçada
              </button>
            )}
            <button type="button" className="btn-primary mm-quick-start-btn" onClick={onStartGame}>
              <Zap size={14} />
              Iniciar Caçada
            </button>
          </div>
        </footer>
      </div>

      {/* MOBILE NATIVE BOTTOM TAB BAR + "MAIS" SHEET */}
      {mobileMoreOpen && (
        <div
          className="mm-mobile-sheet-backdrop"
          onClick={() => setMobileMoreOpen(false)}
          role="presentation"
        >
          <div className="mm-mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mm-mobile-sheet-head">
              <span>Mais Opções</span>
              <button type="button" onClick={() => setMobileMoreOpen(false)} aria-label="Fechar">
                <X size={16} />
              </button>
            </div>
            <div className="mm-mobile-sheet-grid">
              <button
                type="button"
                className={`mm-sheet-tile ${menuTab === 'codex' ? 'active' : ''}`}
                onClick={() => selectMobileTab('codex')}
              >
                <GameIcon kind="passive" id="tome" size={20} />
                <span>Grimório</span>
              </button>
              <button
                type="button"
                className={`mm-sheet-tile ${menuTab === 'bestiary' ? 'active' : ''}`}
                onClick={() => selectMobileTab('bestiary')}
              >
                <GameIcon kind="enemy" id="skeleton" size={20} />
                <span>Bestiário</span>
              </button>
              <button
                type="button"
                className={`mm-sheet-tile ${menuTab === 'stats' ? 'active' : ''}`}
                onClick={() => selectMobileTab('stats')}
              >
                <BarChart3 size={20} />
                <span>Recordes</span>
              </button>
              <button
                type="button"
                className={`mm-sheet-tile ${menuTab === 'controls' ? 'active' : ''}`}
                onClick={() => selectMobileTab('controls')}
              >
                <HelpCircle size={20} />
                <span>Guia</span>
              </button>
              <button
                type="button"
                className={`mm-sheet-tile ${menuTab === 'settings' ? 'active' : ''}`}
                onClick={() => selectMobileTab('settings')}
              >
                <Settings size={20} />
                <span>Config</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="mm-mobile-tabbar" aria-label="Navegação Mobile">
        <button
          type="button"
          className={`mm-tabbar-item ${menuTab === 'play' ? 'active' : ''}`}
          onClick={() => selectMobileTab('play')}
        >
          <GameIcon kind="weapon" id="dagger" size={18} />
          <span>Caçada</span>
        </button>
        <button
          type="button"
          className={`mm-tabbar-item ${menuTab === 'shop' ? 'active' : ''}`}
          onClick={() => {
            setMobileMoreOpen(false);
            openShopAt('blessings');
          }}
        >
          <GameIcon kind="pickup" id="chest" size={18} />
          <span>Loja</span>
          {hasAffordableShop && <em className="mm-rail-badge">!</em>}
        </button>
        <button
          type="button"
          className={`mm-tabbar-item ${menuTab === 'talents' ? 'active' : ''}`}
          onClick={() => selectMobileTab('talents')}
        >
          <Sparkles size={17} />
          <span>Estrelas</span>
          {hasAffordableTalent && <em className="mm-rail-badge">!</em>}
        </button>
        <button
          type="button"
          className={`mm-tabbar-item ${menuTab === 'daily' ? 'active' : ''}`}
          onClick={() => selectMobileTab('daily')}
        >
          <GameIcon kind="pickup" id="xp_purple" size={18} />
          <span>Diário</span>
          {claimableCount > 0 && <em className="mm-rail-badge count">{claimableCount}</em>}
        </button>
        <button
          type="button"
          className={`mm-tabbar-item ${
            mobileMoreOpen || ['codex', 'bestiary', 'stats', 'controls', 'settings'].includes(menuTab)
              ? 'active'
              : ''
          }`}
          onClick={() => setMobileMoreOpen((v) => !v)}
        >
          <MoreHorizontal size={18} />
          <span>Mais</span>
        </button>
      </nav>
    </div>
  );
}
