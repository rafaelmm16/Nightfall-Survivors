'use client';

import React, { useEffect, useState } from 'react';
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
  RotateCcw,
  Settings,
  ShieldAlert,
  Sliders,
  Sparkles,
  Swords,
  Unlock,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { canUnlockTalent, TALENT_NODES } from '@/game/constellation';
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
  MapId,
  MAPS,
  PASSIVES,
  PERM_UPGRADES,
  PermUpgradeId,
  WEAPONS,
  WeaponId,
} from '@/game/data';
import { getTodayKey } from '@/game/storage';
import {
  AuraSkinId,
  DamageStyleId,
  DEFAULT_SETTINGS,
  EXPEDITION_BUFFS,
  ExpeditionBuffId,
  formatTime,
  GameMode,
  GameSettings,
  getAchievementValue,
  getUpgradeCost,
  HighScore,
  MetaProgress,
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
import { ControlsTab, SettingsTab, StatsTab } from './menu/MenuPopovers';
import { ShopSectionId, ShopTab } from './menu/ShopTab';

interface MainMenuProps {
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
  onBuyExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onRefundExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onBuyTalent?: (id: TalentId) => void;
  onRefundTalent?: (id: TalentId) => void;
  onRefundAllTalents?: () => void;
  coOpMode?: boolean;
  onToggleCoOp?: () => void;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
  onClaimDaily: (id: string) => void;
  onClaimAchievement: (id: string) => void;
  onExportSave: () => void;
  onImportSave: () => void;
  devMode: boolean;
  onToggleDevMode: () => void;
  onDevUnlockAll: () => void;
  onDevAddGold: () => void;
  onDevResetMeta: () => void;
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
};

const MAP_SHORT_LABELS: Record<MapId, { label: string; tag: string }> = {
  graveyard: { label: 'Cemitério', tag: 'Equilibrado' },
  volcano: { label: 'Cripta Vulcânica', tag: '+25% Ouro' },
  glacier: { label: 'Picos Glaciais', tag: '+20% XP' },
  swamp: { label: 'Pântano Maldito', tag: '+30% XP · +15% Ouro' },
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

export function MainMenu({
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
  onBuyExpeditionBuff,
  onRefundExpeditionBuff,
  onBuyTalent,
  onRefundTalent,
  onRefundAllTalents,
  coOpMode = false,
  onToggleCoOp,
  onUpdateSettings,
  onClaimDaily,
  onClaimAchievement,
  onExportSave,
  onImportSave,
  devMode,
  onToggleDevMode,
  onDevUnlockAll,
  onDevAddGold,
  onDevResetMeta,
}: MainMenuProps) {
  const [menuTab, setMenuTab] = useState<MenuTabId>('play');
  const [shopInitialSection, setShopInitialSection] = useState<ShopSectionId>('blessings');
  const [rosterFilter, setRosterFilter] = useState<'all' | 'unlocked' | 'recruit'>('all');
  const [inspectedCharId, setInspectedCharId] = useState<string | null>(null);
  const [expeditionTab, setExpeditionTab] = useState<'basics' | 'modifiers'>('basics');
  const [guideDismissed, setGuideDismissed] = useState(false);
  const [secretClicks, setSecretClicks] = useState(0);
  const settings: GameSettings = { ...DEFAULT_SETTINGS, ...meta.settings };

  const openShopAt = (section: ShopSectionId) => {
    setShopInitialSection(section);
    setMenuTab('shop');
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
  const dailySeed = getDailySeedConfig(todayKey);
  const dailyChallenges = getDailyChallengesForDate(todayKey);
  const dailyState =
    meta.daily && meta.daily.dateKey === todayKey
      ? meta.daily
      : { dateKey: todayKey, progress: {}, claimed: [] };
  const claimableDaily = dailyChallenges.filter(
    (c) => (dailyState.progress[c.id] || 0) >= c.target && !dailyState.claimed.includes(c.id)
  ).length;
  const achClaimed = meta.achievements?.claimed ?? [];
  const claimableAch = ACHIEVEMENTS.filter(
    (ach) => !achClaimed.includes(ach.id) && getAchievementValue(ach, meta) >= ach.target
  ).length;
  const claimableCount = claimableDaily + claimableAch;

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

  // Effective stats including Shop Blessings + Constellation Talents
  const hpBonus =
    (meta.permUpgrades.vitality || 0) * 15 + (unlockedTalents.includes('bastion_1') ? 20 : 0);
  const effHp = inspectedChar.stats.maxHp + hpBonus;

  const baseDmg = Math.round(inspectedChar.stats.damageMult * 100);
  const effDmg = Math.round(
    inspectedChar.stats.damageMult *
      (1 + (meta.permUpgrades.might || 0) * 0.05) *
      (unlockedTalents.includes('carnage_1') ? 1.08 : 1) *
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
      100
  );
  const cdSaved = baseCd - effCd;

  const hpPct = Math.min(100, Math.round((effHp / 250) * 100));
  const dmgPct = Math.min(100, Math.round((effDmg / 175) * 100));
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

  // Live Expedition Risk & Reward Intel (includes Shop blessings, Constellation, and Expedition buffs)
  const activeExpBuffs = meta.expeditionBuffs ?? [];
  const permGoldMult =
    1 + (meta.permUpgrades.fortune || 0) * 0.06 + (meta.permUpgrades.curseGreedPerm || 0) * 0.08;
  const permXpMult =
    1 + (meta.permUpgrades.wisdom || 0) * 0.06 + (meta.permUpgrades.curseGreedPerm || 0) * 0.04;
  const forgeFortuneMult = activeExpBuffs.includes('fortune_charm') ? 1.35 : 1;

  const totalGoldMult =
    activeMap.goldMult *
    activeDiff.goldMult *
    permGoldMult *
    forgeFortuneMult *
    (selectedCurses.includes('frenzy') ? 1.3 : 1) *
    (selectedMode === 'daily_seed' && dailySeed.mutators.some((m) => m.id === 'gold_rush')
      ? 1.6
      : 1) *
    (unlockedTalents.includes('shadow_2') ? 1.2 : 1);

  const totalXpMult =
    activeMap.xpMult *
    permXpMult *
    forgeFortuneMult *
    (selectedCurses.includes('no_heal') ? 1.25 : 1) *
    (unlockedTalents.includes('shadow_2') ? 1.12 : 1);

  const threatScore =
    activeDiff.enemyHpMult * activeDiff.enemyDmgMult * activeMap.enemyDmgMult +
    selectedCurses.length * 0.45 +
    (selectedMode === 'boss_rush' ? 0.55 : 0);

  const threatMeta =
    threatScore < 0.8
      ? { label: 'Baixa', tone: 'low' }
      : threatScore < 1.35
        ? { label: 'Equilibrada', tone: 'balanced' }
        : threatScore < 2.2
          ? { label: 'Elevada', tone: 'high' }
          : threatScore < 3.1
            ? { label: 'Extrema', tone: 'extreme' }
            : { label: 'Lendária', tone: 'nightmare' };

  const activeBuffCount = meta.expeditionBuffs?.length ?? 0;
  const activeModifierBadges =
    selectedCurses.length + (coOpMode ? 1 : 0) + (activeBuffCount > 0 ? 1 : 0);
  const isFirstTimePlayer = runHistory.length === 0 && meta.totalGold === 0;

  // Smart Contextual Banner priority
  const smartBanner = (() => {
    if (menuTab !== 'play') return null;
    if (claimableCount > 0) {
      return {
        tone: 'reward' as const,
        icon: <Gift size={14} />,
        text: (
          <>
            <strong>{claimableCount} recompensa(s) pronta(s)!</strong> Resgate seu ouro nas Missões
            antes de iniciar a próxima caçada.
          </>
        ),
        actionLabel: 'Resgatar agora',
        onAction: () => setMenuTab('daily'),
        dismissible: false,
      };
    }
    if (selectedMode === 'daily_seed') {
      return {
        tone: 'daily' as const,
        icon: <Sparkles size={14} />,
        text: (
          <>
            <strong>Corrida Diária ({todayKey}):</strong> Cenário e dificuldade sincronizados com os
            mutadores <strong>{dailySeed.mutators.map((m) => m.name).join(' + ')}</strong>.
          </>
        ),
        actionLabel: null,
        onAction: undefined,
        dismissible: false,
      };
    }
    if (isFirstTimePlayer && !guideDismissed) {
      return {
        tone: 'guide' as const,
        icon: <Compass size={14} />,
        text: (
          <>
            <strong>Bem-vindo à Caçada!</strong> Siga os 3 passos abaixo: escolha seu caçador,
            revise o kit no centro e inicie. Em jogo: <kbd>Espaço</kbd> Dash/Parry · <kbd>Q</kbd>{' '}
            Especial.
          </>
        ),
        actionLabel: 'Ver Guia',
        onAction: () => setMenuTab('controls'),
        dismissible: true,
      };
    }
    if (!guideDismissed && (hasAffordableTalent || hasAffordableShop) && meta.totalGold >= 60) {
      return {
        tone: 'upgrade' as const,
        icon: <Coins size={14} />,
        text: (
          <>
            Você tem <strong>{meta.totalGold.toLocaleString('pt-BR')} de Ouro</strong> disponível —
            fortaleça seu herói antes de partir!
          </>
        ),
        actionLabel: hasAffordableTalent ? 'Abrir Talentos' : 'Abrir Mercador',
        onAction: () => (hasAffordableTalent ? setMenuTab('talents') : openShopAt('blessings')),
        dismissible: true,
      };
    }
    return null;
  })();

  return (
    <div className="mm-root">
      <div className="mm-vignette" />

      <header className="mm-topbar">
        <div
          className="mm-brand"
          onClick={() => {
            const next = secretClicks + 1;
            if (next >= 5) {
              setSecretClicks(0);
              onToggleDevMode();
            } else {
              setSecretClicks(next);
            }
          }}
        >
          <div className="mm-brand-emblem">
            <GameIcon kind="weapon" id="scythe" size={24} />
          </div>
          <div className="mm-brand-text">
            <h1>NIGHTFALL SURVIVORS</h1>
          </div>
        </div>

        <nav className="mm-nav" aria-label="Menu Principal">
          <button
            type="button"
            className={`mm-nav-tab primary-tab ${menuTab === 'play' ? 'active' : ''}`}
            onClick={() => setMenuTab('play')}
          >
            <GameIcon kind="weapon" id="dagger" size={15} />
            <span>Caçada</span>
          </button>

          <span className="mm-nav-divider" aria-hidden="true" />

          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'shop' ? 'active' : ''}`}
            onClick={() => openShopAt('blessings')}
          >
            <GameIcon kind="pickup" id="chest" size={15} />
            <span>Mercador</span>
            {hasAffordableShop && <em className="mm-tab-badge">!</em>}
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'talents' ? 'active' : ''}`}
            onClick={() => setMenuTab('talents')}
          >
            <Sparkles size={14} />
            <span>Talentos</span>
            {hasAffordableTalent && <em className="mm-tab-badge">!</em>}
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'daily' ? 'active' : ''}`}
            onClick={() => setMenuTab('daily')}
          >
            <GameIcon kind="pickup" id="xp_purple" size={15} />
            <span>Missões</span>
            {claimableCount > 0 && <em className="mm-tab-badge">{claimableCount}</em>}
          </button>

          <span className="mm-nav-divider" aria-hidden="true" />

          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'codex' ? 'active' : ''}`}
            onClick={() => setMenuTab('codex')}
          >
            <GameIcon kind="passive" id="tome" size={15} />
            <span>Grimório</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'bestiary' ? 'active' : ''}`}
            onClick={() => setMenuTab('bestiary')}
          >
            <GameIcon kind="enemy" id="skeleton" size={15} />
            <span>Bestiário</span>
          </button>
        </nav>

        <div className="mm-status-cluster">
          <div className="mm-util-group">
            <button
              type="button"
              className={`mm-util-btn ${menuTab === 'stats' ? 'active' : ''}`}
              onClick={() => setMenuTab('stats')}
              title="Histórico e Recordes"
            >
              <BarChart3 size={14} />
              <span>{highScore && highScore.time > 0 ? formatTime(highScore.time) : 'Histórico'}</span>
            </button>
            <button
              type="button"
              className={`mm-util-btn ${menuTab === 'controls' ? 'active' : ''}`}
              onClick={() => setMenuTab('controls')}
              title="Guia Rápido: Teclas e Mecânicas"
            >
              <HelpCircle size={14} />
              <span className="mm-util-label">Guia</span>
            </button>
            <button
              type="button"
              className={`mm-util-btn ${menuTab === 'settings' ? 'active' : ''}`}
              onClick={() => setMenuTab('settings')}
              title="Configurações de Áudio, Vídeo e Save"
            >
              <Settings size={14} />
            </button>
          </div>

          <div className="mm-gold-vault" title="Ouro acumulado na conta">
            <GameIcon kind="pickup" id="gold" size={18} />
            <strong>{meta.totalGold.toLocaleString('pt-BR')}</strong>
          </div>
        </div>
      </header>

      {devMode && (
        <div className="mm-dev-bar">
          <span className="dev-tag">
            <Wrench size={12} /> DEV
          </span>
          <button type="button" className="dev-btn" onClick={onDevUnlockAll}>
            <Unlock size={12} /> Desbloquear Tudo
          </button>
          <button type="button" className="dev-btn" onClick={onDevAddGold}>
            +5.000 Ouro
          </button>
          <button type="button" className="dev-btn danger" onClick={onDevResetMeta}>
            <RotateCcw size={12} /> Resetar Save
          </button>
          <button type="button" className="dev-btn" onClick={onToggleDevMode}>
            <X size={12} /> Fechar
          </button>
        </div>
      )}

      {smartBanner && (
        <div className={`mm-smart-bar tone-${smartBanner.tone}`} role="status">
          <div className="mm-smart-bar-content">
            <span className="mm-smart-bar-icon">{smartBanner.icon}</span>
            <p>{smartBanner.text}</p>
          </div>
          <div className="mm-smart-bar-actions">
            {smartBanner.actionLabel && smartBanner.onAction && (
              <button type="button" className="mm-smart-cta" onClick={smartBanner.onAction}>
                <span>{smartBanner.actionLabel}</span>
                <ArrowRight size={12} />
              </button>
            )}
            {smartBanner.dismissible && (
              <button
                type="button"
                className="mm-smart-dismiss"
                onClick={() => setGuideDismissed(true)}
                aria-label="Dispensar dica"
                title="Dispensar"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      <main className="mm-stage">
        {menuTab === 'play' && (
          <div className="mm-command-deck">
            {/* STEP 1: Hunter Roster */}
            <section className="mm-card-box mm-deck-roster">
              <div className="mm-box-header">
                <div className="mm-step-heading">
                  <span className="mm-step-num">1</span>
                  <div>
                    <h2>Escolha o Caçador</h2>
                    <small className="mm-box-sub">Clique em qualquer herói para inspecionar</small>
                  </div>
                </div>
                <div className="mm-roster-actions">
                  <button
                    type="button"
                    className="mm-dice-btn"
                    onClick={() => {
                      const unlocked = CHARACTERS.filter((c) => meta.unlockedChars.includes(c.id));
                      if (unlocked.length > 0) {
                        const pick = unlocked[Math.floor(Math.random() * unlocked.length)];
                        onSelectChar(pick.id);
                        setInspectedCharId(null);
                      }
                      const mapPick = MAPS[Math.floor(Math.random() * MAPS.length)];
                      if (selectedMode === 'daily_seed') onSelectMode('timed');
                      onSelectMap(mapPick.id);
                    }}
                    title="Sortear Caçador liberado e Cenário"
                  >
                    <Dices size={13} />
                    <span>Sortear</span>
                  </button>
                </div>
              </div>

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

              <div className="mm-deck-roster-grid">
                {filteredChars.map((c) => {
                  const w = WEAPONS[c.startWeapon];
                  const isUnlocked = meta.unlockedChars.includes(c.id);
                  const isSelected = c.id === selectedChar.id && isUnlocked;
                  const isInspecting = !isUnlocked && inspectedChar.id === c.id;
                  const buyCost = c.unlockCost ?? 0;
                  const canBuyChar = !isUnlocked && buyCost > 0 && meta.totalGold >= buyCost;
                  const arch = CHAR_ARCHETYPE[c.id];

                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`mm-char-tile ${isSelected ? 'selected' : ''} ${isInspecting ? 'inspecting' : ''} ${!isUnlocked ? 'locked' : ''} ${canBuyChar ? 'can-buy' : ''}`}
                      style={{ '--hero-color': c.color } as React.CSSProperties}
                      onClick={() => {
                        if (isUnlocked) {
                          onSelectChar(c.id);
                          setInspectedCharId(null);
                        } else {
                          setInspectedCharId(c.id);
                        }
                      }}
                    >
                      <div className="mm-char-pedestal">
                        <div className="mm-char-sprite">
                          <GameIcon kind="char" id={c.id} size={38} />
                        </div>
                        {isSelected && (
                          <span className="mm-active-pip" title="Caçador equipado">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        )}
                        {isInspecting && (
                          <span className="mm-inspect-pip" title="Visualizando prévia">
                            <Eye size={11} />
                          </span>
                        )}
                        {!isUnlocked && !isInspecting && (
                          <span className="mm-lock-pip" title="Bloqueado — clique para ver detalhes">
                            <Lock size={11} />
                          </span>
                        )}
                        {isFirstTimePlayer && isUnlocked && arch?.beginnerFriendly && !isSelected && (
                          <span className="mm-rec-pip">Ideal</span>
                        )}
                      </div>

                      <div className="mm-char-meta">
                        <div className="mm-char-name">{c.name}</div>
                        <div className="mm-char-role">{arch?.badge ?? c.title}</div>

                        {isUnlocked ? (
                          <div className="mm-char-weapon-pill">
                            <GameIcon kind="weapon" id={w.id} size={13} />
                            <span>{w.name}</span>
                          </div>
                        ) : buyCost > 0 ? (
                          <div className={`mm-char-unlock-pill gold ${canBuyChar ? 'ready' : ''}`}>
                            <GameIcon kind="pickup" id="gold" size={12} />
                            <span>{canBuyChar ? `${buyCost} · Recrutar!` : `${buyCost} Ouro`}</span>
                          </div>
                        ) : (
                          <div className="mm-char-unlock-pill">
                            <span>Ver requisito</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* STEP 2: Center Hero Spotlight */}
            <aside
              className={`mm-hero-showcase ${!isInspectedUnlocked ? 'is-preview' : ''}`}
              style={{ '--hero-color': inspectedChar.color } as React.CSSProperties}
            >
              <div className="mm-showcase-header-bar">
                <div className="mm-step-heading compact">
                  <span className="mm-step-num">2</span>
                  <span className="mm-step-inline-label">
                    {isInspectedUnlocked ? 'Caçador Pronto' : 'Prévia do Caçador'}
                  </span>
                </div>
                <span className={`mm-hero-state-pill ${isInspectedUnlocked ? 'ready' : 'locked'}`}>
                  {isInspectedUnlocked ? (
                    <>
                      <Check size={11} /> Em Combate
                    </>
                  ) : (
                    <>
                      <Lock size={11} /> Bloqueado
                    </>
                  )}
                </span>
              </div>

              <div className="mm-showcase-top">
                <div className="mm-showcase-tags">
                  <span className="mm-showcase-role">{inspectedChar.title}</span>
                  <span className="mm-archetype-pill">{inspectedArchetype.style}</span>
                </div>
                <h2 className="mm-showcase-name">{inspectedChar.name}</h2>
                <div className="mm-showcase-passive">
                  <strong>Passiva:</strong> {inspectedChar.bonusText}
                </div>
              </div>

              <div
                className="mm-pedestal-stage"
                style={
                  equippedAura.id !== 'default'
                    ? { borderColor: equippedAura.color }
                    : undefined
                }
              >
                <div className="mm-pedestal-plinth" />
                <div className="mm-hero-figure">
                  <GameIcon kind="char" id={inspectedChar.id} size={86} />
                </div>
              </div>

              {!isInspectedUnlocked && (
                <div className="mm-preview-callout">
                  {inspectedCost > 0 ? (
                    <>
                      <div className="mm-preview-callout-text">
                        <strong>Recrutamento no Mercador</strong>
                        <span>
                          {canRecruitInspected
                            ? `Você possui ouro suficiente para desbloquear ${inspectedChar.name} agora.`
                            : `Faltam ${(inspectedCost - meta.totalGold).toLocaleString('pt-BR')} de Ouro para recrutar.`}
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
                        <strong>Como Desbloquear</strong>
                        <span>{inspectedChar.unlockHint || 'Conclua o desafio correspondente.'}</span>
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
                  <GameIcon kind="weapon" id={startWeapon.id} size={30} />
                </div>
                <div className="mm-weapon-info">
                  <div className="mm-weapon-head">
                    <span>ARMA INICIAL</span>
                    <strong>{startWeapon.name}</strong>
                  </div>
                  <p>{startWeapon.description}</p>
                  <div className="mm-weapon-evo-hint" title="Combine no nível 8 para despertar a forma evoluída">
                    <GameIcon kind="passive" id={startWeapon.evolution.passive} size={13} />
                    <span>
                      Evolui no Nv 8 + <strong>{evoPassive.name}</strong> →
                    </span>
                    <GameIcon kind="weapon" id={startWeapon.id} evolved size={15} />
                    <span>{startWeapon.evolution.name}</span>
                  </div>
                </div>
              </div>

              <div className="mm-weapon-card ultimate">
                <div
                  className="mm-weapon-frame"
                  style={{ color: inspectedChar.color, borderColor: `${inspectedChar.color}66` }}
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
                <div className="mm-stat-card" title={`Base: ${inspectedChar.stats.maxHp} · Bônus permanentes: +${hpBonus}`}>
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

                <div className="mm-stat-card" title={`Base: ${baseDmg}% · Bônus permanentes: +${dmgBonus}%`}>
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

                <div className="mm-stat-card" title={`Base: ${baseSpd} · Bônus permanentes: +${spdBonus}`}>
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

                <div className="mm-stat-card" title={`Base: ${baseCd}% · Redução permanente: -${cdSaved}% (menor = dispara mais rápido)`}>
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
            </aside>

            {/* STEP 3: Expedition Setup & Launch Dock */}
            <section className="mm-card-box mm-deck-expedition">
              <div className="mm-box-header">
                <div className="mm-step-heading">
                  <span className="mm-step-num">3</span>
                  <div>
                    <h2>Preparar Expedição</h2>
                    <small className="mm-box-sub">Ajuste o desafio e parta para a caçada</small>
                  </div>
                </div>
                <div className="mm-exp-tabs" role="tablist" aria-label="Configuração da expedição">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={expeditionTab === 'basics'}
                    className={`mm-exp-tab ${expeditionTab === 'basics' ? 'active' : ''}`}
                    onClick={() => setExpeditionTab('basics')}
                  >
                    <Compass size={12} />
                    <span>Básico</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={expeditionTab === 'modifiers'}
                    className={`mm-exp-tab ${expeditionTab === 'modifiers' ? 'active' : ''}`}
                    onClick={() => setExpeditionTab('modifiers')}
                  >
                    <Sliders size={12} />
                    <span>Extras</span>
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
                          <small>Vença o Chefe Final no clímax</small>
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
                          <small>Escala infinita sem limite</small>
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
                          <small>Um novo chefe a cada 25s</small>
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
                          <small>5m · +35% Vel · -20% Recarga</small>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMode('daily_seed');
                            onSelectMap(dailySeed.mapId);
                            onSelectDifficulty(dailySeed.difficulty);
                          }}
                          className={`mm-exp-card full-span daily-card ${selectedMode === 'daily_seed' ? 'active' : ''}`}
                        >
                          <div className="mm-exp-card-title">
                            <ModeIcon id="daily_seed" size={13} />
                            <strong>Corrida Diária</strong>
                            <span className="mm-date-tag">{todayKey}</span>
                          </div>
                          <small>
                            Mutadores de hoje: {dailySeed.mutators.map((m) => m.name).join(' · ')}
                          </small>
                        </button>
                      </div>
                    </div>

                    <div className="mm-exp-group">
                      <div className="mm-exp-head">
                        <span className="mm-section-label">Dificuldade</span>
                        <small>{activeDiff.description}</small>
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
                            >
                              <span>
                                <DifficultyIcon id={diff.id} size={12} />
                                {diff.name}
                              </span>
                              <small>
                                {goldBonus > 0
                                  ? `+${goldBonus}% ouro`
                                  : goldBonus < 0
                                    ? `${goldBonus}% ouro`
                                    : 'Padrão'}
                              </small>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Smart Summary Shortcut to Advanced Modifiers */}
                    <button
                      type="button"
                      className="mm-mod-summary-btn"
                      onClick={() => setExpeditionTab('modifiers')}
                    >
                      <div className="mm-mod-summary-left">
                        <span className="mm-mod-summary-title">
                          <Sliders size={12} />
                          Modificadores & Extras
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
                        Ajustar <ArrowRight size={12} />
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    {onSelectArcana && (
                      <div className="mm-exp-group">
                        <div className="mm-exp-head">
                          <span className="mm-section-label">Carta de Arcano</span>
                          <small>1 poder passivo ativo na partida</small>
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
                            ? `${selectedCurses.length} ativa(s) · +Recompensa`
                            : 'Opcional · Maior risco e ganho'}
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
                          <small>{coOpMode ? '2 Jogadores na mesma tela' : 'Apenas 1 jogador'}</small>
                        </div>
                        <button
                          type="button"
                          onClick={onToggleCoOp}
                          className={`mm-curse-chip mm-coop-toggle ${coOpMode ? 'active' : ''}`}
                        >
                          <strong>
                            <Gamepad2 size={13} />
                            Co-op Local 2 Jogadores: {coOpMode ? 'Ativo' : 'Desativado'}
                          </strong>
                          <small>P1: WASD ou Controle · P2: Setas do teclado</small>
                        </button>
                      </div>
                    )}

                    <div className="mm-exp-group">
                      <div className="mm-exp-head">
                        <span className="mm-section-label">Forja de Expedição</span>
                        <small>{activeBuffCount} consumível(is) equipado(s)</small>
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
                          <p>
                            Elixires e amuletos de uso único para reforçar expedições difíceis.
                          </p>
                        )}
                        <button
                          type="button"
                          className="mm-forge-go-btn"
                          onClick={() => openShopAt('expedition')}
                        >
                          <Flame size={12} />
                          <span>Ir para Forja</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Live Expedition Telemetry + Launch Dock */}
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

                <button type="button" className="mm-launch-btn" onClick={onStartGame}>
                  <span className="mm-launch-title">
                    <Swords size={16} />
                    INICIAR CAÇADA
                    <kbd className="mm-launch-kbd">Enter</kbd>
                  </span>
                  <small className="mm-launch-sub">
                    {selectedChar.name} · {MAP_SHORT_LABELS[activeMap.id]?.label ?? activeMap.name}{' '}
                    · {activeDiff.name} · {modeLabel}
                    {coOpMode ? ' · Co-op 2P' : ''}
                  </small>
                </button>
              </div>
            </section>
          </div>
        )}

        {menuTab === 'shop' && (
          <ShopTab
            key={shopInitialSection}
            meta={meta}
            initialSection={shopInitialSection}
            onBuyUpgrade={onBuyUpgrade}
            onRefundAll={onRefundAll}
            onBuyCharacter={onBuyCharacter}
            onBuyWeapon={onBuyWeapon}
            onBuyAuraSkin={onBuyAuraSkin}
            onBuyTrailSkin={onBuyTrailSkin}
            onBuyDamageStyle={onBuyDamageStyle}
            onBuyExpeditionBuff={onBuyExpeditionBuff}
            onRefundExpeditionBuff={onRefundExpeditionBuff}
          />
        )}

        {menuTab === 'talents' && onBuyTalent && onRefundAllTalents && (
          <ConstellationTab
            meta={meta}
            onBuyTalent={onBuyTalent}
            onRefundTalent={onRefundTalent}
            onRefundAllTalents={onRefundAllTalents}
          />
        )}

        {menuTab === 'daily' && (
          <DailyTab
            todayKey={todayKey}
            dailyChallenges={dailyChallenges}
            dailyState={dailyState}
            meta={meta}
            onClaimDaily={onClaimDaily}
            onClaimAchievement={onClaimAchievement}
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
  );
}
