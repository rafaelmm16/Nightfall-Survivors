'use client';

import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { PASSIVES, WEAPONS } from '@/game/data';
import { MetaProgress } from '@/game/types';
import { SECRET_FUSION_RECIPES } from '@/game/upgradePool';
import { GameIcon } from '../GameIcon';

export function CodexTab({ meta }: { meta: MetaProgress }) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const baseWeapons = Object.values(WEAPONS).filter((w) => !w.fusionOnly);
  const filteredWeapons = baseWeapons.filter((w) => {
    const unlocked = meta.unlockedWeapons.includes(w.id);
    if (filter === 'unlocked') return unlocked;
    if (filter === 'locked') return !unlocked;
    return true;
  });

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Grimório de Armas & Evoluções</h2>
          <p>
            Suba uma arma ao <strong>Nível 8</strong> com a <strong>Relíquia Passiva</strong> correspondente para despertar sua evolução.
          </p>
        </div>
        <div className="mm-filter-bar">
          <button
            type="button"
            className={`mm-filter-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todas ({baseWeapons.length})
          </button>
          <button
            type="button"
            className={`mm-filter-pill ${filter === 'unlocked' ? 'active' : ''}`}
            onClick={() => setFilter('unlocked')}
          >
            Desbloqueadas
          </button>
          <button
            type="button"
            className={`mm-filter-pill ${filter === 'locked' ? 'active' : ''}`}
            onClick={() => setFilter('locked')}
          >
            Bloqueadas
          </button>
        </div>
      </div>

      <div className="codex-grid">
        {filteredWeapons.map((w) => {
          const unlocked = meta.unlockedWeapons.includes(w.id);
          const passive = PASSIVES[w.evolution.passive];
          return (
            <div key={w.id} className={`codex-item ${!unlocked ? 'locked' : ''}`}>
              <div className="mm-shop-icon-box">
                {unlocked ? <GameIcon kind="weapon" id={w.id} size={30} /> : <Lock size={18} />}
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
                  <GameIcon kind="weapon" id={w.id} size={14} />
                  <span>Nv 8 +</span>
                  <GameIcon kind="passive" id={w.evolution.passive} size={14} />
                  <span>{passive.name} →</span>
                  <GameIcon kind="weapon" id={w.id} evolved size={16} />
                  <strong>{w.evolution.name}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mm-fusion-section">
        <div className="mm-fusion-header">
          <h3>Fusões Secretas</h3>
          <p>
            Combine duas armas já <strong>evoluídas</strong> durante a partida para fundi-las e liberar 1 slot de arma.
          </p>
        </div>
        <div className="codex-grid">
          {SECRET_FUSION_RECIPES.map(({ id, ingredients }) => {
            const w = WEAPONS[id];
            const wA = WEAPONS[ingredients[0]];
            const wB = WEAPONS[ingredients[1]];
            return (
              <div key={id} className="codex-item codex-fusion-item">
                <div className="mm-shop-icon-box">
                  <GameIcon kind="weapon" id={w.id} size={30} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="codex-name">
                    {w.name} <small className="codex-fusion-tag">Fusão</small>
                  </div>
                  <div className="codex-desc">{w.description}</div>
                  <div className="codex-evo">
                    <GameIcon kind="weapon" id={wA.id} evolved size={15} />
                    <span>{wA.evolution.name} +</span>
                    <GameIcon kind="weapon" id={wB.id} evolved size={15} />
                    <span>{wB.evolution.name}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
