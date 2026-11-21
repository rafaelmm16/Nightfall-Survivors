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
    stats: getDefaultStats(),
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
    return {
      totalGold: parsed.totalGold ?? 0,
      permUpgrades: parsed.permUpgrades ?? {},
      unlockedChars: Array.from(new Set([...DEFAULT_UNLOCKED_CHARS, ...(parsed.unlockedChars ?? [])])),
      unlockedWeapons: Array.from(new Set([...DEFAULT_UNLOCKED_WEAPONS, ...(parsed.unlockedWeapons ?? [])])),
      daily,
      stats: { ...getDefaultStats(), ...(parsed.stats ?? {}) },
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
  } catch {
    return null;
  }
}
