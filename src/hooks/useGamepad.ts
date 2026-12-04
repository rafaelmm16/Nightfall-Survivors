'use client';

import { MutableRefObject, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { triggerDash, triggerUltimate } from '@/game/engine';
import { EngineState } from '@/game/types';

export function rumbleGamepad(intensity = 0.5, durationMs = 120): void {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  try {
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      const act = (pad as unknown as {
        vibrationActuator?: {
          playEffect?: (type: string, opts: { duration: number; strongMagnitude: number; weakMagnitude: number }) => Promise<unknown>;
        };
      }).vibrationActuator;
      if (act?.playEffect) {
        act
          .playEffect('dual-rumble', {
            duration: durationMs,
            strongMagnitude: Math.min(1, intensity),
            weakMagnitude: Math.min(1, intensity * 0.6),
          })
          .catch(() => {});
      }
    }
  } catch {}
}

interface UseGamepadOptions {
  engRef: MutableRefObject<EngineState>;
  togglePause: () => void;
  applyUpgradeChoice: (index: number) => void;
  collectChest?: () => void;
  closeMerchant?: () => void;
  onRetry?: () => void;
  onBackToMenu?: () => void;
}

export function useGamepad({
  engRef,
  togglePause,
  applyUpgradeChoice,
  collectChest,
  closeMerchant,
  onRetry,
  onBackToMenu,
}: UseGamepadOptions): void {
  const prevButtonsRef = useRef<boolean[]>([]);
  const gamepadDrivingRef = useRef(false);

  useEffect(() => {
    let rafId = 0;

    const handleConnected = (e: GamepadEvent) => {
      const name = e.gamepad?.id?.split('(')[0]?.trim() || 'Controle';
      toast.success(`Controle conectado: ${name}`);
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('gamepadconnected', handleConnected);
    }

    const poll = () => {
      if (typeof navigator !== 'undefined' && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const pad = pads.find((p): p is Gamepad => Boolean(p && p.connected));
        if (pad) {
          const eng = engRef.current;
          const prev = prevButtonsRef.current;
          const isPressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
          const justPressed = (idx: number) => isPressed(idx) && !prev[idx];

          // Left analog stick + D-Pad
          let ax = pad.axes[0] ?? 0;
          let ay = pad.axes[1] ?? 0;
          if (Math.abs(ax) < 0.18) ax = 0;
          if (Math.abs(ay) < 0.18) ay = 0;
          if (isPressed(12)) ay -= 1; // D-pad Up
          if (isPressed(13)) ay += 1; // D-pad Down
          if (isPressed(14)) ax -= 1; // D-pad Left
          if (isPressed(15)) ax += 1; // D-pad Right

          if (eng.state === 'playing') {
            const mag = Math.hypot(ax, ay);
            if (mag > 0.1) {
              gamepadDrivingRef.current = true;
              eng.joyVec = { x: ax / Math.max(1, mag), y: ay / Math.max(1, mag), active: true };
            } else if (gamepadDrivingRef.current) {
              gamepadDrivingRef.current = false;
              eng.joyVec = { x: 0, y: 0, active: false };
            }

            if (justPressed(0) || justPressed(5) || justPressed(6)) {
              if (triggerDash(eng)) rumbleGamepad(0.35, 90);
            }
            if (justPressed(3) || justPressed(4) || justPressed(7)) {
              if (triggerUltimate(eng)) rumbleGamepad(0.85, 240);
            }
            if (justPressed(9)) {
              togglePause();
            }
          } else {
            if (gamepadDrivingRef.current) {
              gamepadDrivingRef.current = false;
              eng.joyVec = { x: 0, y: 0, active: false };
            }
            if (eng.state === 'paused') {
              if (justPressed(9) || justPressed(1)) {
                togglePause();
              }
            } else if (eng.state === 'levelup') {
              if (justPressed(2) || justPressed(4)) applyUpgradeChoice(0); // X / LB -> Card 1
              else if (justPressed(0)) applyUpgradeChoice(1); // A -> Card 2
              else if (justPressed(1) || justPressed(5)) applyUpgradeChoice(2); // B / RB -> Card 3
            } else if (eng.state === 'chest') {
              if (justPressed(0) || justPressed(1) || justPressed(9)) collectChest?.();
            } else if (eng.state === 'merchant') {
              if (justPressed(1) || justPressed(9)) closeMerchant?.();
            } else if (eng.state === 'gameover') {
              if (justPressed(0)) onRetry?.();
              else if (justPressed(1)) onBackToMenu?.();
            }
          }

          prevButtonsRef.current = pad.buttons.map((b) => b.pressed);
        } else {
          // Reset joystick & button states cleanly if controller disconnects
          if (gamepadDrivingRef.current) {
            gamepadDrivingRef.current = false;
            engRef.current.joyVec = { x: 0, y: 0, active: false };
          }
          if (prevButtonsRef.current.length > 0) {
            prevButtonsRef.current = [];
          }
        }
      }
      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(rafId);
      if (typeof window !== 'undefined') {
        window.removeEventListener('gamepadconnected', handleConnected);
      }
    };
  }, [applyUpgradeChoice, closeMerchant, collectChest, engRef, onBackToMenu, onRetry, togglePause]);
}
