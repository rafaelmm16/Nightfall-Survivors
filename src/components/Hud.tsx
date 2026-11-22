'use client';

import React, { useEffect } from 'react';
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
import { BiomeIcon, ChallengeKindIcon, CurseIcon, ModeIcon, UltimateIcon } from './UiGlyph';

interface HudProps {
  hud: HudSnapshot;
  muted: boolean;
  isTouch: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onTriggerDash?: () => void;
  onTriggerUlt?: () => void;
  onJoystickMove: (x: number, y: number, active: boolean) => void;
}

export function Hud({
  hud,
  muted,
  onToggleMute,
  onTogglePause,
  onTriggerDash,
  onTriggerUlt,
  onJoystickMove,
}: HudProps) {
  useEffect(() => {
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

  const currentChar = CHARACTERS.find((c) => c.name === hud.charName) || CHARACTERS[0];
  const ultReady = (hud.ultCharge ?? 0) >= 100;
  const dashReady = (hud.dashCooldown ?? 0) <= 0;
  const activeMap = MAPS.find((m) => m.id === hud.mapId) || MAPS[0];
  const activeDiff = DIFFICULTIES.find((d) => d.id === hud.difficulty) || DIFFICULTIES[1];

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
                        ? `${w.evolved ? `${wDef.evolution.name} (Evoluída)` : `${wDef.name} (Nv.${w.level}/${wDef.maxLevel})`}${
                            canEvolve ? ' — Pronta para evoluir' : ''
                          }\nDano: ${w.damageDealt.toLocaleString('pt-BR')} (${Math.round(
                            w.damageDealt / Math.max(1, hud.elapsed)
                          )} DPS)\nPassivo: ${PASSIVES[wDef.evolution.passive]?.name || ''}`
                        : 'Slot de Arma vazio'
                    }
                  >
                    {w && wDef && (
                      <>
                        <GameIcon kind="weapon" id={w.id} size={22} />
                        <span className="inv-slot-lvl">{w.evolved ? '★' : canEvolve ? '!' : w.level}</span>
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

        <div id="stats-panel">
          <div className="hud-status-pills">
            {hud.nightEvent && (
              <div className="stat-pill status-crimson" title={hud.nightEvent.title}>
                <Flame size={12} />
                {Math.ceil(hud.nightEvent.timeLeft)}s
              </div>
            )}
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

      <div className="hud-mobile-abilities">
        <button
          type="button"
          className={`stat-pill ${dashReady ? 'ready-dash' : 'on-cooldown'}`}
          onClick={onTriggerDash}
        >
          <Wind size={13} />
          {dashReady ? 'Dash' : `${(hud.dashCooldown ?? 0).toFixed(1)}s`}
        </button>
        <button
          type="button"
          className={`stat-pill ${ultReady ? 'ready-ult' : 'on-cooldown'}`}
          onClick={onTriggerUlt}
        >
          <UltimateIcon charId={currentChar.id} size={13} />
          {ultReady ? 'ULT' : `${Math.floor(hud.ultCharge ?? 0)}%`}
        </button>
      </div>

      {(hud.combo ?? 0) >= 5 && (() => {
        const combo = hud.combo ?? 0;
        const timerPct = Math.max(0, Math.min(100, ((hud.comboTimer ?? 0) / 3.8) * 100));
        const mult = combo >= 400 ? 2.0 : combo >= 200 ? 1.5 : combo >= 80 ? 1.25 : combo >= 25 ? 1.1 : 1;
        const dmgBonus = combo >= 400 ? 25 : combo >= 200 ? 18 : combo >= 80 ? 10 : combo >= 25 ? 5 : 0;
        const tierColor =
          combo >= 400
            ? '#c796db'
            : combo >= 200
              ? '#d6525f'
              : combo >= 80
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
              {mult > 1 && (
                <span className="hud-combo-mult">
                  ×{mult.toFixed(2)} <span className="hud-hide-xs">XP/Ouro · +{dmgBonus}% ATQ</span>
                </span>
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
