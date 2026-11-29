'use client';

import { MutableRefObject, useEffect } from 'react';
import { EngineState } from '@/game/types';

const MOVE_KEY_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

interface UseGameInputOptions {
  engRef: MutableRefObject<EngineState>;
  clearInputs: () => void;
  toggleDevMode: () => void;
  togglePause: () => void;
  toggleMute?: () => void;
  closeMerchant?: () => void;
  applyUpgradeChoice: (index: number) => void;
}

export function useGameInput({
  engRef,
  clearInputs,
  toggleDevMode,
  togglePause,
  toggleMute,
  closeMerchant,
  applyUpgradeChoice,
}: UseGameInputOptions): void {
  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F9') {
        e.preventDefault();
        toggleDevMode();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      const eng = engRef.current;

      if (eng.state === 'playing' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyM' && !e.repeat && !isEditableTarget(e.target) && toggleMute) {
        if (eng.state === 'playing' || eng.state === 'paused' || eng.state === 'menu') {
          e.preventDefault();
          toggleMute();
          return;
        }
      }

      if (eng.state === 'levelup' && !e.repeat) {
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          e.preventDefault();
          applyUpgradeChoice(0);
          return;
        }
        if (e.code === 'Digit2' || e.code === 'Numpad2') {
          e.preventDefault();
          applyUpgradeChoice(1);
          return;
        }
        if (e.code === 'Digit3' || e.code === 'Numpad3') {
          e.preventDefault();
          applyUpgradeChoice(2);
          return;
        }
      }

      // Always track physically held movement keys (outside text inputs) so holding WASD/Arrows
      // across level-ups, chests, or pauses never drops movement when returning to 'playing'.
      if (!isEditableTarget(e.target) && MOVE_KEY_CODES.has(e.code)) {
        eng.keys[e.code] = true;
      } else if (eng.state === 'playing') {
        eng.keys[e.code] = true;
      }

      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat && !isEditableTarget(e.target)) {
        if (eng.state === 'playing' || eng.state === 'paused') {
          togglePause();
        } else if (eng.state === 'merchant' && e.code === 'Escape' && closeMerchant) {
          closeMerchant();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keys = engRef.current.keys;
      delete keys[e.code];
      const k = e.key.toLowerCase();
      if (k === 'w') delete keys['KeyW'];
      else if (k === 's') delete keys['KeyS'];
      else if (k === 'a') delete keys['KeyA'];
      else if (k === 'd') delete keys['KeyD'];
      else if (e.key === 'ArrowUp') delete keys['ArrowUp'];
      else if (e.key === 'ArrowDown') delete keys['ArrowDown'];
      else if (e.key === 'ArrowLeft') delete keys['ArrowLeft'];
      else if (e.key === 'ArrowRight') delete keys['ArrowRight'];
    };

    const handleVisibilityChange = () => {
      if (document.hidden) clearInputs();
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (engRef.current.state === 'playing') {
        // Block browser context menu without clearing held movement/joystick inputs
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });
    window.addEventListener('blur', clearInputs);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('pagehide', clearInputs);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', clearInputs);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('pagehide', clearInputs);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [applyUpgradeChoice, clearInputs, closeMerchant, engRef, toggleDevMode, toggleMute, togglePause]);
}
