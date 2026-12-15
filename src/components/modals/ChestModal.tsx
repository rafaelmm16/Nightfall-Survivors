'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, Heart, Sparkles } from 'lucide-react';
import { gameAudio } from '@/game/audio';
import { WEAPONS, WeaponId } from '@/game/data';
import { ChestReward } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { MotionModalShell } from './MotionModalShell';

const ROULETTE_IDS: WeaponId[] = (Object.keys(WEAPONS) as WeaponId[]).slice(0, 10);

export function ChestModal({
  reward,
  onCollect,
  onSkip,
}: {
  reward: ChestReward;
  onCollect: () => void;
  onSkip: () => void;
}) {
  const [phase, setPhase] = useState<'spinning' | 'revealing' | 'done'>('spinning');
  const [spinIdx, setSpinIdx] = useState(0);
  const [revealedCount, setRevealedCount] = useState(0);
  const [tierBurst, setTierBurst] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const skipAnimation = useCallback(() => {
    clearTimers();
    setTierBurst(reward.tier >= 3 || reward.isEvolution);
    setRevealedCount(reward.items.length);
    setPhase('done');
  }, [clearTimers, reward.isEvolution, reward.items.length, reward.tier]);

  useEffect(() => {
    clearTimers();
    setPhase('spinning');
    setRevealedCount(0);
    setTierBurst(false);

    const totalSpins = reward.tier === 5 ? 11 : reward.tier === 3 ? 9 : 7;
    let elapsedMs = 0;

    for (let s = 0; s < totalSpins; s++) {
      const stepDelay = 55 + s * 16;
      elapsedMs += stepDelay;
      const t = window.setTimeout(() => {
        setSpinIdx((prev) => (prev + 1) % ROULETTE_IDS.length);
        gameAudio.playChestTick(s);
        if (s === totalSpins - 2 && (reward.tier >= 3 || reward.isEvolution)) {
          setTierBurst(true);
          if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate([18, 24, 30]);
          }
        }
      }, elapsedMs);
      timersRef.current.push(t);
    }

    const revealStart = elapsedMs + 140;
    const tRevealPhase = window.setTimeout(() => {
      setPhase('revealing');
    }, revealStart);
    timersRef.current.push(tRevealPhase);

    reward.items.forEach((item, idx) => {
      const tItem = window.setTimeout(() => {
        setRevealedCount(idx + 1);
        gameAudio.playChestReveal(Boolean(item.isEvolution || reward.tier === 5));
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(item.isEvolution ? [24, 30, 42] : 14);
        }
      }, revealStart + idx * 270);
      timersRef.current.push(tItem);
    });

    const tDone = window.setTimeout(() => {
      setPhase('done');
    }, revealStart + Math.max(1, reward.items.length) * 270 + 80);
    timersRef.current.push(tDone);

    return clearTimers;
  }, [clearTimers, reward]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (phase !== 'done') {
          skipAnimation();
        } else {
          onCollect();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (phase !== 'done') {
          skipAnimation();
        } else {
          onSkip();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCollect, onSkip, phase, skipAnimation]);

  const spinningWeaponId = ROULETTE_IDS[spinIdx % ROULETTE_IDS.length];
  const spinningWeaponName = useMemo(() => WEAPONS[spinningWeaponId]?.name ?? 'Tesouro', [spinningWeaponId]);

  const tagText =
    phase === 'spinning' && !tierBurst
      ? 'ABRINDO BAÚ...'
      : reward.tier === 5
        ? 'BAÚ MÍTICO · 5 RECOMPENSAS'
        : reward.tier === 3
          ? 'BAÚ RARO · 3 RECOMPENSAS'
          : reward.isEvolution
            ? 'EVOLUÇÃO DESPERTADA'
            : 'BAÚ DE TESOURO';

  const visibleItems = reward.items.slice(0, revealedCount);
  const showMainReward = phase !== 'spinning';

  return (
    <MotionModalShell
      panelClass={`panel chest-panel ${reward.isEvolution || reward.tier === 5 || tierBurst ? 'evolution' : ''} ${phase === 'spinning' ? 'is-spinning' : ''}`}
    >
      <div className="chest-tag">
        {(reward.tier >= 3 || reward.isEvolution) && tierBurst && <Sparkles size={12} />}
        <span>{tagText}</span>
      </div>

      <div className={`chest-emblem ${phase === 'spinning' ? 'roulette-spin' : 'roulette-landed'}`}>
        <span className="chest-main-icon">
          {!showMainReward ? (
            <GameIcon kind="weapon" id={spinningWeaponId} size={52} />
          ) : reward.items[0]?.itemId ? (
            <GameIcon
              kind={reward.items[0].kind === 'passive' ? 'passive' : 'weapon'}
              id={reward.items[0].itemId}
              evolved={reward.items[0].isEvolution}
              size={52}
            />
          ) : (
            <GameIcon kind="pickup" id="gold" size={48} />
          )}
        </span>
      </div>

      <div className="chest-reward-box">
        <h2>{showMainReward ? reward.title : spinningWeaponName}</h2>
        <p>{showMainReward ? reward.subtitle : 'Girando relíquias do Eclipse...'}</p>
      </div>

      {reward.items.length > 1 && (
        <div className="chest-multi-list">
          {visibleItems.map((item, idx) => (
            <div key={idx} className={`chest-multi-item chest-reveal-pop ${item.isEvolution ? 'evo' : ''}`}>
              <span className="chest-multi-ico">
                {item.itemId ? (
                  <GameIcon
                    kind={item.kind === 'passive' ? 'passive' : 'weapon'}
                    id={item.itemId}
                    evolved={item.isEvolution}
                    size={22}
                  />
                ) : (
                  <GameIcon kind="pickup" id="gold" size={20} />
                )}
              </span>
              <div className="chest-multi-text">
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </div>
            </div>
          ))}
        </div>
      )}

      {showMainReward && (
        <div className="chest-bonuses">
          <div className="chest-bonus-pill">
            <GameIcon kind="pickup" id="gold" size={14} />+{reward.gold} Ouro
          </div>
          <div className="chest-bonus-pill heal">
            <Heart size={13} fill="currentColor" />+{reward.heal} Vida
          </div>
        </div>
      )}

      <div className="modal-actions">
        {phase !== 'done' ? (
          <button type="button" className="btn-secondary chest-skip-anim-btn" onClick={skipAnimation}>
            <FastForward size={14} />
            Pular Animação
          </button>
        ) : (
          <>
            <button type="button" className="btn-primary" onClick={onCollect}>
              Coletar Tesouro
            </button>
            <button type="button" className="btn-secondary" onClick={onSkip}>
              Pular
            </button>
          </>
        )}
      </div>
    </MotionModalShell>
  );
}
