'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { ChestReward } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { MotionModalShell } from './MotionModalShell';

export function ChestModal({
  reward,
  onCollect,
  onSkip,
}: {
  reward: ChestReward;
  onCollect: () => void;
  onSkip: () => void;
}) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onCollect();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCollect, onSkip]);

  const tagText =
    reward.tier === 5
      ? 'BAÚ MÍTICO · 5 RECOMPENSAS'
      : reward.tier === 3
        ? 'BAÚ RARO · 3 RECOMPENSAS'
        : reward.isEvolution
          ? 'EVOLUÇÃO DESPERTADA'
          : 'BAÚ DE TESOURO';

  return (
    <MotionModalShell
      panelClass={`panel chest-panel ${reward.isEvolution || reward.tier === 5 ? 'evolution' : ''}`}
    >
        <div className="chest-tag">{tagText}</div>

        <div className="chest-emblem">
          <span className="chest-main-icon">
            {reward.items[0]?.itemId ? (
              <GameIcon
                kind={reward.items[0].kind === 'passive' ? 'passive' : 'weapon'}
                id={reward.items[0].itemId}
                evolved={reward.items[0].isEvolution}
                size={52}
              />
            ) : (
              <GameIcon kind="pickup" id="gold" size={48} />
            )}
          </span>
        </div>

        <div className="chest-reward-box">
          <h2>{reward.title}</h2>
          <p>{reward.subtitle}</p>
        </div>

        {reward.items.length > 1 && (
          <div className="chest-multi-list">
            {reward.items.map((item, idx) => (
              <div key={idx} className={`chest-multi-item ${item.isEvolution ? 'evo' : ''}`}>
                <span className="chest-multi-ico">
                  {item.itemId ? (
                    <GameIcon
                      kind={item.kind === 'passive' ? 'passive' : 'weapon'}
                      id={item.itemId}
                      evolved={item.isEvolution}
                      size={22}
                    />
                  ) : (
                    <GameIcon kind="pickup" id="gold" size={20} />
                  )}
                </span>
                <div className="chest-multi-text">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="chest-bonuses">
          <div className="chest-bonus-pill">
            <GameIcon kind="pickup" id="gold" size={14} />+{reward.gold} Ouro
          </div>
          <div className="chest-bonus-pill heal">
            <Heart size={13} fill="currentColor" />+{reward.heal} Vida
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onCollect}>
            Coletar Tesouro
          </button>
          <button type="button" className="btn-secondary" onClick={onSkip}>
            Pular
          </button>
        </div>
    </MotionModalShell>
  );
}
