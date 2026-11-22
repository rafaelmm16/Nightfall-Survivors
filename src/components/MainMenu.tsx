'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  Clock,
  Dices,
  Flame,
  Gamepad2,
  Heart,
  HelpCircle,
  Lock,
  RotateCcw,
  Settings,
  Sparkles,
  Swords,
  Unlock,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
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
import { ShopTab } from './menu/ShopTab';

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
  const [menuTab, setMenuTab] = useState<
    'play' | 'shop' | 'talents' | 'daily' | 'codex' | 'bestiary' | 'stats' | 'controls' | 'settings'
  >('play');
  const [secretClicks, setSecretClicks] = useState(0);
  const settings: GameSettings = { ...DEFAULT_SETTINGS, ...meta.settings };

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

  const hasAffordableShop =
    PERM_UPGRADES.some((u) => {
      const lvl = meta.permUpgrades[u.id] || 0;
      return lvl < u.maxLevel && meta.totalGold >= getUpgradeCost(u.baseCost, u.costStep, lvl);
    }) ||
    CHARACTERS.some((c) => (c.unlockCost ?? 0) > 0 && !meta.unlockedChars.includes(c.id) && meta.totalGold >= (c.unlockCost ?? 0)) ||
    Object.values(WEAPONS).some((w) => (w.unlockCost ?? 0) > 0 && !meta.unlockedWeapons.includes(w.id) && meta.totalGold >= (w.unlockCost ?? 0));

  const activeMap = MAPS.find((m) => m.id === selectedMapId) || MAPS[0];
  const activeDiff = DIFFICULTIES.find((d) => d.id === selectedDifficulty) || DIFFICULTIES[1];
  const selectedChar = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
  const startWeapon = WEAPONS[selectedChar.startWeapon];
  const evoPassive = PASSIVES[startWeapon.evolution.passive];
  const equippedAura = AURA_SKINS.find((a) => a.id === (settings.auraSkin || 'default')) || AURA_SKINS[0];

  const effHp = selectedChar.stats.maxHp + (meta.permUpgrades.vitality || 0) * 15;
  const effDmg = Math.round(
    selectedChar.stats.damageMult * (1 + (meta.permUpgrades.might || 0) * 0.05) * 100
  );
  const effSpd = Math.round(
    selectedChar.stats.speed * (1 + (meta.permUpgrades.agility || 0) * 0.05)
  );
  const effCd = Math.round(
    selectedChar.stats.cooldownMult * Math.pow(0.96, meta.permUpgrades.haste || 0) * 100
  );

  const hpPct = Math.min(100, Math.round((effHp / 240) * 100));
  const dmgPct = Math.min(100, Math.round((effDmg / 160) * 100));
  const spdPct = Math.min(100, Math.round((effSpd / 260) * 100));
  const cdPct = Math.min(100, Math.round(((130 - effCd) / 65) * 100));

  const modeLabel =
    selectedMode === 'timed'
      ? '10 Min'
      : selectedMode === 'hyper'
        ? 'Hiper (5m)'
        : selectedMode === 'boss_rush'
          ? 'Boss Rush'
          : selectedMode === 'daily_seed'
            ? 'Corrida Diária'
            : 'Sem Fim';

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
            className={`mm-nav-tab ${menuTab === 'play' ? 'active' : ''}`}
            onClick={() => setMenuTab('play')}
          >
            <GameIcon kind="weapon" id="dagger" size={15} />
            <span>Caçada</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'shop' ? 'active' : ''}`}
            onClick={() => setMenuTab('shop')}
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
              {highScore && highScore.time > 0 && <span>{formatTime(highScore.time)}</span>}
            </button>
            <button
              type="button"
              className={`mm-util-btn ${menuTab === 'controls' ? 'active' : ''}`}
              onClick={() => setMenuTab('controls')}
              title="Teclas e Mecânicas"
            >
              <HelpCircle size={14} />
            </button>
            <button
              type="button"
              className={`mm-util-btn ${menuTab === 'settings' ? 'active' : ''}`}
              onClick={() => setMenuTab('settings')}
              title="Configurações"
            >
              <Settings size={14} />
            </button>
          </div>

          <div className="mm-gold-vault" title="Ouro acumulado">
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

      <main className="mm-stage">
        {menuTab === 'play' && (
          <div className="mm-command-deck">
            {/* Column 1: Hunter Roster */}
            <section className="mm-card-box mm-deck-roster">
              <div className="mm-box-header">
                <h2>Caçadores</h2>
                <div className="mm-roster-actions">
                  <button
                    type="button"
                    className="mm-dice-btn"
                    onClick={() => {
                      const unlocked = CHARACTERS.filter((c) => meta.unlockedChars.includes(c.id));
                      if (unlocked.length > 0) {
                        const pick = unlocked[Math.floor(Math.random() * unlocked.length)];
                        onSelectChar(pick.id);
                      }
                      const mapPick = MAPS[Math.floor(Math.random() * MAPS.length)];
                      onSelectMap(mapPick.id);
                    }}
                    title="Sortear Caçador e Bioma"
                  >
                    <Dices size={13} />
                    <span>Sortear</span>
                  </button>
                  <span className="mm-counter-pill">
                    {meta.unlockedChars.length}/{CHARACTERS.length}
                  </span>
                </div>
              </div>

              <div className="mm-deck-roster-grid">
                {CHARACTERS.map((c) => {
                  const w = WEAPONS[c.startWeapon];
                  const isUnlocked = meta.unlockedChars.includes(c.id);
                  const isSelected = c.id === selectedChar.id && isUnlocked;
                  const buyCost = c.unlockCost ?? 0;
                  const canBuyChar = !isUnlocked && buyCost > 0 && meta.totalGold >= buyCost;

                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`mm-char-tile ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''} ${canBuyChar ? 'can-buy' : ''}`}
                      style={{ '--hero-color': c.color } as React.CSSProperties}
                      onClick={() => {
                        if (isUnlocked) onSelectChar(c.id);
                        else if (canBuyChar) onBuyCharacter(c.id);
                      }}
                      disabled={!isUnlocked && !canBuyChar}
                    >
                      <div className="mm-char-pedestal">
                        <div className="mm-char-sprite">
                          <GameIcon kind="char" id={c.id} size={38} />
                        </div>
                        {isSelected && (
                          <span className="mm-active-pip">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        )}
                        {!isUnlocked && (
                          <span className="mm-lock-pip">
                            <Lock size={11} />
                          </span>
                        )}
                      </div>

                      <div className="mm-char-meta">
                        <div className="mm-char-name">{c.name}</div>
                        <div className="mm-char-role">{c.title}</div>

                        {isUnlocked ? (
                          <div className="mm-char-weapon-pill">
                            <GameIcon kind="weapon" id={w.id} size={13} />
                            <span>{w.name}</span>
                          </div>
                        ) : buyCost > 0 ? (
                          <div className="mm-char-unlock-pill gold">
                            <GameIcon kind="pickup" id="gold" size={12} />
                            <span>{buyCost} — Recrutar</span>
                          </div>
                        ) : (
                          <div className="mm-char-unlock-pill">{c.unlockHint}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Column 2: Center Hero Spotlight */}
            <aside
              className="mm-hero-showcase"
              style={{ '--hero-color': selectedChar.color } as React.CSSProperties}
            >
              <div className="mm-showcase-top">
                <span className="mm-showcase-role">{selectedChar.title}</span>
                <h2 className="mm-showcase-name">{selectedChar.name}</h2>
                <div className="mm-showcase-passive">{selectedChar.bonusText}</div>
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
                  <GameIcon kind="char" id={selectedChar.id} size={90} />
                </div>
              </div>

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
                  <div className="mm-weapon-evo-hint">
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
                  style={{ color: selectedChar.color, borderColor: `${selectedChar.color}66` }}
                >
                  <UltimateIcon charId={selectedChar.id} size={22} />
                </div>
                <div className="mm-weapon-info">
                  <div className="mm-weapon-head">
                    <span>ESPECIAL (Q / E)</span>
                    <strong>{selectedChar.ultimate.name}</strong>
                  </div>
                  <p>{selectedChar.ultimate.description}</p>
                </div>
              </div>

              <div className="mm-stats-grid-2x2">
                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>
                      <Heart size={11} /> Vitalidade
                    </span>
                    <strong>{effHp}</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill hp" style={{ width: `${hpPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>
                      <Swords size={11} /> Dano
                    </span>
                    <strong>{effDmg}%</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill dmg" style={{ width: `${dmgPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>
                      <Wind size={11} /> Velocidade
                    </span>
                    <strong>{effSpd}</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill spd" style={{ width: `${spdPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>
                      <Clock size={11} /> Recarga
                    </span>
                    <strong>{effCd}%</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill cd" style={{ width: `${cdPct}%` }} />
                  </div>
                </div>
              </div>
            </aside>

            {/* Column 3: Expedition Setup & Launch Dock */}
            <section className="mm-card-box mm-deck-expedition">
              <div className="mm-exp-scroll">
                <div className="mm-exp-group">
                  <div className="mm-exp-head">
                    <span className="mm-section-label">Cenário</span>
                    <small>{activeMap.name}</small>
                  </div>
                  <div className="mm-biome-grid">
                    {MAPS.map((m) => {
                      const active = selectedMapId === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectMap(m.id)}
                          className={`mm-exp-card ${active ? 'active' : ''}`}
                          style={{ '--accent-color': m.accentColor } as React.CSSProperties}
                        >
                          <div className="mm-exp-card-title">
                            <BiomeIcon id={m.id} size={13} />
                            <strong>{m.name.split(' ')[0]}</strong>
                          </div>
                          <small>{m.subtitle}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mm-exp-group">
                  <div className="mm-exp-head">
                    <span className="mm-section-label">Modo</span>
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
                      <small>Sobreviva até o colapso</small>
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
                      <small>Escala infinita de poder</small>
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
                      <small>5m · +35% Vel · -20% CD</small>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMode('daily_seed');
                        onSelectMap(dailySeed.mapId);
                        onSelectDifficulty(dailySeed.difficulty);
                      }}
                      className={`mm-exp-card full-span ${selectedMode === 'daily_seed' ? 'active' : ''}`}
                    >
                      <div className="mm-exp-card-title">
                        <ModeIcon id="daily_seed" size={13} />
                        <strong>Corrida Diária ({todayKey})</strong>
                      </div>
                      <small>{dailySeed.mutators.map((m) => m.name).join(' · ')}</small>
                    </button>
                  </div>
                  {onToggleCoOp && (
                    <button
                      type="button"
                      onClick={onToggleCoOp}
                      className={`mm-curse-chip mm-coop-toggle ${coOpMode ? 'active' : ''}`}
                    >
                      <strong>
                        <Gamepad2 size={13} />
                        Co-op Local 2 Jogadores: {coOpMode ? 'Ativo' : 'Desativado'}
                      </strong>
                      <small>P1: WASD / Controle · P2: Setas do teclado</small>
                    </button>
                  )}
                </div>

                <div className="mm-exp-group">
                  <div className="mm-exp-head">
                    <span className="mm-section-label">Dificuldade</span>
                    <small>{activeDiff.description}</small>
                  </div>
                  <div className="mm-diff-strip">
                    {DIFFICULTIES.map((diff) => {
                      const active = diff.id === selectedDifficulty;
                      const goldBonus = Math.round((diff.goldMult - 1) * 100);
                      return (
                        <button
                          key={diff.id}
                          type="button"
                          onClick={() => onSelectDifficulty(diff.id)}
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

                <div className="mm-exp-group">
                  <div className="mm-exp-head">
                    <span className="mm-section-label">Maldições</span>
                    <small>
                      {selectedCurses.length > 0 ? `${selectedCurses.length} ativa(s)` : 'Opcional'}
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

                {onSelectArcana && (
                  <div className="mm-exp-group">
                    <div className="mm-exp-head">
                      <span className="mm-section-label">Arcano</span>
                      <small>{ARCANAS.find((a) => a.id === selectedArcana)?.name}</small>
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
              </div>

              {(meta.expeditionBuffs?.length ?? 0) > 0 && (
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
              )}

              <button type="button" className="mm-launch-btn" onClick={onStartGame}>
                <span className="mm-launch-title">
                  <Swords size={16} />
                  INICIAR CAÇADA
                </span>
                <small className="mm-launch-sub">
                  {selectedChar.name} · {activeMap.name.split(' ')[0]} · {activeDiff.name} · {modeLabel}
                </small>
              </button>
            </section>
          </div>
        )}

        {menuTab === 'shop' && (
          <ShopTab
            meta={meta}
            onBuyUpgrade={onBuyUpgrade}
            onRefundAll={onRefundAll}
            onBuyCharacter={onBuyCharacter}
            onBuyWeapon={onBuyWeapon}
            onBuyAuraSkin={onBuyAuraSkin}
            onBuyTrailSkin={onBuyTrailSkin}
            onBuyDamageStyle={onBuyDamageStyle}
            onBuyExpeditionBuff={onBuyExpeditionBuff}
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
              {activeMap.name.split(' ')[0]} · {activeDiff.name} · {modeLabel}
            </small>
          </div>
        </div>
        <button type="button" className="btn-primary mm-quick-start-btn" onClick={onStartGame}>
          <Swords size={14} />
          Iniciar Caçada
        </button>
      </footer>
    </div>
  );
}
