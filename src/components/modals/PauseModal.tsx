'use client';

import { useState } from 'react';
import { Music, Swords, Volume2 } from 'lucide-react';
import { gameAudio } from '@/game/audio';
import { DIFFICULTIES, PASSIVES, WEAPONS } from '@/game/data';
import { DEFAULT_SETTINGS, formatTime, GameSettings, HudSnapshot } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { DifficultyIcon } from '../UiGlyph';
import { MotionModalShell } from './MotionModalShell';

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
    <MotionModalShell panelClass="panel pause-panel">
        <div className="levelup-tag">
          <DifficultyIcon id={diff.id} size={12} />
          <span>{diff.name.toUpperCase()}</span>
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
            <strong>
              <GameIcon kind="pickup" id="gold" size={13} />
              {hud.gold}
            </strong>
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
            <strong>{hud.critChance ?? 4}%</strong>
          </div>
          <div className="summary-box">
            <span>Parry</span>
            <strong>{hud.parryChance ?? 0}%</strong>
          </div>
          <div className="summary-box">
            <span>Armadura</span>
            <strong>{hud.armor ?? 0}</strong>
          </div>
          <div className="summary-box">
            <span>Regen/s</span>
            <strong>+{hud.regen ?? 0}</strong>
          </div>
          <div className="summary-box">
            <span>Área / Vel.</span>
            <strong>
              {Math.round((hud.areaMult ?? 1) * 100)}% · {hud.speed}
            </strong>
          </div>
          <div className="summary-box">
            <span>XP / Ouro</span>
            <strong>
              {Math.round((hud.xpMult ?? 1) * 100)}% · {Math.round((hud.goldMult ?? 1) * 100)}%
            </strong>
          </div>
        </div>

        {hud.weapons.length > 0 && (
          <div className="pause-build-box">
            <div className="pause-build-title">
              <Swords size={12} />
              <span>Arsenal Ativo & DPS</span>
            </div>
            <div className="pause-weapons-grid">
              {hud.weapons.map((w) => {
                const def = WEAPONS[w.id];
                const dps = Math.round(w.damageDealt / elapsedSec);
                return (
                  <div key={w.id} className={`pause-weapon-item ${w.evolved ? 'evolved' : ''}`}>
                    <GameIcon kind="weapon" id={w.id} evolved={w.evolved} size={18} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="pause-weapon-name">
                        {w.evolved ? `${def.evolution.name} ★` : `${def.name} Nv.${w.level}`}
                      </div>
                      <div className="pause-weapon-dps">
                        {w.damageDealt.toLocaleString('pt-BR')} dmg · <strong>{dps} DPS</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {hud.passives.length > 0 && (
              <div className="pause-passives-row">
                {hud.passives.map((ps) => (
                  <span key={ps.id} className="pause-passive-chip">
                    <GameIcon kind="passive" id={ps.id} size={13} />
                    {PASSIVES[ps.id].name} Nv.{ps.level}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="pause-sliders">
          <label className="pause-slider-label">
            <span>
              <Volume2 size={13} /> Efeitos: {sfxVol}%
            </span>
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
          <label className="pause-slider-label">
            <span>
              <Music size={13} /> Música: {musicVol}%
            </span>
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
          <div className="pause-toggles">
            <label className="pause-toggle-label">
              <input
                type="checkbox"
                checked={settings.showDamageNumbers}
                onChange={(e) => onUpdateSettings({ showDamageNumbers: e.target.checked })}
              />
              <span>Números de Dano</span>
            </label>
            <label className="pause-toggle-label">
              <input
                type="checkbox"
                checked={settings.screenShake}
                onChange={(e) => onUpdateSettings({ screenShake: e.target.checked })}
              />
              <span>Tremor de Tela</span>
            </label>
            <label className="pause-toggle-label">
              <input
                type="checkbox"
                checked={settings.reducedParticles}
                onChange={(e) => onUpdateSettings({ reducedParticles: e.target.checked })}
              />
              <span>Partículas Reduzidas</span>
            </label>
            <label className="pause-toggle-label" title="Seleciona automaticamente a melhor dádiva ao preencher os 6 slots de armas e 6 de passivos">
              <input
                type="checkbox"
                checked={Boolean(settings.autoPickFullSlots)}
                onChange={(e) => onUpdateSettings({ autoPickFullSlots: e.target.checked })}
              />
              <span>Auto-Escolher (6/6)</span>
            </label>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onResume}>
            Continuar
          </button>
          <button type="button" className="btn-danger" onClick={onQuit}>
            Voltar ao Menu
          </button>
        </div>
    </MotionModalShell>
  );
}
