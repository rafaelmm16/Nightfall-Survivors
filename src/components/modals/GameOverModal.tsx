'use client';

import React from 'react';
import { Award, Flame, Hourglass, Skull, Zap } from 'lucide-react';
import { DIFFICULTIES, WEAPONS } from '@/game/data';
import { formatTime, HudSnapshot, RunHistoryEntry } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { DifficultyIcon } from '../UiGlyph';

export function GameOverModal({
  hud,
  history = [],
  onRetry,
  onMenu,
}: {
  hud: HudSnapshot;
  history?: RunHistoryEntry[];
  onRetry: () => void;
  onMenu: () => void;
}) {
  const sorted = [...hud.weapons].sort((a, b) => b.damageDealt - a.damageDealt);
  const maxDmg = Math.max(1, sorted[0]?.damageDealt ?? 1);
  const totalDmg = Math.max(1, sorted.reduce((acc, w) => acc + w.damageDealt, 0));
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];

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
  if (hud.kills >= 250) medals.push({ icon: <Skull size={12} />, label: 'Exterminador' });
  if ((hud.maxCombo ?? hud.combo ?? 0) >= 100) medals.push({ icon: <Flame size={12} />, label: 'Mestre do Combo' });
  if (hud.weapons.some((w) => w.evolved)) medals.push({ icon: <Zap size={12} />, label: 'Arsenal Evoluído' });
  if ((hud.curses?.length ?? 0) > 0) medals.push({ icon: <Award size={12} />, label: 'Sob Maldição' });
  if (hud.elapsed >= 300) medals.push({ icon: <Hourglass size={12} />, label: 'Veterano da Noite' });

  return (
    <div className="overlay">
      <div className="panel gameover-panel">
        <div className="levelup-tag">
          <span>{hud.worldDestroyed ? 'VITÓRIA NO ECLIPSE' : 'CAÍDO NA ESCURIDÃO'}</span>
          <span>·</span>
          <DifficultyIcon id={diff.id} size={12} />
          <span>{diff.name.toUpperCase()}</span>
        </div>

        <h2 className={`gameover-title ${hud.worldDestroyed ? 'victory' : ''}`}>
          {hud.worldDestroyed ? 'SOBREVIVÊNCIA COMPLETA' : 'FIM DE JOGO'}
        </h2>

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
            <strong>{hud.kills}</strong>
          </div>
          <div className="summary-box">
            <span>Ouro Ganho</span>
            <strong>
              <GameIcon kind="pickup" id="gold" size={14} />+{hud.gold}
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
            <h3>Dano por Arma</h3>
            <span className="damage-breakdown-total">
              Total: <strong>{totalDmg.toLocaleString('pt-BR')}</strong> (
              {Math.round(totalDmg / Math.max(1, hud.elapsed))} DPS)
            </span>
          </div>
          {sorted.map((w, idx) => {
            const def = WEAPONS[w.id];
            const isMvp = idx === 0 && w.damageDealt > 0;
            const sharePct = Math.round((w.damageDealt / totalDmg) * 100);
            const dps = Math.round(w.damageDealt / Math.max(1, hud.elapsed));
            return (
              <div key={w.id} className="dmg-item">
                <div className="dmg-row">
                  <span className="dmg-weapon-label">
                    <GameIcon kind="weapon" id={w.id} evolved={w.evolved} size={16} />
                    {w.evolved
                      ? `${def.evolution.name} ★${w.level > def.maxLevel ? ` +${w.level - def.maxLevel}` : ''}`
                      : `${def.name} (Nv ${w.level})`}
                    {isMvp && <span className="dmg-mvp-tag">MVP</span>}
                  </span>
                  <strong className="dmg-value">
                    {w.damageDealt.toLocaleString('pt-BR')} ({sharePct}% · {dps} DPS)
                  </strong>
                </div>
                <div className="dmg-bar-bg">
                  <div
                    className={`dmg-bar-fill ${isMvp ? 'mvp' : ''}`}
                    style={{ width: `${Math.round((w.damageDealt / maxDmg) * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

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

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onRetry}>
            Jogar Novamente
          </button>
          <button type="button" className="btn-secondary" onClick={onMenu}>
            Menu Principal
          </button>
        </div>
      </div>
    </div>
  );
}
