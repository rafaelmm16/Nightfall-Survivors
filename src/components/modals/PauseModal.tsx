'use client';

import React, { useState } from 'react';
import { gameAudio } from '@/game/audio';
import { DIFFICULTIES, PASSIVES, WEAPONS } from '@/game/data';
import { DEFAULT_SETTINGS, formatTime, GameSettings, HudSnapshot } from '@/game/types';
import { GameIcon } from '../GameIcon';

export function PauseModal({
  hud,
  settings = DEFAULT_SETTINGS,
  onUpdateSettings,
  onResume,
  onQuit,
}: {
  hud: HudSnapshot;
  settings?: GameSettings;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
  onResume: () => void;
  onQuit: () => void;
}) {
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];
  const [sfxVol, setSfxVol] = useState(Math.round(settings.sfxVol * 100));
  const [musicVol, setMusicVol] = useState(Math.round(settings.musicVol * 100));
  const elapsedSec = Math.max(1, hud.elapsed);

  return (
    <div className="overlay">
      <div className="panel pause-panel">
        <div className="levelup-tag">
          {diff.icon} {diff.name.toUpperCase()}
        </div>
        <h2>JOGO PAUSADO</h2>

        <div className="pause-summary-grid">
          <div className="summary-box">
            <span>Tempo</span>
            <strong>{formatTime(hud.elapsed)}</strong>
          </div>
          <div className="summary-box">
            <span>Nível</span>
            <strong>{hud.level}</strong>
          </div>
          <div className="summary-box">
            <span>Abates</span>
            <strong>{hud.kills}</strong>
          </div>
          <div className="summary-box">
            <span>Ouro</span>
            <strong>🪙 {hud.gold}</strong>
          </div>
          <div className="summary-box">
            <span>Dano ATQ</span>
            <strong>{Math.round(hud.damageMult * 100)}%</strong>
          </div>
          <div className="summary-box">
            <span>Recarga</span>
            <strong>{Math.round(hud.cooldownMult * 100)}%</strong>
          </div>
          <div className="summary-box">
            <span>Crítico</span>
            <strong>🎯 {hud.critChance ?? 4}%</strong>
          </div>
          <div className="summary-box">
            <span>Parry</span>
            <strong>🛡️ {hud.parryChance ?? 0}%</strong>
          </div>
          <div className="summary-box">
            <span>Armadura</span>
            <strong>🛡️ {hud.armor ?? 0}</strong>
          </div>
          <div className="summary-box">
            <span>Regen/s</span>
            <strong>💚 +{hud.regen ?? 0}</strong>
          </div>
          <div className="summary-box">
            <span>Área / Vel.</span>
            <strong>
              {Math.round((hud.areaMult ?? 1) * 100)}% • {hud.speed}
            </strong>
          </div>
          <div className="summary-box">
            <span>XP / Ouro</span>
            <strong>
              {Math.round((hud.xpMult ?? 1) * 100)}% • {Math.round((hud.goldMult ?? 1) * 100)}%
            </strong>
          </div>
        </div>

        {/* Active Build & Live DPS Inspection */}
        {hud.weapons.length > 0 && (
          <div
            style={{
              margin: '10px 0',
              padding: '8px 10px',
              borderRadius: 10,
              background: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: '#fde68a', marginBottom: 6, letterSpacing: '0.04em' }}>
              ⚔️ ARSENAL ATIVO & DPS EM TEMPO REAL
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 6 }}>
              {hud.weapons.map((w) => {
                const def = WEAPONS[w.id];
                const dps = Math.round(w.damageDealt / elapsedSec);
                return (
                  <div
                    key={w.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '4px 7px',
                      borderRadius: 7,
                      background: 'rgba(30, 27, 46, 0.75)',
                      border: w.evolved ? '1px solid rgba(251, 191, 36, 0.45)' : '1px solid rgba(148, 163, 184, 0.16)',
                      fontSize: 11,
                    }}
                  >
                    <GameIcon kind="weapon" id={w.id} color={w.evolved ? '#fde047' : '#e2e8f0'} size={18} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          color: w.evolved ? '#fde047' : '#f1f5f9',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {w.evolved ? `${def.evolution.name} ★` : `${def.name} Nv.${w.level}`}
                      </div>
                      <div style={{ fontSize: 10, color: '#94a3b8' }}>
                        {w.damageDealt.toLocaleString('pt-BR')} dmg • <strong style={{ color: '#38bdf8' }}>{dps} DPS</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {hud.passives.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                {hud.passives.map((ps) => (
                  <span
                    key={ps.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: 'rgba(56, 189, 248, 0.12)',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      fontSize: 10,
                      color: '#bae6fd',
                    }}
                  >
                    <GameIcon kind="passive" id={ps.id} color="#7dd3fc" size={13} />
                    {PASSIVES[ps.id].name} Nv.{ps.level}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '8px 0 12px' }}>
          <label style={{ fontSize: 12, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>🔊 Efeitos: {sfxVol}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={sfxVol}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSfxVol(v);
                gameAudio.setSfxVolume(v / 100);
                onUpdateSettings?.({ sfxVol: v / 100 });
              }}
            />
          </label>
          <label style={{ fontSize: 12, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>🎵 Música: {musicVol}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={musicVol}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMusicVol(v);
                gameAudio.setMusicVolume(v / 100);
                onUpdateSettings?.({ musicVol: v / 100 });
              }}
            />
          </label>
        </div>
        {onUpdateSettings && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
              marginBottom: 14,
              fontSize: 12,
              color: '#cbd5e1',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.showDamageNumbers}
                onChange={(e) => onUpdateSettings({ showDamageNumbers: e.target.checked })}
              />
              <span>Números de Dano</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.screenShake}
                onChange={(e) => onUpdateSettings({ screenShake: e.target.checked })}
              />
              <span>Tremor de Tela</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.reducedParticles}
                onChange={(e) => onUpdateSettings({ reducedParticles: e.target.checked })}
              />
              <span>Partículas Reduzidas</span>
            </label>
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onResume}>
            CONTINUAR
          </button>
          <button type="button" className="btn-danger" onClick={onQuit}>
            VOLTAR AO MENU
          </button>
        </div>
      </div>
    </div>
  );
}
