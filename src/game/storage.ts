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
    achievements: {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    },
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
      achievements,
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
      if (Array.isArray(parsed.history)) {
        const trimmed = parsed.history.slice(0, 50);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed.slice(0, 10)));
        idbSet(HISTORY_IDB_KEY, trimmed).catch(() => {});
      }
    }
    return merged;
  } catch {
    return null;
  }
}
