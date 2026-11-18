'use client';

import React from 'react';
import { ChestReward } from '@/game/types';
import { GameIcon } from '../GameIcon';

export function ChestModal({
  reward,
  onCollect,
  onSkip,
}: {
  reward: ChestReward;
  onCollect: () => void;
  onSkip: () => void;
}) {
  const tagText =
    reward.tier === 5
      ? '🌟 BAÚ MÍTICO • 5 POWER-UPS!'
      : reward.tier === 3
        ? '✨ BAÚ RARO • 3 POWER-UPS!'
        : reward.isEvolution
          ? '🌟 EVOLUÇÃO LENDÁRIA!'
          : '🧰 BAÚ DE TESOURO!';

  return (
    <div className="overlay">
      <div className={`panel chest-panel ${reward.isEvolution || reward.tier === 5 ? 'evolution' : ''}`}>
        <div className="chest-sparkles" aria-hidden="true">
          <span>✦</span>
          <span>✧</span>
          <span>✦</span>
          <span>✧</span>
        </div>
        <div className="chest-tag">{tagText}</div>
        <div className="chest-emblem">
          <div className="chest-glow-ring" />
          <span className="chest-main-icon">
            {reward.items[0]?.itemId ? (
              <GameIcon
                kind={reward.items[0].kind === 'passive' ? 'passive' : 'weapon'}
                id={reward.items[0].itemId}
                size={56}
              />
            ) : (
              <GameIcon kind="pickup" id="gold" size={52} />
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
                      color={item.isEvolution ? '#fde047' : item.kind === 'passive' ? '#c4b5fd' : '#fef3c7'}
                      size={22}
                    />
                  ) : (
                    item.icon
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
          <div className="chest-bonus-pill">🪙 +{reward.gold} Ouro</div>
          <div className="chest-bonus-pill heal">❤️ +{reward.heal} Vida</div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onCollect}>
            COLETAR TESOURO
          </button>
          <button type="button" className="btn-secondary" onClick={onSkip}>
            PULAR BAÚ
          </button>
        </div>
      </div>
    </div>
  );
}
