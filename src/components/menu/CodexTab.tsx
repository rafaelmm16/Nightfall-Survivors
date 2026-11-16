'use client';

import React from 'react';
import { PASSIVES, WEAPONS } from '@/game/data';
import { MetaProgress } from '@/game/types';
import { GameIcon } from '../GameIcon';

export function CodexTab({ meta }: { meta: MetaProgress }) {
  return (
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
  );
}
