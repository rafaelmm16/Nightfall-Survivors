'use client';

import React, { useState } from 'react';
import {
  ACHIEVEMENTS,
  CHARACTERS,
  DIFFICULTIES,
  DifficultyId,
  ENEMY_TYPES,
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
import { formatTime, GameMode, getUpgradeCost, HighScore, MetaProgress } from '@/game/types';
import { GameIcon } from './GameIcon';

interface MainMenuProps {
  selectedCharId: string;
  onSelectChar: (id: string) => void;
  selectedDifficulty: DifficultyId;
  onSelectDifficulty: (id: DifficultyId) => void;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  selectedMapId: MapId;
  onSelectMap: (mapId: MapId) => void;
  meta: MetaProgress;
  highScore: HighScore | null;
  onStartGame: () => void;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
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
  meta,
  highScore,
  onStartGame,
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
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
  const [shopSection, setShopSection] = useState<'blessings' | 'unlocks'>('blessings');
  const [secretClicks, setSecretClicks] = useState(0);

  const todayKey = getTodayKey();
  const dailyChallenges = getDailyChallengesForDate(todayKey);
  const dailyState =
    meta.daily && meta.daily.dateKey === todayKey
      ? meta.daily
      : { dateKey: todayKey, progress: {}, claimed: [] };
  const claimableCount = dailyChallenges.filter(
    (c) => (dailyState.progress[c.id] || 0) >= c.target && !dailyState.claimed.includes(c.id)
  ).length;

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
      <div className="mm-vignette" />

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

        <div className="mm-status-cluster">
          {highScore && highScore.time > 0 && (
            <div className="mm-record-chip" title="Melhor sobrevivência registrada">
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
                  <span className="mm-counter-pill">
                    {meta.unlockedChars.length} / {CHARACTERS.length} Desbloqueados
                  </span>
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
                  <div className="mm-mode-block" style={{ marginTop: 10 }}>
                    <span className="mm-section-tag">CENÁRIO / BIOMA</span>
                    <div className="mm-mode-pills" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                      {MAPS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectMap(m.id)}
                          className={`mm-mode-pill ${selectedMapId === m.id ? 'active' : ''}`}
                        >
                          <strong>{m.icon} {m.name.split(' ')[0]}</strong>
                          <small>{m.subtitle}</small>
                        </button>
                      ))}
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
                  {selectedMode === 'timed' ? '10 Minutos' : 'Modo Infinito'}
                </small>
              </button>
            </aside>
          </div>
        )}

        {menuTab === 'shop' && (
          <div className="mm-panel-scroll">
            <div className="mm-panel-header">
              <div>
                <span className="mm-section-tag">MERCADOR DA MADRUGADA</span>
                <h2>Altar de Bênçãos & Arsenal</h2>
                <p>Fortaleça todos os seus caçadores permanentemente ou desbloqueie novos campeões e armas.</p>
              </div>
              <div className="mm-shop-actions">
                <div className="mm-subtabs">
                  <button
                    type="button"
                    className={`mm-subtab ${shopSection === 'blessings' ? 'active' : ''}`}
                    onClick={() => setShopSection('blessings')}
                  >
                    ⚡ Bênçãos ({PERM_UPGRADES.length})
                  </button>
                  <button
                    type="button"
                    className={`mm-subtab ${shopSection === 'unlocks' ? 'active' : ''}`}
                    onClick={() => setShopSection('unlocks')}
                  >
                    🗡️ Caçadores & Armas
                  </button>
                </div>
                {shopSection === 'blessings' && (
                  <button
                    type="button"
                    className="btn-refund"
                    onClick={onRefundAll}
                    disabled={Object.values(meta.permUpgrades).every((v) => !v)}
                  >
                    ♻️ Reembolsar Ouro
                  </button>
                )}
              </div>
            </div>

            {shopSection === 'blessings' ? (
              <div className="shop-grid">
                {PERM_UPGRADES.map((u) => {
                  const lvl = meta.permUpgrades[u.id] || 0;
                  const isMax = lvl >= u.maxLevel;
                  const cost = getUpgradeCost(u.baseCost, u.costStep, lvl);
                  const canBuy = !isMax && meta.totalGold >= cost;
                  return (
                    <div key={u.id} className={`shop-card ${isMax ? 'maxed' : ''}`}>
                      <div className="shop-card-top">
                        <div className="mm-shop-icon-box">
                          <GameIcon kind="upgrade" id={u.id} size={30} />
                        </div>
                        <div className="shop-pips">
                          {Array.from({ length: u.maxLevel }).map((_, i) => (
                            <span key={i} className={`shop-pip ${i < lvl ? 'filled' : ''}`} />
                          ))}
                        </div>
                      </div>
                      <div className="shop-name">
                        {u.name} <span className="shop-lvl">Nv {lvl}/{u.maxLevel}</span>
                      </div>
                      <div className="shop-desc">{u.description}</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                        disabled={!canBuy}
                        onClick={() => onBuyUpgrade(u.id)}
                      >
                        {isMax ? '★ NÍVEL MÁXIMO' : `MELHORAR • 🪙 ${cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <>
                <div className="nf-shop-section-title">Caçadores Disponíveis</div>
                <div className="shop-grid">
                  {CHARACTERS.filter((c) => (c.unlockCost ?? 0) > 0).map((c) => {
                    const owned = meta.unlockedChars.includes(c.id);
                    const cost = c.unlockCost ?? 0;
                    const canBuy = !owned && meta.totalGold >= cost;
                    return (
                      <div key={c.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                        <div className="shop-card-top">
                          <div className="mm-shop-icon-box">
                            <GameIcon kind="char" id={c.id} size={32} />
                          </div>
                          <span className="mm-role-tag">{c.title}</span>
                        </div>
                        <div className="shop-name">{c.name}</div>
                        <div className="shop-desc">{c.bonusText}</div>
                        <button
                          type="button"
                          className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                          disabled={!canBuy}
                          onClick={() => onBuyCharacter(c.id)}
                        >
                          {owned ? '✓ DESBLOQUEADO' : `RECRUTAR • 🪙 ${cost}`}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="nf-shop-section-title">Armas Ancestrais</div>
                <div className="shop-grid">
                  {Object.values(WEAPONS)
                    .filter((w) => (w.unlockCost ?? 0) > 0)
                    .map((w) => {
                      const owned = meta.unlockedWeapons.includes(w.id);
                      const cost = w.unlockCost ?? 0;
                      const canBuy = !owned && meta.totalGold >= cost;
                      return (
                        <div key={w.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                          <div className="shop-card-top">
                            <div className="mm-shop-icon-box">
                              <GameIcon kind="weapon" id={w.id} size={30} />
                            </div>
                            <span className="mm-role-tag">Evo: {w.evolution.name}</span>
                          </div>
                          <div className="shop-name">{w.name}</div>
                          <div className="shop-desc">{w.description}</div>
                          <button
                            type="button"
                            className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                            disabled={!canBuy}
                            onClick={() => onBuyWeapon(w.id)}
                          >
                            {owned ? '✓ DESBLOQUEADA' : `FORJAR • 🪙 ${cost}`}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </>
            )}
          </div>
        )}

        {menuTab === 'daily' && (
          <div className="mm-panel-scroll">
            <div className="mm-panel-header">
              <div>
                <span className="mm-section-tag">CONTRATOS DE CAÇA • {todayKey}</span>
                <h2>Missões Diárias da Guilda</h2>
                <p>Cumpra os objetivos durante suas partidas para receber bolsas extras de ouro.</p>
              </div>
            </div>
            <div className="nf-daily-list">
              {dailyChallenges.map((ch) => {
                const prog = Math.min(ch.target, Math.floor(dailyState.progress[ch.id] || 0));
                const done = prog >= ch.target;
                const claimed = dailyState.claimed.includes(ch.id);
                const pct = Math.min(100, (prog / ch.target) * 100);
                return (
                  <div key={ch.id} className={`nf-daily-card ${done ? 'done' : ''}`}>
                    <div className="nf-daily-info">
                      <div className="nf-daily-title">
                        {ch.icon} {ch.title}
                      </div>
                      <div className="nf-daily-bar">
                        <div className="nf-daily-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="nf-daily-meta">
                        <span>
                          Progresso: <strong>{prog} / {ch.target}</strong>
                        </span>
                        <span className="mm-gold-text">Recompensa: +{ch.rewardGold} Ouro</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${done && !claimed ? 'can-buy' : ''}`}
                      style={{ width: 'auto', minWidth: 145 }}
                      disabled={!done || claimed}
                      onClick={() => onClaimDaily(ch.id)}
                    >
                      {claimed ? '✓ RESGATADO' : done ? `RESGATAR 🪙 ${ch.rewardGold}` : 'EM PROGRESSO'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mm-panel-header" style={{ marginTop: 22 }}>
              <div>
                <span className="mm-section-tag">HONRARIAS VITALÍCIAS</span>
                <h2>Conquistas Permanentes</h2>
                <p>Objetivos permanentes acumulados ao longo de todas as suas caçadas.</p>
              </div>
            </div>
            <div className="nf-daily-list">
              {ACHIEVEMENTS.map((ach) => {
                const stats = meta.achievements?.stats ?? { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 };
                const rawVal =
                  ach.kind === 'totalKills'
                    ? stats.totalKills
                    : ach.kind === 'totalBosses'
                      ? stats.totalBosses
                      : ach.kind === 'totalEvos'
                        ? stats.totalEvos
                        : ach.kind === 'maxElapsed'
                          ? stats.maxElapsed
                          : meta.totalGold;
                const prog = Math.min(ach.target, Math.floor(rawVal));
                const done = prog >= ach.target;
                const claimed = (meta.achievements?.claimed ?? []).includes(ach.id);
                const pct = Math.min(100, (prog / ach.target) * 100);
                return (
                  <div key={ach.id} className={`nf-daily-card ${done ? 'done' : ''}`}>
                    <div className="nf-daily-info">
                      <div className="nf-daily-title">
                        {ach.icon} {ach.title}
                      </div>
                      <div className="nf-daily-bar">
                        <div className="nf-daily-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="nf-daily-meta">
                        <span>
                          Progresso: <strong>{prog} / {ach.target}</strong>
                        </span>
                        <span className="mm-gold-text">Recompensa: +{ach.rewardGold} Ouro</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${done && !claimed ? 'can-buy' : ''}`}
                      style={{ width: 'auto', minWidth: 145 }}
                      disabled={!done || claimed}
                      onClick={() => onClaimAchievement(ach.id)}
                    >
                      {claimed ? '✓ CONCLUÍDA' : done ? `RESGATAR 🪙 ${ach.rewardGold}` : 'BLOQUEADA'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={onExportSave}>
                  📤 Exportar Save
                </button>
                <button type="button" className="btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={onImportSave}>
                  📥 Importar Save
                </button>
              </div>
              <p style={{ margin: 0, fontSize: 11, color: '#64748b' }}>
                Ícones: Game-Icons.net (CC BY 3.0)
              </p>
            </div>
          </div>
        )}

        {menuTab === 'codex' && (
          <div className="mm-panel-scroll">
            <div className="mm-panel-header">
              <div>
                <span className="mm-section-tag">CONHECIMENTO PROIBIDO</span>
                <h2>Grimório de Armas & Evoluções</h2>
                <p>
                  Suba uma arma até o <strong>Nível 8</strong> e possua a <strong>Relíquia Passiva</strong> correspondente para despertar sua Evolução Suprema.
                </p>
              </div>
            </div>
            <div className="codex-grid">
              {Object.values(WEAPONS).map((w) => {
                const unlocked = meta.unlockedWeapons.includes(w.id);
                const passive = PASSIVES[w.evolution.passive];
                return (
                  <div key={w.id} className={`codex-item ${!unlocked ? 'locked' : ''}`}>
                    <div className="mm-shop-icon-box">
                      {unlocked ? <GameIcon kind="weapon" id={w.id} size={32} /> : <span>🔒</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="codex-name">
                        {w.name}{' '}
                        {!unlocked && <small className="codex-locked-tag">(Bloqueada)</small>}
                      </div>
                      <div className="codex-desc">
                        {unlocked ? w.description : `Desbloqueio: ${w.unlockHint}`}
                      </div>
                      <div className="codex-evo">
                        <GameIcon kind="weapon" id={w.id} size={15} />
                        <span>Nv 8 +</span>
                        <GameIcon kind="passive" id={w.evolution.passive} size={15} />
                        <span>{passive.name} →</span>
                        <strong>★ {w.evolution.name}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {menuTab === 'bestiary' && (
          <div className="mm-panel-scroll">
            <div className="mm-panel-header">
              <div>
                <span className="mm-section-tag">CRIATURAS DAS TREVAS</span>
                <h2>Bestiário da Noite</h2>
                <p>
                  Atributos escalados para a dificuldade selecionada ({activeDiff.icon}{' '}
                  <strong>{activeDiff.name}</strong>).
                </p>
              </div>
            </div>
            <div className="bestiary-grid">
              {Object.values(ENEMY_TYPES).map((e) => {
                const effEnemyHp = Math.round(e.hp * activeDiff.enemyHpMult);
                const effEnemyDmg = Math.round(e.damage * activeDiff.enemyDmgMult);
                const effEnemySpd = Math.round(e.speed * activeDiff.enemySpeedMult);
                return (
                  <div
                    key={e.id}
                    className={`bestiary-card ${e.isBoss ? 'boss' : ''}`}
                    style={{ '--enemy-color': e.color } as React.CSSProperties}
                  >
                    <div className="bestiary-card-head">
                      <div className="bestiary-avatar">
                        <GameIcon kind="enemy" id={e.id} size={36} />
                      </div>
                      <div className="bestiary-title-wrap">
                        <div className="bestiary-name-row">
                          <h3>{e.name}</h3>
                          <span className={`bestiary-badge ${e.isBoss ? 'boss' : ''}`}>
                            {e.isBoss ? '👑 CHEFE' : e.behavior}
                          </span>
                        </div>
                        <p className="bestiary-desc">{e.description}</p>
                      </div>
                    </div>

                    <div className="bestiary-stats">
                      <div className="bestiary-stat">
                        <span>❤️ Vida</span>
                        <strong>{effEnemyHp}</strong>
                      </div>
                      <div className="bestiary-stat">
                        <span>⚔️ Dano</span>
                        <strong>{effEnemyDmg}</strong>
                      </div>
                      <div className="bestiary-stat">
                        <span>💨 Vel.</span>
                        <strong>{effEnemySpd}</strong>
                      </div>
                      <div className="bestiary-stat">
                        <span>💎 XP</span>
                        <strong>+{e.xp}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
              {activeDiff.icon} {activeDiff.name} •{' '}
              {selectedMode === 'timed' ? '10 min' : 'Infinito'}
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
