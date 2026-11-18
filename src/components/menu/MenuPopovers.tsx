'use client';

import React from 'react';
import { formatTime, GameSettings, MetaProgress, RunHistoryEntry } from '@/game/types';

export function SettingsPopover({
  settings,
  onUpdateSettings,
}: {
  settings: GameSettings;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
}) {
  return (
    <div className="mm-popover-card mm-popover-settings">
      <strong style={{ color: '#fef3c7' }}>⚙️ Configurações</strong>
      <label style={{ display: 'grid', gap: 3 }}>
        <span>Música ({Math.round(settings.musicVol * 100)}%)</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(settings.musicVol * 100)}
          onChange={(e) => onUpdateSettings?.({ musicVol: Number(e.target.value) / 100 })}
        />
      </label>
      <label style={{ display: 'grid', gap: 3 }}>
        <span>Efeitos SFX ({Math.round(settings.sfxVol * 100)}%)</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(settings.sfxVol * 100)}
          onChange={(e) => onUpdateSettings?.({ sfxVol: Number(e.target.value) / 100 })}
        />
      </label>
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
        <span>Números de Dano</span>
        <input
          type="checkbox"
          checked={settings.showDamageNumbers}
          onChange={(e) => onUpdateSettings?.({ showDamageNumbers: e.target.checked })}
        />
      </label>
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
        <span>Tremor de Tela</span>
        <input
          type="checkbox"
          checked={settings.screenShake}
          onChange={(e) => onUpdateSettings?.({ screenShake: e.target.checked })}
        />
      </label>
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
        <span>Partículas Reduzidas</span>
        <input
          type="checkbox"
          checked={settings.reducedParticles}
          onChange={(e) => onUpdateSettings?.({ reducedParticles: e.target.checked })}
        />
      </label>
    </div>
  );
}

export function StatsPopover({
  meta,
  runHistory,
}: {
  meta: MetaProgress;
  runHistory: RunHistoryEntry[];
}) {
  return (
    <div className="mm-popover-card mm-popover-stats">
      <strong style={{ color: '#fef3c7' }}>📊 Estatísticas Gerais</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center' }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', padding: '6px 4px', borderRadius: 6 }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Abates</div>
          <strong style={{ color: '#f8fafc' }}>{(meta.achievements?.stats.totalKills ?? 0).toLocaleString('pt-BR')}</strong>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', padding: '6px 4px', borderRadius: 6 }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Chefes</div>
          <strong style={{ color: '#f8fafc' }}>{meta.achievements?.stats.totalBosses ?? 0}</strong>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', padding: '6px 4px', borderRadius: 6 }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Evoluções</div>
          <strong style={{ color: '#f8fafc' }}>{meta.achievements?.stats.totalEvos ?? 0}</strong>
        </div>
      </div>
      <strong style={{ color: '#fef3c7', marginTop: 2 }}>Últimas Partidas</strong>
      {runHistory.length === 0 ? (
        <div style={{ color: '#94a3b8', fontSize: 11 }}>Nenhuma partida finalizada ainda.</div>
      ) : (
        <div style={{ display: 'grid', gap: 4, maxHeight: 160, overflowY: 'auto' }}>
          {runHistory.slice(0, 5).map((r, i) => (
            <div
              key={`${r.date}-${i}`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '4px 6px',
                borderRadius: 5,
                background: 'rgba(255,255,255,0.03)',
                fontSize: 11,
              }}
            >
              <span>
                ⚔️ <strong>{r.charName}</strong> (Nv.{r.level})
              </span>
              <span style={{ color: '#fbbf24' }}>
                {formatTime(r.elapsed)} • {r.kills}💀
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ControlsPopover() {
  return (
    <div className="mm-popover-card mm-popover-controls">
      <strong style={{ color: '#fef3c7', marginBottom: 2 }}>Controles Rápidos</strong>
      <div><kbd>WASD</kbd> / <kbd>Setas</kbd> — Mover</div>
      <div><kbd>Espaço</kbd> / <kbd>Shift</kbd> — Dash Ofensivo (4s)</div>
      <div><kbd>Q</kbd> / <kbd>E</kbd> — Supernova Astral (100%)</div>
      <div><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> — Escolher Level-Up</div>
      <div><kbd>M</kbd> — Som • <kbd>ESC</kbd> — Pausar</div>
    </div>
  );
}
