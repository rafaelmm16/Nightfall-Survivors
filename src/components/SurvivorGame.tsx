'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gameAudio } from '@/game/audio';
import { ACHIEVEMENTS, CHARACTERS, DifficultyId, getDailyChallengesForDate, MapId, MAPS, PERM_UPGRADES, PermUpgradeId, WEAPONS, WeaponId } from '@/game/data';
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
import {
  exportSaveData,
  getDefaultMeta,
  getTodayKey,
  importSaveData,
  loadHighScore,
  loadMeta,
  loadRunHistory,
  saveHighScoreIfBetter,
  saveMeta,
  saveRunHistory,
} from '@/game/storage';
import {
  ChestReward,
  EngineState,
  GameMode,
  GameState,
  getUpgradeCost,
  HighScore,
  HudSnapshot,
  MetaProgress,
  RunHistoryEntry,
  UpgradeChoice,
} from '@/game/types';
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
  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>([]);
  const [highScore, setHighScore] = useState<HighScore | null>(null);
  const [meta, setMeta] = useState<MetaProgress>(getDefaultMeta);
  const metaRef = useRef<MetaProgress>(meta);
  metaRef.current = meta;
  const [unlockToast, setUnlockToast] = useState<string | null>(null);
  const unlockToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [muted, setMuted] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [upgradeChoices, setUpgradeChoices] = useState<UpgradeChoice[]>([]);
  const [chestReward, setChestReward] = useState<ChestReward | null>(null);
  const [devMode, setDevMode] = useState(false);
  const [godMode, setGodMode] = useState(false);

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
      worldDestroyed: eng.worldDestroyed,
      activeChallenge: eng.activeChallenge ? { ...eng.activeChallenge } : null,
      dashCooldown: p.dashCooldown,
      furyTimer: p.furyBuffTimer,
    });
  }, []);

  const grantUnlock = useCallback(
    (opts: { charId?: string; weaponId?: WeaponId; label: string }) => {
      const current = metaRef.current;
      let changed = false;
      let nextChars = current.unlockedChars;
      let nextWeapons = current.unlockedWeapons;

      if (opts.charId && !current.unlockedChars.includes(opts.charId)) {
        nextChars = [...current.unlockedChars, opts.charId];
        changed = true;
      }
      if (opts.weaponId && !current.unlockedWeapons.includes(opts.weaponId)) {
        nextWeapons = [...current.unlockedWeapons, opts.weaponId];
        changed = true;
      }

      if (changed) {
        const updated: MetaProgress = { ...current, unlockedChars: nextChars, unlockedWeapons: nextWeapons };
        metaRef.current = updated;
        setMeta(updated);
        saveMeta(updated);
        setUnlockToast(opts.label);
        if (unlockToastTimerRef.current) clearTimeout(unlockToastTimerRef.current);
        unlockToastTimerRef.current = setTimeout(() => setUnlockToast(null), 4000);
        gameAudio.playChest();
      }
    },
    []
  );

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
          const cur = metaRef.current;
          const prevAch = cur.achievements ?? {
            claimed: [],
            stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
          };
          const updated: MetaProgress = {
            ...cur,
            achievements: {
              ...prevAch,
              stats: { ...prevAch.stats, totalEvos: prevAch.stats.totalEvos + 1 },
            },
          };
          metaRef.current = updated;
          setMeta(updated);
          saveMeta(updated);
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
    [clearInputs, godMode, syncHud]
  );

  const handleToggleMute = useCallback(() => {
    setMuted(gameAudio.toggleMute());
  }, []);

  const handleJoystickMove = useCallback((x: number, y: number, active: boolean) => {
    engRef.current.joyVec = { x, y, active };
  }, []);

  const buyPermUpgrade = useCallback((id: PermUpgradeId) => {
    gameAudio.init();
    const def = PERM_UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const current = metaRef.current;
    const lvl = current.permUpgrades[id] || 0;
    if (lvl >= def.maxLevel) return;
    const cost = getUpgradeCost(def.baseCost, def.costStep, lvl);
    if (current.totalGold < cost) return;

    const updated: MetaProgress = {
      ...current,
      totalGold: current.totalGold - cost,
      permUpgrades: { ...current.permUpgrades, [id]: lvl + 1 },
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playLevelUp();
  }, []);

  const refundAllPermUpgrades = useCallback(() => {
    gameAudio.init();
    const current = metaRef.current;
    let refunded = 0;
    for (const [id, lvl] of Object.entries(current.permUpgrades) as Array<[PermUpgradeId, number]>) {
      const def = PERM_UPGRADES.find((u) => u.id === id);
      if (!def || !lvl) continue;
      for (let i = 0; i < lvl; i++) {
        refunded += getUpgradeCost(def.baseCost, def.costStep, i);
      }
    }
    if (refunded === 0) return;

    const updated: MetaProgress = {
      ...current,
      totalGold: current.totalGold + refunded,
      permUpgrades: {},
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playChest();
  }, []);

  const buyCharacter = useCallback((charId: string) => {
    gameAudio.init();
    const def = CHARACTERS.find((c) => c.id === charId);
    if (!def || !def.unlockCost) return;
    const current = metaRef.current;
    if (current.unlockedChars.includes(charId) || current.totalGold < def.unlockCost) return;
    const updated: MetaProgress = {
      ...current,
      totalGold: current.totalGold - def.unlockCost,
      unlockedChars: [...current.unlockedChars, charId],
      unlockedWeapons: current.unlockedWeapons.includes(def.startWeapon)
        ? current.unlockedWeapons
        : [...current.unlockedWeapons, def.startWeapon],
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    setSelectedCharId(charId);
    gameAudio.playChest();
  }, []);

  const buyWeapon = useCallback((weaponId: WeaponId) => {
    gameAudio.init();
    const def = WEAPONS[weaponId];
    if (!def || !def.unlockCost) return;
    const current = metaRef.current;
    if (current.unlockedWeapons.includes(weaponId) || current.totalGold < def.unlockCost) return;
    const updated: MetaProgress = {
      ...current,
      totalGold: current.totalGold - def.unlockCost,
      unlockedWeapons: [...current.unlockedWeapons, weaponId],
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playChest();
  }, []);

  const claimDailyChallenge = useCallback((challengeId: string) => {
    gameAudio.init();
    const today = getTodayKey();
    const challenges = getDailyChallengesForDate(today);
    const def = challenges.find((c) => c.id === challengeId);
    if (!def) return;
    const current = metaRef.current;
    const daily =
      current.daily && current.daily.dateKey === today
        ? current.daily
        : { dateKey: today, progress: {}, claimed: [] };
    if (daily.claimed.includes(challengeId)) return;
    if ((daily.progress[challengeId] || 0) < def.target) return;

    const updated: MetaProgress = {
      ...current,
      totalGold: current.totalGold + def.rewardGold,
      daily: {
        ...daily,
        claimed: [...daily.claimed, challengeId],
      },
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playChest();
  }, []);

  const handleDailyProgress = useCallback(
    (patch: { kills?: number; bosses?: number; gold?: number; elapsed?: number; level?: number }) => {
      const today = getTodayKey();
      const challenges = getDailyChallengesForDate(today);
      const current = metaRef.current;
      const daily =
        current.daily && current.daily.dateKey === today
          ? current.daily
          : { dateKey: today, progress: {}, claimed: [] };
      const prevAch = current.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };

      let changed = current.daily?.dateKey !== today;
      const nextProgress = { ...daily.progress };

      for (const ch of challenges) {
        if (daily.claimed.includes(ch.id)) continue;
        const prev = nextProgress[ch.id] || 0;
        if (prev >= ch.target) continue;
        let next = prev;
        if (ch.kind === 'kills' && patch.kills) next = Math.min(ch.target, prev + patch.kills);
        else if (ch.kind === 'bosses' && patch.bosses) next = Math.min(ch.target, prev + patch.bosses);
        else if (ch.kind === 'gold' && patch.gold) next = Math.min(ch.target, prev + patch.gold);
        else if (ch.kind === 'survive_sec' && patch.elapsed !== undefined) next = Math.min(ch.target, Math.max(prev, patch.elapsed));
        else if (ch.kind === 'level' && patch.level !== undefined) next = Math.min(ch.target, Math.max(prev, patch.level));
        if (next !== prev) {
          nextProgress[ch.id] = next;
          changed = true;
        }
      }

      const nextStats = { ...prevAch.stats };
      if (patch.kills) {
        nextStats.totalKills += patch.kills;
        changed = true;
      }
      if (patch.bosses) {
        nextStats.totalBosses += patch.bosses;
        changed = true;
      }
      if (patch.elapsed !== undefined && patch.elapsed > nextStats.maxElapsed) {
        nextStats.maxElapsed = patch.elapsed;
        changed = true;
      }

      if (!changed) return;
      const updated: MetaProgress = {
        ...current,
        daily: {
          dateKey: today,
          progress: nextProgress,
          claimed: daily.claimed,
        },
        achievements: {
          claimed: prevAch.claimed,
          stats: nextStats,
        },
      };
      metaRef.current = updated;
      setMeta(updated);
      saveMeta(updated);
    },
    []
  );

  const claimAchievement = useCallback((achId: string) => {
    gameAudio.init();
    const def = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!def) return;
    const current = metaRef.current;
    const prevAch = current.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    if (prevAch.claimed.includes(achId)) return;
    const rawVal =
      def.kind === 'totalKills'
        ? prevAch.stats.totalKills
        : def.kind === 'totalBosses'
          ? prevAch.stats.totalBosses
          : def.kind === 'totalEvos'
            ? prevAch.stats.totalEvos
            : def.kind === 'maxElapsed'
              ? prevAch.stats.maxElapsed
              : current.totalGold;
    if (rawVal < def.target) return;

    const updated: MetaProgress = {
      ...current,
      totalGold: current.totalGold + def.rewardGold,
      achievements: {
        ...prevAch,
        claimed: [...prevAch.claimed, achId],
      },
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playChest();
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

  const handleExportSave = useCallback(() => {
    const data = exportSaveData();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(data).catch(() => {});
    }
    window.prompt('Copie o código do seu save:', data);
  }, []);

  const handleImportSave = useCallback(() => {
    const raw = window.prompt('Cole o código JSON do save exportado:');
    if (!raw) return;
    const imported = importSaveData(raw);
    if (!imported) {
      window.alert('Código de save inválido.');
      return;
    }
    metaRef.current = imported;
    setMeta(imported);
    setHighScore(loadHighScore());
    setRunHistory(loadRunHistory());
    gameAudio.playChest();
  }, []);

  const toggleDevMode = useCallback(() => {
    setDevMode((prev) => !prev);
  }, []);

  const devUnlockAll = useCallback(() => {
    const updated: MetaProgress = {
      ...metaRef.current,
      unlockedChars: CHARACTERS.map((c) => c.id),
      unlockedWeapons: Object.keys(WEAPONS) as WeaponId[],
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playChest();
  }, []);

  const devAddGold = useCallback(() => {
    const updated: MetaProgress = {
      ...metaRef.current,
      totalGold: metaRef.current.totalGold + 5000,
    };
    metaRef.current = updated;
    setMeta(updated);
    saveMeta(updated);
    gameAudio.playGem();
  }, []);

  const devResetMeta = useCallback(() => {
    const fresh = getDefaultMeta();
    metaRef.current = fresh;
    setMeta(fresh);
    saveMeta(fresh);
    setSelectedCharId('alaric');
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
    const bossOrder = ['boss_vampire', 'boss_necromancer', 'boss_golem', 'boss_dragon'] as const;
    const bossType = bossOrder[(eng.bossCount - 1) % bossOrder.length];
    const boss = spawnEnemy(eng, window.innerWidth, window.innerHeight, bossType);
    eng.bannerText = `🛠️ DEV: ${boss.type.name}`;
    eng.bannerTimer = 2.0;
    syncHud(boss);
  }, [syncHud]);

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
    setHighScore(loadHighScore());
    setRunHistory(loadRunHistory());
    const loadedMeta = loadMeta();
    metaRef.current = loadedMeta;
    setMeta(loadedMeta);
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
        updateEngine(eng, dt, viewW, viewH, {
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
            setHighScore(saveHighScoreIfBetter(elapsed, kills, level));
            const engNow = engRef.current;
            const charName = engNow.player?.charDef.name || 'Caçador';
            const mapName = MAPS.find((m) => m.id === engNow.mapId)?.name || 'Cemitério';
            setRunHistory(
              saveRunHistory({
                date: getTodayKey(),
                charName,
                mapName,
                elapsed,
                kills,
                level,
                gold,
              })
            );
            if (gold > 0) {
              const updated: MetaProgress = {
                ...metaRef.current,
                totalGold: metaRef.current.totalGold + gold,
              };
              metaRef.current = updated;
              setMeta(updated);
              saveMeta(updated);
            }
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
      if (unlockToastTimerRef.current) clearTimeout(unlockToastTimerRef.current);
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
  }, [applyUpgradeChoice, clearInputs, grantUnlock, handleDailyProgress, syncHud, toggleDevMode, togglePause]);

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
          <span className="dev-tag">🛠️ DEV</span>
          <button type="button" className="dev-btn" onClick={devLevelUp}>
            ⬆️ +1 Nível
          </button>
          <button type="button" className="dev-btn" onClick={devEvolveAll}>
            ⚡ Evoluir Armas
          </button>
          <button type="button" className="dev-btn" onClick={devSpawnBoss}>
            👹 Chefe
          </button>
          <button type="button" className="dev-btn" onClick={devSpawnChest}>
            📦 Baú
          </button>
          <button type="button" className="dev-btn" onClick={devAdvanceWave}>
            ⏩ +30s
          </button>
          <button type="button" className="dev-btn" onClick={devHealFull}>
            ❤️ Curar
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
