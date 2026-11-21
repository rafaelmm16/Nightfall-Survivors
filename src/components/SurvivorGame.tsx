'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gameAudio } from '@/game/audio';
import { CHARACTERS, DifficultyId, getDailyChallengesForDate, PERM_UPGRADES, PermUpgradeId, WEAPONS, WeaponId } from '@/game/data';
import { Enemy, Pickup, Player } from '@/game/entities';
import {
  buildUpgradePool,
  createInitialEngineState,
  spawnEnemy,
  spawnScatteredItems,
  updateEngine,
} from '@/game/engine';
import { renderGame } from '@/game/renderer';
import {
  clearActiveRun,
  exportAllSaveData,
  getDefaultMeta,
  getDefaultStats,
  getTodayKey,
  importAllSaveData,
  loadActiveRun,
  loadHighScore,
  loadMeta,
  loadSettings,
  saveActiveRun,
  saveHighScoreIfBetter,
  saveMeta,
  saveSettings,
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
  SavedRunState,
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
  const [savedRun, setSavedRun] = useState<SavedRunState | null>(null);
  const settingsLoadedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setUnlockToast(msg);
    if (unlockToastTimerRef.current) clearTimeout(unlockToastTimerRef.current);
    unlockToastTimerRef.current = setTimeout(() => setUnlockToast(null), 4000);
  }, []);

  const [hud, setHud] = useState<HudSnapshot>({
    charName: 'Alaric',
    charIcon: '🧛',
    hp: 110,
    maxHp: 110,
    damageMult: 1.15,
    cooldownMult: 1,
    speed: 185,
    pickupRadius: 72,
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

  const persistActiveRun = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p || eng.state === 'menu' || eng.state === 'gameover' || p.hp <= 0) return;

    const weapons: SavedRunState['player']['weapons'] = {};
    for (const [id, w] of Object.entries(p.weapons) as Array<[WeaponId, NonNullable<(typeof p.weapons)[WeaponId]>]>) {
      weapons[id] = { level: w.level, damageDealt: w.damageDealt, evolved: w.evolved };
    }

    const snapshot: SavedRunState = {
      version: 1,
      savedAt: Date.now(),
      charId: p.charDef.id,
      difficulty: eng.difficulty,
      mode: eng.mode,
      elapsed: eng.elapsed,
      nextBossTime: Number.isFinite(eng.nextBossTime) ? eng.nextBossTime : eng.elapsed + 45,
      bossCount: eng.bossCount,
      nextMiniBossTime: eng.nextMiniBossTime ?? eng.elapsed + 35,
      challengeCooldown: eng.challengeCooldown ?? 30,
      activeChallenge: eng.activeChallenge ? { ...eng.activeChallenge } : null,
      pendingLevelUps: eng.pendingLevelUps ?? 0,
      player: {
        x: p.x,
        y: p.y,
        hp: p.hp,
        level: p.level,
        xp: p.xp,
        xpToNext: p.xpToNext,
        kills: p.kills,
        gold: p.gold,
        facingX: p.facingX,
        facingY: p.facingY,
        weapons,
        passives: { ...p.passives },
      },
    };
    saveActiveRun(snapshot);
    setSavedRun(snapshot);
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
    (charId: string, diffId: DifficultyId, modeId: GameMode) => {
      gameAudio.init();
      clearActiveRun();
      setSavedRun(null);
      const charDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
      const fresh = createInitialEngineState(diffId, modeId);
      fresh.state = 'playing';
      fresh.godMode = godMode;
      fresh.player = new Player(charDef, metaRef.current.permUpgrades);
      engRef.current = fresh;

      const viewW = window.innerWidth;
      const viewH = window.innerHeight;
      for (let i = 0; i < 4; i++) {
        spawnEnemy(fresh, viewW, viewH);
      }
      spawnScatteredItems(fresh, 14, 180, 760);

      clearInputs();
      setUpgradeChoices([]);
      setChestReward(null);
      setGameState('playing');
      syncHud(null);
      persistActiveRun();
    },
    [clearInputs, godMode, persistActiveRun, syncHud]
  );

  const resumeSavedRun = useCallback(() => {
    const run = loadActiveRun();
    if (!run) {
      setSavedRun(null);
      return;
    }
    gameAudio.init();
    const charDef = CHARACTERS.find((c) => c.id === run.charId) || CHARACTERS[0];
    const restored = createInitialEngineState(run.difficulty, run.mode);
    restored.state = 'playing';
    restored.godMode = godMode;
    restored.elapsed = run.elapsed;
    restored.nextBossTime = run.nextBossTime;
    restored.bossCount = run.bossCount;
    restored.nextMiniBossTime = run.nextMiniBossTime;
    restored.challengeCooldown = run.challengeCooldown;
    restored.activeChallenge = run.activeChallenge ? { ...run.activeChallenge } : null;
    restored.pendingLevelUps = run.pendingLevelUps ?? 0;

    const p = new Player(charDef, metaRef.current.permUpgrades);
    p.x = run.player.x;
    p.y = run.player.y;
    p.level = run.player.level;
    p.xp = run.player.xp;
    p.xpToNext = run.player.xpToNext;
    p.kills = run.player.kills;
    p.gold = run.player.gold;
    p.facingX = run.player.facingX;
    p.facingY = run.player.facingY;
    p.weapons = {};
    for (const [id, w] of Object.entries(run.player.weapons) as Array<
      [WeaponId, { level: number; damageDealt: number; evolved?: boolean }]
    >) {
      if (w && WEAPONS[id]) {
        p.weapons[id] = { level: w.level, timer: 0.15, damageDealt: w.damageDealt, evolved: w.evolved };
      }
    }
    if (Object.keys(p.weapons).length === 0) {
      p.addWeapon(charDef.startWeapon);
    }
    p.passives = { ...run.player.passives };
    p.recalcMaxHp(false);
    p.hp = Math.max(1, Math.min(p.maxHp, run.player.hp));
    p.invulnTimer = 1.5;

    restored.player = p;
    engRef.current = restored;

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    for (let i = 0; i < 4; i++) {
      spawnEnemy(restored, viewW, viewH);
    }
    spawnScatteredItems(restored, 10, 220, 760);

    clearInputs();
    setUpgradeChoices([]);
    setChestReward(null);
    setGameState('playing');
    syncHud(null);
  }, [clearInputs, godMode, syncHud]);

  const discardSavedRun = useCallback(() => {
    clearActiveRun();
    setSavedRun(null);
  }, []);

  const togglePause = useCallback(() => {
    const eng = engRef.current;
    const activeBoss = eng.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
    if (eng.state === 'playing') {
      persistActiveRun();
      eng.state = 'paused';
      clearInputs();
      setGameState('paused');
      syncHud(activeBoss);
    } else if (eng.state === 'paused') {
      eng.state = 'playing';
      clearInputs();
      setGameState('playing');
      syncHud(activeBoss);
    }
  }, [clearInputs, persistActiveRun, syncHud]);

  const backToMenu = useCallback(() => {
    persistActiveRun();
    engRef.current.state = 'menu';
    engRef.current.player = null;
    setChestReward(null);
    setUpgradeChoices([]);
    clearInputs();
    setGameState('menu');
  }, [clearInputs, persistActiveRun]);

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
        } else {
          p.addWeapon(wId, eng.mode === 'infinite');
        }
      } else {
        p.addPassive(choice.id as HudSnapshot['passives'][number]['id'], eng.mode === 'infinite');
      }

      eng.state = 'playing';
      clearInputs();
      setGameState('playing');
      const activeBoss = eng.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
      syncHud(activeBoss);
      persistActiveRun();
    },
    [clearInputs, persistActiveRun, syncHud]
  );

  const handleExportSave = useCallback(() => {
    persistActiveRun();
    const json = exportAllSaveData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nightfall-survivors-save-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 Backup salvo no dispositivo!');
  }, [persistActiveRun, showToast]);

  const handleImportSave = useCallback(
    (jsonText: string) => {
      const imported = importAllSaveData(jsonText);
      if (!imported) {
        showToast('❌ Arquivo de save inválido');
        return;
      }
      metaRef.current = imported.meta;
      setMeta(imported.meta);
      setHighScore(imported.highScore);
      setSelectedCharId(imported.settings.selectedCharId);
      setSelectedDifficulty(imported.settings.selectedDifficulty);
      setSelectedMode(imported.settings.selectedMode);
      setMuted(imported.settings.muted);
      gameAudio.muted = imported.settings.muted;
      setSavedRun(imported.activeRun);
      gameAudio.playChest();
      showToast('✅ Save restaurado com sucesso!');
    },
    [showToast]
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

      if (!changed) return;
      const updated: MetaProgress = {
        ...current,
        daily: {
          dateKey: today,
          progress: nextProgress,
          claimed: daily.claimed,
        },
      };
      metaRef.current = updated;
      setMeta(updated);
      saveMeta(updated);
    },
    []
  );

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
    clearActiveRun();
    setSavedRun(null);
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
      if (eng.activeChallenge?.kind === 'gold') {
        eng.activeChallenge.progress += chestReward.gold;
      }
      handleDailyProgress({ gold: chestReward.gold });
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
    const activeBoss = engRef.current.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
    syncHud(activeBoss);
    persistActiveRun();
  }, [chestReward, clearInputs, handleDailyProgress, persistActiveRun, syncHud]);

  const skipChestModal = useCallback(() => {
    setChestReward(null);
    engRef.current.state = 'playing';
    clearInputs();
    setGameState('playing');
    const activeBoss = engRef.current.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
    syncHud(activeBoss);
    persistActiveRun();
  }, [clearInputs, persistActiveRun, syncHud]);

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
    if (!settingsLoadedRef.current) return;
    saveSettings({
      selectedCharId,
      selectedDifficulty,
      selectedMode,
      muted,
    });
  }, [muted, selectedCharId, selectedDifficulty, selectedMode]);

  useEffect(() => {
    setHighScore(loadHighScore());
    const loadedMeta = loadMeta();
    metaRef.current = loadedMeta;
    setMeta(loadedMeta);
    setSavedRun(loadActiveRun());

    const loadedSettings = loadSettings();
    setSelectedCharId(
      loadedMeta.unlockedChars.includes(loadedSettings.selectedCharId)
        ? loadedSettings.selectedCharId
        : 'alaric'
    );
    setSelectedDifficulty(loadedSettings.selectedDifficulty);
    setSelectedMode(loadedSettings.selectedMode);
    setMuted(loadedSettings.muted);
    gameAudio.muted = loadedSettings.muted;
    settingsLoadedRef.current = true;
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
      } else if (e.code === 'KeyM') {
        if (eng.state !== 'menu') {
          handleToggleMute();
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
      if (document.hidden) {
        persistActiveRun();
        clearInputs();
      }
    };

    const handlePageHide = () => {
      persistActiveRun();
      clearInputs();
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
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let lastTime = performance.now();
    let lastAutoSave = performance.now();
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
            persistActiveRun();
            setUpgradeChoices(choices);
            setGameState('levelup');
          },
          onChestOpen: (reward) => {
            persistActiveRun();
            setChestReward(reward);
            setGameState('chest');
          },
          onGameOver: (elapsed, kills, level, gold) => {
            clearActiveRun();
            setSavedRun(null);
            setHighScore(saveHighScoreIfBetter(elapsed, kills, level));
            const prevStats = metaRef.current.stats ?? getDefaultStats();
            const updated: MetaProgress = {
              ...metaRef.current,
              totalGold: metaRef.current.totalGold + Math.max(0, gold),
              stats: {
                totalRuns: prevStats.totalRuns + 1,
                totalKills: prevStats.totalKills + kills,
                totalTimeSec: prevStats.totalTimeSec + Math.floor(elapsed),
                totalBosses: prevStats.totalBosses + eng.bossCount,
                bestLevel: Math.max(prevStats.bestLevel, level),
              },
            };
            metaRef.current = updated;
            setMeta(updated);
            saveMeta(updated);
            syncHud(null);
            setGameState('gameover');
          },
        });

        if (now - lastAutoSave >= 5000) {
          lastAutoSave = now;
          persistActiveRun();
        }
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
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [
    applyUpgradeChoice,
    clearInputs,
    grantUnlock,
    handleDailyProgress,
    handleToggleMute,
    persistActiveRun,
    syncHud,
    toggleDevMode,
    togglePause,
  ]);

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#0a0a12] text-slate-100 select-none font-sans"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {unlockToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-5 py-2.5 rounded-xl bg-amber-500/95 text-slate-950 font-black text-sm shadow-2xl border border-amber-200/70 animate-bounce">
          {unlockToast.startsWith('💾') || unlockToast.startsWith('✅') || unlockToast.startsWith('❌')
            ? unlockToast
            : `🔓 DESBLOQUEADO: ${unlockToast}`}
        </div>
      )}

      {gameState !== 'menu' && (
        <Hud
          hud={hud}
          muted={muted}
          isTouch={isTouch}
          isPlaying={gameState === 'playing'}
          onToggleMute={handleToggleMute}
          onTogglePause={togglePause}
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
          meta={meta}
          highScore={highScore}
          savedRun={savedRun}
          onStartGame={() => startGame(selectedCharId, selectedDifficulty, selectedMode)}
          onResumeRun={resumeSavedRun}
          onDiscardRun={discardSavedRun}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          onBuyUpgrade={buyPermUpgrade}
          onRefundAll={refundAllPermUpgrades}
          onBuyCharacter={buyCharacter}
          onBuyWeapon={buyWeapon}
          onClaimDaily={claimDailyChallenge}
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
        <LevelUpModal choices={upgradeChoices} hud={hud} onSelect={applyUpgradeChoice} />
      )}

      {gameState === 'chest' && chestReward && (
        <ChestModal reward={chestReward} onCollect={collectChestModal} onSkip={skipChestModal} />
      )}

      {gameState === 'paused' && <PauseModal hud={hud} onResume={togglePause} onQuit={backToMenu} />}

      {gameState === 'gameover' && (
        <GameOverModal
          hud={hud}
          onRetry={() => startGame(selectedCharId, selectedDifficulty, selectedMode)}
          onMenu={backToMenu}
        />
      )}
    </div>
  );
}
