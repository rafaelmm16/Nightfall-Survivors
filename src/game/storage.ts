<<<<<<< HEAD
import { DEFAULT_UNLOCKED_CHARS, DEFAULT_UNLOCKED_WEAPONS } from './data';
import { CareerStats, HighScore, MetaProgress, PlayerSettings, SavedRunState } from './types';

const HIGHSCORE_KEY = 'nightfall_highscore';
const META_KEY = 'nightfall_meta';
const ACTIVE_RUN_KEY = 'nightfall_active_run';
const SETTINGS_KEY = 'nightfall_settings';

export function getDefaultStats(): CareerStats {
  return {
    totalRuns: 0,
    totalKills: 0,
    totalTimeSec: 0,
    totalBosses: 0,
    bestLevel: 1,
  };
}

export function getDefaultSettings(): PlayerSettings {
  return {
    selectedCharId: 'alaric',
    selectedDifficulty: 'normal',
    selectedMode: 'timed',
    muted: false,
  };
}

export function loadSettings(): PlayerSettings {
  if (typeof window === 'undefined') return getDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return getDefaultSettings();
    const parsed = JSON.parse(raw) as Partial<PlayerSettings>;
    return {
      selectedCharId: parsed.selectedCharId || 'alaric',
      selectedDifficulty: parsed.selectedDifficulty || 'normal',
      selectedMode: parsed.selectedMode || 'timed',
      muted: Boolean(parsed.muted),
    };
  } catch {
    return getDefaultSettings();
  }
}

export function saveSettings(settings: PlayerSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}
=======
import { get as idbGet, set as idbSet } from 'idb-keyval';
import { z } from 'zod';
import { DEFAULT_UNLOCKED_CHARS, DEFAULT_UNLOCKED_WEAPONS, WeaponId } from './data';
import {
  AuraSkinId,
  DamageStyleId,
  ExpeditionBuffId,
  HighScore,
  MetaProgress,
  RunHistoryEntry,
  TalentId,
  TrailSkinId,
} from './types';

const HIGHSCORE_KEY = 'nightfall_highscore';
const META_KEY = 'nightfall_meta';
const HISTORY_KEY = 'nightfall_history';
const HISTORY_IDB_KEY = 'nightfall_history_idb';

const HighScoreSchema = z.object({
  time: z.number().nonnegative().catch(0),
  kills: z.number().int().nonnegative().catch(0),
  level: z.number().int().positive().catch(1),
});

const RunHistoryEntrySchema = z.object({
  date: z.string().catch(''),
  charName: z.string().catch('Caçador'),
  mapName: z.string().catch('Cemitério'),
  elapsed: z.number().nonnegative().catch(0),
  kills: z.number().int().nonnegative().catch(0),
  level: z.number().int().positive().catch(1),
  gold: z.number().int().nonnegative().catch(0),
});

const MetaProgressSchema = z.object({
  totalGold: z.number().nonnegative().catch(0),
  permUpgrades: z.record(z.string(), z.number().int().nonnegative()).catch({}),
  unlockedChars: z.array(z.string()).catch(DEFAULT_UNLOCKED_CHARS),
  unlockedWeapons: z.array(z.string()).catch(DEFAULT_UNLOCKED_WEAPONS),
  unlockedAuras: z.array(z.string()).optional(),
  unlockedTrails: z.array(z.string()).optional(),
  unlockedDamageStyles: z.array(z.string()).optional(),
  unlockedTalents: z.array(z.string()).optional(),
  expeditionBuffs: z.array(z.string()).optional(),
  settings: z
    .object({
      musicVol: z.number().min(0).max(1).optional(),
      sfxVol: z.number().min(0).max(1).optional(),
      showDamageNumbers: z.boolean().optional(),
      screenShake: z.boolean().optional(),
      reducedParticles: z.boolean().optional(),
      auraSkin: z.string().optional(),
      trailSkin: z.string().optional(),
      damageStyle: z.string().optional(),
    })
    .optional(),
  daily: z
    .object({
      dateKey: z.string(),
      progress: z.record(z.string(), z.number()).catch({}),
      claimed: z.array(z.string()).catch([]),
    })
    .optional(),
  achievements: z
    .object({
      claimed: z.array(z.string()).catch([]),
      stats: z.object({
        totalKills: z.number().nonnegative().catch(0),
        totalBosses: z.number().nonnegative().catch(0),
        totalEvos: z.number().nonnegative().catch(0),
        maxElapsed: z.number().nonnegative().catch(0),
        maxCombo: z.number().nonnegative().optional(),
        maxLevel: z.number().nonnegative().optional(),
        curseSurvived: z.number().nonnegative().optional(),
      }),
    })
    .optional(),
});

const SaveBackupSchema = z.object({
  meta: MetaProgressSchema,
  highScore: HighScoreSchema.nullable().optional(),
  history: z.array(RunHistoryEntrySchema).optional(),
});
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e

export function loadHighScore(): HighScore | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(HIGHSCORE_KEY);
    if (!raw) return null;
    const parsed = HighScoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveHighScoreIfBetter(time: number, kills: number, level: number): HighScore | null {
  if (typeof window === 'undefined') return null;
  const prev = loadHighScore();
  if (!prev || time > prev.time || (time === prev.time && kills > prev.kills)) {
    const next: HighScore = { time, kills, level };
    try {
      localStorage.setItem(HIGHSCORE_KEY, JSON.stringify(next));
    } catch {}
    return next;
  }
  return prev;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultMeta(): MetaProgress {
  return {
    totalGold: 0,
    permUpgrades: {},
    unlockedChars: DEFAULT_UNLOCKED_CHARS,
    unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
    daily: {
      dateKey: getTodayKey(),
      progress: {},
      claimed: [],
    },
<<<<<<< HEAD
    stats: getDefaultStats(),
=======
    achievements: {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    },
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  };
}

export function loadMeta(): MetaProgress {
  const today = getTodayKey();
  if (typeof window === 'undefined') return getDefaultMeta();
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return getDefaultMeta();
    const validated = MetaProgressSchema.safeParse(JSON.parse(raw));
    if (!validated.success) return getDefaultMeta();
    const parsed = validated.data;
    const daily =
      parsed.daily && parsed.daily.dateKey === today
        ? parsed.daily
        : { dateKey: today, progress: {}, claimed: [] };
    const achievements = parsed.achievements ?? {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    };
    return {
      totalGold: parsed.totalGold ?? 0,
      permUpgrades: parsed.permUpgrades ?? {},
      unlockedChars: Array.from(new Set([...DEFAULT_UNLOCKED_CHARS, ...(parsed.unlockedChars ?? [])])),
      unlockedWeapons: Array.from(
        new Set([...DEFAULT_UNLOCKED_WEAPONS, ...((parsed.unlockedWeapons as WeaponId[]) ?? [])])
      ),
      unlockedAuras: parsed.unlockedAuras as AuraSkinId[] | undefined,
      unlockedTrails: parsed.unlockedTrails as TrailSkinId[] | undefined,
      unlockedDamageStyles: parsed.unlockedDamageStyles as DamageStyleId[] | undefined,
      unlockedTalents: parsed.unlockedTalents as TalentId[] | undefined,
      expeditionBuffs: parsed.expeditionBuffs as ExpeditionBuffId[] | undefined,
      settings: parsed.settings as MetaProgress['settings'],
      daily,
<<<<<<< HEAD
      stats: { ...getDefaultStats(), ...(parsed.stats ?? {}) },
=======
      achievements,
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
    };
  } catch {
    return getDefaultMeta();
  }
}

export function saveMeta(meta: MetaProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {}
}

<<<<<<< HEAD
export function loadActiveRun(): SavedRunState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedRunState;
    if (!parsed || parsed.version !== 1 || !parsed.player || !parsed.charId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveRun(run: SavedRunState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(run));
  } catch {}
}

export function clearActiveRun(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ACTIVE_RUN_KEY);
  } catch {}
}

export interface FullLocalBackup {
  version: number;
  exportedAt: number;
  meta: MetaProgress;
  highScore: HighScore | null;
  settings: PlayerSettings;
  activeRun: SavedRunState | null;
}

export function exportAllSaveData(): string {
  const backup: FullLocalBackup = {
    version: 1,
    exportedAt: Date.now(),
    meta: loadMeta(),
    highScore: loadHighScore(),
    settings: loadSettings(),
    activeRun: loadActiveRun(),
  };
  return JSON.stringify(backup, null, 2);
}

export function importAllSaveData(jsonText: string): FullLocalBackup | null {
  if (typeof window === 'undefined') return null;
  try {
    const parsed = JSON.parse(jsonText) as Partial<FullLocalBackup>;
    if (!parsed || !parsed.meta || typeof parsed.meta.totalGold !== 'number') {
      return null;
    }
    const mergedMeta: MetaProgress = {
      ...getDefaultMeta(),
      ...parsed.meta,
      unlockedChars: Array.from(new Set([...DEFAULT_UNLOCKED_CHARS, ...(parsed.meta.unlockedChars ?? [])])),
      unlockedWeapons: Array.from(new Set([...DEFAULT_UNLOCKED_WEAPONS, ...(parsed.meta.unlockedWeapons ?? [])])),
      stats: { ...getDefaultStats(), ...(parsed.meta.stats ?? {}) },
    };
    saveMeta(mergedMeta);

    const hs = parsed.highScore ?? null;
    if (hs && typeof hs.time === 'number') {
      localStorage.setItem(HIGHSCORE_KEY, JSON.stringify(hs));
    }

    const settings = { ...getDefaultSettings(), ...(parsed.settings ?? {}) };
    saveSettings(settings);

    if (parsed.activeRun && parsed.activeRun.version === 1 && parsed.activeRun.player) {
      saveActiveRun(parsed.activeRun);
    } else {
      clearActiveRun();
    }

    return {
      version: 1,
      exportedAt: parsed.exportedAt ?? Date.now(),
      meta: mergedMeta,
      highScore: loadHighScore(),
      settings,
      activeRun: loadActiveRun(),
    };
=======
export function loadRunHistory(): RunHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = z.array(RunHistoryEntrySchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveRunHistory(entry: RunHistoryEntry): RunHistoryEntry[] {
  const next = [entry, ...loadRunHistory()].slice(0, 50);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(0, 10)));
    } catch {}
    idbSet(HISTORY_IDB_KEY, next).catch(() => {});
  }
  return next;
}

export async function loadRunHistoryAsync(): Promise<RunHistoryEntry[]> {
  if (typeof window === 'undefined') return [];
  try {
    const idbData = await idbGet(HISTORY_IDB_KEY);
    const parsed = z.array(RunHistoryEntrySchema).safeParse(idbData);
    if (parsed.success && parsed.data.length > 0) {
      return parsed.data;
    }
  } catch {}
  return loadRunHistory();
}

export async function saveRunHistoryAsync(entry: RunHistoryEntry): Promise<RunHistoryEntry[]> {
  const existing = await loadRunHistoryAsync();
  const next = [entry, ...existing].slice(0, 50);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(0, 10)));
    } catch {}
    await idbSet(HISTORY_IDB_KEY, next).catch(() => {});
  }
  return next;
}

export function exportSaveData(): string {
  const payload = {
    meta: loadMeta(),
    highScore: loadHighScore(),
    history: loadRunHistory(),
  };
  return JSON.stringify(payload);
}

export function importSaveData(raw: string): MetaProgress | null {
  try {
    const rawObj = JSON.parse(raw);
    const result = SaveBackupSchema.safeParse(rawObj);
    if (!result.success) return null;
    const parsed = result.data;
    const def = getDefaultMeta();
    const merged: MetaProgress = {
      ...def,
      ...parsed.meta,
      totalGold: Number(parsed.meta.totalGold) || 0,
      unlockedChars: Array.from(new Set([...DEFAULT_UNLOCKED_CHARS, ...(parsed.meta.unlockedChars ?? [])])),
      unlockedWeapons: Array.from(
        new Set([...DEFAULT_UNLOCKED_WEAPONS, ...((parsed.meta.unlockedWeapons as WeaponId[]) ?? [])])
      ),
      unlockedAuras: parsed.meta.unlockedAuras as AuraSkinId[] | undefined,
      unlockedTrails: parsed.meta.unlockedTrails as TrailSkinId[] | undefined,
      unlockedDamageStyles: parsed.meta.unlockedDamageStyles as DamageStyleId[] | undefined,
      unlockedTalents: parsed.meta.unlockedTalents as TalentId[] | undefined,
      expeditionBuffs: parsed.meta.expeditionBuffs as ExpeditionBuffId[] | undefined,
      settings: parsed.meta.settings as MetaProgress['settings'],
    };
    saveMeta(merged);
    if (typeof window !== 'undefined') {
      if (parsed.highScore) localStorage.setItem(HIGHSCORE_KEY, JSON.stringify(parsed.highScore));
      if (Array.isArray(parsed.history)) localStorage.setItem(HISTORY_KEY, JSON.stringify(parsed.history.slice(0, 5)));
    }
    return merged;
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  } catch {
    return null;
  }
}
