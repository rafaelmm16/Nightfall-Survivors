'use client';

import { MutableRefObject, useEffect } from 'react';
import { EngineState } from '@/game/types';

interface UseGameInputOptions {
  engRef: MutableRefObject<EngineState>;
  clearInputs: () => void;
  toggleDevMode: () => void;
  togglePause: () => void;
  applyUpgradeChoice: (index: number) => void;
}

export function useGameInput({
  engRef,
  clearInputs,
  toggleDevMode,
  togglePause,
  applyUpgradeChoice,
}: UseGameInputOptions): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F9') {
        e.preventDefault();
        toggleDevMode();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.ctrlKey || e.metaKey || e.altKey) {
        clearInputs();
        return;
      }
      const eng = engRef.current;
      if (eng.state === 'levelup') {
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
      if (eng.state === 'playing') {
        eng.keys[e.code] = true;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (eng.state === 'playing' || eng.state === 'paused') {
          togglePause();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keys = engRef.current.keys;
      delete keys[e.code];
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        delete keys['KeyW'];
        delete keys['ArrowUp'];
      } else if (k === 's' || e.key === 'ArrowDown') {
        delete keys['KeyS'];
        delete keys['ArrowDown'];
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        delete keys['KeyA'];
        delete keys['ArrowLeft'];
      } else if (k === 'd' || e.key === 'ArrowRight') {
        delete keys['KeyD'];
        delete keys['ArrowRight'];
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) clearInputs();
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (engRef.current.state === 'playing') {
        e.preventDefault();
      }
      engRef.current.keys = {};
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });
    window.addEventListener('blur', clearInputs);
    window.addEventListener('focus', clearInputs);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('pagehide', clearInputs);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', clearInputs);
      window.removeEventListener('focus', clearInputs);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('pagehide', clearInputs);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [applyUpgradeChoice, clearInputs, engRef, toggleDevMode, togglePause]);
}
