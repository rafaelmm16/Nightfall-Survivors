'use client';

import React, { useState } from 'react';
import {
  CHARACTERS,
  DIFFICULTIES,
  DifficultyId,
  ENEMY_TYPES,
  getDailyChallengesForDate,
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
  meta: MetaProgress;
  highScore: HighScore | null;
  onStartGame: () => void;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onClaimDaily: (id: string) => void;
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
  meta,
  highScore,
  onStartGame,
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onClaimDaily,
  devMode,
  onToggleDevMode,
  onDevUnlockAll,
  onDevAddGold,
  onDevResetMeta,
}: MainMenuProps) {
  const [menuTab, setMenuTab] = useState<'play' | 'shop' | 'daily' | 'codex' | 'bestiary'>('play');
  const [secretClicks, setSecretClicks] = useState(0);

  const todayKey = getTodayKey();
  const dailyChallenges = getDailyChallengesForDate(todayKey);
  const dailyState = meta.daily && meta.daily.dateKey === todayKey ? meta.daily : { dateKey: todayKey, progress: {}, claimed: [] };
  const claimableCount = dailyChallenges.filter(
    (c) => (dailyState.progress[c.id] || 0) >= c.target && !dailyState.claimed.includes(c.id)
  ).length;

  const activeDiff = DIFFICULTIES.find((d) => d.id === selectedDifficulty) || DIFFICULTIES[1];
  const selectedChar = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
  const startWeapon = WEAPONS[selectedChar.startWeapon];

  const effHp = selectedChar.stats.maxHp + (meta.permUpgrades.vitality || 0) * 15;
  const effDmg = Math.round(selectedChar.stats.damageMult * (1 + (meta.permUpgrades.might || 0) * 0.05) * 100);
  const effSpd = Math.round(selectedChar.stats.speed * (1 + (meta.permUpgrades.agility || 0) * 0.05));
  const effCd = Math.round(selectedChar.stats.cooldownMult * Math.pow(0.96, meta.permUpgrades.haste || 0) * 100);

  return (
    <div className="nf-menu">
      <div className="nf-bg-orb nf-orb-1" />
      <div className="nf-bg-orb nf-orb-2" />

      {/* Top Navigation Bar */}
      <header className="nf-header">
        <div
          className="nf-brand"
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
          <span className="nf-brand-crest">🌙</span>
          <div>
            <h1>NIGHTFALL SURVIVORS</h1>
            <small>CRÔNICAS DA MADRUGADA</small>
          </div>
        </div>

        <nav className="nf-nav">
          <button
            type="button"
            className={`nf-nav-btn ${menuTab === 'play' ? 'active' : ''}`}
            onClick={() => setMenuTab('play')}
          >
            ⚔️ Jogar
          </button>
          <button
            type="button"
            className={`nf-nav-btn ${menuTab === 'shop' ? 'active' : ''}`}
            onClick={() => setMenuTab('shop')}
          >
            🛒 Loja
          </button>
          <button
            type="button"
            className={`nf-nav-btn ${menuTab === 'daily' ? 'active' : ''}`}
            onClick={() => setMenuTab('daily')}
          >
            🎯 Desafios{claimableCount > 0 ? ` (${claimableCount})` : ''}
          </button>
          <button
            type="button"
            className={`nf-nav-btn ${menuTab === 'codex' ? 'active' : ''}`}
            onClick={() => setMenuTab('codex')}
          >
            📜 Grimório
          </button>
          <button
            type="button"
            className={`nf-nav-btn ${menuTab === 'bestiary' ? 'active' : ''}`}
            onClick={() => setMenuTab('bestiary')}
          >
            📖 Bestiário
          </button>
        </nav>

        <div className="nf-header-meta">
          {highScore && highScore.time > 0 && (
            <div className="nf-record-pill" title="Melhor sobrevivência registrada">
              🏆 {formatTime(highScore.time)} • {highScore.kills} 💀
            </div>
          )}
          <div className="nf-gold-pill" title="Ouro acumulado">
            <span>🪙</span>
            <strong>{meta.totalGold}</strong>
          </div>
        </div>
      </header>

      {/* Hidden Dev Mode Bar */}
      {devMode && (
        <div className="nf-dev-strip">
          <span className="dev-tag">🛠️ MODO DESENVOLVEDOR</span>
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

      {/* Main Content Workspace */}
      <main className="nf-main">
        {menuTab === 'play' && (
          <div className="nf-play-stage">
            {/* Wide Hero Altar Showcase */}
            <section
              className="nf-hero-altar"
              style={{ '--hero-color': selectedChar.color } as React.CSSProperties}
            >
              <div className="nf-altar-left">
                <div className="nf-altar-emblem">
                  <GameIcon kind="char" id={selectedChar.id} color={selectedChar.color} size={42} />
                </div>
                <div className="nf-altar-identity">
                  <span className="nf-altar-title">{selectedChar.title}</span>
                  <h2>{selectedChar.name}</h2>
                  <p className="nf-altar-bonus">✨ {selectedChar.bonusText}</p>
                </div>
              </div>

              <div className="nf-altar-right">
                <div className="nf-altar-weapon">
                  <span className="nf-weapon-ico">
                    <GameIcon kind="weapon" id={startWeapon.id} color="#fef3c7" size={24} />
                  </span>
                  <div>
                    <small>ARMA INICIAL</small>
                    <strong>{startWeapon.name}</strong>
                    <p>{startWeapon.description}</p>
                  </div>
                </div>

                <div className="nf-altar-stats">
                  <div className="nf-stat-chip">
                    <span>❤️ Vida</span>
                    <strong>{effHp}</strong>
                  </div>
                  <div className="nf-stat-chip">
                    <span>⚔️ Dano</span>
                    <strong>{effDmg}%</strong>
                  </div>
                  <div className="nf-stat-chip">
                    <span>💨 Vel.</span>
                    <strong>{effSpd}</strong>
                  </div>
                  <div className="nf-stat-chip">
                    <span>⏳ Recarga</span>
                    <strong>{effCd}%</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* Horizontal Hunter Cards */}
            <section className="nf-section">
              <div className="nf-section-head">
                <h3>Selecione seu Caçador</h3>
                <span>{meta.unlockedChars.length}/{CHARACTERS.length} desbloqueados</span>
              </div>
              <div className="nf-hunters-row">
                {CHARACTERS.map((c) => {
                  const w = WEAPONS[c.startWeapon];
                  const isUnlocked = meta.unlockedChars.includes(c.id);
                  const isSelected = c.id === selectedCharId && isUnlocked;
                  const buyCost = c.unlockCost ?? 0;
                  const canBuyChar = !isUnlocked && buyCost > 0 && meta.totalGold >= buyCost;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`nf-hunter-card ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`}
                      style={{ '--hero-color': c.color } as React.CSSProperties}
                      onClick={() => {
                        if (isUnlocked) onSelectChar(c.id);
                        else if (canBuyChar) onBuyCharacter(c.id);
                      }}
                      disabled={!isUnlocked && !canBuyChar}
                    >
                      <div className="nf-hunter-top">
                        <span className="nf-hunter-ico">
                          {isUnlocked ? (
                            <GameIcon kind="char" id={c.id} color={c.color} size={26} />
                          ) : (
                            '🔒'
                          )}
                        </span>
                        {isSelected && <span className="nf-selected-tag">ATIVO</span>}
                      </div>
                      <div className="nf-hunter-name">{c.name}</div>
                      <div className="nf-hunter-sub">{c.title}</div>
                      {isUnlocked ? (
                        <div className="nf-hunter-wpn" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <GameIcon kind="weapon" id={w.id} color="#e2e8f0" size={14} />
                          {w.name}
                        </div>
                      ) : (
                        <div className="nf-hunter-lock">
                          {buyCost > 0 ? `🪙 ${buyCost} • Comprar` : c.unlockHint}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Bottom Launch & Difficulty Dock */}
            <section className="nf-launch-dock">
              <div className="nf-diff-group">
                <div className="nf-diff-header">
                  <span>Modo & Dificuldade</span>
                  <small>
                    {selectedMode === 'timed'
                      ? '⏳ Sobreviva 10:00 até o fim do mundo'
                      : '♾️ Armas, passivos e inimigos evoluem sem limite'}
                  </small>
                </div>
                <div className="nf-mode-row">
                  <button
                    type="button"
                    onClick={() => onSelectMode('timed')}
                    className={`nf-mode-btn ${selectedMode === 'timed' ? 'active' : ''}`}
                  >
                    ⏳ Fase (10 min)
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectMode('infinite')}
                    className={`nf-mode-btn ${selectedMode === 'infinite' ? 'active' : ''}`}
                  >
                    ♾️ Infinito
                  </button>
                </div>
                <div className="nf-diff-cards">
                  {DIFFICULTIES.map((diff) => {
                    const active = diff.id === selectedDifficulty;
                    const goldBonus = Math.round((diff.goldMult - 1) * 100);
                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => onSelectDifficulty(diff.id)}
                        className={`nf-diff-card ${active ? 'active' : ''}`}
                        style={{ '--diff-color': diff.color } as React.CSSProperties}
                      >
                        <span className="nf-diff-ico">{diff.icon}</span>
                        <div>
                          <strong>{diff.name}</strong>
                          <small>{goldBonus > 0 ? `+${goldBonus}% 🪙` : goldBonus < 0 ? `${goldBonus}% 🪙` : 'Padrão'}</small>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="button" className="nf-start-cta" onClick={onStartGame}>
                <span>INICIAR CAÇADA</span>
                <small>
                  {selectedChar.icon} {selectedChar.name} • {activeDiff.icon} {activeDiff.name}
                </small>
              </button>
            </section>
          </div>
        )}

        {menuTab === 'shop' && (
          <div className="nf-full-panel">
            <div className="shop-header-row">
              <div>
                <h2>Loja Vitalícia</h2>
                <p className="shop-subtitle">Melhorias permanentes aplicadas a todos os caçadores em todas as partidas.</p>
              </div>
              <button
                type="button"
                className="btn-refund"
                onClick={onRefundAll}
                disabled={Object.values(meta.permUpgrades).every((v) => !v)}
              >
                ♻️ Reembolsar Tudo
              </button>
            </div>
            <div className="shop-grid">
              {PERM_UPGRADES.map((u) => {
                const lvl = meta.permUpgrades[u.id] || 0;
                const isMax = lvl >= u.maxLevel;
                const cost = getUpgradeCost(u.baseCost, u.costStep, lvl);
                const canBuy = !isMax && meta.totalGold >= cost;
                return (
                  <div key={u.id} className={`shop-card ${isMax ? 'maxed' : ''}`}>
                    <div className="shop-card-top">
                      <div className="shop-icon">{u.icon}</div>
                      <div className="shop-pips">
                        {Array.from({ length: u.maxLevel }).map((_, i) => (
                          <span key={i} className={`shop-pip ${i < lvl ? 'filled' : ''}`} />
                        ))}
                      </div>
                    </div>
                    <div className="shop-name">
                      {u.name} <span className="shop-lvl">({lvl}/{u.maxLevel})</span>
                    </div>
                    <div className="shop-desc">{u.description}</div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                      disabled={!canBuy}
                      onClick={() => onBuyUpgrade(u.id)}
                    >
                      {isMax ? 'NÍVEL MÁXIMO' : `COMPRAR • 🪙 ${cost}`}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="nf-shop-section-title">Caçadores à Venda</div>
            <div className="shop-grid">
              {CHARACTERS.filter((c) => (c.unlockCost ?? 0) > 0).map((c) => {
                const owned = meta.unlockedChars.includes(c.id);
                const cost = c.unlockCost ?? 0;
                const canBuy = !owned && meta.totalGold >= cost;
                return (
                  <div key={c.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                    <div className="shop-card-top">
                      <div className="shop-icon">
                        <GameIcon kind="char" id={c.id} color={c.color} size={28} />
                      </div>
                    </div>
                    <div className="shop-name">{c.name}</div>
                    <div className="shop-desc">
                      {c.title} • {c.bonusText}
                    </div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                      disabled={!canBuy}
                      onClick={() => onBuyCharacter(c.id)}
                    >
                      {owned ? 'DESBLOQUEADO' : `COMPRAR • 🪙 ${cost}`}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="nf-shop-section-title">Armas à Venda</div>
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
                        <div className="shop-icon">
                          <GameIcon kind="weapon" id={w.id} color="#fef3c7" size={28} />
                        </div>
                      </div>
                      <div className="shop-name">{w.name}</div>
                      <div className="shop-desc">
                        {w.description} (Evo: {w.evolution.name})
                      </div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                        disabled={!canBuy}
                        onClick={() => onBuyWeapon(w.id)}
                      >
                        {owned ? 'DESBLOQUEADA' : `COMPRAR • 🪙 ${cost}`}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {menuTab === 'daily' && (
          <div className="nf-full-panel">
            <div className="view-heading">
              <h2>Desafios Diários ({todayKey})</h2>
              <p>Complete missões diárias durante suas caçadas para ganhar ouro extra na loja.</p>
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
                          Progresso: {prog} / {ch.target}
                        </span>
                        <span>Recompensa: 🪙 {ch.rewardGold}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${done && !claimed ? 'can-buy' : ''}`}
                      style={{ width: 'auto', minWidth: 130 }}
                      disabled={!done || claimed}
                      onClick={() => onClaimDaily(ch.id)}
                    >
                      {claimed ? 'RESGATADO ✓' : done ? `RESGATAR 🪙 ${ch.rewardGold}` : 'EM ANDAMENTO'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {menuTab === 'codex' && (
          <div className="nf-full-panel">
            <div className="view-heading">
              <h2>Grimório de Armas & Evoluções</h2>
              <p>Alcance o Nível 8 em uma arma e possua o item passivo correspondente para liberá-la em evolução.</p>
            </div>
            <div className="codex-grid">
              {Object.values(WEAPONS).map((w) => {
                const unlocked = meta.unlockedWeapons.includes(w.id);
                const passive = PASSIVES[w.evolution.passive];
                return (
                  <div key={w.id} className={`codex-item ${!unlocked ? 'locked' : ''}`}>
                    <span className="codex-icon">
                      {unlocked ? <GameIcon kind="weapon" id={w.id} color="#fef3c7" size={28} /> : '🔒'}
                    </span>
                    <div>
                      <div className="codex-name">
                        {w.name} {!unlocked && <small className="codex-locked-tag">(Bloqueada)</small>}
                      </div>
                      <div className="codex-desc">
                        {unlocked ? w.description : `Desbloqueio: ${w.unlockHint}`}
                      </div>
                      <div className="codex-evo" style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                        <GameIcon kind="weapon" id={w.id} color="#fef3c7" size={15} />
                        <span>+</span>
                        <GameIcon kind="passive" id={w.evolution.passive} color="#c4b5fd" size={15} />
                        <span>({passive.name}) →</span>
                        <strong>
                          {w.evolution.icon} {w.evolution.name}
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {menuTab === 'bestiary' && (
          <div className="nf-full-panel">
            <div className="view-heading">
              <h2>Bestiário da Noite</h2>
              <p>
                Atributos base ajustados para a dificuldade atual ({activeDiff.icon} {activeDiff.name}).
              </p>
            </div>
            <div className="bestiary-grid">
              {Object.values(ENEMY_TYPES).map((e) => {
                const effHp = Math.round(e.hp * activeDiff.enemyHpMult);
                const effDmg = Math.round(e.damage * activeDiff.enemyDmgMult);
                const effSpd = Math.round(e.speed * activeDiff.enemySpeedMult);
                return (
                  <div
                    key={e.id}
                    className={`bestiary-card ${e.isBoss ? 'boss' : ''}`}
                    style={{ '--enemy-color': e.color } as React.CSSProperties}
                  >
                    <div className="bestiary-card-head">
                      <div className="bestiary-avatar">{e.icon}</div>
                      <div className="bestiary-title-wrap">
                        <div className="bestiary-name-row">
                          <h3>{e.name}</h3>
                          <span className={`bestiary-badge ${e.isBoss ? 'boss' : ''}`}>
                            {e.isBoss ? 'CHEFE' : e.behavior}
                          </span>
                        </div>
                        <p className="bestiary-desc">{e.description}</p>
                      </div>
                    </div>

                    <div className="bestiary-stats">
                      <div className="bestiary-stat">
                        <span>❤️ Vida</span>
                        <strong>{effHp}</strong>
                      </div>
                      <div className="bestiary-stat">
                        <span>⚔️ Dano</span>
                        <strong>{effDmg}</strong>
                      </div>
                      <div className="bestiary-stat">
                        <span>💨 Vel.</span>
                        <strong>{effSpd}</strong>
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

      {/* Quick Launch Footer when browsing Shop/Codex/Bestiary */}
      {menuTab !== 'play' && (
        <footer className="nf-quick-footer">
          <div className="nf-quick-info">
            <span>
              {selectedChar.icon} <strong>{selectedChar.name}</strong>
            </span>
            <span>•</span>
            <span>
              {activeDiff.icon} {activeDiff.name}
            </span>
          </div>
          <button type="button" className="btn-primary" onClick={onStartGame}>
            ⚔️ INICIAR CAÇADA
          </button>
        </footer>
      )}
    </div>
  );
}
