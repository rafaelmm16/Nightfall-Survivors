'use client';

<<<<<<< HEAD
import React, { useRef, useState } from 'react';
=======
import React, { useState } from 'react';
import { BarChart3, HelpCircle, Settings, Sparkles } from 'lucide-react';
import { getDailySeedConfig } from '@/game/dailySeed';
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
<<<<<<< HEAD
import { formatTime, GameMode, getUpgradeCost, HighScore, MetaProgress, SavedRunState } from '@/game/types';
=======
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
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
import { GameIcon } from './GameIcon';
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
<<<<<<< HEAD
  savedRun: SavedRunState | null;
=======
  runHistory: RunHistoryEntry[];
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  onStartGame: () => void;
  onResumeRun: () => void;
  onDiscardRun: () => void;
  onExportSave: () => void;
  onImportSave: (json: string) => void;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyAuraSkin?: (id: AuraSkinId) => void;
  onBuyTrailSkin?: (id: TrailSkinId) => void;
  onBuyDamageStyle?: (id: DamageStyleId) => void;
  onBuyExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onBuyTalent?: (id: TalentId) => void;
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
<<<<<<< HEAD
  savedRun,
=======
  runHistory,
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  onStartGame,
  onResumeRun,
  onDiscardRun,
  onExportSave,
  onImportSave,
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onBuyAuraSkin,
  onBuyTrailSkin,
  onBuyDamageStyle,
  onBuyExpeditionBuff,
  onBuyTalent,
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
<<<<<<< HEAD
  const fileInputRef = useRef<HTMLInputElement | null>(null);
=======
  const settings: GameSettings = { ...DEFAULT_SETTINGS, ...meta.settings };
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e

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
      ? '10 Minutos'
      : selectedMode === 'hyper'
        ? 'Hiper (5 Min)'
        : selectedMode === 'boss_rush'
          ? 'Boss Rush'
          : 'Modo Infinito';

  return (
    <div className="mm-root">
      <div
        className="mm-vignette"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${selectedChar.color}22, ${activeMap.accentColor}16 45%, transparent 72%)`,
        }}
      />

      {/* Top Command Citadel Header */}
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
            <GameIcon kind="weapon" id="scythe" size={26} />
          </div>
          <div className="mm-brand-text">
            <span className="mm-brand-eyebrow">CRÔNICAS DA MADRUGADA</span>
            <h1>NIGHTFALL SURVIVORS</h1>
          </div>
        </div>

        <nav className="mm-nav" aria-label="Menu Principal">
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'play' ? 'active' : ''}`}
            onClick={() => setMenuTab('play')}
          >
            <GameIcon kind="weapon" id="dagger" size={16} />
            <span>Caçada</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'shop' ? 'active' : ''}`}
            onClick={() => setMenuTab('shop')}
          >
            <GameIcon kind="pickup" id="chest" size={16} />
            <span>Mercador</span>
            {hasAffordableShop && <em className="mm-tab-badge">•</em>}
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'talents' ? 'active' : ''}`}
            onClick={() => setMenuTab('talents')}
          >
            <Sparkles size={15} />
            <span>Talentos</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'daily' ? 'active' : ''}`}
            onClick={() => setMenuTab('daily')}
          >
            <GameIcon kind="pickup" id="xp_purple" size={16} />
            <span>Missões</span>
            {claimableCount > 0 && <em className="mm-tab-badge">{claimableCount}</em>}
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'codex' ? 'active' : ''}`}
            onClick={() => setMenuTab('codex')}
          >
            <GameIcon kind="passive" id="tome" size={16} />
            <span>Grimório</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'bestiary' ? 'active' : ''}`}
            onClick={() => setMenuTab('bestiary')}
          >
            <GameIcon kind="enemy" id="skeleton" size={16} />
            <span>Bestiário</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'stats' ? 'active' : ''}`}
            onClick={() => setMenuTab('stats')}
          >
            <BarChart3 size={15} />
            <span>Histórico</span>
            {highScore && highScore.time > 0 && (
              <small style={{ fontSize: 10, color: '#fbbf24', fontWeight: 800 }}>
                {formatTime(highScore.time)}
              </small>
            )}
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'controls' ? 'active' : ''}`}
            onClick={() => setMenuTab('controls')}
          >
            <HelpCircle size={15} />
            <span>Teclas</span>
          </button>
          <button
            type="button"
            className={`mm-nav-tab ${menuTab === 'settings' ? 'active' : ''}`}
            onClick={() => setMenuTab('settings')}
          >
            <Settings size={15} />
            <span>Config</span>
          </button>
        </nav>

        <div className="mm-status-cluster">
          <div className="mm-gold-vault" title="Ouro acumulado">
            <GameIcon kind="pickup" id="gold" size={20} />
            <div>
              <span className="mm-chip-label">TESOURO</span>
              <strong>{meta.totalGold.toLocaleString('pt-BR')}</strong>
            </div>
          </div>
        </div>
      </header>

      {/* Hidden Dev Mode Bar */}
      {devMode && (
        <div className="mm-dev-bar">
          <span className="dev-tag">🛠️ DEV MODE</span>
          <button type="button" className="dev-btn" onClick={onDevUnlockAll}>
            🔓 Desbloquear Tudo
          </button>
          <button type="button" className="dev-btn" onClick={onDevAddGold}>
            🪙 +5.000 Ouro
          </button>
          <button type="button" className="dev-btn danger" onClick={onDevResetMeta}>
            🔄 Resetar Save
          </button>
          <button type="button" className="dev-btn" onClick={onToggleDevMode}>
            ✖ Fechar
          </button>
        </div>
      )}

      {/* Main Content Stage */}
      <main className="mm-stage">
        {menuTab === 'play' && (
<<<<<<< HEAD
          <div className="mm-play-grid">
            {/* Left Column: Roster Selection & Expedition Settings */}
            <div className="mm-play-left">
              {savedRun && (() => {
                const runChar = CHARACTERS.find((c) => c.id === savedRun.charId) || CHARACTERS[0];
                const runDiff = DIFFICULTIES.find((d) => d.id === savedRun.difficulty) || DIFFICULTIES[1];
                return (
                  <section className="mm-resume-banner">
                    <div className="mm-resume-info">
                      <div className="mm-resume-avatar" style={{ borderColor: runChar.color }}>
                        <GameIcon kind="char" id={runChar.id} size={32} />
                      </div>
                      <div>
                        <span className="mm-section-tag">💾 PARTIDA SALVA AUTOMATICAMENTE</span>
                        <strong>
                          {runChar.name} • Nv {savedRun.player.level} • {formatTime(savedRun.elapsed)}
                        </strong>
                        <small>
                          💀 {savedRun.player.kills} abates • 🪙 {savedRun.player.gold} • {runDiff.icon}{' '}
                          {runDiff.name} ({savedRun.mode === 'timed' ? '10 min' : 'Infinito'})
                        </small>
                      </div>
                    </div>
                    <div className="mm-resume-actions">
                      <button type="button" className="btn-primary mm-resume-btn" onClick={onResumeRun}>
                        ▶ CONTINUAR
                      </button>
                      <button
                        type="button"
                        className="btn-secondary mm-discard-btn"
                        onClick={onDiscardRun}
                        title="Descartar partida salva"
                      >
                        ✖
                      </button>
                    </div>
                  </section>
                );
              })()}

              <section className="mm-card-box mm-roster-box">
                <div className="mm-box-header">
                  <div>
                    <span className="mm-section-tag">ORDEM DOS CAÇADORES</span>
                    <h2>Escolha seu Campeão</h2>
                  </div>
=======
          <div className="mm-command-deck">
            {/* Column 1: Hunter Roster */}
            <section className="mm-card-box mm-deck-roster">
              <div className="mm-box-header">
                <div>
                  <span className="mm-section-tag">ORDEM DOS CAÇADORES</span>
                  <h2>Escolha seu Campeão</h2>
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
                      }
                      const mapPick = MAPS[Math.floor(Math.random() * MAPS.length)];
                      onSelectMap(mapPick.id);
                    }}
                    title="Sortear Caçador e Bioma"
                  >
                    🎲 Sortear
                  </button>
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
                        <div className="mm-char-aura" />
                        <div className="mm-char-sprite">
                          <GameIcon kind="char" id={c.id} size={38} />
                        </div>
                        {isSelected && <span className="mm-active-pip">✓</span>}
                        {!isUnlocked && <span className="mm-lock-pip">🔒</span>}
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
                            <span>{buyCost} • Comprar</span>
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

            {/* Column 2: Center Hero Altar Spotlight */}
            <aside
              className="mm-hero-showcase mm-deck-hero"
              style={{ '--hero-color': selectedChar.color } as React.CSSProperties}
            >
              <div className="mm-showcase-bg-glow" />

              <div className="mm-showcase-top">
                <span className="mm-showcase-role">{selectedChar.title}</span>
                <h2 className="mm-showcase-name">{selectedChar.name}</h2>
                <div className="mm-showcase-passive">✨ {selectedChar.bonusText}</div>
              </div>

              <div className="mm-pedestal-stage">
                <div
                  className="mm-rune-ring"
                  style={
                    equippedAura.id !== 'default'
                      ? { borderColor: equippedAura.color, boxShadow: `0 0 24px ${equippedAura.color}44` }
                      : undefined
                  }
                />
                <div className="mm-hero-figure">
                  <GameIcon kind="char" id={selectedChar.id} size={92} />
                </div>
              </div>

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
                  <div className="mm-weapon-evo-hint">
                    <GameIcon kind="passive" id={startWeapon.evolution.passive} size={13} />
                    <span>
                      Nv 8 + <strong>{evoPassive.name}</strong> → ★ {startWeapon.evolution.name}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="mm-weapon-card"
                style={{ borderColor: `${selectedChar.color}55`, background: 'rgba(18, 14, 34, 0.78)' }}
              >
                <div
                  className="mm-weapon-frame"
                  style={{ fontSize: 22, borderColor: `${selectedChar.color}77` }}
                >
                  {selectedChar.ultimate.icon}
                </div>
                <div className="mm-weapon-info">
                  <div className="mm-weapon-head">
                    <span>ESPECIAL (Q / E)</span>
                    <strong style={{ color: selectedChar.color }}>{selectedChar.ultimate.name}</strong>
                  </div>
                  <p>{selectedChar.ultimate.description}</p>
                </div>
              </div>

              <div className="mm-stats-grid-2x2">
                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>❤️ Vitalidade</span>
                    <strong>{effHp}</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill hp" style={{ width: `${hpPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>⚔️ Dano</span>
                    <strong>{effDmg}%</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill dmg" style={{ width: `${dmgPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>💨 Velocidade</span>
                    <strong>{effSpd}</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill spd" style={{ width: `${spdPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-card">
                  <div className="mm-stat-label">
                    <span>⏳ Recarga</span>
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
                    <span className="mm-section-tag">1. CENÁRIO / BIOMA</span>
                    <small style={{ color: activeMap.accentColor }}>{activeMap.name}</small>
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
                            <span>{m.icon}</span>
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
                    <span className="mm-section-tag">2. MODO DE PARTIDA</span>
                    <small>{modeLabel}</small>
                  </div>
                  <div className="mm-biome-grid">
                    <button
                      type="button"
                      onClick={() => onSelectMode('timed')}
                      className={`mm-exp-card ${selectedMode === 'timed' ? 'active' : ''}`}
                    >
                      <div className="mm-exp-card-title">
                        <span>⏳</span>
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
                        <span>♾️</span>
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
                        <span>👑</span>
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
                        <span>⚡</span>
                        <strong>Modo Hiper</strong>
                      </div>
                      <small>5m • +35% Vel • -20% CD</small>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMode('daily_seed');
                        onSelectMap(dailySeed.mapId);
                        onSelectDifficulty(dailySeed.difficulty);
                      }}
                      className={`mm-exp-card ${selectedMode === 'daily_seed' ? 'active' : ''}`}
                      style={{ gridColumn: '1 / -1', borderColor: selectedMode === 'daily_seed' ? '#fbbf24' : undefined }}
                    >
                      <div className="mm-exp-card-title">
                        <span>🏆</span>
                        <strong>Corrida Diária ({todayKey})</strong>
                      </div>
                      <small>
                        {dailySeed.mutators.map((m) => `${m.icon} ${m.name}`).join(' • ')}
                      </small>
                    </button>
                  </div>
                  {onToggleCoOp && (
                    <button
                      type="button"
                      onClick={onToggleCoOp}
                      className={`mm-curse-chip ${coOpMode ? 'active' : ''}`}
                      style={{ width: '100%', marginTop: 6 }}
                    >
                      <strong>🎮 Co-op Local 2 Jogadores: {coOpMode ? 'ATIVADO' : 'DESATIVADO'}</strong>
                      <small>P1: WASD / Controle • P2: Setas do teclado (compartilha XP e combate)</small>
                    </button>
                  )}
                </div>

                <div className="mm-exp-group">
                  <div className="mm-exp-head">
                    <span className="mm-section-tag">3. DIFICULDADE DA NOITE</span>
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
                          <span>{diff.icon} {diff.name}</span>
                          <small>
                            {goldBonus > 0 ? `+${goldBonus}% 🪙` : goldBonus < 0 ? `${goldBonus}% 🪙` : 'Padrão'}
                          </small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mm-exp-group">
                  <div className="mm-exp-head">
                    <span className="mm-section-tag">4. MALDIÇÕES DE RISCO</span>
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
                          <strong>{c.icon} {c.name}</strong>
                          <small>{c.description}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {onSelectArcana && (
                  <div className="mm-exp-group">
                    <div className="mm-exp-head">
                      <span className="mm-section-tag">5. CARTA DE ARCANO</span>
                      <small style={{ color: '#c084fc' }}>
                        {ARCANAS.find((a) => a.id === selectedArcana)?.name}
                      </small>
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
                            style={{ '--accent-color': '#c084fc' } as React.CSSProperties}
                          >
                            <div className="mm-exp-card-title">
                              <span>{a.icon}</span>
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
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 6 }}>
                  {meta.expeditionBuffs!.map((bId) => {
                    const b = EXPEDITION_BUFFS.find((x) => x.id === bId);
                    if (!b) return null;
                    return (
                      <span
                        key={bId}
                        title={b.description}
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: 'rgba(245, 158, 11, 0.18)',
                          border: '1px solid rgba(251, 191, 36, 0.45)',
                          color: '#fde68a',
                        }}
                      >
                        {b.icon} {b.name}
                      </span>
                    );
                  })}
                </div>
              )}

              <button type="button" className="mm-launch-btn" onClick={onStartGame}>
                <span className="mm-launch-title">⚔️ INICIAR CAÇADA</span>
                <small className="mm-launch-sub">
                  {selectedChar.name} • {activeMap.icon} {activeMap.name.split(' ')[0]} • {activeDiff.name} • {modeLabel}
                </small>
              </button>
<<<<<<< HEAD

              <div className="mm-save-strip">
                <span className="mm-save-status" title="Todo o progresso e partida ativa são salvos automaticamente no navegador">
                  💾 Save Local{meta.stats && meta.stats.totalRuns > 0 ? ` • ${meta.stats.totalRuns} partidas` : ''}
                </span>
                <div className="mm-save-btns">
                  <button type="button" className="mm-mini-save-btn" onClick={onExportSave} title="Baixar backup .json">
                    ⬇️ Backup
                  </button>
                  <button
                    type="button"
                    className="mm-mini-save-btn"
                    onClick={() => fileInputRef.current?.click()}
                    title="Restaurar backup .json"
                  >
                    ⬆️ Importar
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onImportSave(reader.result);
                        }
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
            </aside>
=======
            </section>
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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

      {/* Mobile / Secondary-Tab Quick Launch Bar */}
      <footer className={`mm-bottom-bar ${menuTab === 'play' ? 'mobile-only' : ''}`}>
        <div className="mm-bottom-summary">
          <div className="mm-bottom-avatar" style={{ borderColor: selectedChar.color }}>
            <GameIcon kind="char" id={selectedChar.id} size={26} />
          </div>
          <div>
            <strong>{selectedChar.name}</strong>
            <small>
              {activeMap.icon} {activeDiff.name} • {modeLabel}
            </small>
          </div>
        </div>
        <button type="button" className="btn-primary mm-quick-start-btn" onClick={onStartGame}>
          ⚔️ INICIAR CAÇADA
        </button>
      </footer>
    </div>
  );
}
