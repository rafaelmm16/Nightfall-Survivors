'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { gameAudio } from '@/game/audio';
import {
  ACHIEVEMENTS,
  AURA_SKINS,
  CHARACTERS,
  DAMAGE_STYLES,
  getDailyChallengesForDate,
  PERM_UPGRADES,
  PermUpgradeId,
  TRAIL_SKINS,
  WEAPONS,
  WeaponId,
} from '@/game/data';
import {
  clearAuxiliarySaveData,
  exportSaveData,
  getDefaultMeta,
  getTodayKey,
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
import { canRefundTalent, canUnlockTalent, TALENT_NODES } from '@/game/constellation';
import {
  AuraSkinId,
  DamageStyleId,
  DEFAULT_SETTINGS,
  EXPEDITION_BUFFS,
  ExpeditionBuffId,
  GameSettings,
  getAchievementValue,
  getUpgradeCost,
  HighScore,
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
    elapsed?: number;
    level?: number;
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
    const prevAch = cur.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    commitMeta({
      ...cur,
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
      gameAudio.playLevelUp();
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
      const def = getDailyChallengesForDate(today).find((c) => c.id === challengeId);
      if (!def) return;
      const current = metaRef.current;
      const daily =
        current.daily && current.daily.dateKey === today
          ? current.daily
          : { dateKey: today, progress: {}, claimed: [] };
      if (daily.claimed.includes(challengeId) || (daily.progress[challengeId] || 0) < def.target) return;

      commitMeta({
        ...current,
        totalGold: current.totalGold + def.rewardGold,
        daily: { ...daily, claimed: [...daily.claimed, challengeId] },
      });
      gameAudio.playChest();
    },
    [commitMeta]
  );

  const flushPendingDailyProgress = useCallback(() => {
    if (progressFlushTimerRef.current) {
      clearTimeout(progressFlushTimerRef.current);
      progressFlushTimerRef.current = null;
    }
    const patch = pendingProgressRef.current;
    if (!patch) return;
    pendingProgressRef.current = null;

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
      else if (ch.kind === 'survive_sec' && patch.elapsed !== undefined) {
        next = Math.min(ch.target, Math.max(prev, patch.elapsed));
      } else if (ch.kind === 'level' && patch.level !== undefined) {
        next = Math.min(ch.target, Math.max(prev, patch.level));
      }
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
    commitMeta({
      ...current,
      daily: { dateKey: today, progress: nextProgress, claimed: daily.claimed },
      achievements: { claimed: prevAch.claimed, stats: nextStats },
    });
  }, [commitMeta]);

  const handleDailyProgress = useCallback(
    (patch: { kills?: number; bosses?: number; gold?: number; elapsed?: number; level?: number }) => {
      const prev = pendingProgressRef.current ?? { kills: 0, bosses: 0, gold: 0 };
      pendingProgressRef.current = {
        kills: prev.kills + (patch.kills ?? 0),
        bosses: prev.bosses + (patch.bosses ?? 0),
        gold: prev.gold + (patch.gold ?? 0),
        elapsed:
          patch.elapsed !== undefined
            ? Math.max(prev.elapsed ?? 0, patch.elapsed)
            : prev.elapsed,
        level:
          patch.level !== undefined
            ? Math.max(prev.level ?? 0, patch.level)
            : prev.level,
      };
      if (patch.bosses) {
        flushPendingDailyProgress();
      } else if (!progressFlushTimerRef.current) {
        progressFlushTimerRef.current = setTimeout(flushPendingDailyProgress, 1200);
      }
    },
    [flushPendingDailyProgress]
  );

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

      commitMeta({
        ...current,
        totalGold: current.totalGold + def.rewardGold,
        achievements: { ...prevAch, claimed: [...prevAch.claimed, achId] },
      });
      gameAudio.playChest();
    },
    [commitMeta]
  );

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
    },
    [commitMeta, updateSettings]
  );

  const recordRunEnd = useCallback(
    (entry: RunHistoryEntry, extra?: { maxCombo?: number; hasCurse?: boolean }) => {
      flushPendingDailyProgress();
      historyVersionRef.current += 1;
      setHighScore(saveHighScoreIfBetter(entry.elapsed, entry.kills, entry.level));
      saveRunHistoryAsync(entry).then(setRunHistory);
      const cur = metaRef.current;
      const prevAch = cur.achievements ?? {
        claimed: [],
        stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
      };
      const nextStats = {
        ...prevAch.stats,
        maxElapsed: Math.max(prevAch.stats.maxElapsed ?? 0, Math.floor(entry.elapsed)),
        maxCombo: Math.max(prevAch.stats.maxCombo ?? 0, extra?.maxCombo ?? 0),
        maxLevel: Math.max(prevAch.stats.maxLevel ?? 0, entry.level),
        curseSurvived: extra?.hasCurse
          ? Math.max(prevAch.stats.curseSurvived ?? 0, Math.floor(entry.elapsed))
          : prevAch.stats.curseSurvived ?? 0,
      };
      commitMeta({
        ...cur,
        totalGold: cur.totalGold + Math.max(0, entry.gold),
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
    buyExpeditionBuff,
    refundExpeditionBuff,
    consumeExpeditionBuffs,
    buyTalent,
    refundTalent,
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
  };
}
