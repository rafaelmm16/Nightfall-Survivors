'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  Heart,
  Hourglass,
  Pause,
  Shield,
  Skull,
  Swords,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import {
  CHARACTERS,
  DIFFICULTIES,
  EVOLVED_WEAPON_MAX_EXTRA_LEVELS,
  getEvolvedWeaponMaxLevel,
  MAPS,
  PASSIVES,
  WEAPONS,
} from '@/game/data';
import { formatTime, HudSnapshot, HYPER_MODE_DURATION, TIMED_MODE_DURATION } from '@/game/types';
import { GameIcon } from './GameIcon';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { BiomeIcon, ChallengeKindIcon, CurseIcon, ModeIcon, NightEventIcon, UltimateIcon } from './UiGlyph';

interface HudProps {
  hud: HudSnapshot;
  muted: boolean;
  isTouch: boolean;
  isPlaying?: boolean;
  mobileLeftHanded?: boolean;
  mobileJoystickMode?: 'floating' | 'fixed';
  mobileButtonScale?: number;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onTriggerDash?: () => void;
  onTriggerUlt?: () => void;
  onJoystickMove: (x: number, y: number, active: boolean) => void;
}

export function Hud({
  hud,
  muted,
  isTouch,
  isPlaying = true,
  mobileLeftHanded = false,
  mobileJoystickMode = 'floating',
  mobileButtonScale = 1,
  onToggleMute,
  onTogglePause,
  onTriggerDash,
  onTriggerUlt,
  onJoystickMove,
}: HudProps) {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);
  const joyArrowRef = useRef<HTMLDivElement | null>(null);
  const [mobilePassivesOpen, setMobilePassivesOpen] = useState(false);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const joyModeRef = useRef(mobileJoystickMode);
  joyModeRef.current = mobileJoystickMode;
  const leftHandedRef = useRef(mobileLeftHanded);
  leftHandedRef.current = mobileLeftHanded;
  const resetDragRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!isPlaying) {
      resetDragRef.current();
    }
  }, [isPlaying]);

  useEffect(() => {
    let activeTouchId: number | null = null;
    let activePointerId: number | null = null;
    let originX = 0;
    let originY = 0;
    const maxR = 44;

    const showJoyVisual = (ox: number, oy: number, dx: number, dy: number) => {
      const base = joyBaseRef.current;
      const knob = joyKnobRef.current;
      const arrow = joyArrowRef.current;
      if (!base || !knob) return;
      base.style.opacity = '1';
      base.style.transform = `translate3d(${ox - maxR}px, ${oy - maxR}px, 0)`;
      knob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      if (arrow) {
        const mag = Math.hypot(dx, dy);
        if (mag > 6) {
          const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
          arrow.style.opacity = '0.9';
          arrow.style.transform = `rotate(${deg.toFixed(1)}deg)`;
        } else {
          arrow.style.opacity = '0';
        }
      }
    };

    const getFixedAnchor = () => {
      const w = typeof window !== 'undefined' ? window.innerWidth : 390;
      const h = typeof window !== 'undefined' ? window.innerHeight : 844;
      const anchorX = leftHandedRef.current ? w - 82 : 82;
      const anchorY = h - 104;
      return { anchorX, anchorY };
    };

    const hideJoyVisual = () => {
      const base = joyBaseRef.current;
      const knob = joyKnobRef.current;
      const arrow = joyArrowRef.current;
      if (arrow) arrow.style.opacity = '0';
      if (joyModeRef.current === 'fixed' && base && knob) {
        const { anchorX, anchorY } = getFixedAnchor();
        base.style.opacity = '0.45';
        base.style.transform = `translate3d(${anchorX - maxR}px, ${anchorY - maxR}px, 0)`;
        knob.style.transform = 'translate3d(0px, 0px, 0)';
        return;
      }
      if (base) base.style.opacity = '0';
    };

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'button, a, input, select, textarea, .overlay, .dev-hud-panel, .hud-mobile-abilities, #stats-panel, [data-sonner-toaster]'
        )
      );
    };

    const updateFromPoint = (clientX: number, clientY: number, isTouchInput: boolean) => {
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.hypot(dx, dy);
      const deadzone = isTouchInput ? 5 : 3;

      if (dist < deadzone) {
        onJoystickMove(0, 0, false);
        if (isTouchInput) showJoyVisual(originX, originY, 0, 0);
        return;
      }

      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
        if (joyModeRef.current !== 'fixed') {
          originX = clientX - dx;
          originY = clientY - dy;
        }
      }

      if (isTouchInput) showJoyVisual(originX, originY, dx, dy);
      onJoystickMove(dx / maxR, dy / maxR, true);
    };

    const resetDrag = () => {
      activeTouchId = null;
      activePointerId = null;
      hideJoyVisual();
      onJoystickMove(0, 0, false);
    };
    resetDragRef.current = resetDrag;

    const handleTouchStart = (e: TouchEvent) => {
      if (!isPlayingRef.current || activeTouchId !== null) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (isInteractiveTarget(touch.target ?? e.target)) continue;
        activeTouchId = touch.identifier;
        if (joyModeRef.current === 'fixed') {
          const { anchorX, anchorY } = getFixedAnchor();
          originX = anchorX;
          originY = anchorY;
          updateFromPoint(touch.clientX, touch.clientY, true);
        } else {
          originX = touch.clientX;
          originY = touch.clientY;
          showJoyVisual(originX, originY, 0, 0);
          onJoystickMove(0, 0, false);
        }
        if (e.cancelable) e.preventDefault();
        return;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isPlayingRef.current) {
        if (activeTouchId !== null) resetDrag();
        return;
      }

      if (activeTouchId === null) {
        if (activePointerId !== null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const candidate = e.changedTouches[i];
          if (isInteractiveTarget(candidate.target ?? e.target)) continue;
          activeTouchId = candidate.identifier;
          originX = candidate.clientX;
          originY = candidate.clientY;
          showJoyVisual(originX, originY, 0, 0);
          if (e.cancelable) e.preventDefault();
          return;
        }
        return;
      }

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
      let stillActive = false;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === activeTouchId) {
          stillActive = true;
          break;
        }
      }
      if (!stillActive) {
        resetDrag();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!isPlayingRef.current || e.pointerType === 'touch' || activeTouchId !== null) return;
      if (e.button !== 0 || isInteractiveTarget(e.target)) return;

      activePointerId = e.pointerId;
      originX = e.clientX;
      originY = e.clientY;
      onJoystickMove(0, 0, false);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      if (!isPlayingRef.current) {
        resetDrag();
        return;
      }
      updateFromPoint(e.clientX, e.clientY, false);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        resetDrag();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) resetDrag();
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: false });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('blur', resetDrag);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', resetDrag);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [onJoystickMove]);

  const currentChar = CHARACTERS.find((c) => c.name === hud.charName) || CHARACTERS[0];
  const ultCharge = Math.max(0, Math.min(100, hud.ultCharge ?? 0));
  const ultReady = ultCharge >= 100;
  const dashCd = Math.max(0, hud.dashCooldown ?? 0);
  const dashMaxCd = Math.max(0.5, hud.dashMaxCooldown ?? 4);
  const dashReady = dashCd <= 0;
  const dashFillPct = dashReady ? 100 : Math.max(0, Math.min(100, (1 - dashCd / dashMaxCd) * 100));
  const activeMap = MAPS.find((m) => m.id === hud.mapId) || MAPS[0];
  const activeDiff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];

  const triggerMobileDash = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!dashReady) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(16);
    }
    onTriggerDash?.();
  };

  const triggerMobileUlt = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!ultReady) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([22, 26, 36]);
    }
    onTriggerUlt?.();
  };

  const ringCirc = 2 * Math.PI * 28;

  const lowHp = hud.maxHp > 0 && hud.hp / hud.maxHp <= 0.3;
  const nearLevelUp = hud.xpPercent >= 85;
  const feverTier = hud.comboFeverTier ?? 0;
  const feverRoman = feverTier === 3 ? 'III' : feverTier === 2 ? 'II' : feverTier === 1 ? 'I' : '';
  const feverTitle =
    feverTier === 3
      ? 'Febre III — Êxtase: +30% Ataque, -15% Recarga, +20% Ouro'
      : feverTier === 2
        ? 'Febre II — Frenesi: +18% Ataque, -10% Recarga'
        : 'Febre I — Ritmo: +10% Velocidade, +10% XP';
  const padScale = Math.max(0.82, Math.min(1.22, mobileButtonScale));

  return (
    <div
      id="hud"
      className={`${isTouch ? 'is-touch' : ''} ${mobileLeftHanded ? 'is-left-handed' : ''}`}
      style={{ '--mobile-pad-scale': String(padScale) } as React.CSSProperties}
    >
      <div id="xp-bar-container" className={nearLevelUp ? 'near-levelup' : ''}>
        <div id="xp-bar-fill" style={{ width: `${hud.xpPercent}%` }} />
      </div>

      <div id="hud-top">
        <div id="hud-left">
          <div className={`hud-hp-card ${lowHp ? 'is-low-hp low-hp' : ''}`}>
            <div className="hud-hp-header">
              <span className="hud-char-label">
                <GameIcon kind="char" id={currentChar.id} size={15} />
                <span className="hud-char-name">{hud.charName}</span>
                <span key={hud.level} className="hud-lvl-chip">NV {hud.level}</span>
              </span>
              <span className="hud-hp-text">
                <span className="hud-hp-icon">
                  <Heart size={10} fill="currentColor" />
                </span>
                {hud.hp}/{hud.maxHp}
                {(hud.shield ?? 0) > 0 && (
                  <span className="hud-shield-readout">
                    <Shield size={10} />
                    {hud.shield}
                  </span>
                )}
              </span>
            </div>
            <div className="hud-hp-bar-bg">
              <div
                className="hud-hp-bar-fill"
                style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
              />
              {(hud.shield ?? 0) > 0 && (
                <div
                  className="hud-shield-bar-fill"
                  style={{
                    width: `${Math.min(100, ((hud.shield ?? 0) / Math.max(1, hud.maxHp)) * 100)}%`,
                  }}
                />
              )}
            </div>
          </div>

          <div id="inventory-panel">
            {hud.weapons.length > 0 && (
              <div className="inv-row">
                {hud.weapons.map((w) => {
                  const wDef = WEAPONS[w.id];
                  if (!wDef) return null;
                  const canEvolve = Boolean(
                    !w.evolved &&
                      w.level >= wDef.maxLevel &&
                      hud.passives.some((ps) => ps.id === wDef.evolution.passive)
                  );
                  return (
                    <div
                      key={w.id}
                      className={`inv-slot filled ${w.evolved ? 'evolved' : ''} ${canEvolve ? 'evo-ready' : ''}`}
                      title={`${
                        w.evolved
                          ? `${wDef.evolution.name} (${
                              w.level >= getEvolvedWeaponMaxLevel(w.id)
                                ? '★ MÁX'
                                : `★ +${Math.max(0, w.level - wDef.maxLevel)}/${EVOLVED_WEAPON_MAX_EXTRA_LEVELS}`
                            })`
                          : `${wDef.name} (Nv.${w.level}/${wDef.maxLevel})`
                      }`}
                    >
                      <GameIcon kind="weapon" id={w.id} evolved={w.evolved} size={20} />
                      <span className="inv-slot-lvl">
                        {w.evolved
                          ? w.level > wDef.maxLevel
                            ? `★+${w.level - wDef.maxLevel}`
                            : '★'
                          : canEvolve
                            ? '!'
                            : w.level}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            {hud.passives.length > 0 && (
              <div className="inv-passives-wrap">
                <button
                  type="button"
                  className="inv-mobile-toggle"
                  onClick={() => setMobilePassivesOpen((v) => !v)}
                  aria-label="Alternar passivos no inventário"
                >
                  <span>+{hud.passives.length} Passivos</span>
                  {mobilePassivesOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                </button>
                <div className={`inv-row inv-row-passives ${mobilePassivesOpen ? 'is-open' : ''}`}>
                  {hud.passives.map((ps) => (
                    <div
                      key={ps.id}
                      className="inv-slot filled passive"
                      title={`${PASSIVES[ps.id].name} (Nv.${ps.level}/${PASSIVES[ps.id].maxLevel})`}
                    >
                      <GameIcon kind="passive" id={ps.id} size={18} />
                      <span className="inv-slot-lvl">{ps.level}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hud-center-stack">
          <div id="timer-panel">
            <div id="timer-display">
              <ModeIcon id={hud.mode} size={15} />
              <span>
                {hud.mode === 'timed' || hud.mode === 'daily_seed'
                  ? formatTime(Math.max(0, TIMED_MODE_DURATION - hud.elapsed))
                  : hud.mode === 'hyper'
                    ? formatTime(Math.max(0, HYPER_MODE_DURATION - hud.elapsed))
                    : formatTime(hud.elapsed)}
              </span>
            </div>
            <div id="wave-display">
              <BiomeIcon id={activeMap.id} size={11} />
              <span>
                Horda {Math.floor(hud.elapsed / 30) + 1} · {activeDiff.name}
              </span>
              {hud.adaptiveTier && (
                <span
                  className={`hud-adaptive-pill tier-${hud.adaptiveTier}`}
                  title={`Dificuldade adaptativa: ${hud.adaptiveLabel ?? 'Equilibrada'} (×${(hud.adaptiveIntensity ?? 1).toFixed(2)})`}
                >
                  <span className="hud-adaptive-dot" />
                  <span className="hud-hide-xs">{hud.adaptiveLabel}</span>
                </span>
              )}
            </div>
          </div>

          {hud.nightEvent && (
            <div
              className={`hud-event-banner event-${hud.nightEvent.kind}`}
              title={hud.nightEvent.subtitle ?? hud.nightEvent.title}
            >
              <div className="hud-event-row">
                <span className="hud-event-icon">
                  <NightEventIcon kind={hud.nightEvent.kind} size={13} />
                </span>
                <div className="hud-event-copy">
                  <span className="hud-event-title">{hud.nightEvent.title}</span>
                  {hud.nightEvent.subtitle && (
                    <span className="hud-event-sub">{hud.nightEvent.subtitle}</span>
                  )}
                </div>
                <span className="hud-event-timer">{Math.ceil(hud.nightEvent.timeLeft)}s</span>
              </div>
              <div className="hud-event-bar-track">
                <div
                  className="hud-event-bar-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, (hud.nightEvent.timeLeft / Math.max(1, hud.nightEvent.duration)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}

          {hud.bounty && (
            <div
              className={`hud-event-banner event-bounty ${hud.bounty.timeLeft <= 6 ? 'urgent' : ''}`}
              title={`Elimine ${hud.bounty.name} antes do tempo acabar para ganhar o Jackpot Dourado!`}
            >
              <div className="hud-event-row">
                <span className="hud-event-icon">
                  <Crown size={13} />
                </span>
                <div className="hud-event-copy">
                  <span className="hud-event-title">PROCURADO: {hud.bounty.name}</span>
                  <span className="hud-event-sub">Jackpot de Ouro, XP &amp; Orbe Raro</span>
                </div>
                <span className="hud-event-timer">{Math.max(0, Math.ceil(hud.bounty.timeLeft))}s</span>
              </div>
              <div className="hud-event-bar-track">
                <div
                  className="hud-event-bar-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, hud.bounty.hpPercent))}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <div id="stats-panel">
          <div className="hud-status-pills">
            {feverTier >= 1 && (
              <div
                className={`stat-pill status-fever status-fever-${feverTier}`}
                title={feverTitle}
              >
                <Zap size={11} />
                <span>FEBRE {feverRoman}</span>
              </div>
            )}
            {(hud.furyTimer ?? 0) > 0 && (
              <div className="stat-pill status-ember" title="Fúria ativa">
                <Flame size={11} />
                {Math.ceil(hud.furyTimer ?? 0)}s
              </div>
            )}
            {(hud.freezeTimer ?? 0) > 0 && (
              <div className="stat-pill status-ice" title="Tempo congelado">
                <Hourglass size={11} />
                {Math.ceil(hud.freezeTimer ?? 0)}s
              </div>
            )}
          </div>
          <div className="hud-primary-controls">
            <button
              type="button"
              className={`stat-pill hud-ability-btn ${ultReady ? 'ready-ult' : 'on-cooldown'}`}
              onClick={onTriggerUlt}
              title={`${currentChar.ultimate.name} (Q ou E): ${currentChar.ultimate.description}`}
            >
              <UltimateIcon charId={currentChar.id} size={13} />
              <span>{ultReady ? currentChar.ultimate.name.toUpperCase() : `${Math.floor(hud.ultCharge ?? 0)}%`}</span>
            </button>
            <button
              type="button"
              className={`stat-pill hud-ability-btn ${dashReady ? 'ready-dash' : 'on-cooldown'}`}
              onClick={onTriggerDash}
              title="Esquiva / Dash (Espaço ou Shift)"
            >
              <Wind size={13} />
              <span>{dashReady ? 'Dash' : `${(hud.dashCooldown ?? 0).toFixed(1)}s`}</span>
            </button>
            <div className="hud-counters">
              <div className="stat-pill" title="Abates">
                <Skull size={13} />
                <AnimatedNumber value={hud.kills} />
              </div>
              <div className="stat-pill" title="Ouro">
                <GameIcon kind="pickup" id="gold" size={14} />
                <AnimatedNumber value={hud.gold} />
              </div>
            </div>
            <div className="hud-action-btns">
              <button type="button" className="icon-btn" onClick={onToggleMute} title="Som (M)" aria-label="Alternar som">
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <button type="button" className="icon-btn" onClick={onTogglePause} title="Pausar (ESC)" aria-label="Pausar jogo">
                <Pause size={16} />
              </button>
            </div>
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
          <div className="hud-challenge-head">
            <span className="hud-challenge-title">
              <ChallengeKindIcon kind={hud.activeChallenge.kind} size={12} />
              <span>{hud.activeChallenge.title}</span>
            </span>
            <span className="hud-challenge-timer">
              {Math.floor(hud.activeChallenge.progress)}/{hud.activeChallenge.target} · {Math.max(0, Math.ceil(hud.activeChallenge.timeLeft))}s
            </span>
          </div>
          <div className="hud-challenge-bar">
            <div
              className="hud-challenge-fill"
              style={{
                width: `${Math.min(100, (hud.activeChallenge.progress / hud.activeChallenge.target) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Floating or fixed analog 360° touch joystick indicator */}
      <div
        ref={joyBaseRef}
        className={`mobile-joy-base ${mobileJoystickMode === 'fixed' ? 'is-fixed' : ''}`}
        aria-hidden="true"
      >
        <div ref={joyArrowRef} className="mobile-joy-arrow" />
        <div ref={joyKnobRef} className="mobile-joy-knob" />
      </div>

      {/* Right-thumb ergonomic mobile action pads (instant touch-down, multi-touch safe) */}
      <div className="hud-mobile-abilities">
        <button
          type="button"
          className={`mobile-pad pad-ult ${ultReady ? 'ready' : 'charging'}`}
          onPointerDown={triggerMobileUlt}
          aria-label={ultReady ? `Usar ${currentChar.ultimate.name}` : `Especial ${Math.floor(ultCharge)}%`}
        >
          <svg className="mobile-pad-ring" viewBox="0 0 64 64" aria-hidden="true">
            <circle className="mobile-pad-track" cx="32" cy="32" r="28" />
            <circle
              className="mobile-pad-fill"
              cx="32"
              cy="32"
              r="28"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringCirc * (1 - ultCharge / 100)}
            />
          </svg>
          <span className="mobile-pad-icon">
            <UltimateIcon charId={currentChar.id} size={22} />
          </span>
          <span className="mobile-pad-label">{ultReady ? 'ULT' : `${Math.floor(ultCharge)}%`}</span>
        </button>

        <button
          type="button"
          className={`mobile-pad pad-dash ${dashReady ? 'ready' : 'cooldown'}`}
          onPointerDown={triggerMobileDash}
          aria-label={dashReady ? 'Executar Dash' : `Dash em recarga ${dashCd.toFixed(1)}s`}
        >
          <svg className="mobile-pad-ring" viewBox="0 0 64 64" aria-hidden="true">
            <circle className="mobile-pad-track" cx="32" cy="32" r="28" />
            <circle
              className="mobile-pad-fill"
              cx="32"
              cy="32"
              r="28"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringCirc * (1 - dashFillPct / 100)}
            />
          </svg>
          <span className="mobile-pad-icon">
            <Wind size={22} />
          </span>
          <span className="mobile-pad-label">{dashReady ? 'DASH' : `${dashCd.toFixed(1)}s`}</span>
        </button>
      </div>

      {(hud.combo ?? 0) >= 15 && (() => {
        const combo = hud.combo ?? 0;
        const timerPct = Math.max(0, Math.min(100, ((hud.comboTimer ?? 0) / 3.8) * 100));
        const mult = combo >= 400 ? 2.0 : combo >= 200 ? 1.5 : combo >= 80 ? 1.25 : combo >= 25 ? 1.1 : 1;
        const feverLabel =
          combo >= 250
            ? 'ÊXTASE (+30% ATQ · -15% CD · +20% OURO)'
            : combo >= 120
              ? 'FRENESI (+18% ATQ · -10% CD)'
              : combo >= 50
                ? 'RITMO (+10% VEL · +10% XP)'
                : null;
        const tierColor =
          combo >= 250
            ? '#c796db'
            : combo >= 120
              ? '#d6525f'
              : combo >= 50
                ? '#d68842'
                : combo >= 25
                  ? '#cfa34e'
                  : '#b6a895';
        return (
          <div className="hud-combo-badge" style={{ borderColor: tierColor }}>
            <div className="hud-combo-row">
              <span className="hud-combo-count" style={{ color: tierColor }}>
                <Flame size={13} />
                {combo}x <span className="hud-hide-xs">ABATES</span>
              </span>
              {feverLabel ? (
                <span className="hud-combo-mult" style={{ color: tierColor }}>
                  {feverLabel}
                </span>
              ) : (
                mult > 1 && (
                  <span className="hud-combo-mult">
                    ×{mult.toFixed(2)} <span className="hud-hide-xs">XP/Ouro</span>
                  </span>
                )
              )}
            </div>
            <div className="hud-combo-bar">
              <div
                className="hud-combo-bar-fill"
                style={{ width: `${timerPct}%`, background: tierColor }}
              />
            </div>
          </div>
        );
      })()}
    </div>
  );
}
