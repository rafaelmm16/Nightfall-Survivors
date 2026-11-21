'use client';

import React, { useEffect } from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';
import { CHARACTERS, CURSES, DIFFICULTIES, MAPS, PASSIVES, WEAPONS } from '@/game/data';
import { formatTime, HudSnapshot, HYPER_MODE_DURATION, TIMED_MODE_DURATION } from '@/game/types';
import { GameIcon } from './GameIcon';

interface HudProps {
  hud: HudSnapshot;
  muted: boolean;
  isTouch: boolean;
  isPlaying: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onTriggerDash?: () => void;
  onTriggerUlt?: () => void;
  onJoystickMove: (x: number, y: number, active: boolean) => void;
}

<<<<<<< HEAD
export function Hud({ hud, muted, isPlaying, onToggleMute, onTogglePause, onJoystickMove }: HudProps) {
=======
export function Hud({ hud, muted, onToggleMute, onTogglePause, onTriggerDash, onTriggerUlt, onJoystickMove }: HudProps) {
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  useEffect(() => {
    if (!isPlaying) {
      onJoystickMove(0, 0, false);
      return;
    }

    let activeTouchId: number | null = null;
    let activePointerId: number | null = null;
    let originX = 0;
    let originY = 0;
    const maxR = 42;

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('button, a, input, select, textarea, .overlay, .dev-hud-panel'));
    };

    const updateFromPoint = (clientX: number, clientY: number) => {
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.hypot(dx, dy);

      if (dist < 3) {
        onJoystickMove(0, 0, false);
        return;
      }

      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
        // Anchor follows the finger so direction changes are instant anywhere on screen
        originX = clientX - dx;
        originY = clientY - dy;
      }

      onJoystickMove(dx / maxR, dy / maxR, true);
    };

    const resetDrag = () => {
      activeTouchId = null;
      activePointerId = null;
      onJoystickMove(0, 0, false);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (activeTouchId !== null || e.changedTouches.length === 0) return;

      const touch = e.changedTouches[0];
      activeTouchId = touch.identifier;
      originX = touch.clientX;
      originY = touch.clientY;
      onJoystickMove(0, 0, false);
      if (e.cancelable) e.preventDefault();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      let touch: Touch | null = null;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
          touch = e.changedTouches[i];
          break;
        }
      }
      if (!touch) {
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === activeTouchId) {
            touch = e.touches[i];
            break;
          }
        }
      }
      if (!touch) return;
      if (e.cancelable) e.preventDefault();
      updateFromPoint(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      let ended = e.touches.length === 0;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
          ended = true;
          break;
        }
      }
      if (ended) {
        resetDrag();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || activeTouchId !== null) return;
      if (e.button !== 0 || isInteractiveTarget(e.target)) return;

      activePointerId = e.pointerId;
      originX = e.clientX;
      originY = e.clientY;
      onJoystickMove(0, 0, false);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      updateFromPoint(e.clientX, e.clientY);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        resetDrag();
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: false });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      resetDrag();
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isPlaying, onJoystickMove]);

  return (
    <div id="hud">
      <div id="xp-bar-container">
        <div id="xp-bar-fill" style={{ width: `${hud.xpPercent}%` }} />
        <span id="level-badge">NV {hud.level}</span>
      </div>

      <div id="hud-top">
        <div id="hud-left">
          <div className="hud-hp-card">
            <div className="hud-hp-header">
              <span className="hud-char-label">
                <GameIcon
                  kind="char"
                  id={CHARACTERS.find((c) => c.name === hud.charName)?.id || 'alaric'}
                  color={CHARACTERS.find((c) => c.name === hud.charName)?.color || '#fef3c7'}
                  size={16}
                />
                <span className="hud-char-name">{hud.charName}</span>
                <span className="hud-mobile-lvl">NV {hud.level}</span>
              </span>
              <span className="hud-hp-text">
                ❤️ {hud.hp}/{hud.maxHp}
                {(hud.shield ?? 0) > 0 && (
                  <span style={{ color: '#38bdf8', marginLeft: 4 }}>🛡️{hud.shield}</span>
                )}
              </span>
            </div>
            <div className="hud-hp-bar-bg" style={{ position: 'relative' }}>
              <div
                className="hud-hp-bar-fill"
                style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
              />
              {(hud.shield ?? 0) > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    height: '100%',
                    width: `${Math.min(100, ((hud.shield ?? 0) / Math.max(1, hud.maxHp)) * 100)}%`,
                    background: 'linear-gradient(90deg, rgba(56,189,248,0.75), rgba(186,230,253,0.9))',
                    borderRadius: 999,
                  }}
                />
              )}
            </div>
          </div>

          <div id="inventory-panel">
            <div className="inv-row">
              {Array.from({ length: Math.max(6, hud.weapons.length) }).map((_, i) => {
                const w = hud.weapons[i];
                const wDef = w ? WEAPONS[w.id] : null;
                const canEvolve = Boolean(
                  w &&
                    wDef &&
                    !w.evolved &&
                    w.level >= wDef.maxLevel &&
                    hud.passives.some((ps) => ps.id === wDef.evolution.passive)
                );
                return (
                  <div
                    key={`w-${i}`}
                    className={`inv-slot ${w ? 'filled' : ''} ${w?.evolved ? 'evolved' : ''} ${canEvolve ? 'evo-ready' : ''}`}
                    title={
                      w && wDef
                        ? `${w.evolved ? `${wDef.evolution.name} (★ EVOLUÍDA)` : `${wDef.name} (Nv.${w.level}/${wDef.maxLevel})`}${
                            canEvolve ? ' • ⚡ Pronta para evoluir no próximo Baú/Level-Up!' : ''
                          }\n💥 Dano acumulado: ${w.damageDealt.toLocaleString('pt-BR')} (${Math.round(
                            w.damageDealt / Math.max(1, hud.elapsed)
                          )} DPS)\n🔗 Passivo de Evolução: ${PASSIVES[wDef.evolution.passive]?.name || ''}`
                        : 'Slot de Arma vazio'
                    }
                  >
                    {w && wDef && (
                      <>
                        <GameIcon
                          kind="weapon"
                          id={w.id}
                          color={w.evolved ? '#fde047' : canEvolve ? '#fbbf24' : '#e2e8f0'}
                          size={22}
                        />
                        <span className="inv-slot-lvl">{w.evolved ? '★' : canEvolve ? '⚡' : w.level}</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="inv-row">
              {Array.from({ length: Math.max(6, hud.passives.length) }).map((_, i) => {
                const ps = hud.passives[i];
                return (
                  <div
                    key={`p-${i}`}
                    className={`inv-slot ${ps ? 'filled' : ''}`}
                    title={
                      ps
                        ? `${PASSIVES[ps.id].name} (Nv.${ps.level}/${PASSIVES[ps.id].maxLevel})\n${PASSIVES[ps.id].description}`
                        : 'Slot Passivo vazio'
                    }
                  >
                    {ps && (
                      <>
                        <GameIcon kind="passive" id={ps.id} color="#c4b5fd" size={20} />
                        <span className="inv-slot-lvl">{ps.level}</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div id="timer-panel">
          <div id="timer-display">
            {hud.mode === 'timed'
              ? `⏳ ${formatTime(Math.max(0, TIMED_MODE_DURATION - hud.elapsed))}`
              : hud.mode === 'hyper'
                ? `⚡ ${formatTime(Math.max(0, HYPER_MODE_DURATION - hud.elapsed))}`
                : hud.mode === 'boss_rush'
                  ? `👑 ${formatTime(hud.elapsed)}`
                  : `♾️ ${formatTime(hud.elapsed)}`}
          </div>
          <div id="wave-display">
            {(MAPS.find((m) => m.id === hud.mapId) || MAPS[0]).icon} Horda {Math.floor(hud.elapsed / 30) + 1} •{' '}
            {(DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1]).name}
          </div>
        </div>

        <div id="stats-panel">
          <div className="hud-status-pills">
            {hud.nightEvent && (
              <div className="stat-pill" style={{ borderColor: '#ef4444', color: '#fca5a5' }} title={hud.nightEvent.title}>
                {hud.nightEvent.icon} {Math.ceil(hud.nightEvent.timeLeft)}s
              </div>
            )}
            {(hud.revivalsLeft ?? 0) > 0 && (
              <div className="stat-pill" style={{ borderColor: '#f43f5e', color: '#fda4af' }} title="Ressurreições restantes">
                🔥 x{hud.revivalsLeft}
              </div>
            )}
            {(hud.parryChance ?? 0) > 0 && (
              <div
                className="stat-pill hud-hide-xs"
                style={{ borderColor: '#38bdf8', color: '#bae6fd' }}
                title="Chance de Aparar (Parry) golpes e contra-atacar com onda de choque (350% ATQ)"
              >
                ⚔️ Parry {hud.parryChance}%
              </div>
            )}
            {(hud.furyTimer ?? 0) > 0 && (
              <div className="stat-pill" style={{ borderColor: '#f97316', color: '#fdba74' }}>
                🔥 {Math.ceil(hud.furyTimer ?? 0)}s
              </div>
            )}
            {(hud.freezeTimer ?? 0) > 0 && (
              <div className="stat-pill" style={{ borderColor: '#38bdf8', color: '#bae6fd' }}>
                ⏳ {Math.ceil(hud.freezeTimer ?? 0)}s
              </div>
            )}
            {hud.curses && hud.curses.length > 0 && (
              <div className="stat-pill hud-hide-xs" style={{ borderColor: '#e11d48', color: '#fda4af' }} title="Maldições Ativas">
                {hud.curses.map((cId) => CURSES.find((c) => c.id === cId)?.icon).join(' ')}
              </div>
            )}
          </div>
          <div className="hud-primary-controls">
            <button
              type="button"
              className="stat-pill hud-ability-btn"
              onClick={onTriggerUlt}
              title={(() => {
                const ch = CHARACTERS.find((c) => c.name === hud.charName);
                return ch
                  ? `${ch.ultimate.icon} ${ch.ultimate.name} (Q ou E): ${ch.ultimate.description}`
                  : 'Especial (Q ou E)';
              })()}
              style={{
                cursor: (hud.ultCharge ?? 0) >= 100 ? 'pointer' : 'default',
                borderColor: (hud.ultCharge ?? 0) >= 100 ? '#fbbf24' : undefined,
                color: (hud.ultCharge ?? 0) >= 100 ? '#fde047' : '#94a3b8',
                boxShadow: (hud.ultCharge ?? 0) >= 100 ? '0 0 12px rgba(251, 191, 36, 0.45)' : undefined,
              }}
            >
              {(CHARACTERS.find((c) => c.name === hud.charName)?.ultimate.icon ?? '⚡')}{' '}
              {(hud.ultCharge ?? 0) >= 100
                ? (CHARACTERS.find((c) => c.name === hud.charName)?.ultimate.name.toUpperCase() ?? 'SUPREMO')
                : `${Math.floor(hud.ultCharge ?? 0)}%`}
            </button>
            <button
              type="button"
              className="stat-pill hud-ability-btn"
              onClick={onTriggerDash}
              title="Esquiva / Dash (Espaço ou Shift)"
              style={{
                cursor: 'pointer',
                borderColor: (hud.dashCooldown ?? 0) <= 0 ? '#38bdf8' : undefined,
                color: (hud.dashCooldown ?? 0) <= 0 ? '#7dd3fc' : '#94a3b8',
              }}
            >
              💨 {(hud.dashCooldown ?? 0) <= 0 ? 'Dash' : `${(hud.dashCooldown ?? 0).toFixed(1)}s`}
            </button>
            <div className="stat-pill">💀 {hud.kills}</div>
            <div className="stat-pill">🪙 {hud.gold}</div>
            <button className="icon-btn" onClick={onToggleMute} title="Som (M)" aria-label="Alternar som">
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button className="icon-btn" onClick={onTogglePause} title="Pausar (ESC)" aria-label="Pausar jogo">
              <Pause size={16} />
            </button>
          </div>
        </div>
      </div>

      {hud.boss && (
        <div id="boss-bar-container">
          <div id="boss-name">{hud.boss.name}</div>
          <div id="boss-bar-bg">
            <div id="boss-bar-fill" style={{ width: `${hud.boss.hpPercent}%` }} />
          </div>
        </div>
      )}

      {hud.activeChallenge && (
        <div
          key={hud.activeChallenge.id}
          className={`hud-challenge-card ${hud.activeChallenge.timeLeft <= 7 ? 'urgent' : ''}`}
        >
          <div className="hud-challenge-tag">MISSÃO NO MAPA</div>
          <div className="hud-challenge-head">
            <span>
              {hud.activeChallenge.icon} {hud.activeChallenge.title}
            </span>
            <span className="hud-challenge-timer">{Math.max(0, Math.ceil(hud.activeChallenge.timeLeft))}s</span>
          </div>
          <div className="hud-challenge-bar">
            <div
              className="hud-challenge-fill"
              style={{
                width: `${Math.min(100, (hud.activeChallenge.progress / hud.activeChallenge.target) * 100)}%`,
              }}
            />
          </div>
          <div className="hud-challenge-foot">
            <span>
              {Math.floor(hud.activeChallenge.progress)} / {hud.activeChallenge.target}
            </span>
            <span>
              +{hud.activeChallenge.rewardGold}🪙 +{hud.activeChallenge.rewardXp}XP
            </span>
          </div>
        </div>
      )}

      <div className="hud-mobile-abilities">
        <button
          type="button"
          className="stat-pill"
          onClick={onTriggerDash}
          style={{
            borderColor: (hud.dashCooldown ?? 0) <= 0 ? '#38bdf8' : undefined,
            color: (hud.dashCooldown ?? 0) <= 0 ? '#7dd3fc' : '#94a3b8',
          }}
        >
          💨 {(hud.dashCooldown ?? 0) <= 0 ? 'Dash' : `${(hud.dashCooldown ?? 0).toFixed(1)}s`}
        </button>
        <button
          type="button"
          className="stat-pill"
          onClick={onTriggerUlt}
          style={{
            borderColor: (hud.ultCharge ?? 0) >= 100 ? '#fbbf24' : undefined,
            color: (hud.ultCharge ?? 0) >= 100 ? '#fde047' : '#94a3b8',
            boxShadow: (hud.ultCharge ?? 0) >= 100 ? '0 0 12px rgba(251, 191, 36, 0.45)' : undefined,
          }}
        >
          {(CHARACTERS.find((c) => c.name === hud.charName)?.ultimate.icon ?? '⚡')}{' '}
          {(hud.ultCharge ?? 0) >= 100 ? 'ULT!' : `${Math.floor(hud.ultCharge ?? 0)}%`}
        </button>
      </div>

      {(hud.combo ?? 0) >= 5 && (() => {
        const combo = hud.combo ?? 0;
        const timerPct = Math.max(0, Math.min(100, ((hud.comboTimer ?? 0) / 3.8) * 100));
        const mult = combo >= 400 ? 2.0 : combo >= 200 ? 1.5 : combo >= 80 ? 1.25 : combo >= 25 ? 1.1 : 1;
        const dmgBonus = combo >= 400 ? 25 : combo >= 200 ? 18 : combo >= 80 ? 10 : combo >= 25 ? 5 : 0;
        const tierColor =
          combo >= 400
            ? '#e879f9'
            : combo >= 200
              ? '#f43f5e'
              : combo >= 80
                ? '#f59e0b'
                : combo >= 25
                  ? '#fbbf24'
                  : '#cbd5e1';
        return (
          <div
            className="hud-combo-badge"
            style={{
              borderColor: tierColor,
              boxShadow: `0 0 18px ${tierColor}44`,
              flexDirection: 'column',
              gap: 3,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="hud-combo-count" style={{ color: tierColor }}>
                🔥 {combo}x <span className="hud-hide-xs">ABATES</span>
              </span>
              {mult > 1 && (
                <span
                  className="hud-combo-mult"
                  style={{
                    background: `${tierColor}28`,
                  }}
                >
                  ×{mult.toFixed(2)} <span className="hud-hide-xs">XP/🪙 • +{dmgBonus}% ATQ</span>
                </span>
              )}
            </div>
            <div
              style={{
                width: '100%',
                height: 3,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.12)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${timerPct}%`,
                  height: '100%',
                  background: tierColor,
                  transition: 'width 0.08s linear',
                }}
              />
            </div>
          </div>
        );
      })()}
    </div>
  );
}

