'use client';

import { useState } from 'react';
import { Music, Sparkles, Swords, Volume2 } from 'lucide-react';
import { gameAudio } from '@/game/audio';
import {
  AURA_SKINS,
  DAMAGE_STYLES,
  DASH_STYLES,
  DIFFICULTIES,
  HERO_ACCESSORIES,
  KILL_EFFECTS,
  PASSIVES,
  TRAIL_SKINS,
  WEAPONS,
} from '@/game/data';
import {
  AccessorySkinId,
  AuraSkinId,
  AutoPickMode,
  DamageStyleId,
  DashStyleId,
  DEFAULT_SETTINGS,
  formatTime,
  GameSettings,
  HudSnapshot,
  KillEffectId,
  MetaProgress,
  resolveAutoPickMode,
  TrailSkinId,
} from '@/game/types';
import { GameIcon } from '../GameIcon';
import { DifficultyIcon } from '../UiGlyph';
import { MotionModalShell } from './MotionModalShell';

export function PauseModal({
  hud,
  meta,
  settings = DEFAULT_SETTINGS,
  onUpdateSettings,
  onResume,
  onQuit,
}: {
  hud: HudSnapshot;
  meta?: MetaProgress;
  settings?: GameSettings;
  onUpdateSettings?: (patch: Partial<GameSettings>) => void;
  onResume: () => void;
  onQuit: () => void;
}) {
  const unlockedAccessories = HERO_ACCESSORIES.filter((a) =>
    (meta?.unlockedAccessories ?? ['none']).includes(a.id)
  );
  const unlockedAuras = AURA_SKINS.filter((a) =>
    (meta?.unlockedAuras ?? ['default']).includes(a.id)
  );
  const unlockedTrails = TRAIL_SKINS.filter((t) =>
    (meta?.unlockedTrails ?? ['none']).includes(t.id)
  );
  const unlockedDashes = DASH_STYLES.filter((d) =>
    (meta?.unlockedDashStyles ?? ['classic']).includes(d.id)
  );
  const unlockedKills = KILL_EFFECTS.filter((k) =>
    (meta?.unlockedKillEffects ?? ['classic']).includes(k.id)
  );
  const unlockedDmgs = DAMAGE_STYLES.filter((d) =>
    (meta?.unlockedDamageStyles ?? ['classic']).includes(d.id)
  );
  const hasMultipleCosmetics =
    unlockedAccessories.length > 1 ||
    unlockedAuras.length > 1 ||
    unlockedTrails.length > 1 ||
    unlockedDashes.length > 1 ||
    unlockedKills.length > 1 ||
    unlockedDmgs.length > 1;
  const diff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];
  const [sfxVol, setSfxVol] = useState(Math.round(settings.sfxVol * 100));
  const [musicVol, setMusicVol] = useState(Math.round(settings.musicVol * 100));
  const elapsedSec = Math.max(1, hud.elapsed);

  return (
    <MotionModalShell panelClass="panel pause-panel">
        <div className="levelup-tag">
          <DifficultyIcon id={diff.id} size={12} />
          <span>{diff.name.toUpperCase()}</span>
          {hud.adaptiveLabel && (
            <>
              <span className="levelup-tag-sep">·</span>
              <span>
                ADAPTATIVA: {hud.adaptiveLabel.toUpperCase()} (×{(hud.adaptiveIntensity ?? 1).toFixed(2)})
              </span>
            </>
          )}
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
            <label className="pause-cosmetic-field" title="Define como dádivas e baús são escolhidos automaticamente durante a partida">
              <span>Auto-Escolha</span>
              <select
                value={resolveAutoPickMode(settings)}
                onChange={(e) => {
                  const next = e.target.value as AutoPickMode;
                  onUpdateSettings({
                    autoPickMode: next,
                    autoPickFullSlots: next !== 'off',
                  });
                }}
              >
                <option value="off">Manual</option>
                <option value="full_slots_smart">Auto 6/6 (Inteligente)</option>
                <option value="all_smart">Auto Tudo (Inteligente)</option>
                <option value="all_random">Auto Tudo (Aleatório)</option>
              </select>
            </label>
          </div>
        )}

        {onUpdateSettings && hasMultipleCosmetics && (
          <div className="pause-cosmetics-box">
            <div className="pause-build-title">
              <Sparkles size={12} />
              <span>Estilo Visual em Combate</span>
            </div>
            <div className="pause-cosmetics-grid">
              {unlockedAccessories.length > 1 && (
                <label className="pause-cosmetic-field">
                  <span>Adorno</span>
                  <select
                    value={settings.accessorySkin ?? 'none'}
                    onChange={(e) =>
                      onUpdateSettings({ accessorySkin: e.target.value as AccessorySkinId })
                    }
                  >
                    {unlockedAccessories.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {unlockedAuras.length > 1 && (
                <label className="pause-cosmetic-field">
                  <span>Aura</span>
                  <select
                    value={settings.auraSkin ?? 'default'}
                    onChange={(e) => onUpdateSettings({ auraSkin: e.target.value as AuraSkinId })}
                  >
                    {unlockedAuras.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {unlockedTrails.length > 1 && (
                <label className="pause-cosmetic-field">
                  <span>Rastro</span>
                  <select
                    value={settings.trailSkin ?? 'none'}
                    onChange={(e) => onUpdateSettings({ trailSkin: e.target.value as TrailSkinId })}
                  >
                    {unlockedTrails.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {unlockedDashes.length > 1 && (
                <label className="pause-cosmetic-field">
                  <span>Dash</span>
                  <select
                    value={settings.dashStyle ?? 'classic'}
                    onChange={(e) => onUpdateSettings({ dashStyle: e.target.value as DashStyleId })}
                  >
                    {unlockedDashes.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {unlockedKills.length > 1 && (
                <label className="pause-cosmetic-field">
                  <span>Abate</span>
                  <select
                    value={settings.killEffect ?? 'classic'}
                    onChange={(e) =>
                      onUpdateSettings({ killEffect: e.target.value as KillEffectId })
                    }
                  >
                    {unlockedKills.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {unlockedDmgs.length > 1 && (
                <label className="pause-cosmetic-field">
                  <span>Dano</span>
                  <select
                    value={settings.damageStyle ?? 'classic'}
                    onChange={(e) =>
                      onUpdateSettings({ damageStyle: e.target.value as DamageStyleId })
                    }
                  >
                    {unlockedDmgs.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onResume}>
            Continuar
          </button>
          <button type="button" className="btn-danger" onClick={onQuit}>
            Encerrar e Salvar
          </button>
        </div>
    </MotionModalShell>
  );
}
