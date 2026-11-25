'use client';

import React, { useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { PASSIVES, WEAPONS } from '@/game/data';
import { MetaProgress } from '@/game/types';
import { SECRET_FUSION_RECIPES } from '@/game/upgradePool';
import { GameIcon } from '../GameIcon';

export function CodexTab({ meta }: { meta: MetaProgress }) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked' | 'fusions'>('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const baseWeapons = Object.values(WEAPONS).filter((w) => !w.fusionOnly);
  const filteredWeapons =
    filter === 'fusions'
      ? []
      : baseWeapons.filter((w) => {
          const unlocked = meta.unlockedWeapons.includes(w.id);
          if (filter === 'unlocked' && !unlocked) return false;
          if (filter === 'locked' && unlocked) return false;
          if (q) {
            const passive = PASSIVES[w.evolution.passive];
            const hay = `${w.name} ${w.description} ${w.evolution.name} ${passive.name}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

  const filteredFusions = SECRET_FUSION_RECIPES.filter(({ id, ingredients }) => {
    if (!q) return true;
    const w = WEAPONS[id];
    const wA = WEAPONS[ingredients[0]];
    const wB = WEAPONS[ingredients[1]];
    const hay = `${w.name} ${w.description} ${wA.name} ${wA.evolution.name} ${wB.name} ${wB.evolution.name}`.toLowerCase();
    return hay.includes(q);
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
        <div className="mm-filter-bar" style={{ flexWrap: 'wrap', gap: 6 }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(15, 13, 24, 0.7)',
            }}
          >
            <Search size={13} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar arma ou evolução..."
              aria-label="Buscar no grimório"
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'inherit',
                fontSize: 12,
                width: 155,
              }}
            />
          </label>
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
          <button
            type="button"
            className={`mm-filter-pill ${filter === 'fusions' ? 'active' : ''}`}
            onClick={() => setFilter('fusions')}
          >
            Fusões ({SECRET_FUSION_RECIPES.length})
          </button>
        </div>
      </div>

      {filteredWeapons.length > 0 && (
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
      )}

      {(filter === 'all' || filter === 'fusions') && filteredFusions.length > 0 && (
        <div className="mm-fusion-section">
          <div className="mm-fusion-header">
            <h3>Fusões Secretas</h3>
            <p>
              Combine duas armas já <strong>evoluídas</strong> durante a partida para fundi-las e liberar 1 slot de arma.
            </p>
          </div>
          <div className="codex-grid">
            {filteredFusions.map(({ id, ingredients }) => {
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
      )}
    </div>
  );
}
