import { get as idbGet, set as idbSet } from "idb-keyval";
import { z } from "zod";
import {
  DEFAULT_UNLOCKED_CHARS,
  DEFAULT_UNLOCKED_WEAPONS,
  WeaponId,
} from "./data";
import {
  AccessorySkinId,
  AuraSkinId,
  DamageStyleId,
  DashStyleId,
  ExpeditionBuffId,
  HighScore,
  KillEffectId,
  MetaProgress,
  RunHistoryEntry,
  TalentId,
  TrailSkinId,
} from "./types";

const HIGHSCORE_KEY = "nightfall_highscore";
const META_KEY = "nightfall_meta";
const META_IDB_KEY = "nightfall_meta_idb";
const HISTORY_KEY = "nightfall_history";
const HISTORY_IDB_KEY = "nightfall_history_idb";

const HighScoreSchema = z.object({
  time: z.number().nonnegative().catch(0),
  kills: z.number().int().nonnegative().catch(0),
  level: z.number().int().positive().catch(1),
});

const RunHistoryEntrySchema = z.object({
  date: z.string().catch(""),
  charName: z.string().catch("Caçador"),
  mapName: z.string().catch("Cemitério"),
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
  unlockedAuras: z.array(z.string()).optional().catch(undefined),
  unlockedTrails: z.array(z.string()).optional().catch(undefined),
  unlockedDamageStyles: z.array(z.string()).optional().catch(undefined),
  unlockedDashStyles: z.array(z.string()).optional().catch(undefined),
  unlockedKillEffects: z.array(z.string()).optional().catch(undefined),
  unlockedAccessories: z.array(z.string()).optional().catch(undefined),
  unlockedTalents: z.array(z.string()).optional().catch(undefined),
  expeditionBuffs: z.array(z.string()).optional().catch(undefined),
  charMastery: z
    .record(
      z.string(),
      z.object({
        xp: z.number().nonnegative().catch(0),
        runs: z.number().int().nonnegative().catch(0),
        wins: z.number().int().nonnegative().catch(0),
        kills: z.number().int().nonnegative().catch(0),
        bestTime: z.number().nonnegative().catch(0),
      }),
    )
    .optional()
    .catch(undefined),
  settings: z
    .object({
      musicVol: z.number().min(0).max(1).optional().catch(undefined),
      sfxVol: z.number().min(0).max(1).optional().catch(undefined),
      showDamageNumbers: z.boolean().optional().catch(undefined),
      screenShake: z.boolean().optional().catch(undefined),
      reducedParticles: z.boolean().optional().catch(undefined),
      autoPickFullSlots: z.boolean().optional().catch(undefined),
      autoPickMode: z
        .enum(["off", "full_slots_smart", "all_smart", "all_random"])
        .optional()
        .catch(undefined),
      mobileLeftHanded: z.boolean().optional().catch(undefined),
      mobileJoystickMode: z.enum(["floating", "fixed"]).optional().catch(undefined),
      mobileButtonScale: z.number().min(0.8).max(1.25).optional().catch(undefined),
      auraSkin: z.string().optional().catch(undefined),
      trailSkin: z.string().optional().catch(undefined),
      damageStyle: z.string().optional().catch(undefined),
      dashStyle: z.string().optional().catch(undefined),
      killEffect: z.string().optional().catch(undefined),
      accessorySkin: z.string().optional().catch(undefined),
    })
    .optional()
    .catch(undefined),
  daily: z
    .object({
      dateKey: z.string().catch(""),
      progress: z.record(z.string(), z.number()).catch({}),
      claimed: z.array(z.string()).catch([]),
      customIds: z.array(z.string()).optional().catch(undefined),
      rerollsUsed: z.number().int().nonnegative().optional().catch(undefined),
      bonusClaimed: z.boolean().optional().catch(undefined),
      streakCount: z.number().int().nonnegative().optional().catch(undefined),
      lastStreakDate: z.string().optional().catch(undefined),
      streakClaimedDate: z.string().optional().catch(undefined),
    })
    .optional()
    .catch(undefined),
  weekly: z
    .object({
      weekKey: z.string().catch(""),
      progress: z.record(z.string(), z.number()).catch({}),
      claimed: z.array(z.string()).catch([]),
      bonusClaimed: z.boolean().optional().catch(undefined),
    })
    .optional()
    .catch(undefined),
  achievements: z
    .object({
      claimed: z.array(z.string()).catch([]),
      stats: z
        .object({
          totalKills: z.number().nonnegative().catch(0),
          totalBosses: z.number().nonnegative().catch(0),
          totalEvos: z.number().nonnegative().catch(0),
          maxElapsed: z.number().nonnegative().catch(0),
          maxCombo: z.number().nonnegative().optional().catch(undefined),
          maxLevel: z.number().nonnegative().optional().catch(undefined),
          curseSurvived: z.number().nonnegative().optional().catch(undefined),
          totalRuns: z.number().nonnegative().optional().catch(undefined),
          totalGoldEarned: z.number().nonnegative().optional().catch(undefined),
        })
        .catch({ totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 }),
    })
    .optional()
    .catch(undefined),
});

const SaveBackupSchema = z.object({
  meta: MetaProgressSchema,
  highScore: HighScoreSchema.nullable().optional(),
  history: z.array(RunHistoryEntrySchema).optional(),
});

export function loadHighScore(): HighScore | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(HIGHSCORE_KEY);
    if (!raw) return null;
    const parsed = HighScoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveHighScoreIfBetter(
  time: number,
  kills: number,
  level: number,
): HighScore | null {
  if (typeof window === "undefined") return null;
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
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getWeekKey(): string {
  const now = new Date();
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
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
    weekly: {
      weekKey: getWeekKey(),
      progress: {},
      claimed: [],
    },
    achievements: {
      claimed: [],
      stats: { totalKills: 0, totalBosses: 0, totalEvos: 0, maxElapsed: 0 },
    },
  };
}

function parseMetaObject(rawObj: unknown): MetaProgress | null {
  const today = getTodayKey();
  const validated = MetaProgressSchema.safeParse(rawObj);
  if (!validated.success) return null;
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
    unlockedChars: Array.from(
      new Set([...DEFAULT_UNLOCKED_CHARS, ...(parsed.unlockedChars ?? [])]),
    ),
    unlockedWeapons: Array.from(
      new Set([
        ...DEFAULT_UNLOCKED_WEAPONS,
        ...((parsed.unlockedWeapons as WeaponId[]) ?? []),
      ]),
    ),
    unlockedAuras: parsed.unlockedAuras as AuraSkinId[] | undefined,
    unlockedTrails: parsed.unlockedTrails as TrailSkinId[] | undefined,
    unlockedDamageStyles: parsed.unlockedDamageStyles as
      | DamageStyleId[]
      | undefined,
    unlockedDashStyles: parsed.unlockedDashStyles as DashStyleId[] | undefined,
    unlockedKillEffects: parsed.unlockedKillEffects as KillEffectId[] | undefined,
    unlockedAccessories: parsed.unlockedAccessories as AccessorySkinId[] | undefined,
    unlockedTalents: parsed.unlockedTalents as TalentId[] | undefined,
    expeditionBuffs: parsed.expeditionBuffs as ExpeditionBuffId[] | undefined,
    charMastery: parsed.charMastery,
    settings: parsed.settings as MetaProgress["settings"],
    daily,
    weekly: parsed.weekly ?? { weekKey: getWeekKey(), progress: {}, claimed: [] },
    achievements,
  };
}

export function loadMeta(): MetaProgress {
  if (typeof window === "undefined") return getDefaultMeta();
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return getDefaultMeta();
    return parseMetaObject(JSON.parse(raw)) ?? getDefaultMeta();
  } catch {
    return getDefaultMeta();
  }
}

export async function loadMetaAsync(): Promise<MetaProgress | null> {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const fromLs = parseMetaObject(JSON.parse(raw));
      if (fromLs) return fromLs;
    }
  } catch {}
  if (typeof indexedDB !== "undefined") {
    try {
      const idbData = await idbGet(META_IDB_KEY);
      if (idbData) {
        const fromIdb = parseMetaObject(idbData);
        if (fromIdb) {
          try {
            localStorage.setItem(META_KEY, JSON.stringify(fromIdb));
          } catch {}
          return fromIdb;
        }
      }
    } catch {}
  }
  return null;
}

export function saveMeta(meta: MetaProgress): boolean {
  if (typeof window === "undefined") return false;
  let localOk = false;
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
    localOk = true;
  } catch (err) {
    console.warn(
      "[storage] localStorage.setItem failed for nightfall_meta:",
      err,
    );
  }
  if (typeof indexedDB !== "undefined") {
    idbSet(META_IDB_KEY, meta).catch(() => {});
  }
  return localOk;
}

export function getStorageDiagnostics(): {
  localStorageOk: boolean;
  indexedDbAvailable: boolean;
  hasMetaKey: boolean;
  metaBytes: number;
} {
  if (typeof window === "undefined") {
    return { localStorageOk: false, indexedDbAvailable: false, hasMetaKey: false, metaBytes: 0 };
  }
  let localStorageOk = false;
  let hasMetaKey = false;
  let metaBytes = 0;
  try {
    const probeKey = "__nightfall_probe__";
    localStorage.setItem(probeKey, "1");
    localStorage.removeItem(probeKey);
    localStorageOk = true;
    const raw = localStorage.getItem(META_KEY);
    hasMetaKey = Boolean(raw);
    metaBytes = raw ? raw.length : 0;
  } catch {}
  return {
    localStorageOk,
    indexedDbAvailable: typeof indexedDB !== "undefined",
    hasMetaKey,
    metaBytes,
  };
}

export function loadRunHistory(): RunHistoryEntry[] {
  if (typeof window === "undefined") return [];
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
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(0, 10)));
    } catch {}
    idbSet(HISTORY_IDB_KEY, next).catch(() => {});
  }
  return next;
}

export async function loadRunHistoryAsync(): Promise<RunHistoryEntry[]> {
  if (typeof window === "undefined") return [];
  try {
    const idbData = await idbGet(HISTORY_IDB_KEY);
    const parsed = z.array(RunHistoryEntrySchema).safeParse(idbData);
    if (parsed.success && parsed.data.length > 0) {
      return parsed.data;
    }
  } catch {}
  return loadRunHistory();
}

export async function saveRunHistoryAsync(
  entry: RunHistoryEntry,
): Promise<RunHistoryEntry[]> {
  const existing = await loadRunHistoryAsync();
  const next = [entry, ...existing].slice(0, 50);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(0, 10)));
    } catch {}
    await idbSet(HISTORY_IDB_KEY, next).catch(() => {});
  }
  return next;
}

export function clearAuxiliarySaveData(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(HIGHSCORE_KEY);
    localStorage.removeItem(HISTORY_KEY);
  } catch {}
  if (typeof indexedDB !== "undefined") {
    idbSet(HISTORY_IDB_KEY, []).catch(() => {});
    idbSet(META_IDB_KEY, null).catch(() => {});
  }
}

export function exportSaveData(historyOverride?: RunHistoryEntry[]): string {
  const payload = {
    meta: loadMeta(),
    highScore: loadHighScore(),
    history: historyOverride ?? loadRunHistory(),
  };
  return JSON.stringify(payload);
}

export function importSaveData(raw: string): MetaProgress | null {
  try {
    const rawObj = JSON.parse(raw);
    const result = SaveBackupSchema.safeParse(rawObj);
    if (!result.success) return null;
    const parsed = result.data;
    const today = getTodayKey();
    const def = getDefaultMeta();
    const daily =
      parsed.meta.daily && parsed.meta.daily.dateKey === today
        ? parsed.meta.daily
        : { dateKey: today, progress: {}, claimed: [] };
    const merged: MetaProgress = {
      ...def,
      ...parsed.meta,
      totalGold: Number(parsed.meta.totalGold) || 0,
      unlockedChars: Array.from(
        new Set([
          ...DEFAULT_UNLOCKED_CHARS,
          ...(parsed.meta.unlockedChars ?? []),
        ]),
      ),
      unlockedWeapons: Array.from(
        new Set([
          ...DEFAULT_UNLOCKED_WEAPONS,
          ...((parsed.meta.unlockedWeapons as WeaponId[]) ?? []),
        ]),
      ),
      unlockedAuras: parsed.meta.unlockedAuras as AuraSkinId[] | undefined,
      unlockedTrails: parsed.meta.unlockedTrails as TrailSkinId[] | undefined,
      unlockedDamageStyles: parsed.meta.unlockedDamageStyles as
        | DamageStyleId[]
        | undefined,
      unlockedDashStyles: parsed.meta.unlockedDashStyles as
        | DashStyleId[]
        | undefined,
      unlockedKillEffects: parsed.meta.unlockedKillEffects as
        | KillEffectId[]
        | undefined,
      unlockedAccessories: parsed.meta.unlockedAccessories as
        | AccessorySkinId[]
        | undefined,
      unlockedTalents: parsed.meta.unlockedTalents as TalentId[] | undefined,
      expeditionBuffs: parsed.meta.expeditionBuffs as
        | ExpeditionBuffId[]
        | undefined,
      charMastery: parsed.meta.charMastery,
      settings: parsed.meta.settings as MetaProgress["settings"],
      daily,
    };
    saveMeta(merged);
    if (typeof window !== "undefined") {
      if (parsed.highScore) {
        localStorage.setItem(HIGHSCORE_KEY, JSON.stringify(parsed.highScore));
      } else if (parsed.highScore === null) {
        localStorage.removeItem(HIGHSCORE_KEY);
      }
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
