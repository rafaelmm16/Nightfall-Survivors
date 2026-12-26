'use client';

import React, { useMemo } from 'react';
import { Award, Check, Crown, Flame, Heart, Hourglass, PlayCircle, ShoppingBag, Skull, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { ACHIEVEMENTS, CHARACTERS, DIFFICULTIES, MAPS, PASSIVES, PERM_UPGRADES, WEAPONS } from '@/game/data';
import {
  formatMissionValue,
  formatTime,
  getAchievementValue,
  getUpgradeCost,
  HighScore,
  HudSnapshot,
  MetaProgress,
  RunHistoryEntry,
} from '@/game/types';
import { GameIcon } from '../GameIcon';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { DifficultyIcon } from '../UiGlyph';
import { MotionModalShell } from './MotionModalShell';

function computeRunRank(hud: HudSnapshot): { grade: string; color: string; label: string } {
  let score = 0;
  if (hud.worldDestroyed) score += 45;
  score += Math.min(25, Math.floor(hud.kills / 25));
  score += Math.min(20, Math.floor(hud.elapsed / 30));
  score += Math.min(15, Math.floor((hud.maxCombo ?? hud.combo ?? 0) / 20));
  score += hud.weapons.filter((w) => w.evolved).length * 4;
  score += (hud.curses?.length ?? 0) * 8;
  if (hud.difficulty === 'nightmare') score += 14;
  else if (hud.difficulty === 'hard') score += 8;

  if (score >= 95) return { grade: 'S+', color: '#fde047', label: 'Lendário' };
  if (score >= 75) return { grade: 'S', color: '#f59e0b', label: 'Supremo' };
  if (score >= 55) return { grade: 'A', color: '#c084fc', label: 'Vitorioso' };
  if (score >= 35) return { grade: 'B', color: '#38bdf8', label: 'Valoroso' };
  return { grade: 'C', color: '#94a3b8', label: 'Sobrevivente' };
}

export function GameOverModal({
  hud,
  history = [],
  meta,
  highScore,
  canAdRevive = false,
  canAdDoubleGold = false,
  adDoubleGoldClaimed = false,
  adBusy = false,
  onAdRevive,
  onAdDoubleGold,
  onRetry,
  onMenu,
  onOpenShop,
}: {
  hud: HudSnapshot;
  history?: RunHistoryEntry[];
  meta?: MetaProgress;
  highScore?: HighScore | null;
  canAdRevive?: boolean;
  canAdDoubleGold?: boolean;
  adDoubleGoldClaimed?: boolean;
  adBusy?: boolean;
  onAdRevive?: () => void;
  onAdDoubleGold?: () => void;
  onRetry: () => void;
  onMenu: () => void;
  onOpenShop?: () => void;
}) {
  const sorted = [...hud.weapons].sort((a, b) => b.damageDealt - a.damageDealt);
  const maxDmg = Math.max(1, sorted[0]?.damageDealt ?? 1);
  const totalDmg = Math.max(1, sorted.reduce((acc, w) => acc + w.damageDealt, 0));
  const avgDps = Math.round(totalDmg / Math.max(1, hud.elapsed));
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];
  const mapDef = MAPS.find((m) => m.id === hud.mapId) || MAPS[0];
  const charDef = CHARACTERS.find((c) => c.name === hud.charName) || CHARACTERS[0];
  const rank = computeRunRank(hud);
  const maxCombo = hud.maxCombo ?? hud.combo ?? 0;
  const isNewRecord = Boolean(
    highScore &&
      hud.elapsed > 15 &&
      Math.floor(hud.elapsed) >= Math.floor(highScore.time) &&
      (history.length <= 1 || hud.elapsed >= (history[1]?.elapsed ?? 0))
  );

  // "Almost There" retention hooks: top 2 closest unclaimed achievements + affordable shop upgrade
  const almostThere = useMemo(() => {
    if (!meta) return { goals: [], affordableUpgrade: null as { name: string; cost: number } | null };
    const claimed = meta.achievements?.claimed ?? [];
    const goals = ACHIEVEMENTS.filter((a) => !claimed.includes(a.id))
      .map((ach) => {
        const val = Math.floor(getAchievementValue(ach, meta));
        const pct = Math.min(100, Math.round((val / ach.target) * 100));
        const remaining = Math.max(0, ach.target - val);
        return { ach, val, pct, remaining };
      })
      .filter((g) => g.pct >= 35)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 2);

    let affordableUpgrade: { name: string; cost: number } | null = null;
    for (const up of PERM_UPGRADES) {
      const lvl = meta.permUpgrades[up.id] || 0;
      if (lvl >= up.maxLevel) continue;
      const cost = getUpgradeCost(up.baseCost, up.costStep, lvl);
      if (meta.totalGold >= cost) {
        if (!affordableUpgrade || cost < affordableUpgrade.cost) {
          affordableUpgrade = { name: up.name, cost };
        }
      }
    }
    return { goals, affordableUpgrade };
  }, [meta]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'Enter' || k === 'r') {
        e.preventDefault();
        onRetry();
      } else if (e.key === 'Escape' || k === 'm') {
        e.preventDefault();
        onMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onMenu, onRetry]);

  const medals: Array<{ icon: React.ReactNode; label: string }> = [];
  if (hud.worldDestroyed) medals.push({ icon: <Crown size={12} />, label: 'Lorde do Eclipse' });
  if (hud.weapons.some((w) => WEAPONS[w.id]?.fusionOnly)) {
    medals.push({ icon: <Sparkles size={12} />, label: 'Fusão Mítica' });
  }
  if (hud.kills >= 250) medals.push({ icon: <Skull size={12} />, label: 'Exterminador' });
  if (maxCombo >= 100) medals.push({ icon: <Flame size={12} />, label: 'Mestre do Combo' });
  if (hud.weapons.some((w) => w.evolved)) medals.push({ icon: <Zap size={12} />, label: 'Arsenal Evoluído' });
  if ((hud.curses?.length ?? 0) > 0) medals.push({ icon: <Award size={12} />, label: 'Sob Maldição' });
  if (hud.elapsed >= 300) medals.push({ icon: <Hourglass size={12} />, label: 'Veterano da Noite' });
  if (hud.level >= 25) medals.push({ icon: <Trophy size={12} />, label: 'Ascensão Nv.25+' });

  return (
    <MotionModalShell panelClass="panel gameover-panel">
        <div className="levelup-tag">
          <span>{hud.worldDestroyed ? 'VITÓRIA NO ECLIPSE' : 'CAÍDO NA ESCURIDÃO'}</span>
          {isNewRecord && <span className="gameover-record-badge">★ NOVO RECORDE</span>}
          <span>·</span>
          <DifficultyIcon id={diff.id} size={12} />
          <span>{diff.name.toUpperCase()}</span>
          <span>·</span>
          <span>{mapDef.name.toUpperCase()}</span>
        </div>

        <div className={`gameover-hero-banner ${hud.worldDestroyed ? 'victory' : ''}`}>
          <div className="gameover-hero-left">
            <div
              className="gameover-hero-avatar"
              style={{ borderColor: `${charDef.color}99` }}
            >
              <GameIcon kind="char" id={charDef.id} size={34} />
            </div>
            <div className="gameover-hero-copy">
              <h2 className={`gameover-title ${hud.worldDestroyed ? 'victory' : ''}`}>
                {hud.worldDestroyed ? 'SOBREVIVÊNCIA COMPLETA' : 'FIM DE JOGO'}
              </h2>
              <div className="gameover-hero-meta">
                <span>{charDef.name}</span>
                <span className="gameover-meta-dot">·</span>
                <span>{charDef.title}</span>
                <span className="gameover-meta-dot">·</span>
                <span className="gameover-hero-dps">
                  DPS Médio:{' '}
                  <strong>
                    <AnimatedNumber value={avgDps} />
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div
            className="gameover-rank-crest"
            style={{ '--rank-color': rank.color } as React.CSSProperties}
            title={`Classificação da Caçada: ${rank.label}`}
          >
            <div className="gameover-rank-grade">{rank.grade}</div>
            <div className="gameover-rank-label">{rank.label}</div>
          </div>
        </div>

        <div className="summary-grid">
          <div className="summary-box">
            <span>Tempo</span>
            <strong>{formatTime(hud.elapsed)}</strong>
          </div>
          <div className="summary-box">
            <span>Nível</span>
            <strong>{hud.level}</strong>
          </div>
          <div className="summary-box">
            <span>Abates</span>
            <strong>
              <AnimatedNumber value={hud.kills} />
            </strong>
          </div>
          <div className="summary-box">
            <span>Combo Máx</span>
            <strong>
              <AnimatedNumber value={maxCombo} suffix="x" />
            </strong>
          </div>
          <div className="summary-box">
            <span>Ouro Ganho</span>
            <strong>
              <GameIcon kind="pickup" id="gold" size={14} />
              <AnimatedNumber value={hud.gold} prefix="+" />
            </strong>
          </div>
        </div>

        {medals.length > 0 && (
          <div className="gameover-medals">
            {medals.map((m) => (
              <span key={m.label} className="gameover-medal">
                {m.icon}
                {m.label}
              </span>
            ))}
          </div>
        )}

        <div className="damage-breakdown">
          <div className="damage-breakdown-head">
            <h3>Dano &amp; DPS por Arma</h3>
            <span className="damage-breakdown-total">
              Total: <strong>{totalDmg.toLocaleString('pt-BR')}</strong> ·{' '}
              <span className="damage-breakdown-dps">{avgDps.toLocaleString('pt-BR')} DPS</span>
            </span>
          </div>
          {sorted.map((w, idx) => {
            const def = WEAPONS[w.id];
            const isMvp = idx === 0 && w.damageDealt > 0;
            const isFusion = Boolean(def?.fusionOnly);
            const sharePct = Math.round((w.damageDealt / totalDmg) * 100);
            const relPct = w.damageDealt > 0 ? Math.max(4, Math.round((w.damageDealt / maxDmg) * 100)) : 0;
            const dps = Math.round(w.damageDealt / Math.max(1, hud.elapsed));
            const barTone = isMvp ? 'mvp' : isFusion ? 'fusion' : w.evolved ? 'evolved' : '';
            return (
              <div key={w.id} className={`dmg-item ${isMvp ? 'is-mvp' : ''}`}>
                <div className="dmg-row">
                  <span className="dmg-weapon-label">
                    <span className="dmg-rank-num">#{idx + 1}</span>
                    <GameIcon kind="weapon" id={w.id} evolved={w.evolved} size={17} />
                    <span className="dmg-weapon-name">
                      {w.evolved
                        ? `${def.evolution.name} ★${w.level > def.maxLevel ? ` +${w.level - def.maxLevel}` : ''}`
                        : `${def.name} (Nv ${w.level})`}
                    </span>
                    {isMvp && <span className="dmg-mvp-tag">MVP</span>}
                  </span>
                  <div className="dmg-metrics">
                    <span className="dmg-dps-badge">{dps.toLocaleString('pt-BR')} DPS</span>
                    <span className="dmg-share-pill">{sharePct}%</span>
                    <strong className="dmg-value">{w.damageDealt.toLocaleString('pt-BR')}</strong>
                  </div>
                </div>
                <div className="dmg-bar-bg">
                  <div
                    className={`dmg-bar-fill ${barTone}`}
                    style={{ width: `${relPct}%` }}
                  />
                </div>
              </div>
            );
          })}

          {hud.passives.length > 0 && (
            <div className="gameover-passives-row">
              {hud.passives.map((ps) => (
                <span key={ps.id} className="gameover-passive-chip">
                  <GameIcon kind="passive" id={ps.id} size={13} />
                  <span>{PASSIVES[ps.id].name}</span>
                  <strong>Nv.{ps.level}</strong>
                </span>
              ))}
            </div>
          )}
        </div>

        {(almostThere.goals.length > 0 || almostThere.affordableUpgrade) && (
          <div className="gameover-almost-card">
            <div className="gameover-almost-head">
              <Target size={13} />
              <span>Quase Lá — Próxima Recompensa</span>
            </div>
            {almostThere.goals.map(({ ach, pct, remaining }) => (
              <div key={ach.id} className="gameover-almost-row">
                <div className="gameover-almost-top">
                  <strong>{ach.title}</strong>
                  <span>
                    {remaining === 0
                      ? `PRONTO! +${ach.rewardGold} 🪙`
                      : `Falta ${formatMissionValue(ach.kind, remaining)} (${pct}%)`}
                  </span>
                </div>
                <div className="gameover-almost-bar">
                  <div className="gameover-almost-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
            {almostThere.affordableUpgrade && (
              <div className="gameover-shop-nudge">
                <span>
                  <ShoppingBag size={13} />
                  Você já tem ouro para melhorar <strong>{almostThere.affordableUpgrade.name}</strong> ({almostThere.affordableUpgrade.cost} 🪙)!
                </span>
                {onOpenShop && (
                  <button type="button" className="gameover-shop-btn" onClick={onOpenShop}>
                    Ir para Loja
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {history.length > 0 && (
          <div className="gameover-history">
            <div className="gameover-history-title">Últimas Caçadas</div>
            {history.slice(0, 3).map((h, i) => (
              <div key={i} className="gameover-history-row">
                <span>
                  {h.charName} · {h.mapName.split(' ')[0]}
                </span>
                <span>
                  {formatTime(h.elapsed)} · {h.kills} abates · Nv {h.level}
                </span>
              </div>
            ))}
          </div>
        )}

        {(canAdRevive || canAdDoubleGold || adDoubleGoldClaimed) && (
          <div className="ad-reward-strip">
            {canAdRevive && onAdRevive && (
              <button
                type="button"
                className="ad-reward-btn revive"
                disabled={adBusy}
                onClick={onAdRevive}
              >
                <Heart size={15} fill="currentColor" />
                <span>{adBusy ? 'Carregando vídeo...' : 'Reviver na Partida (Vídeo)'}</span>
                <PlayCircle size={15} />
              </button>
            )}
            {(canAdDoubleGold || adDoubleGoldClaimed) && onAdDoubleGold && hud.gold > 0 && (
              <button
                type="button"
                className={`ad-reward-btn gold ${adDoubleGoldClaimed ? 'claimed' : ''}`}
                disabled={adBusy || adDoubleGoldClaimed}
                onClick={onAdDoubleGold}
              >
                {adDoubleGoldClaimed ? (
                  <>
                    <Check size={15} />
                    <span>Ouro Dobrado (+{hud.gold} 🪙)</span>
                  </>
                ) : (
                  <>
                    <GameIcon kind="pickup" id="gold" size={15} />
                    <span>{adBusy ? 'Carregando vídeo...' : `Dobrar Ouro (+${hud.gold} 🪙)`}</span>
                    <PlayCircle size={15} />
                  </>
                )}
              </button>
            )}
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onRetry}>
            Jogar Novamente <kbd style={{ marginLeft: 6, fontSize: 11, opacity: 0.8 }}>Enter</kbd>
          </button>
          <button type="button" className="btn-secondary" onClick={onMenu}>
            Menu Principal <kbd style={{ marginLeft: 6, fontSize: 11, opacity: 0.8 }}>ESC</kbd>
          </button>
        </div>
    </MotionModalShell>
  );
}
