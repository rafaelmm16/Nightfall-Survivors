'use client';

import React from 'react';
import { ACHIEVEMENTS, DailyChallengeDef } from '@/game/data';
import { DailyProgress, MetaProgress } from '@/game/types';

interface DailyTabProps {
  todayKey: string;
  dailyChallenges: DailyChallengeDef[];
  dailyState: DailyProgress;
  meta: MetaProgress;
  onClaimDaily: (id: string) => void;
  onClaimAchievement: (id: string) => void;
  onExportSave: () => void;
  onImportSave: () => void;
}

export function DailyTab({
  todayKey,
  dailyChallenges,
  dailyState,
  meta,
  onClaimDaily,
  onClaimAchievement,
  onExportSave,
  onImportSave,
}: DailyTabProps) {
  return (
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
  );
}
