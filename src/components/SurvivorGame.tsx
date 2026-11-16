'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gameAudio } from '@/game/audio';
import { CHARACTERS, DifficultyId, MapId, MAPS, PASSIVES, PassiveId, WEAPONS, WeaponId } from '@/game/data';
import { Enemy, Pickup, Player } from '@/game/entities';
import {
  buildUpgradePool,
  createInitialEngineState,
  spawnEnemy,
  spawnScatteredItems,
  triggerDash,
  updateEngine,
} from '@/game/engine';
import { renderGame } from '@/game/renderer';
import { getTodayKey } from '@/game/storage';
import {
  ChestReward,
  EngineState,
  GameMode,
  GameState,
  HudSnapshot,
  UpgradeChoice,
} from '@/game/types';
import { useMetaProgress } from '@/hooks/useMetaProgress';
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
      worldDestroyed: eng.worldDestroyed,
      activeChallenge: eng.activeChallenge ? { ...eng.activeChallenge } : null,
      dashCooldown: p.dashCooldown,
      furyTimer: p.furyBuffTimer,
      revivalsLeft: Math.max(0, (p.passives.revival || 0) - p.revivalsUsed),
    });
  }, []);

  const startGame = useCallback(
    (charId: string, diffId: DifficultyId, modeId: GameMode, mapId: MapId = selectedMapId) => {
      gameAudio.init();
      gameAudio.startMusic();
      const charDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
      const fresh = createInitialEngineState(diffId, modeId, mapId);
      fresh.state = 'playing';
      fresh.godMode = godMode;
      fresh.player = new Player(charDef, metaRef.current.permUpgrades);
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
    [clearInputs, godMode, selectedMapId, syncHud]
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
        if (choice.isEvolution) {
          p.evolveWeapon(wId);
          gameAudio.playChest();
          incrementTotalEvos();
        } else {
          p.addWeapon(wId, eng.mode === 'infinite');
        }
      } else {
        p.addPassive(choice.id as HudSnapshot['passives'][number]['id'], eng.mode === 'infinite');
      }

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
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    setUpgradeChoices(shuffled);
    gameAudio.playHit();
  }, []);

  const handleTriggerDash = useCallback(() => {
    triggerDash(engRef.current);
  }, []);

  const devLevelUp = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p || eng.state !== 'playing') return;
    const pool = buildUpgradePool(eng, metaRef.current.unlockedWeapons);
    if (pool.length === 0) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    eng.state = 'levelup';
    clearInputs();
    setUpgradeChoices(shuffled);
    setGameState('levelup');
  }, [clearInputs]);

  const devEvolveAll = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    for (const id of Object.keys(p.weapons) as WeaponId[]) {
      p.evolveWeapon(id);
    }
    gameAudio.playChest();
    syncHud(null);
  }, [syncHud]);

  const devGrantAllWeapons = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    for (const id of Object.keys(WEAPONS) as WeaponId[]) {
      if (!p.weapons[id]) {
        p.addWeapon(id, true);
      }
      p.evolveWeapon(id);
    }
    gameAudio.playChest();
    syncHud(null);
  }, [syncHud]);

  const devGrantAllPassives = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    for (const [id, def] of Object.entries(PASSIVES) as Array<[PassiveId, (typeof PASSIVES)[PassiveId]]>) {
      p.passives[id] = Math.max(p.passives[id] || 0, def.maxLevel);
    }
    p.recalcMaxHp(true);
    p.hp = p.maxHp;
    gameAudio.playLevelUp();
    syncHud(null);
  }, [syncHud]);

  const collectChestModal = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (p && chestReward) {
      p.hp = Math.min(p.maxHp, p.hp + chestReward.heal);
      p.gold += chestReward.gold;
      const allowInf = eng.mode === 'infinite';
      for (const item of chestReward.items) {
        if (item.kind === 'weapon' && item.itemId) {
          if (item.isEvolution) {
            p.evolveWeapon(item.itemId as WeaponId);
          } else {
            p.addWeapon(item.itemId as WeaponId, allowInf);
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
  }, [chestReward, clearInputs, syncHud]);

  const skipChestModal = useCallback(() => {
    setChestReward(null);
    engRef.current.state = 'playing';
    clearInputs();
    setGameState('playing');
    syncHud(null);
  }, [clearInputs, syncHud]);

  const devSpawnBoss = useCallback(() => {
    const eng = engRef.current;
    if (!eng.player) return;
    eng.bossCount++;
    const bossOrder = [
      'boss_vampire',
      'boss_necromancer',
      'boss_golem',
      'boss_dragon',
      'boss_reaper',
      'boss_hydra',
    ] as const;
    const bossType = bossOrder[(eng.bossCount - 1) % bossOrder.length];
    const boss = spawnEnemy(eng, window.innerWidth, window.innerHeight, bossType);
    eng.bannerText = `🛠️ DEV: ${boss.type.name}`;
    eng.bannerTimer = 2.0;
    syncHud(boss);
  }, [syncHud]);

  const devSpawnMiniBoss = useCallback(() => {
    const eng = engRef.current;
    if (!eng.player) return;
    const mb = spawnEnemy(eng, window.innerWidth, window.innerHeight, 'werewolf');
    mb.isMiniBoss = true;
    mb.maxHp = Math.round(mb.maxHp * 4.5);
    mb.hp = mb.maxHp;
    mb.damage = Math.round(mb.damage * 1.35);
    mb.radius = Math.round(mb.radius * 1.32);
    mb.xp *= 4;
    eng.bannerText = `🛠️ DEV MINICHEFE: ${mb.type.name}`;
    eng.bannerTimer = 2.0;
    syncHud(null);
  }, [syncHud]);

  const devTriggerChallenge = useCallback(() => {
    const eng = engRef.current;
    eng.activeChallenge = null;
    eng.challengeCooldown = 0;
  }, []);

  const devSpawnShrine = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    const kinds: Array<'fury' | 'heal' | 'gold'> = ['fury', 'heal', 'gold'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    eng.shrines = eng.shrines || [];
    eng.shrines.push({
      id: `dev_shrine_${Date.now()}`,
      kind,
      x: p.x - 85,
      y: p.y,
      radius: 52,
      progress: 0,
      duration: 2.5,
    });
  }, []);

  const devKillAllEnemies = useCallback(() => {
    const eng = engRef.current;
    for (const e of eng.enemies) {
      e.hp = 0;
    }
    eng.enemies = [];
    syncHud(null);
  }, [syncHud]);

  const devCycleSpeed = useCallback(() => {
    setTimeScale((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
  }, []);

  const devSpawnChest = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    eng.pickups.push(new Pickup(p.x + 70, p.y, 'chest', 1));
  }, []);

  const devAdvanceWave = useCallback(() => {
    const eng = engRef.current;
    eng.elapsed += 30;
    syncHud(null);
  }, [syncHud]);

  const devHealFull = useCallback(() => {
    const eng = engRef.current;
    if (!eng.player) return;
    eng.player.hp = eng.player.maxHp;
    syncHud(null);
  }, [syncHud]);

  const devToggleGodMode = useCallback(() => {
    setGodMode((prev) => {
      const next = !prev;
      engRef.current.godMode = next;
      return next;
    });
  }, []);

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
            recordRunEnd({
              date: getTodayKey(),
              charName,
              mapName,
              elapsed,
              kills,
              level,
              gold,
            });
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
          onSelectMap={setSelectedMapId}
          meta={meta}
          highScore={highScore}
          onStartGame={() => startGame(selectedCharId, selectedDifficulty, selectedMode, selectedMapId)}
          onBuyUpgrade={buyPermUpgrade}
          onRefundAll={refundAllPermUpgrades}
          onBuyCharacter={buyCharacter}
          onBuyWeapon={buyWeapon}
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
        <div className="dev-hud-panel">
          <span className="dev-tag">
            🛠️ DEV • E:{engRef.current.enemies.length} P:{engRef.current.projectiles.length}
          </span>
          <button type="button" className="dev-btn" onClick={devLevelUp}>
            ⬆️ +1 Nível
          </button>
          <button type="button" className="dev-btn" onClick={devEvolveAll}>
            ⚡ Evoluir
          </button>
          <button type="button" className="dev-btn" onClick={devGrantAllWeapons}>
            🗡️ Armas
          </button>
          <button type="button" className="dev-btn" onClick={devGrantAllPassives}>
            🔮 Passivos
          </button>
          <button type="button" className="dev-btn" onClick={devSpawnBoss}>
            👹 Chefe
          </button>
          <button type="button" className="dev-btn" onClick={devSpawnMiniBoss}>
            ⚔️ Minichefe
          </button>
          <button type="button" className="dev-btn" onClick={devSpawnChest}>
            📦 Baú
          </button>
          <button type="button" className="dev-btn" onClick={devTriggerChallenge}>
            🎯 Missão
          </button>
          <button type="button" className="dev-btn" onClick={devSpawnShrine}>
            🔥 Altar
          </button>
          <button type="button" className="dev-btn" onClick={devAdvanceWave}>
            ⏩ +30s
          </button>
          <button type="button" className="dev-btn" onClick={devHealFull}>
            ❤️ Curar
          </button>
          <button type="button" className="dev-btn" onClick={devKillAllEnemies}>
            💀 Limpar
          </button>
          <button type="button" className={`dev-btn ${timeScale > 1 ? 'active' : ''}`} onClick={devCycleSpeed}>
            ⏱️ {timeScale}x
          </button>
          <button type="button" className={`dev-btn ${godMode ? 'active' : ''}`} onClick={devToggleGodMode}>
            🛡️ God: {godMode ? 'ON' : 'OFF'}
          </button>
          <button type="button" className="dev-btn danger" onClick={toggleDevMode}>
            ✖
          </button>
        </div>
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

      {gameState === 'paused' && <PauseModal hud={hud} onResume={togglePause} onQuit={backToMenu} />}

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
