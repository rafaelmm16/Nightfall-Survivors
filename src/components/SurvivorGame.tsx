'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Toaster } from 'sonner';
import { gameAudio } from '@/game/audio';
import { ArcanaId, CHARACTERS, CurseId, DifficultyId, MapId, MAPS, WeaponId } from '@/game/data';
import { Enemy, Player } from '@/game/entities';
import { getDailySeedConfig } from '@/game/dailySeed';
import {
  buildChestReward,
  buildUpgradePool,
  createInitialEngineState,
  purchaseMerchantOffer,
  spawnEnemy,
  spawnScatteredItems,
  triggerDash,
  triggerUltimate,
  updateEngine,
} from '@/game/engine';
import { renderGame } from '@/game/renderer';
<<<<<<< HEAD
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
=======
import { getTodayKey } from '@/game/storage';
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
import {
  ChestReward,
  DEFAULT_SETTINGS,
  EngineState,
  GameMode,
  GameState,
  HudSnapshot,
<<<<<<< HEAD
  MetaProgress,
  SavedRunState,
=======
  MerchantOffer,
  MerchantOfferId,
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  UpgradeChoice,
} from '@/game/types';
import { useGameInput } from '@/hooks/useGameInput';
import { useGamepad } from '@/hooks/useGamepad';
import { useMetaProgress } from '@/hooks/useMetaProgress';
import { DevHudPanel } from './DevHudPanel';
import { Hud } from './Hud';
import { MainMenu } from './MainMenu';
import { ChestModal, GameOverModal, LevelUpModal, PauseModal } from './Modals';
import { MerchantModal } from './modals/MerchantModal';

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
    buyTrailSkin,
    buyDamageStyle,
    buyExpeditionBuff,
    consumeExpeditionBuffs,
    buyTalent,
    refundAllTalents,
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
  const [merchantOffers, setMerchantOffers] = useState<MerchantOffer[]>([]);
  const [coOpMode, setCoOpMode] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const [godMode, setGodMode] = useState(false);
<<<<<<< HEAD
  const [savedRun, setSavedRun] = useState<SavedRunState | null>(null);
  const settingsLoadedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setUnlockToast(msg);
    if (unlockToastTimerRef.current) clearTimeout(unlockToastTimerRef.current);
    unlockToastTimerRef.current = setTimeout(() => setUnlockToast(null), 4000);
  }, []);
=======
  const [timeScale, setTimeScale] = useState<1 | 2 | 3>(1);
  const timeScaleRef = useRef<1 | 2 | 3>(1);
  timeScaleRef.current = timeScale;
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e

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
      shield: Math.round(p.shield),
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
      comboTimer: eng.comboTimer ?? 0,
      ultCharge: eng.ultCharge ?? 0,
      nightEvent: eng.nightEvent ? { ...eng.nightEvent } : null,
      armor: p.armor,
      regen: Number(p.regenPerSec.toFixed(1)),
      critChance: Math.round(p.critChance * 100),
      parryChance: Math.round(p.parryChance * 100),
      areaMult: p.areaMult,
      xpMult: p.xpMult,
      goldMult: p.goldBonusMult,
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
<<<<<<< HEAD
      clearActiveRun();
      setSavedRun(null);
=======
      gameAudio.setBiomeMusic(mapId);
      gameAudio.startMusic(mapId);
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
      const charDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
      const activeExpBuffs = consumeExpeditionBuffs();
      const talents = metaRef.current.unlockedTalents ?? [];
      const dailyCfg = modeId === 'daily_seed' ? getDailySeedConfig(getTodayKey()) : null;
      const fresh = createInitialEngineState(
        dailyCfg ? dailyCfg.difficulty : diffId,
        modeId,
        dailyCfg ? dailyCfg.mapId : mapId,
        selectedCurses,
        [selectedArcana]
      );
      fresh.state = 'playing';
      fresh.godMode = godMode;
      fresh.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings };
      fresh.unlockedTalents = talents;
      fresh.dailyMutators = dailyCfg ? dailyCfg.mutators.map((m) => m.id) : [];
      fresh.coOpMode = coOpMode;
      fresh.player = new Player(charDef, metaRef.current.permUpgrades);
      fresh.player.arcanas = [selectedArcana];
      fresh.player.expeditionBuffs = activeExpBuffs;

      // Apply Constellation Talents
      if (talents.includes('carnage_1')) fresh.player.baseDamageMult *= 1.08;
      if (talents.includes('carnage_2')) fresh.player.baseCritChance += 0.08;
      if (talents.includes('bastion_1')) {
        fresh.player.baseArmor += 2;
        fresh.player.baseMaxHp += 20;
        fresh.player.maxHp += 20;
        fresh.player.hp += 20;
      }
      if (talents.includes('bastion_2')) fresh.player.shield = Math.max(fresh.player.shield, 35);
      if (talents.includes('arcane_1')) fresh.player.baseCooldownMult *= 0.94;

      // Apply Daily Seed Mutators
      if (fresh.dailyMutators.includes('turbo_speed')) fresh.player.baseSpeed *= 1.3;
      if (fresh.dailyMutators.includes('gold_rush')) fresh.player.baseGoldMult *= 1.6;
      if (fresh.dailyMutators.includes('crit_frenzy')) fresh.player.baseCritChance += 0.25;
      if (fresh.dailyMutators.includes('giant_aoe')) fresh.player.baseAreaMult *= 1.35;

      // Spawn Co-op Player 2 if enabled
      if (coOpMode) {
        const p2Char = CHARACTERS.find((c) => c.id !== charDef.id) || CHARACTERS[1];
        const p2 = new Player(p2Char, metaRef.current.permUpgrades);
        p2.x = 46;
        p2.y = 0;
        fresh.player2 = p2;
      }
      fresh.rerollsLeft = (fresh.rerollsLeft ?? 3) + (metaRef.current.permUpgrades.rerollPerm || 0);
      fresh.banishesLeft = (fresh.banishesLeft ?? 2) + (metaRef.current.permUpgrades.banishPerm || 0);
      if (activeExpBuffs.includes('iron_aegis')) {
        fresh.player.baseMaxHp += 40;
        fresh.player.maxHp += 40;
        fresh.player.hp += 40;
      }
      if (activeExpBuffs.includes('arcane_seed')) {
        fresh.rerollsLeft = (fresh.rerollsLeft ?? 3) + 1;
      }
      if (activeExpBuffs.includes('midas_crown')) {
        fresh.player.gold += 150;
      }
      if (activeExpBuffs.includes('phoenix_feather')) {
        fresh.player.addPassive('revival', true);
      }
      fresh.ultCharge = Math.min(
        100,
        fresh.player.initialUltCharge + (activeExpBuffs.includes('arcane_seed') ? 50 : 0)
      );
      fresh.paidRerollsUsed = 0;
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
      setChestReward(null);
      setGameState('playing');
      syncHud(null);
      persistActiveRun();
    },
<<<<<<< HEAD
    [clearInputs, godMode, persistActiveRun, syncHud]
=======
    [clearInputs, coOpMode, consumeExpeditionBuffs, godMode, selectedArcana, selectedCurses, selectedMapId, syncHud]
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
<<<<<<< HEAD
    persistActiveRun();
=======
    gameAudio.stopMusic();
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
        if (choice.fusionConsume) {
          for (const oldId of choice.fusionConsume) {
            delete p.weapons[oldId];
          }
          p.addWeapon(wId, true);
          p.evolveWeapon(wId);
          gameAudio.playChest();
          incrementTotalEvos();
          confetti({
            particleCount: 75,
            spread: 85,
            origin: { y: 0.6 },
            colors: ['#f0abfc', '#fde047', '#38bdf8', '#e879f9'],
          });
        } else if (choice.isEvolution) {
          p.evolveWeapon(wId);
          gameAudio.playChest();
          incrementTotalEvos();
          confetti({
            particleCount: 55,
            spread: 70,
            origin: { y: 0.65 },
            colors: ['#fde047', '#f59e0b', '#fef3c7'],
          });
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
      const activeBoss = eng.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
      syncHud(activeBoss);
      persistActiveRun();
    },
<<<<<<< HEAD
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
=======
    [clearInputs, incrementTotalEvos, syncHud]
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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

<<<<<<< HEAD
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
=======
  const rerollUpgradeChoices = useCallback(() => {
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
    const eng = engRef.current;
    const p = eng.player;
    if (eng.state !== 'levelup' || !p) return;
    const freeLeft = eng.rerollsLeft ?? 0;
    const paidCost = 30 + (eng.paidRerollsUsed ?? 0) * 15;
    if (freeLeft <= 0 && p.gold < paidCost) return;

    const pool = buildUpgradePool(eng, metaRef.current.unlockedWeapons);
    if (pool.length === 0) return;

    if (freeLeft > 0) {
      eng.rerollsLeft = freeLeft - 1;
      setRerollsLeft(eng.rerollsLeft);
    } else {
      p.gold -= paidCost;
      eng.paidRerollsUsed = (eng.paidRerollsUsed ?? 0) + 1;
      syncHud(null);
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    setUpgradeChoices(shuffled);
    gameAudio.playGem();
  }, [syncHud]);

  const buyLevelUpPotion = useCallback(() => {
    const eng = engRef.current;
    const p = eng.player;
    const cost = 25;
    if (
      eng.state !== 'levelup' ||
      !p ||
      p.gold < cost ||
      p.hp >= p.maxHp ||
      (eng.curses ?? []).includes('no_heal')
    ) {
      return;
    }
    p.gold -= cost;
    p.hp = Math.min(p.maxHp, p.hp + 35);
    gameAudio.playGem();
    syncHud(null);
  }, [syncHud]);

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
<<<<<<< HEAD
      if (eng.activeChallenge?.kind === 'gold') {
        eng.activeChallenge.progress += chestReward.gold;
      }
=======
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
<<<<<<< HEAD
    const activeBoss = engRef.current.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
    syncHud(activeBoss);
    persistActiveRun();
  }, [chestReward, clearInputs, handleDailyProgress, persistActiveRun, syncHud]);
=======
    syncHud(null);
  }, [chestReward, clearInputs, handleDailyProgress, incrementTotalEvos, syncHud]);
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e

  const skipChestModal = useCallback(() => {
    setChestReward(null);
    engRef.current.state = 'playing';
    clearInputs();
    setGameState('playing');
    const activeBoss = engRef.current.enemies.find((e) => e.isBoss && e.hp > 0) ?? null;
    syncHud(activeBoss);
    persistActiveRun();
  }, [clearInputs, persistActiveRun, syncHud]);

  useGameInput({
    engRef,
    clearInputs,
    toggleDevMode,
    togglePause,
    applyUpgradeChoice,
  });

  useGamepad({
    engRef,
    togglePause,
    applyUpgradeChoice,
  });

  const handleBuyMerchantOffer = useCallback(
    (offerId: MerchantOfferId) => {
      const eng = engRef.current;
      const res = purchaseMerchantOffer(eng, offerId);
      if (!res.bought) return;
      if (eng.merchant) {
        setMerchantOffers([...eng.merchant.offers]);
      }
      syncHud(null);
      if (res.triggerChest) {
        const reward = buildChestReward(eng, metaRef.current.unlockedWeapons, 1);
        eng.merchant = null;
        eng.state = 'chest';
        setChestReward(reward);
        setGameState('chest');
      }
    },
    [syncHud]
  );

  const closeMerchantModal = useCallback(() => {
    const eng = engRef.current;
    eng.merchant = null;
    eng.state = 'playing';
    clearInputs();
    setGameState('playing');
    syncHud(null);
  }, [clearInputs, syncHud]);

  useEffect(() => {
<<<<<<< HEAD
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
=======
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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

<<<<<<< HEAD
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

=======
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
        updateEngine(eng, dt * timeScaleRef.current, viewW, viewH, {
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
            if (reward.isEvolution || reward.tier >= 3) {
              confetti({
                particleCount: reward.tier === 5 ? 90 : 55,
                spread: 85,
                origin: { y: 0.55 },
                colors: ['#fde047', '#f59e0b', '#c084fc', '#38bdf8'],
              });
            }
          },
          onMerchantOpen: () => {
            const offers = engRef.current.merchant?.offers ?? [];
            setMerchantOffers([...offers]);
            setGameState('merchant');
          },
          onGameOver: (elapsed, kills, level, gold) => {
<<<<<<< HEAD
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
=======
            gameAudio.stopMusic();
            const engNow = engRef.current;
            if (engNow.worldDestroyed) {
              confetti({
                particleCount: 110,
                spread: 110,
                origin: { y: 0.5 },
                colors: ['#fde047', '#4ade80', '#38bdf8', '#f472b6'],
              });
            }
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
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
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
      window.removeEventListener('touchstart', markTouch);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
<<<<<<< HEAD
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
=======
    };
  }, [clearInputs, grantUnlock, handleDailyProgress, recordRunEnd, syncHud]);
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#0a0a12] text-slate-100 select-none font-sans"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <Toaster theme="dark" position="top-center" richColors />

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
            gameAudio.setBiomeMusic(mId);
          }}
          meta={meta}
          highScore={highScore}
<<<<<<< HEAD
          savedRun={savedRun}
          onStartGame={() => startGame(selectedCharId, selectedDifficulty, selectedMode)}
          onResumeRun={resumeSavedRun}
          onDiscardRun={discardSavedRun}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
=======
          runHistory={runHistory}
          selectedCurses={selectedCurses}
          onToggleCurse={toggleCurse}
          selectedArcana={selectedArcana}
          onSelectArcana={setSelectedArcana}
          onStartGame={() => startGame(selectedCharId, selectedDifficulty, selectedMode, selectedMapId)}
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
          onBuyUpgrade={buyPermUpgrade}
          onRefundAll={refundAllPermUpgrades}
          onBuyCharacter={buyCharacter}
          onBuyWeapon={buyWeapon}
          onBuyAuraSkin={buyAuraSkin}
          onBuyTrailSkin={buyTrailSkin}
          onBuyDamageStyle={buyDamageStyle}
          onBuyExpeditionBuff={buyExpeditionBuff}
          onBuyTalent={buyTalent}
          onRefundAllTalents={refundAllTalents}
          coOpMode={coOpMode}
          onToggleCoOp={() => setCoOpMode((prev) => !prev)}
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
          paidRerollCost={30 + (engRef.current.paidRerollsUsed ?? 0) * 15}
          banishesLeft={banishesLeft}
          onSelect={applyUpgradeChoice}
          onReroll={rerollUpgradeChoices}
          onBanish={banishUpgradeChoice}
          onBuyPotion={buyLevelUpPotion}
        />
      )}

      {gameState === 'chest' && chestReward && (
        <ChestModal reward={chestReward} onCollect={collectChestModal} onSkip={skipChestModal} />
      )}

      {gameState === 'merchant' && (
        <MerchantModal
          gold={hud.gold}
          offers={merchantOffers}
          onBuyOffer={handleBuyMerchantOffer}
          onClose={closeMerchantModal}
        />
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
