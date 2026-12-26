'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Toaster, toast } from 'sonner';
import { getAdaptiveMultipliers } from '@/game/adaptiveDifficulty';
import { areRewardedAdsAvailable, initAds, showRewardedAd } from '@/game/ads';
import { gameAudio } from '@/game/audio';
import { applyConstellationTalents } from '@/game/constellation';
import {
  ArcanaId,
  CHARACTERS,
  CurseId,
  DifficultyId,
  getHeroMasteryProgress,
  getHunterRankProgress,
  MapId,
  MAPS,
  WeaponId,
} from '@/game/data';
import { Enemy, FloatingText, Player } from '@/game/entities';
import { getDailySeedConfig } from '@/game/dailySeed';
import {
  buildChestReward,
  buildUpgradePool,
  createInitialEngineState,
  getMerchantRerollCost,
  pickBestAutoUpgradeIndex,
  pickRandomUpgradeIndex,
  purchaseMerchantOffer,
  rerollMerchantOffers,
  spawnEnemy,
  spawnScatteredItems,
  spawnVolatileTrap,
  triggerDash,
  triggerUltimate,
  updateEngine,
} from '@/game/engine';
import { getDifficultyDef } from '@/game/spawner';
import { renderGame } from '@/game/renderer';
import { PixiVfxOverlay } from '@/game/render/pixiOverlay';
import { getTodayKey } from '@/game/storage';
import {
  AutoPickMode,
  ChestReward,
  DEFAULT_SETTINGS,
  EngineState,
  GameMode,
  GameState,
  HudSnapshot,
  MerchantOffer,
  MerchantOfferId,
  resolveAutoPickMode,
  UpgradeChoice,
} from '@/game/types';
import { useGameInput } from '@/hooks/useGameInput';
import { useGamepad } from '@/hooks/useGamepad';
import { useMetaProgress } from '@/hooks/useMetaProgress';
import { useGameStore } from '@/store/useGameStore';
import { Hud } from './Hud';
import { MainMenu } from './MainMenu';
import { ChestModal, GameOverModal, LevelUpModal, MerchantModal, PauseModal } from './Modals';

export default function SurvivorGame() {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pixiRef = useRef<PixiVfxOverlay | null>(null);
  const {
    gameState,
    setGameState,
    selectedCharId,
    setSelectedCharId,
    selectedDifficulty,
    setSelectedDifficulty,
    selectedMode,
    setSelectedMode,
    selectedMapId,
    setSelectedMapId,
    selectedCurses,
    toggleCurse,
    setSelectedCurses,
    selectedArcana,
    setSelectedArcana,
    rerollsLeft,
    setRerollsLeft,
    banishesLeft,
    setBanishesLeft,
    muted,
    setMuted,
    isTouch,
    setIsTouch,
    upgradeChoices,
    setUpgradeChoices,
    chestReward,
    setChestReward,
    merchantOffers,
    setMerchantOffers,
    coOpMode,
    toggleCoOpMode,
    hud,
    setHud,
  } = useGameStore();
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
    buyDashStyle,
    buyKillEffect,
    buyAccessorySkin,
    randomizeCustomization,
    resetCustomization,
    buyExpeditionBuff,
    refundExpeditionBuff,
    consumeExpeditionBuffs,
    buyTalent,
    refundTalent,
    buyBranchTalents,
    refundBranchTalents,
    refundAllTalents,
    updateSettings,
    claimDailyChallenge,
    claimDailyBonus,
    claimDailyStreak,
    claimWeeklyChallenge,
    claimWeeklyBonus,
    rerollDailyChallenge,
    handleDailyProgress,
    claimAchievement,
    claimAllRewards,
    recordRunEnd,
    handleExportSave,
    handleImportSave,
    grantBonusGold,
  } = useMetaProgress(setSelectedCharId);
  const isTouchRef = useRef(false);
  isTouchRef.current = isTouch;
  const runRecordedRef = useRef(false);
  const [requestedMenuTab, setRequestedMenuTab] = useState<'play' | 'shop' | null>(null);
  const [adBusy, setAdBusy] = useState(false);
  const [adReviveUsed, setAdReviveUsed] = useState(false);
  const [adDoubleGoldClaimed, setAdDoubleGoldClaimed] = useState(false);
  const [adRerollsLeft, setAdRerollsLeft] = useState(2);

  useEffect(() => {
    void initAds();
  }, []);

  const engRef = useRef<EngineState>(createInitialEngineState());

  const clearInputs = useCallback(() => {
    const eng = engRef.current;
    eng.keys = {};
    eng.joyVec = { x: 0, y: 0, active: false };
  }, []);

  // Clear one-shot action keys & touch joystick on modal transitions without
  // dropping physically held WASD / Arrow movement keys.
  const clearTransientInputs = useCallback(() => {
    const eng = engRef.current;
    delete eng.keys['Space'];
    delete eng.keys['ShiftLeft'];
    delete eng.keys['ShiftRight'];
    delete eng.keys['KeyQ'];
    delete eng.keys['KeyE'];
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
      dashMaxCooldown: p.dashCooldownDuration,
      furyTimer: p.furyBuffTimer,
      freezeTimer: eng.freezeTimer,
      revivalsLeft: Math.max(0, (p.passives.revival || 0) + p.bonusRevivals - p.revivalsUsed),
      combo: eng.comboCount ?? 0,
      maxCombo: eng.maxCombo ?? 0,
      comboTimer: eng.comboTimer ?? 0,
      comboFeverTier: p.comboFeverTier,
      ultCharge: eng.ultCharge ?? 0,
      nightEvent: eng.nightEvent ? { ...eng.nightEvent } : null,
      armor: p.armor,
      regen: Number(p.regenPerSec.toFixed(1)),
      critChance: Math.round(p.critChance * 100),
      parryChance: Math.round(p.parryChance * 100),
      areaMult: p.areaMult,
      xpMult: p.xpMult,
      goldMult: p.goldBonusMult,
      adaptiveIntensity: Number(getAdaptiveMultipliers(eng).intensity.toFixed(2)),
      adaptiveTier: getAdaptiveMultipliers(eng).tier,
      adaptiveLabel: getAdaptiveMultipliers(eng).label,
      bounty: eng.bounty
        ? (() => {
            const bEnemy = eng.enemies.find((e) => e.isBounty && e.hp > 0);
            return bEnemy
              ? {
                  name: eng.bounty.enemyName,
                  timeLeft: eng.bounty.timeLeft,
                  duration: eng.bounty.duration,
                  hpPercent: Math.max(0, (bEnemy.hp / bEnemy.maxHp) * 100),
                }
              : null;
          })()
        : null,
    });
  }, []);

  const startGame = useCallback(
    (charId: string, diffId: DifficultyId, modeId: GameMode, mapId: MapId = selectedMapId) => {
      const dailyCfg = modeId === 'daily_seed' ? getDailySeedConfig(getTodayKey()) : null;
      const effectiveMapId = dailyCfg ? dailyCfg.mapId : mapId;
      const effectiveDiffId = dailyCfg ? dailyCfg.difficulty : diffId;
      gameAudio.init();
      gameAudio.setBiomeMusic(effectiveMapId);
      gameAudio.startMusic(effectiveMapId);
      const charDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
      const activeExpBuffs = consumeExpeditionBuffs();
      const talents = metaRef.current.unlockedTalents ?? [];
      const fresh = createInitialEngineState(
        effectiveDiffId,
        modeId,
        effectiveMapId,
        selectedCurses,
        [selectedArcana]
      );
      runRecordedRef.current = false;
      fresh.state = 'playing';
      fresh.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings };
      fresh.unlockedTalents = talents;
      fresh.dailyMutators = dailyCfg ? dailyCfg.mutators.map((m) => m.id) : [];
      fresh.coOpMode = coOpMode;
      fresh.isTouch = isTouchRef.current;
      fresh.player = new Player(charDef, metaRef.current.permUpgrades);
      fresh.player.arcanas = [selectedArcana];
      fresh.player.expeditionBuffs = activeExpBuffs;

      // Apply Constellation Talents
      const { bonusRerolls, bonusBanishes, bonusStartGold } = applyConstellationTalents(fresh.player, talents);
      if (bonusStartGold > 0) fresh.player.gold += bonusStartGold;

      // Apply Hero Mastery permanent character bonuses (up to Lv. 15 + milestones)
      const mastery = getHeroMasteryProgress(metaRef.current.charMastery?.[charDef.id]?.xp ?? 0);
      if (mastery.level > 1) {
        fresh.player.baseDamageMult *= 1 + mastery.damageBonusPct / 100;
        fresh.player.baseMaxHp += mastery.maxHpBonus;
        fresh.player.maxHp += mastery.maxHpBonus;
        fresh.player.hp += mastery.maxHpBonus;
        fresh.player.baseGoldMult *= 1 + mastery.goldXpBonusPct / 100;
        fresh.player.baseXpMult *= 1 + mastery.goldXpBonusPct / 100;
        if (mastery.cooldownReductionPct > 0) {
          fresh.player.baseCooldownMult *= 1 - mastery.cooldownReductionPct / 100;
        }
        if (mastery.critBonusPct > 0) {
          fresh.player.baseCritChance += mastery.critBonusPct / 100;
        }
      }

      // Apply Account Hunter Rank permanent bonuses
      const rankInfo = getHunterRankProgress(metaRef.current.achievements?.claimed?.length ?? 0).current;
      if (rankInfo.goldBonusPct > 0) fresh.player.baseGoldMult *= 1 + rankInfo.goldBonusPct / 100;
      if (rankInfo.xpBonusPct > 0) fresh.player.baseXpMult *= 1 + rankInfo.xpBonusPct / 100;
      if (rankInfo.damageBonusPct > 0) fresh.player.baseDamageMult *= 1 + rankInfo.damageBonusPct / 100;
      if (rankInfo.maxHpBonus > 0) {
        fresh.player.baseMaxHp += rankInfo.maxHpBonus;
        fresh.player.maxHp += rankInfo.maxHpBonus;
        fresh.player.hp += rankInfo.maxHpBonus;
      }

      // Apply run-start Arcana bonuses
      if (selectedArcana === 'vampiric_frenzy') {
        fresh.player.baseLifestealChance += 0.06;
      } else if (selectedArcana === 'midas_touch') {
        fresh.player.gold += 100;
      } else if (selectedArcana === 'titan_aegis') {
        fresh.player.baseMaxHp += 45;
        fresh.player.maxHp += 45;
        fresh.player.hp += 45;
        fresh.player.shield += 35;
      }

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
      fresh.rerollsLeft = (fresh.rerollsLeft ?? 3) + (metaRef.current.permUpgrades.rerollPerm || 0) + bonusRerolls;
      fresh.banishesLeft = (fresh.banishesLeft ?? 2) + (metaRef.current.permUpgrades.banishPerm || 0) + bonusBanishes;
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
      setAdReviveUsed(false);
      setAdDoubleGoldClaimed(false);
      setAdRerollsLeft(2);

      const viewW = window.innerWidth;
      const viewH = window.innerHeight;
      for (let i = 0; i < 6; i++) {
        spawnEnemy(fresh, viewW, viewH);
      }
      spawnScatteredItems(fresh, 5, 220, 740);
      if (fresh.player) {
        spawnVolatileTrap(fresh, fresh.player);
      }

      clearInputs();
      setUpgradeChoices([]);
      setGameState('playing');
      syncHud(null);
    },
    [clearInputs, coOpMode, consumeExpeditionBuffs, selectedArcana, selectedCurses, selectedMapId, syncHud]
  );

  const togglePause = useCallback(() => {
    const eng = engRef.current;
    if (eng.state === 'playing') {
      eng.state = 'paused';
      clearTransientInputs();
      setGameState('paused');
      syncHud(null);
    } else if (eng.state === 'paused') {
      eng.state = 'playing';
      clearTransientInputs();
      setGameState('playing');
      syncHud(null);
    }
  }, [clearTransientInputs, syncHud]);

  const backToMenu = useCallback(() => {
    gameAudio.setMusicDucked(false);
    gameAudio.startMenuMusic();
    const eng = engRef.current;
    const p = eng.player;
    if (p && eng.state !== 'menu' && !runRecordedRef.current) {
      runRecordedRef.current = true;
      if (eng.elapsed >= 1 || p.gold > 0 || p.kills > 0) {
        const charName = p.charDef.name || 'Caçador';
        const mapName = MAPS.find((m) => m.id === eng.mapId)?.name || 'Cemitério';
        recordRunEnd(
          {
            date: getTodayKey(),
            charName,
            mapName,
            elapsed: eng.elapsed,
            kills: p.kills,
            level: p.level,
            gold: p.gold,
          },
          {
            maxCombo: eng.maxCombo,
            hasCurse: (eng.curses?.length ?? 0) > 0,
            victory: Boolean(eng.worldDestroyed),
          }
        );
        if (p.gold > 0) {
          toast.success(`Recompensas salvas! +${p.gold.toLocaleString('pt-BR')} Ouro contabilizado.`);
        } else {
          toast.success('Progresso da partida contabilizado!');
        }
      }
    }
    eng.state = 'menu';
    eng.player = null;
    eng.player2 = null;
    eng.eclipseArena = null;
    eng.merchant = null;
    eng.upgradeChoices = [];
    setChestReward(null);
    setUpgradeChoices([]);
    clearInputs();
    setGameState('menu');
  }, [clearInputs, recordRunEnd]);

  const applyUpgradeChoice = useCallback(
    (index: number, preserveJoystick = false) => {
      const eng = engRef.current;
      const p = eng.player;
      if (eng.state !== 'levelup' || !p) return;
      const choice = eng.upgradeChoices[index];
      if (!choice) return;
      eng.upgradeChoices = [];
      setUpgradeChoices([]);

      if (choice.kind === 'weapon') {
        const wId = choice.id as WeaponId;
        if (choice.fusionConsume) {
          for (const oldId of choice.fusionConsume) {
            delete p.weapons[oldId];
          }
          p.addWeapon(wId, true);
          p.evolveWeapon(wId);
          gameAudio.playFusion();
          incrementTotalEvos();
        } else if (choice.isEvolution) {
          p.evolveWeapon(wId);
          gameAudio.playEvolution();
          incrementTotalEvos();
        } else {
          p.addWeapon(wId, eng.mode === 'infinite' || Boolean(p.weapons[wId]?.evolved));
          gameAudio.playUiClick();
        }
      } else {
        p.addPassive(choice.id as HudSnapshot['passives'][number]['id'], eng.mode === 'infinite');
        gameAudio.playUiClick();
      }

      for (const e of eng.enemies) {
        if (e.hp <= 0 || e.isBoss) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 105) {
          e.knockX += (dx / d) * 165;
          e.knockY += (dy / d) * 165;
        }
      }

      eng.state = 'playing';
      if (!preserveJoystick) clearTransientInputs();
      setGameState('playing');
      syncHud(null);
    },
    [clearTransientInputs, incrementTotalEvos, syncHud]
  );
  const applyUpgradeChoiceRef = useRef(applyUpgradeChoice);
  applyUpgradeChoiceRef.current = applyUpgradeChoice;

  const handleToggleMute = useCallback(() => {
    setMuted(gameAudio.toggleMute());
  }, []);

  const handleJoystickMove = useCallback((x: number, y: number, active: boolean) => {
    engRef.current.joyVec = { x, y, active };
  }, []);

  const rerollUpgradeChoices = useCallback(() => {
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
    gameAudio.playReroll();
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
    gameAudio.playHeal();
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
      clearTransientInputs();
      setUpgradeChoices([]);
      setGameState('playing');
      syncHud(null);
      return;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    setUpgradeChoices(shuffled);
    gameAudio.playBanish();
  }, [clearTransientInputs, syncHud]);

  const handleTriggerDash = useCallback(() => {
    if (triggerDash(engRef.current)) syncHud(null);
  }, [syncHud]);

  const applyChestReward = useCallback(
    (reward: ChestReward, preserveJoystick = false) => {
      const eng = engRef.current;
      const p = eng.player;
      eng.state = 'playing';
      if (p) {
        if (!(eng.curses || []).includes('no_heal')) {
          p.hp = Math.min(p.maxHp, p.hp + reward.heal);
        }
        p.gold += reward.gold;
        handleDailyProgress({ gold: reward.gold });
        const allowInf = eng.mode === 'infinite';
        for (const item of reward.items) {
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
              p.addWeapon(wId, allowInf || Boolean(p.weapons[wId]?.evolved));
            }
          } else if (item.kind === 'passive' && item.itemId) {
            p.addPassive(item.itemId as HudSnapshot['passives'][number]['id'], allowInf);
          }
        }
        gameAudio.playLevelUp();
      }
      setChestReward(null);
      if (!preserveJoystick) clearTransientInputs();
      setGameState('playing');
      syncHud(null);
    },
    [clearTransientInputs, handleDailyProgress, incrementTotalEvos, syncHud]
  );
  const applyChestRewardRef = useRef(applyChestReward);
  applyChestRewardRef.current = applyChestReward;

  const collectChestModal = useCallback(() => {
    const eng = engRef.current;
    if (eng.state !== 'chest' || !chestReward) return;
    applyChestReward(chestReward, false);
  }, [applyChestReward, chestReward]);

  const skipChestModal = useCallback(() => {
    if (engRef.current.state !== 'chest') return;
    setChestReward(null);
    engRef.current.state = 'playing';
    clearTransientInputs();
    setGameState('playing');
    syncHud(null);
  }, [clearTransientInputs, syncHud]);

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
        const diffGoldMult = getDifficultyDef(eng.difficulty).goldMult;
        const reward = buildChestReward(eng, metaRef.current.unlockedWeapons, diffGoldMult);
        eng.merchant = null;
        eng.state = 'chest';
        setChestReward(reward);
        setGameState('chest');
      }
    },
    [syncHud]
  );

  const handleRerollMerchantOffers = useCallback(() => {
    const eng = engRef.current;
    if (!rerollMerchantOffers(eng)) return;
    if (eng.merchant) {
      setMerchantOffers([...eng.merchant.offers]);
    }
    syncHud(null);
  }, [syncHud]);

  const closeMerchantModal = useCallback(() => {
    const eng = engRef.current;
    if (eng.state !== 'merchant') return;
    eng.merchant = null;
    eng.state = 'playing';
    clearTransientInputs();
    setGameState('playing');
    syncHud(null);
  }, [clearTransientInputs, syncHud]);

  const handleStartCurrentRun = useCallback(() => {
    startGame(selectedCharId, selectedDifficulty, selectedMode, selectedMapId);
  }, [selectedCharId, selectedDifficulty, selectedMapId, selectedMode, startGame]);

  const runWithAdAudioMute = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T> => {
      const wasMuted = muted;
      if (!wasMuted) gameAudio.toggleMute();
      setAdBusy(true);
      try {
        return await fn();
      } finally {
        setAdBusy(false);
        if (!wasMuted) gameAudio.toggleMute();
      }
    },
    [muted]
  );

  const handleAdRevive = useCallback(async () => {
    if (adBusy || adReviveUsed) return;
    const eng = engRef.current;
    const p = eng.player;
    if (!p || eng.state !== 'gameover' || eng.worldDestroyed) return;

    const res = await runWithAdAudioMute(() => showRewardedAd('revive'));
    if (!res.rewarded) {
      if (res.error) toast.error(res.error);
      return;
    }

    setAdReviveUsed(true);
    p.hp = Math.max(1, Math.round(p.maxHp * 0.7));
    p.invulnTimer = 3.2;
    eng.enemyProjectiles = [];
    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 280) {
        if (!e.isBoss) {
          const len = dist || 1;
          e.knockX += (dx / len) * 520;
          e.knockY += (dy / len) * 520;
        }
        e.hp -= Math.round(180 * p.damageMult);
      }
    }
    eng.visualEffects.push({
      kind: 'explosion',
      x: p.x,
      y: p.y,
      radius: 260,
      evolved: true,
      life: 0.45,
      maxLife: 0.45,
    });
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 34, 'RESSURREIÇÃO!', '#fde047', 18));
    eng.state = 'playing';
    gameAudio.playRevive();
    clearTransientInputs();
    setGameState('playing');
    syncHud(null);
    toast.success('Você reviveu com 70% de vida e invulnerabilidade!');
  }, [adBusy, adReviveUsed, clearTransientInputs, runWithAdAudioMute, setGameState, syncHud]);

  const handleAdDoubleGold = useCallback(async () => {
    if (adBusy || adDoubleGoldClaimed || hud.gold <= 0) return;
    const res = await runWithAdAudioMute(() => showRewardedAd('double_gold'));
    if (!res.rewarded) {
      if (res.error) toast.error(res.error);
      return;
    }
    setAdDoubleGoldClaimed(true);
    grantBonusGold(hud.gold, 'Ouro Dobrado (Vídeo)');
  }, [adBusy, adDoubleGoldClaimed, grantBonusGold, hud.gold, runWithAdAudioMute]);

  const handleAdReroll = useCallback(async () => {
    if (adBusy || adRerollsLeft <= 0) return;
    const eng = engRef.current;
    if (eng.state !== 'levelup') return;
    const res = await runWithAdAudioMute(() => showRewardedAd('extra_reroll'));
    if (!res.rewarded) {
      if (res.error) toast.error(res.error);
      return;
    }
    const pool = buildUpgradePool(eng, metaRef.current.unlockedWeapons);
    if (pool.length === 0) return;
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const choices = pool.slice(0, 3);
    eng.upgradeChoices = choices;
    setUpgradeChoices(choices);
    setAdRerollsLeft((n) => Math.max(0, n - 1));
    gameAudio.playGem();
    toast.success('Novas cartas sorteadas!');
  }, [adBusy, adRerollsLeft, metaRef, runWithAdAudioMute, setUpgradeChoices]);

  useGameInput({
    engRef,
    clearInputs,
    togglePause,
    toggleMute: handleToggleMute,
    closeMerchant: closeMerchantModal,
    applyUpgradeChoice,
  });

  useGamepad({
    engRef,
    togglePause,
    applyUpgradeChoice,
    collectChest: collectChestModal,
    closeMerchant: closeMerchantModal,
    onRetry: handleStartCurrentRun,
    onBackToMenu: backToMenu,
  });

  useEffect(() => {
    const ducked =
      gameState === 'levelup' ||
      gameState === 'chest' ||
      gameState === 'merchant' ||
      gameState === 'paused';
    gameAudio.setMusicDucked(ducked);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'menu') return;
    const unlockMenuMusic = () => {
      if (engRef.current.state === 'menu' && !gameAudio.isMusicPlaying()) {
        gameAudio.startMenuMusic();
      }
    };
    window.addEventListener('pointerdown', unlockMenuMusic, { once: true });
    window.addEventListener('keydown', unlockMenuMusic, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockMenuMusic);
      window.removeEventListener('keydown', unlockMenuMusic);
    };
  }, [gameState]);

  useEffect(() => {
    const initialTouch =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    setIsTouch(initialTouch);
    engRef.current.isTouch = initialTouch;
    const markTouch = () => {
      setIsTouch(true);
      engRef.current.isTouch = true;
    };
    window.addEventListener('touchstart', markTouch, { passive: true, once: true });

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      const mobileCap = isTouchRef.current || window.innerWidth < 820 ? 1.35 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, mobileCap);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastRenderedPausedState = '';
    };
    let lastRenderedPausedState = '';
    handleResize();
    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);

    // Skip the second full-screen WebGL bloom canvas on mobile/touch devices to preserve 60fps & battery
    const isMobilePerf = initialTouch || window.innerWidth < 820;
    if (!isMobilePerf && shellRef.current) {
      const pixi = new PixiVfxOverlay();
      pixiRef.current = pixi;
      pixi.init(shellRef.current).then((ok) => {
        if (ok) useGameStore.getState().setRendererBackend('webgl');
      });
    }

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
          onClearInputs: clearTransientInputs,
          onSyncHud: syncHud,
          onDailyProgress: handleDailyProgress,
          onLevelUp: (choices) => {
            const engNow = engRef.current;
            const pl = engNow.player;
            const autoMode = resolveAutoPickMode(engNow.settings);
            const fullSlots =
              Boolean(pl) &&
              Object.keys(pl!.weapons).length >= 6 &&
              Object.keys(pl!.passives).length >= 6;
            const shouldAutoPick =
              choices.length > 0 &&
              (autoMode === 'all_random' ||
                autoMode === 'all_smart' ||
                (autoMode === 'full_slots_smart' && fullSlots));
            if (shouldAutoPick) {
              const pickedIdx =
                autoMode === 'all_random'
                  ? pickRandomUpgradeIndex(choices)
                  : pickBestAutoUpgradeIndex(choices);
              const picked = choices[pickedIdx];
              applyUpgradeChoiceRef.current(pickedIdx, true);
              if (pl && engNow.floatingTexts.length < 40) {
                engNow.floatingTexts.push(
                  new FloatingText(
                    pl.x,
                    pl.y - 34,
                    autoMode === 'all_random' ? `🎲 ALEATÓRIO: ${picked.name}` : `⚡ AUTO: ${picked.name}`,
                    autoMode === 'all_random' ? '#e879f9' : '#fde047',
                    14
                  )
                );
              }
              return;
            }
            clearTransientInputs();
            setUpgradeChoices(choices);
            setGameState('levelup');
          },
          onChestOpen: (reward) => {
            const engNow = engRef.current;
            const pl = engNow.player;
            const autoMode = resolveAutoPickMode(engNow.settings);
            if (autoMode === 'all_smart' || autoMode === 'all_random') {
              applyChestRewardRef.current(reward, true);
              if (pl && engNow.floatingTexts.length < 40) {
                engNow.floatingTexts.push(
                  new FloatingText(pl.x, pl.y - 42, `🎁 BAÚ AUTO: ${reward.title}`, '#fde047', 15)
                );
              }
              return;
            }
            setChestReward(reward);
            setGameState('chest');
          },
          onMerchantOpen: () => {
            const offers = engRef.current.merchant?.offers ?? [];
            setMerchantOffers([...offers]);
            setGameState('merchant');
          },
          onGameOver: (elapsed, kills, level, gold) => {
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
            if (!runRecordedRef.current) {
              runRecordedRef.current = true;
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
                  victory: Boolean(engNow.worldDestroyed),
                },
              );
            }
            syncHud(null);
            setGameState('gameover');
          },
        });
      }

      const isStaticModal =
        eng.state === 'levelup' ||
        eng.state === 'paused' ||
        eng.state === 'chest' ||
        eng.state === 'merchant' ||
        eng.state === 'gameover';

      if (isStaticModal) {
        // Render once when entering a modal (or after resize) instead of burning 60fps behind paused overlays
        if (lastRenderedPausedState !== eng.state) {
          lastRenderedPausedState = eng.state;
          renderGame(ctx, canvas, eng);
          pixiRef.current?.update(eng, 0);
        }
      } else {
        lastRenderedPausedState = '';
        renderGame(ctx, canvas, eng);
        pixiRef.current?.update(eng, dt);
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      pixiRef.current?.destroy();
      pixiRef.current = null;
      gameAudio.stopMusic();
      window.removeEventListener('touchstart', markTouch);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, [clearTransientInputs, grantUnlock, handleDailyProgress, recordRunEnd, syncHud]);

  return (
    <div
      ref={shellRef}
      className={`game-shell${gameState === 'playing' ? ' is-playing' : ''}`}
      onContextMenu={(e) => {
        if (gameState === 'playing') e.preventDefault();
      }}
    >
      <canvas ref={canvasRef} className="game-canvas" />
      <Toaster
        theme="dark"
        position="top-center"
        offset={isTouch ? 34 : 16}
        toastOptions={{
          style: {
            background: '#181513',
            border: '1px solid #9c7a43',
            borderRadius: '2px',
            color: '#ebe2d0',
            fontFamily: 'var(--font-sans)',
          },
        }}
      />

      {unlockToast && (
        <div className="unlock-banner">
          DESBLOQUEADO: {unlockToast}
        </div>
      )}

      {gameState !== 'menu' && (
        <Hud
          hud={hud}
          muted={muted}
          isTouch={isTouch}
          isPlaying={gameState === 'playing'}
          mobileLeftHanded={Boolean(meta.settings?.mobileLeftHanded)}
          mobileJoystickMode={meta.settings?.mobileJoystickMode ?? 'floating'}
          mobileButtonScale={meta.settings?.mobileButtonScale ?? 1}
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
          initialTab={requestedMenuTab ?? undefined}
          onConsumedInitialTab={() => setRequestedMenuTab(null)}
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
          runHistory={runHistory}
          selectedCurses={selectedCurses}
          onToggleCurse={toggleCurse}
          onSetCurses={setSelectedCurses}
          selectedArcana={selectedArcana}
          onSelectArcana={setSelectedArcana}
          onStartGame={handleStartCurrentRun}
          onBuyUpgrade={buyPermUpgrade}
          onRefundAll={refundAllPermUpgrades}
          onBuyCharacter={buyCharacter}
          onBuyWeapon={buyWeapon}
          onBuyAuraSkin={buyAuraSkin}
          onBuyTrailSkin={buyTrailSkin}
          onBuyDamageStyle={buyDamageStyle}
          onBuyDashStyle={buyDashStyle}
          onBuyKillEffect={buyKillEffect}
          onBuyAccessorySkin={buyAccessorySkin}
          onRandomizeCustomization={randomizeCustomization}
          onResetCustomization={resetCustomization}
          onBuyExpeditionBuff={buyExpeditionBuff}
          onRefundExpeditionBuff={refundExpeditionBuff}
          onBuyTalent={buyTalent}
          onRefundTalent={refundTalent}
          onBuyBranchTalents={buyBranchTalents}
          onRefundBranchTalents={refundBranchTalents}
          onRefundAllTalents={refundAllTalents}
          coOpMode={coOpMode}
          onToggleCoOp={toggleCoOpMode}
          onUpdateSettings={(patch) => {
            updateSettings(patch);
            engRef.current.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings, ...patch };
          }}
          onClaimDaily={claimDailyChallenge}
          onClaimDailyBonus={claimDailyBonus}
          onClaimDailyStreak={claimDailyStreak}
          onClaimWeekly={claimWeeklyChallenge}
          onClaimWeeklyBonus={claimWeeklyBonus}
          onRerollDaily={rerollDailyChallenge}
          onClaimAchievement={claimAchievement}
          onClaimAllRewards={claimAllRewards}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
        />
      )}

      {gameState === 'levelup' && (
        <LevelUpModal
          choices={upgradeChoices}
          hud={hud}
          rerollsLeft={rerollsLeft}
          paidRerollCost={30 + (engRef.current.paidRerollsUsed ?? 0) * 15}
          adRerollsLeft={areRewardedAdsAvailable() ? adRerollsLeft : 0}
          adBusy={adBusy}
          banishesLeft={banishesLeft}
          autoPickMode={resolveAutoPickMode(meta.settings)}
          onSelect={applyUpgradeChoice}
          onReroll={rerollUpgradeChoices}
          onAdReroll={handleAdReroll}
          onBanish={banishUpgradeChoice}
          onBuyPotion={buyLevelUpPotion}
          onSetAutoPickMode={(nextMode: AutoPickMode) => {
            const patch = {
              autoPickMode: nextMode,
              autoPickFullSlots: nextMode !== 'off',
            };
            updateSettings(patch);
            engRef.current.settings = { ...DEFAULT_SETTINGS, ...metaRef.current.settings, ...patch };
            if (nextMode !== 'off' && upgradeChoices.length > 0) {
              const idx =
                nextMode === 'all_random'
                  ? pickRandomUpgradeIndex(upgradeChoices)
                  : pickBestAutoUpgradeIndex(upgradeChoices);
              applyUpgradeChoice(idx);
            }
          }}
        />
      )}

      {gameState === 'chest' && chestReward && (
        <ChestModal reward={chestReward} onCollect={collectChestModal} onSkip={skipChestModal} />
      )}

      {gameState === 'merchant' && (
        <MerchantModal
          gold={hud.gold}
          hp={hud.hp}
          maxHp={hud.maxHp}
          shield={hud.shield ?? 0}
          offers={merchantOffers}
          rerollCost={getMerchantRerollCost(engRef.current.merchant)}
          onBuyOffer={handleBuyMerchantOffer}
          onReroll={handleRerollMerchantOffers}
          onClose={closeMerchantModal}
        />
      )}

      {gameState === 'paused' && (
        <PauseModal
          hud={hud}
          meta={meta}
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
          meta={meta}
          highScore={highScore}
          canAdRevive={areRewardedAdsAvailable() && !adReviveUsed && !hud.worldDestroyed}
          canAdDoubleGold={areRewardedAdsAvailable() && !adDoubleGoldClaimed && hud.gold > 0}
          adDoubleGoldClaimed={adDoubleGoldClaimed}
          adBusy={adBusy}
          onAdRevive={handleAdRevive}
          onAdDoubleGold={handleAdDoubleGold}
          onRetry={() => startGame(selectedCharId, selectedDifficulty, selectedMode, selectedMapId)}
          onMenu={backToMenu}
          onOpenShop={() => {
            setRequestedMenuTab('shop');
            backToMenu();
          }}
        />
      )}
    </div>
  );
}
