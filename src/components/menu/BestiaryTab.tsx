'use client';

import React from 'react';
import { DifficultyDef, ENEMY_TYPES } from '@/game/data';
import { GameIcon } from '../GameIcon';

export function BestiaryTab({ activeDiff }: { activeDiff: DifficultyDef }) {
  return (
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
  );
}
