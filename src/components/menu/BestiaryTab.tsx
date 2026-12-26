'use client';

import { useState } from 'react';
import { Crown, Search, X } from 'lucide-react';
import { DifficultyDef, ENEMY_TYPES } from '@/game/data';
import { GameIcon } from '../GameIcon';

export function BestiaryTab({ activeDiff }: { activeDiff: DifficultyDef }) {
  const [filter, setFilter] = useState<'all' | 'common' | 'boss'>('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const enemies = Object.values(ENEMY_TYPES);
  const filteredEnemies = enemies.filter((e) => {
    if (filter === 'common' && e.isBoss) return false;
    if (filter === 'boss' && !e.isBoss) return false;
    if (q) {
      const hay = `${e.name} ${e.description} ${e.behavior} ${e.isBoss ? 'chefe boss' : 'comum'}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Bestiário da Noite</h2>
          <p>
            Atributos escalados para a dificuldade <strong>{activeDiff.name}</strong>.
          </p>
        </div>
        <div className="mm-catalog-controls">
          <label className="mm-search-field">
            <Search size={13} className="mm-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="mm-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar criatura ou chefe..."
              aria-label="Buscar criatura no bestiário"
            />
            {search && (
              <button
                type="button"
                className="mm-search-clear"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
              >
                <X size={12} />
              </button>
            )}
          </label>
          <div className="mm-filter-bar">
            <button
              type="button"
              className={`mm-filter-pill ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Todos ({enemies.length})
            </button>
            <button
              type="button"
              className={`mm-filter-pill ${filter === 'common' ? 'active' : ''}`}
              onClick={() => setFilter('common')}
            >
              Comuns
            </button>
            <button
              type="button"
              className={`mm-filter-pill ${filter === 'boss' ? 'active' : ''}`}
              onClick={() => setFilter('boss')}
            >
              Chefes
            </button>
          </div>
        </div>
      </div>

      {filteredEnemies.length === 0 ? (
        <div className="mm-catalog-empty">
          <p>
            Nenhuma criatura encontrada para <strong>&ldquo;{search.trim()}&rdquo;</strong>.
          </p>
          <button
            type="button"
            className="mm-filter-pill active"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="bestiary-grid">
          {filteredEnemies.map((e) => {
            const effEnemyHp = Math.round(e.hp * activeDiff.enemyHpMult);
            const effEnemyDmg = Math.round(e.damage * activeDiff.enemyDmgMult);
            const effEnemySpd = Math.round(e.speed * activeDiff.enemySpeedMult);
            return (
              <div key={e.id} className={`bestiary-card ${e.isBoss ? 'boss' : ''}`}>
                <div className="bestiary-card-head">
                  <div className="bestiary-avatar" style={{ borderColor: `${e.color}66` }}>
                    <GameIcon kind="enemy" id={e.id} size={34} />
                  </div>
                  <div className="bestiary-title-wrap">
                    <div className="bestiary-name-row">
                      <h3>{e.name}</h3>
                      <span className={`bestiary-badge ${e.isBoss ? 'boss' : ''}`}>
                        {e.isBoss ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Crown size={10} /> CHEFE
                          </span>
                        ) : (
                          e.behavior
                        )}
                      </span>
                    </div>
                    <p className="bestiary-desc">{e.description}</p>
                  </div>
                </div>

                <div className="bestiary-stats">
                  <div className="bestiary-stat">
                    <span>Vida</span>
                    <strong>{effEnemyHp}</strong>
                  </div>
                  <div className="bestiary-stat">
                    <span>Dano</span>
                    <strong>{effEnemyDmg}</strong>
                  </div>
                  <div className="bestiary-stat">
                    <span>Vel.</span>
                    <strong>{effEnemySpd}</strong>
                  </div>
                  <div className="bestiary-stat">
                    <span>XP</span>
                    <strong>+{e.xp}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
