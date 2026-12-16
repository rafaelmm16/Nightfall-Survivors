'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { gameAudio } from '@/game/audio';
import {
  ACHIEVEMENTS,
  AURA_SKINS,
  CHARACTERS,
  DAILY_CHALLENGES_POOL,
  DAMAGE_STYLES,
  DASH_STYLES,
  getDailyChallengesForDate,
  getHeroMasteryLevel,
  getWeeklyChallengesForWeek,
  HERO_ACCESSORIES,
  KILL_EFFECTS,
  PERM_UPGRADES,
  PermUpgradeId,
  TRAIL_SKINS,
  WEAPONS,
  WeaponId,
  WEEKLY_BONUS_GOLD,
} from '@/game/data';
import {
  clearAuxiliarySaveData,
  exportSaveData,
  getDefaultMeta,
  getTodayKey,
  getWeekKey,
  importSaveData,
  loadHighScore,
  loadMeta,
  loadMetaAsync,
  loadRunHistory,
  loadRunHistoryAsync,
  saveHighScoreIfBetter,
  saveMeta,
  saveRunHistoryAsync,
} from '@/game/storage';
import {
  canRefundTalent,
  canUnlockTalent,
  TALENT_BRANCHES,
  TALENT_NODES,
  TalentBranchId,
} from '@/game/constellation';
import {
  AccessorySkinId,
  AuraSkinId,
  DAILY_BONUS_GOLD,
  DAILY_STREAK_REWARDS,
  DamageStyleId,
  DashStyleId,
  DEFAULT_SETTINGS,
  EXPEDITION_BUFFS,
  ExpeditionBuffId,
  GameSettings,
  getAchievementValue,
  getUpgradeCost,
  HighScore,
  KillEffectId,
  MetaProgress,
  RunHistoryEntry,
  TalentId,
  TrailSkinId,
} from '@/game/types';

export function useMetaProgress(onSelectChar: (id: string) => void) {
  const [highScore, setHighScore] = useState<HighScore | null>(null);
  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>([]);
  const runHistoryRef = useRef<RunHistoryEntry[]>([]);
  runHistoryRef.current = runHistory;
  const historyVersionRef = useRef(0);
  const [meta, setMeta] = useState<MetaProgress>(getDefaultMeta);
  const metaRef = useRef<MetaProgress>(meta);

  const [unlockToast, setUnlockToast] = useState<string | null>(null);
  const unlockToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingProgressRef = useRef<{
    kills: number;
    bosses: number;
    gold: number;
    shrines: number;
    elapsed?: number;
    level?: number;
    combo?: number;
  } | null>(null);
  const progressFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadVersion = historyVersionRef.current;
    const hs = loadHighScore();
    setHighScore(hs);
    setRunHistory(loadRunHistory());
    loadRunHistoryAsync().then((fullHist) => {
      if (!cancelled && historyVersionRef.current === loadVersion && fullHist.length > 0) {
        setRunHistory(fullHist);
      }
    });
    let loaded = loadMeta();
    const hsElapsed = Math.floor(hs?.time ?? 0);
    if (hsElapsed > (loaded.achievements?.stats.maxElapsed ?? 0)) {
      const prevAch = loaded.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      loaded = {
        ...loaded,
        achievements: {
          ...prevAch,
          stats: { ...prevAch.stats, maxElapsed: hsElapsed },
        },
      };
      saveMeta(loaded);
    }
    metaRef.current = loaded;
    setMeta(loaded);
    if (loaded.settings?.musicVol !== undefined) gameAudio.setMusicVolume(loaded.settings.musicVol);
    if (loaded.settings?.sfxVol !== undefined) gameAudio.setSfxVolume(loaded.settings.sfxVol);

    let hasLocalMeta = false;
    try {
      hasLocalMeta = Boolean(localStorage.getItem('nightfall_meta'));
    } catch {}
    if (!hasLocalMeta) {
      loadMetaAsync().then((idbMeta) => {
        if (cancelled || !idbMeta) return;
        metaRef.current = idbMeta;
        setMeta(idbMeta);
        if (idbMeta.settings?.musicVol !== undefined) gameAudio.setMusicVolume(idbMeta.settings.musicVol);
        if (idbMeta.settings?.sfxVol !== undefined) gameAudio.setSfxVolume(idbMeta.settings.sfxVol);
      });
    }
    return () => {
      cancelled = true;
      if (unlockToastTimerRef.current) clearTimeout(unlockToastTimerRef.current);
      if (progressFlushTimerRef.current) clearTimeout(progressFlushTimerRef.current);
    };
  }, []);

  const commitMeta = useCallback((updated: MetaProgress) => {
    metaRef.current = updated;
    setMeta(updated);
    const savedLocal = saveMeta(updated);
    if (!savedLocal && typeof window !== 'undefined') {
      toast.warning('Armazenamento local bloqueado — usando backup em IndexedDB.');
    }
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
        commitMeta({ ...current, unlockedChars: nextChars, unlockedWeapons: nextWeapons });
        setUnlockToast(opts.label);
        if (unlockToastTimerRef.current) clearTimeout(unlockToastTimerRef.current);
        unlockToastTimerRef.current = setTimeout(() => setUnlockToast(null), 4000);
        gameAudio.playChest();
      }
    },
    [commitMeta]
  );

  const incrementTotalEvos = useCallback(() => {
    const cur = metaRef.current;
    const today = getTodayKey();
    const daily =
      cur.daily && cur.daily.dateKey === today
        ? cur.daily
        : { dateKey: today, progress: {}, claimed: [] };
    const challenges = getDailyChallengesForDate(today, daily.customIds);
    const nextProgress = { ...daily.progress };
    for (const ch of challenges) {
      if (ch.kind === 'evos' && !daily.claimed.includes(ch.id)) {
        nextProgress[ch.id] = Math.min(ch.target, (nextProgress[ch.id] || 0) + 1);
      }
    }
    const week = getWeekKey();
    const weekly =
      cur.weekly && cur.weekly.weekKey === week
        ? cur.weekly
        : { weekKey: week, progress: {}, claimed: [] };
    const weeklyChallenges = getWeeklyChallengesForWeek(week);
    const nextWeeklyProgress = { ...weekly.progress };
    for (const wch of weeklyChallenges) {
      if (wch.kind === 'evos' && !weekly.claimed.includes(wch.id)) {
        nextWeeklyProgress[wch.id] = Math.min(wch.target, (nextWeeklyProgress[wch.id] || 0) + 1);
      }
    }
    const prevAch = cur.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    commitMeta({
      ...cur,
      daily: { ...daily, progress: nextProgress },
      weekly: { ...weekly, progress: nextWeeklyProgress },
      achievements: {
        ...prevAch,
        stats: { ...prevAch.stats, totalEvos: prevAch.stats.totalEvos + 1 },
      },
    });
  }, [commitMeta]);

  const buyPermUpgrade = useCallback(
    (id: PermUpgradeId) => {
      gameAudio.init();
      const def = PERM_UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const current = metaRef.current;
      const lvl = current.permUpgrades[id] || 0;
      if (lvl >= def.maxLevel) return;
      const cost = getUpgradeCost(def.baseCost, def.costStep, lvl);
      if (current.totalGold < cost) return;

      commitMeta({
        ...current,
        totalGold: current.totalGold - cost,
        permUpgrades: { ...current.permUpgrades, [id]: lvl + 1 },
      });
      gameAudio.playBuy();
    },
    [commitMeta]
  );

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

    commitMeta({
      ...current,
      totalGold: current.totalGold + refunded,
      permUpgrades: {},
    });
    gameAudio.playChest();
  }, [commitMeta]);

  const buyCharacter = useCallback(
    (charId: string) => {
      gameAudio.init();
      const def = CHARACTERS.find((c) => c.id === charId);
      if (!def || !def.unlockCost) return;
      const current = metaRef.current;
      if (current.unlockedChars.includes(charId) || current.totalGold < def.unlockCost) return;
      commitMeta({
        ...current,
        totalGold: current.totalGold - def.unlockCost,
        unlockedChars: [...current.unlockedChars, charId],
        unlockedWeapons: current.unlockedWeapons.includes(def.startWeapon)
          ? current.unlockedWeapons
          : [...current.unlockedWeapons, def.startWeapon],
      });
      onSelectChar(charId);
      gameAudio.playChest();
    },
    [commitMeta, onSelectChar]
  );

  const buyWeapon = useCallback(
    (weaponId: WeaponId) => {
      gameAudio.init();
      const def = WEAPONS[weaponId];
      if (!def || !def.unlockCost) return;
      const current = metaRef.current;
      if (current.unlockedWeapons.includes(weaponId) || current.totalGold < def.unlockCost) return;
      commitMeta({
        ...current,
        totalGold: current.totalGold - def.unlockCost,
        unlockedWeapons: [...current.unlockedWeapons, weaponId],
      });
      gameAudio.playChest();
    },
    [commitMeta]
  );

  const claimDailyChallenge = useCallback(
    (challengeId: string) => {
      gameAudio.init();
      const today = getTodayKey();
      const current = metaRef.current;
      const daily =
        current.daily && current.daily.dateKey === today
          ? current.daily
          : { dateKey: today, progress: {}, claimed: [] };
      const def = getDailyChallengesForDate(today, daily.customIds).find((c) => c.id === challengeId);
      if (!def) return;
      if (daily.claimed.includes(challengeId) || (daily.progress[challengeId] || 0) < def.target) return;

      const prevAch = current.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + def.rewardGold;
      commitMeta({
        ...current,
        totalGold: current.totalGold + def.rewardGold,
        daily: { ...daily, claimed: [...daily.claimed, challengeId] },
        achievements: { ...prevAch, stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned } },
      });
      gameAudio.playChest();
      toast.success(`Missão concluída! +${def.rewardGold} Ouro.`);
    },
    [commitMeta]
  );

  const rerollDailyChallenge = useCallback(
    (challengeId: string) => {
      gameAudio.init();
      const today = getTodayKey();
      const current = metaRef.current;
      const daily =
        current.daily && current.daily.dateKey === today
          ? current.daily
          : { dateKey: today, progress: {}, claimed: [] };
      if ((daily.rerollsUsed ?? 0) >= 1) return;
      if (daily.claimed.includes(challengeId)) return;

      const activeList = getDailyChallengesForDate(today, daily.customIds);
      const slotIdx = activeList.findIndex((c) => c.id === challengeId);
      if (slotIdx < 0) return;

      const activeIds = new Set(activeList.map((c) => c.id));
      const otherKinds = new Set(activeList.filter((c) => c.id !== challengeId).map((c) => c.kind));
      const candidates = DAILY_CHALLENGES_POOL.filter(
        (c) => !activeIds.has(c.id) && !otherKinds.has(c.kind)
      );
      const fallback = DAILY_CHALLENGES_POOL.filter((c) => !activeIds.has(c.id));
      const pool = candidates.length > 0 ? candidates : fallback;
      if (pool.length === 0) return;

      const replacement = pool[Math.floor(Math.random() * pool.length)];
      const nextIds = activeList.map((c, idx) => (idx === slotIdx ? replacement.id : c.id));
      const nextProgress = { ...daily.progress };
      delete nextProgress[challengeId];

      commitMeta({
        ...current,
        daily: {
          ...daily,
          customIds: nextIds,
          progress: nextProgress,
          rerollsUsed: (daily.rerollsUsed ?? 0) + 1,
        },
      });
      gameAudio.playGem();
      toast.success(`Nova missão diária: ${replacement.title}`);
    },
    [commitMeta]
  );

  const claimDailyBonus = useCallback(() => {
    gameAudio.init();
    const today = getTodayKey();
    const current = metaRef.current;
    const daily =
      current.daily && current.daily.dateKey === today
        ? current.daily
        : { dateKey: today, progress: {}, claimed: [] };
    if (daily.bonusClaimed) return;
    const activeList = getDailyChallengesForDate(today, daily.customIds);
    const allDone = activeList.every(
      (ch) => daily.claimed.includes(ch.id) || (daily.progress[ch.id] || 0) >= ch.target
    );
    if (!allDone) return;

    const prevAch = current.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + DAILY_BONUS_GOLD;
    commitMeta({
      ...current,
      totalGold: current.totalGold + DAILY_BONUS_GOLD,
      daily: { ...daily, bonusClaimed: true },
      achievements: { ...prevAch, stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned } },
    });
    gameAudio.playChest();
    toast.success(`Baú Diário aberto! +${DAILY_BONUS_GOLD} Ouro.`);
  }, [commitMeta]);

  const claimDailyStreak = useCallback(() => {
    gameAudio.init();
    const today = getTodayKey();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

    const current = metaRef.current;
    const prevDaily = current.daily;
    const baseDaily =
      prevDaily && prevDaily.dateKey === today
        ? prevDaily
        : {
            dateKey: today,
            progress: {},
            claimed: [],
            streakCount: prevDaily?.streakCount ?? 0,
            lastStreakDate: prevDaily?.lastStreakDate,
            streakClaimedDate: prevDaily?.streakClaimedDate,
          };
    if (baseDaily.streakClaimedDate === today) return;

    const prevCount = baseDaily.streakCount ?? 0;
    const continued = baseDaily.lastStreakDate === yesterdayKey;
    const nextCount = continued ? (prevCount >= 7 ? 1 : prevCount + 1) : 1;
    const rewardGold = DAILY_STREAK_REWARDS[Math.min(DAILY_STREAK_REWARDS.length - 1, nextCount - 1)];

    const prevAch = current.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + rewardGold;

    commitMeta({
      ...current,
      totalGold: current.totalGold + rewardGold,
      daily: {
        ...baseDaily,
        streakCount: nextCount,
        lastStreakDate: today,
        streakClaimedDate: today,
      },
      achievements: { ...prevAch, stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned } },
    });
    gameAudio.playChestReveal(nextCount === 7);
    toast.success(`Sequência Dia ${nextCount}/7! +${rewardGold} Ouro.`);
  }, [commitMeta]);

  const flushPendingDailyProgress = useCallback(() => {
    if (progressFlushTimerRef.current) {
      clearTimeout(progressFlushTimerRef.current);
      progressFlushTimerRef.current = null;
    }
    const patch = pendingProgressRef.current;
    if (!patch) return;
    pendingProgressRef.current = null;

    const today = getTodayKey();
    const week = getWeekKey();
    const current = metaRef.current;
    const daily =
      current.daily && current.daily.dateKey === today
        ? current.daily
        : {
            dateKey: today,
            progress: {},
            claimed: [],
            streakCount: current.daily?.streakCount,
            lastStreakDate: current.daily?.lastStreakDate,
            streakClaimedDate: current.daily?.streakClaimedDate,
          };
    const weekly =
      current.weekly && current.weekly.weekKey === week
        ? current.weekly
        : { weekKey: week, progress: {}, claimed: [] };
    const challenges = getDailyChallengesForDate(today, daily.customIds);
    const weeklyChallenges = getWeeklyChallengesForWeek(week);
    const prevAch = current.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };

    let changed = current.daily?.dateKey !== today || current.weekly?.weekKey !== week;
    const nextProgress = { ...daily.progress };
    const nextWeeklyProgress = { ...weekly.progress };

    const applyToPool = (
      list: ReturnType<typeof getDailyChallengesForDate>,
      claimed: string[],
      progMap: Record<string, number>,
    ) => {
      for (const ch of list) {
        if (claimed.includes(ch.id)) continue;
        const prev = progMap[ch.id] || 0;
        if (prev >= ch.target) continue;
        let next = prev;
        if (ch.kind === 'kills' && patch.kills) next = Math.min(ch.target, prev + patch.kills);
        else if (ch.kind === 'bosses' && patch.bosses) next = Math.min(ch.target, prev + patch.bosses);
        else if (ch.kind === 'gold' && patch.gold) next = Math.min(ch.target, prev + patch.gold);
        else if (ch.kind === 'shrines' && patch.shrines) next = Math.min(ch.target, prev + patch.shrines);
        else if (ch.kind === 'survive_sec' && patch.elapsed !== undefined) {
          next = Math.min(ch.target, Math.max(prev, patch.elapsed));
        } else if (ch.kind === 'level' && patch.level !== undefined) {
          next = Math.min(ch.target, Math.max(prev, patch.level));
        } else if (ch.kind === 'combo' && patch.combo !== undefined) {
          next = Math.min(ch.target, Math.max(prev, patch.combo));
        }
        if (next !== prev) {
          progMap[ch.id] = next;
          changed = true;
        }
      }
    };

    applyToPool(challenges, daily.claimed, nextProgress);
    applyToPool(weeklyChallenges, weekly.claimed, nextWeeklyProgress);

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
    commitMeta({
      ...current,
      daily: { ...daily, dateKey: today, progress: nextProgress },
      weekly: { ...weekly, weekKey: week, progress: nextWeeklyProgress },
      achievements: { claimed: prevAch.claimed, stats: nextStats },
    });
  }, [commitMeta]);

  const handleDailyProgress = useCallback(
    (patch: {
      kills?: number;
      bosses?: number;
      gold?: number;
      shrines?: number;
      elapsed?: number;
      level?: number;
      combo?: number;
    }) => {
      const prev = pendingProgressRef.current ?? { kills: 0, bosses: 0, gold: 0, shrines: 0 };
      pendingProgressRef.current = {
        kills: prev.kills + (patch.kills ?? 0),
        bosses: prev.bosses + (patch.bosses ?? 0),
        gold: prev.gold + (patch.gold ?? 0),
        shrines: prev.shrines + (patch.shrines ?? 0),
        elapsed:
          patch.elapsed !== undefined
            ? Math.max(prev.elapsed ?? 0, patch.elapsed)
            : prev.elapsed,
        level:
          patch.level !== undefined
            ? Math.max(prev.level ?? 0, patch.level)
            : prev.level,
        combo:
          patch.combo !== undefined
            ? Math.max(prev.combo ?? 0, patch.combo)
            : prev.combo,
      };
      if (patch.bosses || patch.shrines) {
        flushPendingDailyProgress();
      } else if (!progressFlushTimerRef.current) {
        progressFlushTimerRef.current = setTimeout(flushPendingDailyProgress, 1200);
      }
    },
    [flushPendingDailyProgress]
  );

  const claimWeeklyChallenge = useCallback(
    (challengeId: string) => {
      gameAudio.init();
      const week = getWeekKey();
      const current = metaRef.current;
      const weekly =
        current.weekly && current.weekly.weekKey === week
          ? current.weekly
          : { weekKey: week, progress: {}, claimed: [] };
      const def = getWeeklyChallengesForWeek(week).find((c) => c.id === challengeId);
      if (!def) return;
      if (weekly.claimed.includes(challengeId) || (weekly.progress[challengeId] || 0) < def.target) return;

      const prevAch = current.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + def.rewardGold;
      commitMeta({
        ...current,
        totalGold: current.totalGold + def.rewardGold,
        weekly: { ...weekly, claimed: [...weekly.claimed, challengeId] },
        achievements: { ...prevAch, stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned } },
      });
      gameAudio.playChestReveal(true);
      toast.success(`Contrato Semanal concluído! +${def.rewardGold} Ouro.`);
    },
    [commitMeta]
  );

  const claimWeeklyBonus = useCallback(() => {
    gameAudio.init();
    const week = getWeekKey();
    const current = metaRef.current;
    const weekly =
      current.weekly && current.weekly.weekKey === week
        ? current.weekly
        : { weekKey: week, progress: {}, claimed: [] };
    if (weekly.bonusClaimed) return;
    const activeList = getWeeklyChallengesForWeek(week);
    const allDone = activeList.every(
      (ch) => weekly.claimed.includes(ch.id) || (weekly.progress[ch.id] || 0) >= ch.target
    );
    if (!allDone) return;

    const prevAch = current.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + WEEKLY_BONUS_GOLD;
    commitMeta({
      ...current,
      totalGold: current.totalGold + WEEKLY_BONUS_GOLD,
      weekly: { ...weekly, bonusClaimed: true },
      achievements: { ...prevAch, stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned } },
    });
    gameAudio.playChestReveal(true);
    toast.success(`Baú Semanal aberto! +${WEEKLY_BONUS_GOLD} Ouro.`);
  }, [commitMeta]);

  const claimAchievement = useCallback(
    (achId: string) => {
      gameAudio.init();
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!def) return;
      const current = metaRef.current;
      const prevAch = current.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      if (prevAch.claimed.includes(achId)) return;
      const rawVal = getAchievementValue(def, current);
      if (rawVal < def.target) return;

      const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + def.rewardGold;
      commitMeta({
        ...current,
        totalGold: current.totalGold + def.rewardGold,
        achievements: {
          claimed: [...prevAch.claimed, achId],
          stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned },
        },
      });
      gameAudio.playChest();
      toast.success(`Conquista "${def.title}" resgatada! +${def.rewardGold} Ouro.`);
    },
    [commitMeta]
  );

  const claimAllRewards = useCallback(() => {
    gameAudio.init();
    const today = getTodayKey();
    const current = metaRef.current;
    const daily =
      current.daily && current.daily.dateKey === today
        ? current.daily
        : { dateKey: today, progress: {}, claimed: [] };
    const prevAch = current.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };

    let goldGained = 0;
    let itemsClaimed = 0;

    const activeDaily = getDailyChallengesForDate(today, daily.customIds);
    const nextDailyClaimed = [...daily.claimed];
    for (const ch of activeDaily) {
      if (!nextDailyClaimed.includes(ch.id) && (daily.progress[ch.id] || 0) >= ch.target) {
        nextDailyClaimed.push(ch.id);
        goldGained += ch.rewardGold;
        itemsClaimed++;
      }
    }

    let nextBonusClaimed = Boolean(daily.bonusClaimed);
    const allDailyDone = activeDaily.every(
      (ch) => nextDailyClaimed.includes(ch.id) || (daily.progress[ch.id] || 0) >= ch.target
    );
    if (allDailyDone && !nextBonusClaimed) {
      nextBonusClaimed = true;
      goldGained += DAILY_BONUS_GOLD;
      itemsClaimed++;
    }

    const nextAchClaimed = [...prevAch.claimed];
    for (const ach of ACHIEVEMENTS) {
      if (!nextAchClaimed.includes(ach.id) && getAchievementValue(ach, current) >= ach.target) {
        nextAchClaimed.push(ach.id);
        goldGained += ach.rewardGold;
        itemsClaimed++;
      }
    }

    const week = getWeekKey();
    const weekly =
      current.weekly && current.weekly.weekKey === week
        ? current.weekly
        : { weekKey: week, progress: {}, claimed: [] };
    const activeWeekly = getWeeklyChallengesForWeek(week);
    const nextWeeklyClaimed = [...weekly.claimed];
    for (const wch of activeWeekly) {
      if (!nextWeeklyClaimed.includes(wch.id) && (weekly.progress[wch.id] || 0) >= wch.target) {
        nextWeeklyClaimed.push(wch.id);
        goldGained += wch.rewardGold;
        itemsClaimed++;
      }
    }
    let nextWeeklyBonusClaimed = Boolean(weekly.bonusClaimed);
    const allWeeklyDone = activeWeekly.every(
      (ch) => nextWeeklyClaimed.includes(ch.id) || (weekly.progress[ch.id] || 0) >= ch.target
    );
    if (allWeeklyDone && !nextWeeklyBonusClaimed) {
      nextWeeklyBonusClaimed = true;
      goldGained += WEEKLY_BONUS_GOLD;
      itemsClaimed++;
    }

    if (itemsClaimed === 0) return;

    const nextTotalEarned = Math.max(current.totalGold, prevAch.stats.totalGoldEarned ?? 0) + goldGained;
    commitMeta({
      ...current,
      totalGold: current.totalGold + goldGained,
      daily: { ...daily, claimed: nextDailyClaimed, bonusClaimed: nextBonusClaimed },
      weekly: { ...weekly, claimed: nextWeeklyClaimed, bonusClaimed: nextWeeklyBonusClaimed },
      achievements: {
        claimed: nextAchClaimed,
        stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned },
      },
    });
    gameAudio.playChest();
    toast.success(`${itemsClaimed} recompensa(s) resgatada(s)! +${goldGained.toLocaleString('pt-BR')} Ouro.`);
  }, [commitMeta]);

  const updateSettings = useCallback(
    (patch: Partial<GameSettings>) => {
      const current = metaRef.current;
      const merged: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, ...patch };
      gameAudio.setMusicVolume(merged.musicVol);
      gameAudio.setSfxVolume(merged.sfxVol);
      commitMeta({ ...current, settings: merged });
    },
    [commitMeta]
  );

  const buyAuraSkin = useCallback(
    (id: AuraSkinId) => {
      gameAudio.init();
      const skin = AURA_SKINS.find((s) => s.id === id);
      if (!skin) return;
      const current = metaRef.current;
      const unlocked = current.unlockedAuras ?? ['default'];
      if (unlocked.includes(id)) {
        updateSettings({ auraSkin: id });
        return;
      }
      if (current.totalGold < skin.cost) return;
      const mergedSettings: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, auraSkin: id };
      commitMeta({
        ...current,
        totalGold: current.totalGold - skin.cost,
        unlockedAuras: [...unlocked, id],
        settings: mergedSettings,
      });
      gameAudio.playChest();
    },
    [commitMeta, updateSettings]
  );

  const buyTrailSkin = useCallback(
    (id: TrailSkinId) => {
      gameAudio.init();
      const trail = TRAIL_SKINS.find((t) => t.id === id);
      if (!trail) return;
      const current = metaRef.current;
      const unlocked = current.unlockedTrails ?? ['none'];
      if (unlocked.includes(id)) {
        updateSettings({ trailSkin: id });
        return;
      }
      if (current.totalGold < trail.cost) return;
      const mergedSettings: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, trailSkin: id };
      commitMeta({
        ...current,
        totalGold: current.totalGold - trail.cost,
        unlockedTrails: [...unlocked, id],
        settings: mergedSettings,
      });
      gameAudio.playChest();
    },
    [commitMeta, updateSettings]
  );

  const buyDamageStyle = useCallback(
    (id: DamageStyleId) => {
      gameAudio.init();
      const style = DAMAGE_STYLES.find((d) => d.id === id);
      if (!style) return;
      const current = metaRef.current;
      const unlocked = current.unlockedDamageStyles ?? ['classic'];
      if (unlocked.includes(id)) {
        updateSettings({ damageStyle: id });
        return;
      }
      if (current.totalGold < style.cost) return;
      const mergedSettings: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, damageStyle: id };
      commitMeta({
        ...current,
        totalGold: current.totalGold - style.cost,
        unlockedDamageStyles: [...unlocked, id],
        settings: mergedSettings,
      });
      gameAudio.playChest();
      toast.success(`Estilo de dano "${style.name}" equipado!`);
    },
    [commitMeta, updateSettings]
  );

  const buyDashStyle = useCallback(
    (id: DashStyleId) => {
      gameAudio.init();
      const style = DASH_STYLES.find((d) => d.id === id);
      if (!style) return;
      const current = metaRef.current;
      const unlocked = current.unlockedDashStyles ?? ['classic'];
      if (unlocked.includes(id)) {
        updateSettings({ dashStyle: id });
        return;
      }
      if (current.totalGold < style.cost) return;
      const mergedSettings: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, dashStyle: id };
      commitMeta({
        ...current,
        totalGold: current.totalGold - style.cost,
        unlockedDashStyles: [...unlocked, id],
        settings: mergedSettings,
      });
      gameAudio.playChest();
      toast.success(`Efeito de Dash "${style.name}" equipado!`);
    },
    [commitMeta, updateSettings]
  );

  const buyKillEffect = useCallback(
    (id: KillEffectId) => {
      gameAudio.init();
      const fx = KILL_EFFECTS.find((k) => k.id === id);
      if (!fx) return;
      const current = metaRef.current;
      const unlocked = current.unlockedKillEffects ?? ['classic'];
      if (unlocked.includes(id)) {
        updateSettings({ killEffect: id });
        return;
      }
      if (current.totalGold < fx.cost) return;
      const mergedSettings: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, killEffect: id };
      commitMeta({
        ...current,
        totalGold: current.totalGold - fx.cost,
        unlockedKillEffects: [...unlocked, id],
        settings: mergedSettings,
      });
      gameAudio.playChest();
      toast.success(`Efeito de abate "${fx.name}" equipado!`);
    },
    [commitMeta, updateSettings]
  );

  const buyAccessorySkin = useCallback(
    (id: AccessorySkinId) => {
      gameAudio.init();
      const acc = HERO_ACCESSORIES.find((a) => a.id === id);
      if (!acc) return;
      const current = metaRef.current;
      const unlocked = current.unlockedAccessories ?? ['none'];
      if (unlocked.includes(id)) {
        updateSettings({ accessorySkin: id });
        return;
      }
      if (current.totalGold < acc.cost) return;
      const mergedSettings: GameSettings = { ...DEFAULT_SETTINGS, ...current.settings, accessorySkin: id };
      commitMeta({
        ...current,
        totalGold: current.totalGold - acc.cost,
        unlockedAccessories: [...unlocked, id],
        settings: mergedSettings,
      });
      gameAudio.playChest();
      toast.success(`Adorno "${acc.name}" equipado!`);
    },
    [commitMeta, updateSettings]
  );

  const randomizeCustomization = useCallback(() => {
    gameAudio.init();
    const cur = metaRef.current;
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const auras = cur.unlockedAuras?.length ? cur.unlockedAuras : (['default'] as AuraSkinId[]);
    const trails = cur.unlockedTrails?.length ? cur.unlockedTrails : (['none'] as TrailSkinId[]);
    const dashes = cur.unlockedDashStyles?.length ? cur.unlockedDashStyles : (['classic'] as DashStyleId[]);
    const kills = cur.unlockedKillEffects?.length ? cur.unlockedKillEffects : (['classic'] as KillEffectId[]);
    const dmgs = cur.unlockedDamageStyles?.length ? cur.unlockedDamageStyles : (['classic'] as DamageStyleId[]);
    const accs = cur.unlockedAccessories?.length ? cur.unlockedAccessories : (['none'] as AccessorySkinId[]);
    updateSettings({
      auraSkin: pick(auras),
      trailSkin: pick(trails),
      dashStyle: pick(dashes),
      killEffect: pick(kills),
      damageStyle: pick(dmgs),
      accessorySkin: pick(accs),
    });
    gameAudio.playGem();
    toast.success('Combinação aleatória aplicada com seus cosméticos desbloqueados!');
  }, [updateSettings]);

  const resetCustomization = useCallback(() => {
    gameAudio.init();
    updateSettings({
      auraSkin: 'default',
      trailSkin: 'none',
      damageStyle: 'classic',
      dashStyle: 'classic',
      killEffect: 'classic',
      accessorySkin: 'none',
    });
    gameAudio.playGem();
    toast.success('Visual restaurado para o estilo clássico.');
  }, [updateSettings]);

  const recordRunEnd = useCallback(
    (entry: RunHistoryEntry, extra?: { maxCombo?: number; hasCurse?: boolean; victory?: boolean }) => {
      flushPendingDailyProgress();
      historyVersionRef.current += 1;
      setHighScore(saveHighScoreIfBetter(entry.elapsed, entry.kills, entry.level));
      saveRunHistoryAsync(entry).then(setRunHistory);
      const cur = metaRef.current;
      const prevAch = cur.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      const today = getTodayKey();
      const week = getWeekKey();
      const daily =
        cur.daily && cur.daily.dateKey === today
          ? cur.daily
          : {
              dateKey: today,
              progress: {},
              claimed: [],
              streakCount: cur.daily?.streakCount,
              lastStreakDate: cur.daily?.lastStreakDate,
              streakClaimedDate: cur.daily?.streakClaimedDate,
            };
      const weekly =
        cur.weekly && cur.weekly.weekKey === week
          ? cur.weekly
          : { weekKey: week, progress: {}, claimed: [] };
      const challenges = getDailyChallengesForDate(today, daily.customIds);
      const weeklyChallenges = getWeeklyChallengesForWeek(week);
      const nextDailyProgress = { ...daily.progress };
      const nextWeeklyProgress = { ...weekly.progress };
      const applyRunEnd = (
        list: ReturnType<typeof getDailyChallengesForDate>,
        claimed: string[],
        progMap: Record<string, number>,
      ) => {
        for (const ch of list) {
          if (claimed.includes(ch.id)) continue;
          const prevVal = progMap[ch.id] || 0;
          if (ch.kind === 'survive_sec') {
            progMap[ch.id] = Math.min(ch.target, Math.max(prevVal, Math.floor(entry.elapsed)));
          } else if (ch.kind === 'level') {
            progMap[ch.id] = Math.min(ch.target, Math.max(prevVal, entry.level));
          } else if (ch.kind === 'combo' && extra?.maxCombo) {
            progMap[ch.id] = Math.min(ch.target, Math.max(prevVal, extra.maxCombo));
          } else if (ch.kind === 'runs') {
            progMap[ch.id] = Math.min(ch.target, prevVal + 1);
          }
        }
      };
      applyRunEnd(challenges, daily.claimed, nextDailyProgress);
      applyRunEnd(weeklyChallenges, weekly.claimed, nextWeeklyProgress);
      const nextStats = {
        ...prevAch.stats,
        maxElapsed: Math.max(prevAch.stats.maxElapsed ?? 0, Math.floor(entry.elapsed)),
        maxCombo: Math.max(prevAch.stats.maxCombo ?? 0, extra?.maxCombo ?? 0),
        maxLevel: Math.max(prevAch.stats.maxLevel ?? 0, entry.level),
        curseSurvived: extra?.hasCurse
          ? Math.max(prevAch.stats.curseSurvived ?? 0, Math.floor(entry.elapsed))
          : prevAch.stats.curseSurvived ?? 0,
        totalRuns: (prevAch.stats.totalRuns ?? 0) + 1,
        totalGoldEarned:
          Math.max(cur.totalGold, prevAch.stats.totalGoldEarned ?? 0) + Math.max(0, entry.gold),
      };
      const matchedChar = CHARACTERS.find((c) => c.name === entry.charName);
      const nextCharMastery = { ...(cur.charMastery ?? {}) };
      if (matchedChar) {
        const prevM = nextCharMastery[matchedChar.id] ?? {
          xp: 0,
          runs: 0,
          wins: 0,
          kills: 0,
          bestTime: 0,
        };
        const wonRun = Boolean(extra?.victory);
        const gainedXp = Math.max(
          25,
          Math.round(entry.elapsed * 0.45 + entry.kills * 0.35 + (wonRun ? 160 : 0))
        );
        const oldLvl = getHeroMasteryLevel(prevM.xp);
        const nextXp = prevM.xp + gainedXp;
        const newLvl = getHeroMasteryLevel(nextXp);
        nextCharMastery[matchedChar.id] = {
          xp: nextXp,
          runs: prevM.runs + 1,
          wins: prevM.wins + (wonRun ? 1 : 0),
          kills: prevM.kills + Math.max(0, entry.kills),
          bestTime: Math.max(prevM.bestTime, Math.floor(entry.elapsed)),
        };
        if (newLvl > oldLvl) {
          toast.success(`Maestria de ${matchedChar.name} subiu para o Nv.${newLvl}!`);
        }
      }
      commitMeta({
        ...cur,
        totalGold: cur.totalGold + Math.max(0, entry.gold),
        charMastery: nextCharMastery,
        daily: { ...daily, dateKey: today, progress: nextDailyProgress },
        weekly: { ...weekly, weekKey: week, progress: nextWeeklyProgress },
        achievements: { ...prevAch, stats: nextStats },
      });
    },
    [commitMeta, flushPendingDailyProgress]
  );

  const handleExportSave = useCallback(() => {
    flushPendingDailyProgress();
    const data = exportSaveData(runHistoryRef.current);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(data)
        .then(() => toast.success('Backup do save copiado para a área de transferência!'))
        .catch(() => {});
    }
    window.prompt('Copie o código do seu save:', data);
  }, [flushPendingDailyProgress]);

  const handleImportSave = useCallback(() => {
    const raw = window.prompt('Cole o código JSON do save exportado:');
    if (!raw) return;
    const imported = importSaveData(raw);
    if (!imported) {
      toast.error('Código de save inválido ou corrompido.');
      return;
    }
    historyVersionRef.current += 1;
    pendingProgressRef.current = null;
    metaRef.current = imported;
    setMeta(imported);
    setHighScore(loadHighScore());
    setRunHistory(loadRunHistory());
    loadRunHistoryAsync().then((full) => {
      setRunHistory(full);
    });
    if (imported.settings?.musicVol !== undefined) gameAudio.setMusicVolume(imported.settings.musicVol);
    if (imported.settings?.sfxVol !== undefined) gameAudio.setSfxVolume(imported.settings.sfxVol);
    onSelectChar(imported.unlockedChars[0] || 'alaric');
    gameAudio.playChest();
    toast.success('Progresso restaurado com sucesso!');
  }, [onSelectChar]);

  const devUnlockAll = useCallback(() => {
    commitMeta({
      ...metaRef.current,
      unlockedChars: CHARACTERS.map((c) => c.id),
      unlockedWeapons: Object.values(WEAPONS)
        .filter((w) => !w.fusionOnly)
        .map((w) => w.id),
      unlockedAuras: AURA_SKINS.map((a) => a.id),
      unlockedTrails: TRAIL_SKINS.map((t) => t.id),
      unlockedDashStyles: DASH_STYLES.map((d) => d.id),
      unlockedKillEffects: KILL_EFFECTS.map((k) => k.id),
      unlockedDamageStyles: DAMAGE_STYLES.map((d) => d.id),
      unlockedAccessories: HERO_ACCESSORIES.map((a) => a.id),
    });
    gameAudio.playChest();
  }, [commitMeta]);

  const devAddGold = useCallback(() => {
    commitMeta({
      ...metaRef.current,
      totalGold: metaRef.current.totalGold + 5000,
    });
    gameAudio.playGem();
  }, [commitMeta]);

  const devResetMeta = useCallback(() => {
    historyVersionRef.current += 1;
    pendingProgressRef.current = null;
    clearAuxiliarySaveData();
    setHighScore(null);
    setRunHistory([]);
    commitMeta(getDefaultMeta());
    onSelectChar('alaric');
  }, [commitMeta, onSelectChar]);

  const buyExpeditionBuff = useCallback(
    (id: ExpeditionBuffId) => {
      gameAudio.init();
      const def = EXPEDITION_BUFFS.find((b) => b.id === id);
      if (!def) return;
      const cur = metaRef.current;
      const active = cur.expeditionBuffs ?? [];
      if (active.includes(id) || cur.totalGold < def.cost) return;
      commitMeta({
        ...cur,
        totalGold: cur.totalGold - def.cost,
        expeditionBuffs: [...active, id],
      });
      gameAudio.playChest();
      toast.success(`${def.name} forjado para a próxima caçada.`);
    },
    [commitMeta]
  );

  const consumeExpeditionBuffs = useCallback((): ExpeditionBuffId[] => {
    const cur = metaRef.current;
    const active = cur.expeditionBuffs ?? [];
    if (active.length > 0) {
      commitMeta({ ...cur, expeditionBuffs: [] });
    }
    return active;
  }, [commitMeta]);

  const refundExpeditionBuff = useCallback(
    (id: ExpeditionBuffId) => {
      gameAudio.init();
      const def = EXPEDITION_BUFFS.find((b) => b.id === id);
      if (!def) return;
      const cur = metaRef.current;
      const active = cur.expeditionBuffs ?? [];
      if (!active.includes(id)) return;
      commitMeta({
        ...cur,
        totalGold: cur.totalGold + def.cost,
        expeditionBuffs: active.filter((b) => b !== id),
      });
      gameAudio.playGem();
      toast.success(`${def.name} reembolsado (+${def.cost} ouro).`);
    },
    [commitMeta]
  );

  const buyTalent = useCallback(
    (id: TalentId) => {
      gameAudio.init();
      const node = TALENT_NODES.find((t) => t.id === id);
      if (!node) return;
      const cur = metaRef.current;
      const unlocked = cur.unlockedTalents ?? [];
      if (!canUnlockTalent(id, unlocked)) return;
      if (cur.totalGold < node.cost) return;
      commitMeta({
        ...cur,
        totalGold: cur.totalGold - node.cost,
        unlockedTalents: [...unlocked, id],
      });
      gameAudio.playChest();
      toast.success(`Talento "${node.name}" desbloqueado.`);
    },
    [commitMeta]
  );

  const refundTalent = useCallback(
    (id: TalentId) => {
      gameAudio.init();
      const node = TALENT_NODES.find((t) => t.id === id);
      if (!node) return;
      const cur = metaRef.current;
      const unlocked = cur.unlockedTalents ?? [];
      if (!canRefundTalent(id, unlocked)) return;
      commitMeta({
        ...cur,
        totalGold: cur.totalGold + node.cost,
        unlockedTalents: unlocked.filter((x) => x !== id),
      });
      gameAudio.playGem();
      toast.success(`Talento "${node.name}" reembolsado (+${node.cost} ouro).`);
    },
    [commitMeta]
  );

  const buyBranchTalents = useCallback(
    (branchId: TalentBranchId) => {
      gameAudio.init();
      const cur = metaRef.current;
      const branchNodes = TALENT_NODES.filter((n) => n.branch === branchId).sort(
        (a, b) => a.tier - b.tier
      );
      let gold = cur.totalGold;
      const nextUnlocked = [...(cur.unlockedTalents ?? [])];
      let boughtCount = 0;

      // Iteratively purchase available nodes in tier order while gold allows
      let progress = true;
      while (progress) {
        progress = false;
        for (const node of branchNodes) {
          if (nextUnlocked.includes(node.id)) continue;
          if (!canUnlockTalent(node.id, nextUnlocked)) continue;
          if (gold < node.cost) continue;
          gold -= node.cost;
          nextUnlocked.push(node.id);
          boughtCount++;
          progress = true;
        }
      }

      if (boughtCount === 0) return;
      commitMeta({
        ...cur,
        totalGold: gold,
        unlockedTalents: nextUnlocked,
      });
      gameAudio.playChest();
      const brName = TALENT_BRANCHES.find((b) => b.id === branchId)?.name ?? branchId;
      toast.success(
        boughtCount === 1
          ? `1 talento desbloqueado em ${brName}.`
          : `${boughtCount} talentos desbloqueados em ${brName}!`
      );
    },
    [commitMeta]
  );

  const refundBranchTalents = useCallback(
    (branchId: TalentBranchId) => {
      gameAudio.init();
      const cur = metaRef.current;
      const unlocked = cur.unlockedTalents ?? [];
      const branchIds = new Set(
        TALENT_NODES.filter((n) => n.branch === branchId).map((n) => n.id)
      );
      let refund = 0;
      const remaining: TalentId[] = [];
      for (const id of unlocked) {
        if (branchIds.has(id)) {
          const node = TALENT_NODES.find((t) => t.id === id);
          if (node) refund += node.cost;
        } else {
          remaining.push(id);
        }
      }
      if (refund <= 0) return;
      commitMeta({
        ...cur,
        totalGold: cur.totalGold + refund,
        unlockedTalents: remaining,
      });
      gameAudio.playGem();
      const brName = TALENT_BRANCHES.find((b) => b.id === branchId)?.name ?? branchId;
      toast.success(`Constelação ${brName} reembolsada (+${refund} ouro).`);
    },
    [commitMeta]
  );

  const refundAllTalents = useCallback(() => {
    gameAudio.init();
    const cur = metaRef.current;
    const unlocked = cur.unlockedTalents ?? [];
    if (unlocked.length === 0) return;
    let refund = 0;
    for (const id of unlocked) {
      const node = TALENT_NODES.find((t) => t.id === id);
      if (node) refund += node.cost;
    }
    commitMeta({
      ...cur,
      totalGold: cur.totalGold + refund,
      unlockedTalents: [],
    });
    gameAudio.playGem();
    toast.success(`${refund} ouro reembolsados da Árvore de Talentos.`);
  }, [commitMeta]);

  const grantBonusGold = useCallback(
    (amount: number, label = 'Bônus de Ouro') => {
      if (amount <= 0) return;
      const cur = metaRef.current;
      const prevAch = cur.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      const nextTotalEarned = Math.max(cur.totalGold, prevAch.stats.totalGoldEarned ?? 0) + amount;
      commitMeta({
        ...cur,
        totalGold: cur.totalGold + amount,
        achievements: {
          ...prevAch,
          stats: { ...prevAch.stats, totalGoldEarned: nextTotalEarned },
        },
      });
      gameAudio.playChestReveal(true);
      toast.success(`${label}: +${amount.toLocaleString('pt-BR')} Ouro!`);
    },
    [commitMeta]
  );

  return {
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
    devUnlockAll,
    devAddGold,
    grantBonusGold,
    devResetMeta,
  };
}
