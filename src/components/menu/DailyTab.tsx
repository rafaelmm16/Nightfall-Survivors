'use client';

import React from 'react';
import { Check, Download, Upload } from 'lucide-react';
import { ACHIEVEMENTS, DailyChallengeDef } from '@/game/data';
import { DailyProgress, getAchievementValue, MetaProgress } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { ChallengeKindIcon } from '../UiGlyph';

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
          <h2>Missões Diárias ({todayKey})</h2>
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
                  <ChallengeKindIcon kind={ch.kind} size={15} />
                  <span>{ch.title}</span>
                </div>
                <div className="nf-daily-bar">
                  <div className="nf-daily-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="nf-daily-meta">
                  <span>
                    Progresso: <strong>{prog} / {ch.target}</strong>
                  </span>
                  <span className="mm-gold-text">+{ch.rewardGold} Ouro</span>
                </div>
              </div>
              <button
                type="button"
                className={`shop-buy-btn ${done && !claimed ? 'can-buy' : ''}`}
                style={{ width: 'auto', minWidth: 148 }}
                disabled={!done || claimed}
                onClick={() => onClaimDaily(ch.id)}
              >
                {claimed ? (
                  <>
                    <Check size={12} /> RESGATADO
                  </>
                ) : done ? (
                  <>
                    RESGATAR <GameIcon kind="pickup" id="gold" size={12} /> {ch.rewardGold}
                  </>
                ) : (
                  'EM PROGRESSO'
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mm-panel-header" style={{ marginTop: 22 }}>
        <div>
          <h2>Conquistas Permanentes</h2>
          <p>Objetivos acumulados ao longo de todas as suas caçadas.</p>
        </div>
      </div>

      <div className="nf-daily-list">
        {ACHIEVEMENTS.map((ach) => {
          const rawVal = getAchievementValue(ach, meta);
          const prog = Math.min(ach.target, Math.floor(rawVal));
          const done = prog >= ach.target;
          const claimed = (meta.achievements?.claimed ?? []).includes(ach.id);
          const pct = Math.min(100, (prog / ach.target) * 100);
          return (
            <div key={ach.id} className={`nf-daily-card ${done ? 'done' : ''}`}>
              <div className="nf-daily-info">
                <div className="nf-daily-title">
                  <ChallengeKindIcon kind={ach.kind} size={15} />
                  <span>{ach.title}</span>
                </div>
                <div className="nf-daily-bar">
                  <div className="nf-daily-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="nf-daily-meta">
                  <span>
                    Progresso: <strong>{prog} / {ach.target}</strong>
                  </span>
                  <span className="mm-gold-text">+{ach.rewardGold} Ouro</span>
                </div>
              </div>
              <button
                type="button"
                className={`shop-buy-btn ${done && !claimed ? 'can-buy' : ''}`}
                style={{ width: 'auto', minWidth: 148 }}
                disabled={!done || claimed}
                onClick={() => onClaimAchievement(ach.id)}
              >
                {claimed ? (
                  <>
                    <Check size={12} /> CONCLUÍDA
                  </>
                ) : done ? (
                  <>
                    RESGATAR <GameIcon kind="pickup" id="gold" size={12} /> {ach.rewardGold}
                  </>
                ) : (
                  'BLOQUEADA'
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="daily-footer-bar">
        <div className="daily-footer-actions">
          <button type="button" className="btn-secondary" onClick={onExportSave}>
            <Download size={13} /> Exportar Save
          </button>
          <button type="button" className="btn-secondary" onClick={onImportSave}>
            <Upload size={13} /> Importar Save
          </button>
        </div>
        <p className="daily-credit">Ícones de sprite: Game-Icons.net (CC BY 3.0)</p>
      </div>
    </div>
  );
}
