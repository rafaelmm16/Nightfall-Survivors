import { DEFAULT_UNLOCKED_CHARS, DEFAULT_UNLOCKED_WEAPONS } from './data';
import { HighScore, MetaProgress } from './types';

const HIGHSCORE_KEY = 'nightfall_highscore';
const META_KEY = 'nightfall_meta';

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

export function getDefaultMeta(): MetaProgress {
  return {
    totalGold: 0,
    permUpgrades: {},
    unlockedChars: DEFAULT_UNLOCKED_CHARS,
    unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
  };
}

export function loadMeta(): MetaProgress {
  if (typeof window === 'undefined') return getDefaultMeta();
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return getDefaultMeta();
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    return {
      totalGold: parsed.totalGold ?? 0,
      permUpgrades: parsed.permUpgrades ?? {},
      unlockedChars: parsed.unlockedChars ?? DEFAULT_UNLOCKED_CHARS,
      unlockedWeapons: parsed.unlockedWeapons ?? DEFAULT_UNLOCKED_WEAPONS,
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

