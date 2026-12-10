'use client';

import React, { useEffect, useRef } from 'react';
import {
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
} from 'lucide-react';
import { CHARACTERS, DIFFICULTIES, MAPS, PASSIVES, WEAPONS } from '@/game/data';
import { formatTime, HudSnapshot, HYPER_MODE_DURATION, TIMED_MODE_DURATION } from '@/game/types';
import { GameIcon } from './GameIcon';
import { BiomeIcon, ChallengeKindIcon, CurseIcon, ModeIcon, NightEventIcon, UltimateIcon } from './UiGlyph';

interface HudProps {
  hud: HudSnapshot;
  muted: boolean;
  isTouch: boolean;
  isPlaying?: boolean;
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
  onToggleMute,
  onTogglePause,
  onTriggerDash,
  onTriggerUlt,
  onJoystickMove,
}: HudProps) {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);
  const nippleZoneRef = useRef<HTMLDivElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const isTouchRef = useRef(isTouch);
  isTouchRef.current = isTouch;
  const resetDragRef = useRef<() => void>(() => {});

  // Analog 360° touch joystick powered by nipplejs on touch devices
  useEffect(() => {
    if (!isTouch || !isPlaying) return;
    const zone = nippleZoneRef.current;
    if (!zone) return;

    let cancelled = false;
    let manager: { destroy: () => void } | null = null;

    import('nipplejs')
      .then((mod) => {
        if (cancelled || !zone) return;
        const nipple = mod.default ?? mod;
        const mgr = nipple.create({
          zone,
          mode: 'dynamic',
          color: '#cfa34e',
          size: 108,
          restOpacity: 0.45,
          fadeTime: 180,
          multitouch: false,
        }) as unknown as {
          on: (
            event: string,
            cb: (evt: unknown, data?: { vector?: { x: number; y: number } }) => void
          ) => void;
          destroy: () => void;
        };
        mgr.on('move', (_evt, data) => {
          if (!isPlayingRef.current) return;
          const vx = data?.vector?.x ?? 0;
          const vy = -(data?.vector?.y ?? 0);
          const mag = Math.hypot(vx, vy);
          if (mag < 0.08) {
            onJoystickMove(0, 0, false);
          } else {
            onJoystickMove(vx, vy, true);
          }
        });
        mgr.on('end', () => {
          onJoystickMove(0, 0, false);
        });
        manager = mgr;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      onJoystickMove(0, 0, false);
      try {
        manager?.destroy();
      } catch {}
    };
  }, [isPlaying, isTouch, onJoystickMove]);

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
      if (!base || !knob) return;
      base.style.opacity = '1';
      base.style.transform = `translate3d(${ox - 44}px, ${oy - 44}px, 0)`;
      knob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    };

    const hideJoyVisual = () => {
      const base = joyBaseRef.current;
      if (base) base.style.opacity = '0';
    };

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('button, a, input, select, textarea, .overlay, .dev-hud-panel, .hud-mobile-abilities'));
    };

    const updateFromPoint = (clientX: number, clientY: number, isTouchInput: boolean) => {
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.hypot(dx, dy);

      if (dist < 3) {
        onJoystickMove(0, 0, false);
        if (isTouchInput) showJoyVisual(originX, originY, 0, 0);
        return;
      }

      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
        originX = clientX - dx;
        originY = clientY - dy;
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
      if (isTouchRef.current) return; // Handled by nipplejs analog touch zone
      if (!isPlayingRef.current || isInteractiveTarget(e.target)) return;
      if (activeTouchId !== null || e.changedTouches.length === 0) return;

      const touch = e.changedTouches[0];
      activeTouchId = touch.identifier;
      originX = touch.clientX;
      originY = touch.clientY;
      showJoyVisual(originX, originY, 0, 0);
      onJoystickMove(0, 0, false);
      if (e.cancelable) e.preventDefault();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      if (!isPlayingRef.current) {
        resetDrag();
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
  const [ultNoticeState, setUltNoticeState] = React.useState<'hidden' | 'visible' | 'fading'>('hidden');
  const prevUltReadyRef = React.useRef(false);

  useEffect(() => {
    if (!ultReady || !isPlaying) {
      prevUltReadyRef.current = ultReady;
      setUltNoticeState('hidden');
      return;
    }
    if (!prevUltReadyRef.current && ultReady) {
      prevUltReadyRef.current = true;
      setUltNoticeState('visible');
      const fadeTimer = setTimeout(() => setUltNoticeState('fading'), 2200);
      const hideTimer = setTimeout(() => setUltNoticeState('hidden'), 3600);
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [ultReady, isPlaying]);
  const dashCd = Math.max(0, hud.dashCooldown ?? 0);
  const dashMaxCd = Math.max(0.5, hud.dashMaxCooldown ?? 4);
  const dashReady = dashCd <= 0;
  const dashFillPct = dashReady ? 100 : Math.max(0, Math.min(100, (1 - dashCd / dashMaxCd) * 100));
  const activeMap = MAPS.find((m) => m.id === hud.mapId) || MAPS[0];
  const activeDiff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];

  const triggerMobileDash = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (!dashReady) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(16);
    }
    onTriggerDash?.();
  };

  const triggerMobileUlt = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (!ultReady) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([22, 26, 36]);
    }
    onTriggerUlt?.();
  };

  const ringCirc = 2 * Math.PI * 28;

  return (
    <div id="hud" className={isTouch ? 'is-touch' : ''}>
      <div id="xp-bar-container">
        <div id="xp-bar-fill" style={{ width: `${hud.xpPercent}%` }} />
        <span id="level-badge">NV {hud.level}</span>
      </div>

      <div id="hud-top">
        <div id="hud-left">
          <div className="hud-hp-card">
            <div className="hud-hp-header">
              <span className="hud-char-label">
                <GameIcon kind="char" id={currentChar.id} size={16} />
                <span className="hud-char-name">{hud.charName}</span>
                <span className="hud-mobile-lvl">NV {hud.level}</span>
              </span>
              <span className="hud-hp-text">
                <span className="hud-hp-icon">
                  <Heart size={11} fill="currentColor" />
                </span>
                {hud.hp}/{hud.maxHp}
                {(hud.shield ?? 0) > 0 && (
                  <span className="hud-shield-readout">
                    <Shield size={11} />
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
                        ? `${w.evolved ? `${wDef.evolution.name} (Evoluída${w.level > wDef.maxLevel ? ` +${w.level - wDef.maxLevel}` : ''})` : `${wDef.name} (Nv.${w.level}/${wDef.maxLevel})`}${
                            canEvolve ? ' — Pronta para evoluir' : ''
                          }\nDano: ${w.damageDealt.toLocaleString('pt-BR')} (${Math.round(
                            w.damageDealt / Math.max(1, hud.elapsed)
                          )} DPS)\nPassivo: ${PASSIVES[wDef.evolution.passive]?.name || ''}`
                        : 'Slot de Arma vazio'
                    }
                  >
                    {w && wDef && (
                      <>
                        <GameIcon kind="weapon" id={w.id} evolved={w.evolved} size={22} />
                        <span className="inv-slot-lvl">
                          {w.evolved
                            ? w.level > wDef.maxLevel
                              ? `★+${w.level - wDef.maxLevel}`
                              : '★'
                            : canEvolve
                              ? '!'
                              : w.level}
                        </span>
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
                        <GameIcon kind="passive" id={ps.id} size={20} />
                        <span className="inv-slot-lvl">{ps.level}</span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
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
        </div>

        <div id="stats-panel">
          <div className="hud-status-pills">
            {(hud.revivalsLeft ?? 0) > 0 && (
              <div className="stat-pill status-crimson" title="Ressurreições restantes">
                <Flame size={12} />x{hud.revivalsLeft}
              </div>
            )}
            {(hud.parryChance ?? 0) > 0 && (
              <div
                className="stat-pill hud-hide-xs status-ice"
                title="Chance de Aparar (Parry) golpes e contra-atacar"
              >
                <Swords size={12} />
                Parry {hud.parryChance}%
              </div>
            )}
            {(hud.furyTimer ?? 0) > 0 && (
              <div className="stat-pill status-ember">
                <Flame size={12} />
                {Math.ceil(hud.furyTimer ?? 0)}s
              </div>
            )}
            {(hud.freezeTimer ?? 0) > 0 && (
              <div className="stat-pill status-ice">
                <Hourglass size={12} />
                {Math.ceil(hud.freezeTimer ?? 0)}s
              </div>
            )}
            {hud.curses && hud.curses.length > 0 && (
              <div className="stat-pill hud-hide-xs status-crimson" title="Maldições Ativas">
                {hud.curses.map((cId) => (
                  <CurseIcon key={cId} id={cId} size={12} />
                ))}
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
            <div className="stat-pill" title="Abates">
              <Skull size={13} />
              <span>{hud.kills}</span>
            </div>
            <div className="stat-pill" title="Ouro">
              <GameIcon kind="pickup" id="gold" size={14} />
              <span>{hud.gold}</span>
            </div>
            <button className="icon-btn" onClick={onToggleMute} title="Som (M)" aria-label="Alternar som">
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <button className="icon-btn" onClick={onTogglePause} title="Pausar (ESC)" aria-label="Pausar jogo">
              <Pause size={15} />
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
          <div className="hud-challenge-tag">MISSÃO</div>
          <div className="hud-challenge-head">
            <span className="hud-challenge-title">
              <ChallengeKindIcon kind={hud.activeChallenge.kind} size={13} />
              {hud.activeChallenge.title}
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
              +{hud.activeChallenge.rewardGold} ouro · +{hud.activeChallenge.rewardXp} XP
            </span>
          </div>
        </div>
      )}

      {ultNoticeState !== 'hidden' && isPlaying && (
        <button
          type="button"
          onClick={onTriggerUlt}
          style={{
            position: 'fixed',
            top: 96,
            left: '50%',
            transform:
              ultNoticeState === 'fading'
                ? 'translateX(-50%) translateY(-8px)'
                : 'translateX(-50%) translateY(0)',
            opacity: ultNoticeState === 'fading' ? 0 : 1,
            transition: 'opacity 1.4s ease-out, transform 1.4s ease-out',
            zIndex: 25,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 16px',
            borderRadius: 999,
            border: '1px solid rgba(253, 224, 71, 0.75)',
            background: 'linear-gradient(135deg, rgba(120, 53, 15, 0.9), rgba(88, 28, 135, 0.9))',
            color: '#fef08a',
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: '0.06em',
            boxShadow: '0 0 18px rgba(253, 224, 71, 0.45)',
            cursor: 'pointer',
            pointerEvents: ultNoticeState === 'fading' ? 'none' : 'auto',
          }}
        >
          <UltimateIcon charId={currentChar.id} size={15} />
          <span>ESPECIAL PRONTO! ({currentChar.ultimate.name.toUpperCase()}) · Q / E</span>
        </button>
      )}

      {/* Analog 360° nipplejs touch zone on the left half of the screen */}
      {isTouch && isPlaying && (
        <div
          ref={nippleZoneRef}
          className="mobile-nipple-zone"
          style={{
            position: 'fixed',
            left: 0,
            top: 90,
            bottom: 0,
            width: '55vw',
            zIndex: 6,
            touchAction: 'none',
            pointerEvents: 'auto',
          }}
          aria-hidden="true"
        />
      )}

      {/* Floating touch joystick indicator (desktop drag fallback) */}
      <div ref={joyBaseRef} className="mobile-joy-base" aria-hidden="true">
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

      {(hud.combo ?? 0) >= 5 && (() => {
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
