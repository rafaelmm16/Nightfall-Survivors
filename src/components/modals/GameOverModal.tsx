'use client';

import React from 'react';
import { DIFFICULTIES, WEAPONS } from '@/game/data';
import { formatTime, HudSnapshot, RunHistoryEntry } from '@/game/types';
import { GameIcon } from '../GameIcon';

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
  const medals: Array<{ icon: string; label: string }> = [];
  if (hud.kills >= 250) medals.push({ icon: '💀', label: 'Exterminador' });
  if ((hud.combo ?? 0) >= 100) medals.push({ icon: '🔥', label: 'Mestre do Combo' });
  if (hud.weapons.some((w) => w.evolved)) medals.push({ icon: '⚡', label: 'Arsenal Evoluído' });
  if ((hud.curses?.length ?? 0) > 0) medals.push({ icon: '☠️', label: 'Desafiante Amaldiçoado' });
  if (hud.elapsed >= 300) medals.push({ icon: '⏳', label: 'Veterano da Noite' });

  return (
    <div className="overlay">
      <div className="panel gameover-panel">
        <div className="levelup-tag">
          {hud.worldDestroyed ? '🌑 O MUNDO FOI DESTRUÍDO' : 'VOCÊ CAIU NA ESCURIDÃO'} • {diff.icon}{' '}
          {diff.name.toUpperCase()}
        </div>
        <h2 className="gameover-title" style={hud.worldDestroyed ? { color: '#fde68a' } : undefined}>
          {hud.worldDestroyed ? 'SOBREVIVÊNCIA COMPLETA!' : 'FIM DE JOGO'}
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
            <strong>🪙 +{hud.gold}</strong>
          </div>
        </div>
        {medals.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 10 }}>
            {medals.map((m) => (
              <span
                key={m.label}
                style={{
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'rgba(251, 191, 36, 0.14)',
                  border: '1px solid rgba(251, 191, 36, 0.45)',
                  color: '#fde68a',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {m.icon} {m.label}
              </span>
            ))}
          </div>
        )}
        <div className="damage-breakdown">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h3 style={{ margin: 0 }}>Relatório de Dano por Arma</h3>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>
              Total: <strong style={{ color: '#e2e8f0' }}>{totalDmg.toLocaleString('pt-BR')}</strong> (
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
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <GameIcon kind="weapon" id={w.id} color={w.evolved ? '#fde047' : '#e2e8f0'} size={16} />
                    {w.evolved ? `${def.evolution.name} (★)` : `${def.name} (Nv ${w.level})`}
                    {isMvp && (
                      <span
                        style={{
                          padding: '1px 6px',
                          borderRadius: 999,
                          background: 'rgba(251, 191, 36, 0.2)',
                          border: '1px solid rgba(251, 191, 36, 0.5)',
                          color: '#fde047',
                          fontSize: 10,
                          fontWeight: 800,
                        }}
                      >
                        👑 MVP
                      </span>
                    )}
                  </span>
                  <strong>
                    {w.damageDealt.toLocaleString('pt-BR')} ({sharePct}% • {dps} DPS)
                  </strong>
                </div>
                <div className="dmg-bar-bg">
                  <div
                    className="dmg-bar-fill"
                    style={{
                      width: `${Math.round((w.damageDealt / maxDmg) * 100)}%`,
                      background: isMvp ? 'linear-gradient(90deg, #f59e0b, #fde047)' : undefined,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        {history.length > 0 && (
          <div style={{ marginTop: 10, textAlign: 'left', fontSize: 11, color: '#94a3b8' }}>
            <div style={{ fontWeight: 800, color: '#cbd5e1', marginBottom: 4 }}>Últimas Caçadas</div>
            {history.slice(0, 3).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span>
                  {h.charName} • {h.mapName.split(' ')[0]}
                </span>
                <span>
                  {formatTime(h.elapsed)} • {h.kills}💀 • Nv {h.level}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onRetry}>
            JOGAR NOVAMENTE
          </button>
          <button type="button" className="btn-secondary" onClick={onMenu}>
            MENU PRINCIPAL
          </button>
        </div>
      </div>
    </div>
  );
}
