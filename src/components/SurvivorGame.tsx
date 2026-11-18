'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gameAudio } from '@/game/audio';
import { ArcanaId, CHARACTERS, CurseId, DifficultyId, MapId, MAPS, WeaponId } from '@/game/data';
import { Enemy, Player } from '@/game/entities';
import {
  buildUpgradePool,
  createInitialEngineState,
  spawnEnemy,
  spawnScatteredItems,
  triggerDash,
  triggerUltimate,
  updateEngine,
} from '@/game/engine';
import { renderGame } from '@/game/renderer';
import { getTodayKey } from '@/game/storage';
import {
  ChestReward,
  DEFAULT_SETTINGS,
  EngineState,
  GameMode,
  GameState,
  HudSnapshot,
  UpgradeChoice,
} from '@/game/types';
import { useMetaProgress } from '@/hooks/useMetaProgress';
import { DevHudPanel } from './DevHudPanel';
import { Hud } from './Hud';
import { MainMenu } from './MainMenu';
import { ChestModal, GameOverModal, LevelUpModal, PauseModal } from './Modals';

export default function SurvivorGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<GameState>('menu');
  const [selectedCharId, setSelectedCharId] = useState<string>('alaric');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyId>('normal');
  const [selectedMode, setSelectedMode] = useState<GameMode>('timed');
  const [selectedMapId, setSelectedMapId] = useState<MapId>('graveyard');
  const [selectedCurses, setSelectedCurses] = useState<CurseId[]>([]);
  const [selectedArcana, setSelectedArcana] = useState<ArcanaId>('multishot');
  const [rerollsLeft, setRerollsLeft] = useState(3);
  const [banishesLeft, setBanishesLeft] = useState(2);
  const {
    meta,
    metaRef,
    highScore,
    runHistory,
    unlockToast,
    grantUnlock,
    incrementTotalEvos,
    buyPermUpgrade,
    refundAllPermUpgrades,
    buyCharacter,
    buyWeapon,
    buyAuraSkin,
    updateSettings,
    claimDailyChallenge,
    handleDailyProgress,
    claimAchievement,
    recordRunEnd,
    handleExportSave,
    handleImportSave,
    devUnlockAll,
    devAddGold,
    devResetMeta,
  } = useMetaProgress(setSelectedCharId);
  const [muted, setMuted] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [upgradeChoices, setUpgradeChoices] = useState<UpgradeChoice[]>([]);
  const [chestReward, setChestReward] = useState<ChestReward | null>(null);
  const [devMode, setDevMode] = useState(false);
  const [godMode, setGodMode] = useState(false);
  const [timeScale, setTimeScale] = useState<1 | 2 | 3>(1);
  const timeScaleRef = useRef<1 | 2 | 3>(1);
  timeScaleRef.current = timeScale;

  const [hud, setHud] = useState<HudSnapshot>({
    charName: 'Kael, o Andarilho',
    charIcon: '⚔️',
    hp: 100,
    maxHp: 100,
    damageMult: 1,
    cooldownMult: 1,
    speed: 205,
    pickupRadius: 85,
    level: 1,
    xpPercent: 0,
    elapsed: 0,
    kills: 0,
    gold: 0,
    weapons: [],
    passives: [],
    boss: null,
    difficulty: 'normal',
    mode: 'timed',
  });

  const engRef = useRef<EngineState>(createInitialEngineState());

  const clearInputs = useCallback(() => {
    const eng = engRef.current;
    eng.keys = {};
    eng.joyVec = { x: 0, y: 0, active: false };
  }, []);

  const syncHud = useCallback((activeBoss: Enemy | null = null) => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    setHud({
      charName: p.charDef.name,
      charIcon: p.charDef.icon,
      hp: Math.max(0, Math.ceil(p.hp)),
      maxHp: p.maxHp,
      damageMult: p.damageMult,
      cooldownMult: p.cooldownMult,
      speed: Math.round(p.speed),
      pickupRadius: Math.round(p.pickupRadius),
      level: p.level,
      xpPercent: Math.min(100, (p.xp / p.xpToNext) * 100),
      elapsed: eng.elapsed,
      kills: p.kills,
      gold: p.gold,
      weapons: Object.entries(p.weapons).map(([id, w]) => ({
        id: id as WeaponId,
        level: w.level,
        damageDealt: w.damageDealt,
        evolved: w.evolved,
      })),
      passives: Object.entries(p.passives).map(([id, level]) => ({
        id: id as HudSnapshot['passives'][number]['id'],
        level: level || 1,
      })),
      boss: activeBoss
        ? {
            name: activeBoss.type.name,
            hpPercent: Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100),
          }
        : null,
      difficulty: eng.difficulty,
      mode: eng.mode,
      mapId: eng.mapId,
      curses: eng.curses,
      worldDestroyed: eng.worldDestroyed,
      activeChallenge: eng.activeChallenge ? { ...eng.activeChallenge } : null,
      dashCooldown: p.dashCooldown,
      furyTimer: p.furyBuffTimer,
      freezeTimer: eng.freezeTimer,
      revivalsLeft: Math.max(0, (p.passives.revival || 0) - p.revivalsUsed),
      combo: eng.comboCount ?? 0,
      ultCharge: eng.ultCharge ?? 0,
      nightEvent: eng.nightEvent ? { ...eng.nightEvent } : null,
    });
  }, []);

  const toggleCurse = useCallback((id: CurseId) => {
    setSelectedCurses((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }, []);

  const startGame = useCallback(
    (charId: string, diffId: DifficultyId, modeId: GameMode, mapId: MapId = selectedMapId) => {
      gameAudio.init();
      gameAudio.startMusic();
      const charDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
      const fresh = createInitialEngineState(diffId, modeId, mapId, selectedCurses, [selectedArcana]);
      fresh.state = 'playing';
      fresh.godMode = godMode;
      fresh.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings };
      fresh.player = new Player(charDef, metaRef.current.permUpgrades);
      fresh.player.arcanas = [selectedArcana];
      fresh.ultCharge = fresh.player.initialUltCharge;
      if (selectedCurses.includes('glass')) {
        fresh.player.baseMaxHp = Math.max(1, Math.round(fresh.player.baseMaxHp * 0.65));
        fresh.player.maxHp = fresh.player.baseMaxHp;
        fresh.player.hp = fresh.player.maxHp;
        fresh.player.baseDamageMult *= 1.45;
      }
      engRef.current = fresh;
      setRerollsLeft(fresh.rerollsLeft ?? 3);
      setBanishesLeft(fresh.banishesLeft ?? 2);

      const viewW = window.innerWidth;
      const viewH = window.innerHeight;
      for (let i = 0; i < 4; i++) {
        spawnEnemy(fresh, viewW, viewH);
      }
      spawnScatteredItems(fresh, 14, 180, 760);

      clearInputs();
      setUpgradeChoices([]);
      setGameState('playing');
      syncHud(null);
    },
    [clearInputs, godMode, selectedArcana, selectedCurses, selectedMapId, syncHud]
  );

  const togglePause = useCallback(() => {
    const eng = engRef.current;
    if (eng.state === 'playing') {
      eng.state = 'paused';
      clearInputs();
      setGameState('paused');
      syncHud(null);
    } else if (eng.state === 'paused') {
      eng.state = 'playing';
      clearInputs();
      setGameState('playing');
      syncHud(null);
    }
  }, [clearInputs, syncHud]);

  const backToMenu = useCallback(() => {
    gameAudio.stopMusic();
    engRef.current.state = 'menu';
    clearInputs();
    setGameState('menu');
  }, [clearInputs]);

  const applyUpgradeChoice = useCallback(
    (index: number) => {
      const eng = engRef.current;
      const p = eng.player;
      const choice = eng.upgradeChoices[index];
      if (!p || !choice) return;

      if (choice.kind === 'weapon') {
        const wId = choice.id as WeaponId;
        if (choice.fusionConsume) {
          for (const oldId of choice.fusionConsume) {
            delete p.weapons[oldId];
          }
          p.addWeapon(wId, true);
          p.evolveWeapon(wId);
          gameAudio.playChest();
          incrementTotalEvos();
        } else if (choice.isEvolution) {
          p.evolveWeapon(wId);
          gameAudio.playChest();
          incrementTotalEvos();
        } else {
          p.addWeapon(wId, eng.mode === 'infinite');
        }
      } else {
        p.addPassive(choice.id as HudSnapshot['passives'][number]['id'], eng.mode === 'infinite');
      }

      for (const e of eng.enemies) {
        if (e.hp <= 0) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 160) {
          e.knockX += (dx / d) * 360;
          e.knockY += (dy / d) * 360;
        }
      }
      eng.visualEffects.push({
        kind: 'explosion',
        x: p.x,
        y: p.y,
        radius: 150,
        life: 0.3,
        maxLife: 0.3,
      });

      eng.state = 'playing';
      clearInputs();
      setGameState('playing');
      syncHud(null);
    },
    [clearInputs, incrementTotalEvos, syncHud]
  );

  const handleToggleMute = useCallback(() => {
    setMuted(gameAudio.toggleMute());
  }, []);

  const handleJoystickMove = useCallback((x: number, y: number, active: boolean) => {
    engRef.current.joyVec = { x, y, active };
  }, []);

  const toggleDevMode = useCallback(() => {
    setDevMode((prev) => !prev);
  }, []);

  const rerollUpgradeChoices = useCallback(() => {
    const eng = engRef.current;
    if (eng.state !== 'levelup' || (eng.rerollsLeft ?? 0) <= 0) return;
    const pool = buildUpgradePool(eng, metaRef.current.unlockedWeapons);
    if (pool.length === 0) return;
    eng.rerollsLeft = (eng.rerollsLeft ?? 0) - 1;
    setRerollsLeft(eng.rerollsLeft);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    setUpgradeChoices(shuffled);
    gameAudio.playGem();
  }, []);

  const banishUpgradeChoice = useCallback((index: number) => {
    const eng = engRef.current;
    const choice = eng.upgradeChoices[index];
    if (eng.state !== 'levelup' || !choice || (eng.banishesLeft ?? 0) <= 0) return;
    eng.banishesLeft = (eng.banishesLeft ?? 0) - 1;
    setBanishesLeft(eng.banishesLeft);
    eng.banishedIds = [...(eng.banishedIds ?? []), `${choice.kind}:${choice.id}`];
    const pool = buildUpgradePool(eng, metaRef.current.unlockedWeapons);
    if (pool.length === 0) {
      if (eng.player) {
        if (!(eng.curses || []).includes('no_heal')) {
          eng.player.hp = Math.min(eng.player.maxHp, eng.player.hp + 30);
        }
        eng.player.gold += 25;
      }
      eng.state = 'playing';
      clearInputs();
      setUpgradeChoices([]);
      setGameState('playing');
      syncHud(null);
      return;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    setUpgradeChoices(shuffled);
    gameAudio.playHit();
  }, [clearInputs, syncHud]);

  const handleTriggerDash = useCallback(() => {
    triggerDash(engRef.current);
  }, []);

  const collectChestModal = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (p && chestReward) {
      if (!(eng.curses || []).includes('no_heal')) {
        p.hp = Math.min(p.maxHp, p.hp + chestReward.heal);
      }
      p.gold += chestReward.gold;
      handleDailyProgress({ gold: chestReward.gold });
      const allowInf = eng.mode === 'infinite';
      for (const item of chestReward.items) {
        if (item.kind === 'weapon' && item.itemId) {
          const wId = item.itemId as WeaponId;
          if (item.fusionConsume) {
            for (const oldId of item.fusionConsume) {
              delete p.weapons[oldId];
            }
            p.addWeapon(wId, true);
            p.evolveWeapon(wId);
            incrementTotalEvos();
          } else if (item.isEvolution) {
            p.evolveWeapon(wId);
            incrementTotalEvos();
          } else {
            p.addWeapon(wId, allowInf);
          }
        } else if (item.kind === 'passive' && item.itemId) {
          p.addPassive(item.itemId as HudSnapshot['passives'][number]['id'], allowInf);
        }
      }
      gameAudio.playLevelUp();
    }
    setChestReward(null);
    engRef.current.state = 'playing';
    clearInputs();
    setGameState('playing');
    syncHud(null);
  }, [chestReward, clearInputs, handleDailyProgress, incrementTotalEvos, syncHud]);

  const skipChestModal = useCallback(() => {
    setChestReward(null);
    engRef.current.state = 'playing';
    clearInputs();
    setGameState('playing');
    syncHud(null);
  }, [clearInputs, syncHud]);

  useEffect(() => {
    setIsTouch(
      'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
    );
    const markTouch = () => setIsTouch(true);
    window.addEventListener('touchstart', markTouch, { passive: true, once: true });

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);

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

    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const eng = engRef.current;
      const viewW = window.innerWidth;
      const viewH = window.innerHeight;

      if (eng.state === 'playing') {
        updateEngine(eng, dt * timeScaleRef.current, viewW, viewH, {
          unlockedWeapons: metaRef.current.unlockedWeapons,
          onUnlock: grantUnlock,
          onClearInputs: clearInputs,
          onSyncHud: syncHud,
          onDailyProgress: handleDailyProgress,
          onLevelUp: (choices) => {
            setUpgradeChoices(choices);
            setGameState('levelup');
          },
          onChestOpen: (reward) => {
            setChestReward(reward);
            setGameState('chest');
          },
          onGameOver: (elapsed, kills, level, gold) => {
            gameAudio.stopMusic();
            const engNow = engRef.current;
            const charName = engNow.player?.charDef.name || 'Caçador';
            const mapName = MAPS.find((m) => m.id === engNow.mapId)?.name || 'Cemitério';
            recordRunEnd(
              {
                date: getTodayKey(),
                charName,
                mapName,
                elapsed,
                kills,
                level,
                gold,
              },
              {
                maxCombo: engNow.maxCombo,
                hasCurse: (engNow.curses?.length ?? 0) > 0,
              },
            );
            syncHud(null);
            setGameState('gameover');
          },
        });
      }

      renderGame(ctx, canvas, eng);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('touchstart', markTouch);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', clearInputs);
      window.removeEventListener('focus', clearInputs);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('pagehide', clearInputs);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [applyUpgradeChoice, clearInputs, grantUnlock, handleDailyProgress, recordRunEnd, syncHud, toggleDevMode, togglePause]);

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#0a0a12] text-slate-100 select-none font-sans"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {unlockToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-5 py-2.5 rounded-xl bg-amber-500/95 text-slate-950 font-black text-sm shadow-2xl border border-amber-200/70 animate-bounce">
          🔓 DESBLOQUEADO: {unlockToast}
        </div>
      )}

      {gameState !== 'menu' && (
        <Hud
          hud={hud}
          muted={muted}
          isTouch={isTouch}
          onToggleMute={handleToggleMute}
          onTogglePause={togglePause}
          onTriggerDash={handleTriggerDash}
          onTriggerUlt={() => {
            if (triggerUltimate(engRef.current)) syncHud(null);
          }}
          onJoystickMove={handleJoystickMove}
        />
      )}

      {gameState === 'menu' && (
        <MainMenu
          selectedCharId={selectedCharId}
          onSelectChar={setSelectedCharId}
          selectedDifficulty={selectedDifficulty}
          onSelectDifficulty={setSelectedDifficulty}
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          selectedMapId={selectedMapId}
          onSelectMap={(mId) => {
            setSelectedMapId(mId);
            engRef.current.mapId = mId;
          }}
          meta={meta}
          highScore={highScore}
          runHistory={runHistory}
          selectedCurses={selectedCurses}
          onToggleCurse={toggleCurse}
          selectedArcana={selectedArcana}
          onSelectArcana={setSelectedArcana}
          onStartGame={() => startGame(selectedCharId, selectedDifficulty, selectedMode, selectedMapId)}
          onBuyUpgrade={buyPermUpgrade}
          onRefundAll={refundAllPermUpgrades}
          onBuyCharacter={buyCharacter}
          onBuyWeapon={buyWeapon}
          onBuyAuraSkin={buyAuraSkin}
          onUpdateSettings={(patch) => {
            updateSettings(patch);
            engRef.current.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings, ...patch };
          }}
          onClaimDaily={claimDailyChallenge}
          onClaimAchievement={claimAchievement}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          devMode={devMode}
          onToggleDevMode={toggleDevMode}
          onDevUnlockAll={devUnlockAll}
          onDevAddGold={devAddGold}
          onDevResetMeta={devResetMeta}
        />
      )}

      {devMode && gameState === 'playing' && (
        <DevHudPanel
          engRef={engRef}
          unlockedWeapons={metaRef.current.unlockedWeapons}
          timeScale={timeScale}
          godMode={godMode}
          onSetTimeScale={setTimeScale}
          onSetGodMode={setGodMode}
          onOpenLevelUp={(choices) => {
            setUpgradeChoices(choices);
            setGameState('levelup');
          }}
          onSyncHud={syncHud}
          onClearInputs={clearInputs}
          onClose={toggleDevMode}
        />
      )}

      {gameState === 'levelup' && (
        <LevelUpModal
          choices={upgradeChoices}
          hud={hud}
          rerollsLeft={rerollsLeft}
          banishesLeft={banishesLeft}
          onSelect={applyUpgradeChoice}
          onReroll={rerollUpgradeChoices}
          onBanish={banishUpgradeChoice}
        />
      )}

      {gameState === 'chest' && chestReward && (
        <ChestModal reward={chestReward} onCollect={collectChestModal} onSkip={skipChestModal} />
      )}

      {gameState === 'paused' && (
        <PauseModal
          hud={hud}
          settings={{ ...DEFAULT_SETTINGS, ...meta.settings }}
          onUpdateSettings={(patch) => {
            updateSettings(patch);
            engRef.current.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings, ...patch };
          }}
          onResume={togglePause}
          onQuit={backToMenu}
        />
      )}

      {gameState === 'gameover' && (
        <GameOverModal
          hud={hud}
          history={runHistory}
          onRetry={() => startGame(selectedCharId, selectedDifficulty, selectedMode, selectedMapId)}
          onMenu={backToMenu}
        />
      )}
    </div>
  );
}
