'use client';

import React, { useState } from 'react';
import {
  ACHIEVEMENTS,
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
import { AuraSkinId, DEFAULT_SETTINGS, formatTime, GameMode, GameSettings, getUpgradeCost, HighScore, MetaProgress, RunHistoryEntry } from '@/game/types';
import { GameIcon } from './GameIcon';
import { BestiaryTab } from './menu/BestiaryTab';
import { CodexTab } from './menu/CodexTab';
import { DailyTab } from './menu/DailyTab';
import { ControlsPopover, SettingsPopover, StatsPopover } from './menu/MenuPopovers';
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
  meta: MetaProgress;
  highScore: HighScore | null;
  runHistory: RunHistoryEntry[];
  onStartGame: () => void;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyAuraSkin?: (id: AuraSkinId) => void;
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
  meta,
  highScore,
  runHistory,
  onStartGame,
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onBuyAuraSkin,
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
  const [menuTab, setMenuTab] = useState<'play' | 'shop' | 'daily' | 'codex' | 'bestiary'>('play');
  const [secretClicks, setSecretClicks] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const settings: GameSettings = { ...DEFAULT_SETTINGS, ...meta.settings };

  const todayKey = getTodayKey();
  const dailyChallenges = getDailyChallengesForDate(todayKey);
  const dailyState =
    meta.daily && meta.daily.dateKey === todayKey
      ? meta.daily
      : { dateKey: todayKey, progress: {}, claimed: [] };
  const claimableDaily = dailyChallenges.filter(
    (c) => (dailyState.progress[c.id] || 0) >= c.target && !dailyState.claimed.includes(c.id)
  ).length;
  const achStats = meta.achievements?.stats ?? { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 };
  const achClaimed = meta.achievements?.claimed ?? [];
  const claimableAch = ACHIEVEMENTS.filter((ach) => {
    if (achClaimed.includes(ach.id)) return false;
    const raw =
      ach.kind === 'totalKills'
        ? achStats.totalKills
        : ach.kind === 'totalBosses'
          ? achStats.totalBosses
          : ach.kind === 'totalEvos'
            ? achStats.totalEvos
            : ach.kind === 'maxElapsed'
              ? achStats.maxElapsed
              : meta.totalGold;
    return raw >= ach.target;
  }).length;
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

  return (
    <div className="mm-root">
      <div
        className="mm-vignette"
        style={{
          background: `radial-gradient(circle at 75% 25%, ${activeMap.accentColor}24, transparent 58%)`,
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
        </nav>

        <div className="mm-status-cluster" style={{ position: 'relative' }}>
          <button
            type="button"
            className="mm-record-chip mm-action-chip"
            onClick={() => {
              setShowSettings((v) => !v);
              setShowStats(false);
              setShowControls(false);
            }}
            title="Configurações de Áudio e Vídeo"
          >
            <span className="mm-chip-label">CONFIG</span>
            <strong>⚙️</strong>
          </button>
          <button
            type="button"
            className="mm-record-chip mm-action-chip"
            onClick={() => {
              setShowStats((v) => !v);
              setShowControls(false);
              setShowSettings(false);
            }}
            title="Estatísticas e Histórico de Partidas"
          >
            <span className="mm-chip-label">HISTÓRICO</span>
            <strong>📊</strong>
          </button>
          <button
            type="button"
            className="mm-record-chip mm-action-chip"
            onClick={() => {
              setShowControls((v) => !v);
              setShowStats(false);
              setShowSettings(false);
            }}
            title="Atalhos e Controles"
          >
            <span className="mm-chip-label">TECLAS</span>
            <strong>❓</strong>
          </button>
          {showSettings && (
            <SettingsPopover settings={settings} onUpdateSettings={onUpdateSettings} />
          )}
          {showStats && <StatsPopover meta={meta} runHistory={runHistory} />}
          {showControls && <ControlsPopover />}
          {highScore && highScore.time > 0 && (
            <div className="mm-record-chip mm-record-only" title="Melhor sobrevivência registrada">
              <span className="mm-chip-label">RECORDE</span>
              <strong>
                {formatTime(highScore.time)} • {highScore.kills} 💀
              </strong>
            </div>
          )}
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
          <div className="mm-play-grid">
            {/* Left Column: Roster Selection & Expedition Settings */}
            <div className="mm-play-left">
              <section className="mm-card-box mm-roster-box">
                <div className="mm-box-header">
                  <div>
                    <span className="mm-section-tag">ORDEM DOS CAÇADORES</span>
                    <h2>Escolha seu Campeão</h2>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="mm-counter-pill"
                      style={{ cursor: 'pointer', border: '1px solid rgba(217,170,99,0.45)', color: '#fef3c7' }}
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
                      🎲 Aleatório
                    </button>
                    <span className="mm-counter-pill">
                      {meta.unlockedChars.length} / {CHARACTERS.length} Desbloqueados
                    </span>
                  </div>
                </div>

                <div className="mm-roster-grid">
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
                            <GameIcon kind="char" id={c.id} size={40} />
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

              {/* Mode & Difficulty Config */}
              <section className="mm-card-box mm-config-box">
                <div className="mm-config-row">
                  <div className="mm-mode-block">
                    <span className="mm-section-tag">MODO DE PARTIDA</span>
                    <div className="mm-mode-pills">
                      <button
                        type="button"
                        onClick={() => onSelectMode('timed')}
                        className={`mm-mode-pill ${selectedMode === 'timed' ? 'active' : ''}`}
                      >
                        <strong>⏳ Caçada (10 min)</strong>
                        <small>Sobreviva até o colapso</small>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectMode('infinite')}
                        className={`mm-mode-pill ${selectedMode === 'infinite' ? 'active' : ''}`}
                      >
                        <strong>♾️ Sem Fim</strong>
                        <small>Escala infinita de poder</small>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectMode('boss_rush')}
                        className={`mm-mode-pill ${selectedMode === 'boss_rush' ? 'active' : ''}`}
                      >
                        <strong>👑 Boss Rush</strong>
                        <small>Chefe a cada 25s</small>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectMode('hyper')}
                        className={`mm-mode-pill ${selectedMode === 'hyper' ? 'active' : ''}`}
                      >
                        <strong>⚡ Modo Hiper</strong>
                        <small>5 min • +35% Vel • -20% CD</small>
                      </button>
                    </div>
                  </div>

                  <div className="mm-diff-block">
                    <div className="mm-diff-head">
                      <span className="mm-section-tag">DIFICULDADE DA NOITE</span>
                      <small>{activeDiff.description}</small>
                    </div>
                    <div className="mm-diff-pills">
                      {DIFFICULTIES.map((diff) => {
                        const active = diff.id === selectedDifficulty;
                        const goldBonus = Math.round((diff.goldMult - 1) * 100);
                        return (
                          <button
                            key={diff.id}
                            type="button"
                            onClick={() => onSelectDifficulty(diff.id)}
                            className={`mm-diff-pill ${active ? 'active' : ''}`}
                            style={{ '--diff-color': diff.color } as React.CSSProperties}
                          >
                            <span className="mm-diff-icon">{diff.icon}</span>
                            <div className="mm-diff-text">
                              <strong>{diff.name}</strong>
                              <small>
                                {goldBonus > 0
                                  ? `+${goldBonus}% Ouro`
                                  : goldBonus < 0
                                    ? `${goldBonus}% Ouro`
                                    : 'Ouro Padrão'}
                              </small>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mm-mode-block mm-biome-block">
                    <span className="mm-section-tag">CENÁRIO / BIOMA</span>
                    <div className="mm-mode-pills mm-biome-pills">
                      {MAPS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectMap(m.id)}
                          className={`mm-mode-pill ${selectedMapId === m.id ? 'active' : ''}`}
                          style={{ padding: '6px 8px' }}
                        >
                          <strong style={{ fontSize: 12 }}>{m.icon} {m.name.split(' ')[0]}</strong>
                          <small style={{ fontSize: 10 }}>{m.subtitle}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mm-mode-block mm-biome-block">
                    <span className="mm-section-tag">MALDIÇÕES DE RISCO (OPCIONAL)</span>
                    <div className="mm-mode-pills mm-curse-pills">
                      {CURSES.map((c) => {
                        const active = selectedCurses.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onToggleCurse(c.id)}
                            className={`mm-mode-pill mm-curse-pill ${active ? 'active' : ''}`}
                            style={{ padding: '6px 8px' }}
                          >
                            <strong style={{ fontSize: 11 }}>{c.icon} {c.name}</strong>
                            <small style={{ fontSize: 10 }}>{c.description}</small>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Hero Altar Showcase & Launch Button */}
            <aside
              className="mm-hero-showcase"
              style={{ '--hero-color': selectedChar.color } as React.CSSProperties}
            >
              <div className="mm-showcase-bg-glow" />

              <div className="mm-showcase-top">
                <span className="mm-showcase-role">{selectedChar.title}</span>
                <h2 className="mm-showcase-name">{selectedChar.name}</h2>
                <div className="mm-showcase-passive">✨ {selectedChar.bonusText}</div>
              </div>

              <div className="mm-pedestal-stage">
                <div className="mm-rune-ring" />
                <div className="mm-hero-figure">
                  <GameIcon kind="char" id={selectedChar.id} size={84} />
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
                      Evolui c/ <strong>{evoPassive.name}</strong> → {startWeapon.evolution.name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mm-stats-bars">
                <div className="mm-stat-row">
                  <div className="mm-stat-label">
                    <span>❤️ Vitalidade</span>
                    <strong>{effHp} HP</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill hp" style={{ width: `${hpPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-row">
                  <div className="mm-stat-label">
                    <span>⚔️ Poder de Ataque</span>
                    <strong>{effDmg}%</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill dmg" style={{ width: `${dmgPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-row">
                  <div className="mm-stat-label">
                    <span>💨 Velocidade</span>
                    <strong>{effSpd}</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill spd" style={{ width: `${spdPct}%` }} />
                  </div>
                </div>

                <div className="mm-stat-row">
                  <div className="mm-stat-label">
                    <span>⏳ Cadência Arcana</span>
                    <strong>{effCd}% recarga</strong>
                  </div>
                  <div className="mm-stat-track">
                    <div className="mm-stat-fill cd" style={{ width: `${cdPct}%` }} />
                  </div>
                </div>
              </div>

              <button type="button" className="mm-launch-btn" onClick={onStartGame}>
                <span className="mm-launch-title">⚔️ INICIAR CAÇADA</span>
                <small className="mm-launch-sub">
                  {selectedChar.name} • {activeDiff.name} •{' '}
                  {selectedMode === 'timed'
                    ? '10 Minutos'
                    : selectedMode === 'hyper'
                      ? 'Hiper (5 Min)'
                      : selectedMode === 'boss_rush'
                        ? 'Boss Rush'
                        : 'Modo Infinito'}
                </small>
              </button>
            </aside>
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
              {activeDiff.icon} {activeDiff.name} •{' '}
              {selectedMode === 'timed'
                ? '10 min'
                : selectedMode === 'hyper'
                  ? 'Hiper 5m'
                  : selectedMode === 'boss_rush'
                    ? 'Boss Rush'
                    : 'Infinito'}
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
