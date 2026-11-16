import { DEFAULT_UNLOCKED_CHARS, DEFAULT_UNLOCKED_WEAPONS } from './data';
import { HighScore, MetaProgress, RunHistoryEntry } from './types';

const HIGHSCORE_KEY = 'nightfall_highscore';
const META_KEY = 'nightfall_meta';
const HISTORY_KEY = 'nightfall_history';

export function loadHighScore(): HighScore | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(HIGHSCORE_KEY);
    return raw ? (JSON.parse(raw) as HighScore) : null;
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
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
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
      unlockedWeapons: Array.from(new Set([...DEFAULT_UNLOCKED_WEAPONS, ...(parsed.unlockedWeapons ?? [])])),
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
    return raw ? (JSON.parse(raw) as RunHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveRunHistory(entry: RunHistoryEntry): RunHistoryEntry[] {
  const next = [entry, ...loadRunHistory()].slice(0, 5);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {}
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
    const parsed = JSON.parse(raw) as { meta?: Partial<MetaProgress>; highScore?: HighScore; history?: RunHistoryEntry[] };
    if (!parsed || typeof parsed !== 'object' || !parsed.meta) return null;
    const def = getDefaultMeta();
    const merged: MetaProgress = {
      ...def,
      ...parsed.meta,
      totalGold: Number(parsed.meta.totalGold) || 0,
      unlockedChars: Array.from(new Set([...DEFAULT_UNLOCKED_CHARS, ...(parsed.meta.unlockedChars ?? [])])),
      unlockedWeapons: Array.from(new Set([...DEFAULT_UNLOCKED_WEAPONS, ...(parsed.meta.unlockedWeapons ?? [])])),
    };
    saveMeta(merged);
    if (typeof window !== 'undefined') {
      if (parsed.highScore) localStorage.setItem(HIGHSCORE_KEY, JSON.stringify(parsed.highScore));
      if (Array.isArray(parsed.history)) localStorage.setItem(HISTORY_KEY, JSON.stringify(parsed.history.slice(0, 5)));
    }
    return merged;
  } catch {
    return null;
  }
}

