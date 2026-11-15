'use client';

import React, { useEffect, useRef } from 'react';
import { CHARACTERS, DIFFICULTIES, PASSIVES, WEAPONS } from '@/game/data';
import { formatTime, HudSnapshot, TIMED_MODE_DURATION } from '@/game/types';
import { GameIcon } from './GameIcon';

interface HudProps {
  hud: HudSnapshot;
  muted: boolean;
  isTouch: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onJoystickMove: (x: number, y: number, active: boolean) => void;
}

export function Hud({ hud, muted, isTouch, onToggleMute, onTogglePause, onJoystickMove }: HudProps) {
  const joystickRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let activeTouchId: number | null = null;
    let activePointerId: number | null = null;
    let originX = 0;
    let originY = 0;
    let maxR = 43;

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('button, a, input, select, textarea, .overlay, .dev-hud-panel'));
    };

    const updateFromPoint = (clientX: number, clientY: number, immediate: boolean) => {
      const knob = knobRef.current;
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.hypot(dx, dy);

      if (!immediate && dist < 4) {
        onJoystickMove(0, 0, false);
        if (knob) knob.style.transform = 'translate(-50%, -50%)';
        return;
      }

      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }

      const nx = maxR > 0 ? dx / maxR : 0;
      const ny = maxR > 0 ? dy / maxR : 0;
      onJoystickMove(nx, ny, dist > 1.5);
      if (knob) {
        knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      }
    };

    const resetJoystick = () => {
      activeTouchId = null;
      activePointerId = null;
      onJoystickMove(0, 0, false);
      if (knobRef.current) {
        knobRef.current.style.transform = 'translate(-50%, -50%)';
      }
      if (joystickRef.current) {
        joystickRef.current.classList.remove('active');
      }
    };

    const setupOrigin = (clientX: number, clientY: number, forcePadCenter = false): boolean => {
      const joy = joystickRef.current;
      if (joy) {
        const rect = joy.getBoundingClientRect();
        if (rect.width > 0) {
          maxR = Math.max(28, rect.width / 2 - 14);
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const distToPad = Math.hypot(clientX - cx, clientY - cy);
          if (forcePadCenter || distToPad <= rect.width / 2 + 24) {
            originX = cx;
            originY = cy;
            joy.classList.add('active');
            return true;
          }
        }
        joy.classList.add('active');
      }
      originX = clientX;
      originY = clientY;
      return false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (activeTouchId !== null || e.changedTouches.length === 0) return;

      const touch = e.changedTouches[0];
      activeTouchId = touch.identifier;
      const onPad = setupOrigin(touch.clientX, touch.clientY);
      updateFromPoint(touch.clientX, touch.clientY, onPad);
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
      updateFromPoint(touch.clientX, touch.clientY, true);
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
        resetJoystick();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || activeTouchId !== null) return;
      if (isInteractiveTarget(e.target)) return;
      const joy = joystickRef.current;
      const clickedOnJoy = joy && (e.target === joy || joy.contains(e.target as Node));
      if (!clickedOnJoy) return;

      activePointerId = e.pointerId;
      setupOrigin(e.clientX, e.clientY, true);
      updateFromPoint(e.clientX, e.clientY, true);
      e.preventDefault();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      updateFromPoint(e.clientX, e.clientY, true);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        resetJoystick();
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
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [onJoystickMove]);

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
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <GameIcon
                  kind="char"
                  id={CHARACTERS.find((c) => c.name === hud.charName)?.id || 'alaric'}
                  color={CHARACTERS.find((c) => c.name === hud.charName)?.color || '#fef3c7'}
                  size={18}
                />
                {hud.charName}
              </span>
              <span>
                ❤️ {hud.hp} / {hud.maxHp}
              </span>
            </div>
            <div className="hud-hp-bar-bg">
              <div
                className="hud-hp-bar-fill"
                style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
              />
            </div>
          </div>

          <div id="inventory-panel">
            <div className="inv-row">
              {Array.from({ length: 6 }).map((_, i) => {
                const w = hud.weapons[i];
                const wDef = w ? WEAPONS[w.id] : null;
                return (
                  <div
                    key={`w-${i}`}
                    className={`inv-slot ${w ? 'filled' : ''} ${w?.evolved ? 'evolved' : ''}`}
                    title={
                      w && wDef
                        ? w.evolved
                          ? `${wDef.evolution.name} (EVOLUÍDA)`
                          : `${wDef.name} (Nv ${w.level})`
                        : 'Slot de Arma vazio'
                    }
                  >
                    {w && wDef && (
                      <>
                        <GameIcon
                          kind="weapon"
                          id={w.id}
                          color={w.evolved ? '#fde047' : '#e2e8f0'}
                          size={22}
                        />
                        <span className="inv-slot-lvl">{w.evolved ? '★' : w.level}</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="inv-row">
              {Array.from({ length: 6 }).map((_, i) => {
                const ps = hud.passives[i];
                return (
                  <div
                    key={`p-${i}`}
                    className={`inv-slot ${ps ? 'filled' : ''}`}
                    title={ps ? `${PASSIVES[ps.id].name} (Nv ${ps.level})` : 'Slot Passivo vazio'}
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
              : `♾️ ${formatTime(hud.elapsed)}`}
          </div>
          <div id="wave-display">
            Horda {Math.floor(hud.elapsed / 30) + 1} •{' '}
            {(DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1]).name}
          </div>
        </div>

        <div id="stats-panel">
          <div className="stat-pill">💀 {hud.kills}</div>
          <div className="stat-pill">🪙 {hud.gold}</div>
          <button className="icon-btn" onClick={onToggleMute} title="Som (M)">
            {muted ? '🔇' : '🔊'}
          </button>
          <button className="icon-btn" onClick={onTogglePause} title="Pausar (ESC)">
            ⏸
          </button>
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

      <div
        ref={joystickRef}
        id="mobile-joystick"
        className={isTouch ? 'is-touch' : ''}
        style={{ touchAction: 'none' }}
      >
        <div ref={knobRef} id="joystick-knob" />
      </div>
    </div>
  );
}

