import type { DifficultyId } from './data';
import type { AdaptiveDifficultyState, AdaptiveMultipliers, AdaptiveTier, EngineState } from './types';

interface AdaptiveEnvelope {
  min: number;
  max: number;
  rampSpeed: number;
}

const DIFFICULTY_ENVELOPES: Record<DifficultyId, AdaptiveEnvelope> = {
  easy: { min: 0.72, max: 1.38, rampSpeed: 0.14 },
  normal: { min: 0.74, max: 1.78, rampSpeed: 0.18 },
  hard: { min: 0.84, max: 2.18, rampSpeed: 0.21 },
  nightmare: { min: 0.94, max: 2.65, rampSpeed: 0.24 },
};

const TIER_LABELS: Record<AdaptiveTier, string> = {
  calm: 'Aliviada',
  balanced: 'Equilibrada',
  intense: 'Intensa',
  frenzied: 'Frenética',
  apex: 'Ápice',
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function createInitialAdaptiveState(): AdaptiveDifficultyState {
  return {
    intensity: 0.85,
    targetIntensity: 0.85,
    playerPowerScore: 1,
    pressureScore: 0,
    recentDamageTaken: 0,
    recentHits: 0,
    timeSinceLastHit: 0,
    recentKillRate: 0,
    killsWindow: 0,
    windowTimer: 0,
    tier: 'balanced',
    label: TIER_LABELS.balanced,
  };
}

export function ensureAdaptiveState(eng: EngineState): AdaptiveDifficultyState {
  if (!eng.adaptive) {
    eng.adaptive = createInitialAdaptiveState();
  }
  return eng.adaptive;
}

export function recordAdaptiveDamage(eng: EngineState, hpLost: number, shieldLost = 0): void {
  const ad = ensureAdaptiveState(eng);
  const p = eng.player;
  const maxHp = Math.max(1, p?.maxHp ?? 100);
  const effectiveLoss = hpLost + shieldLost * 0.45;
  const normalizedLoss = effectiveLoss / maxHp;
  ad.recentDamageTaken = Math.min(2.5, ad.recentDamageTaken + normalizedLoss);
  ad.recentHits = Math.min(12, ad.recentHits + 1);
  ad.timeSinceLastHit = 0;
}

export function recordAdaptiveRevival(eng: EngineState): void {
  const ad = ensureAdaptiveState(eng);
  const env = DIFFICULTY_ENVELOPES[eng.difficulty] ?? DIFFICULTY_ENVELOPES.normal;
  // Immediate breathing room after a phoenix revival
  ad.recentDamageTaken = Math.min(2.5, ad.recentDamageTaken + 0.95);
  ad.intensity = Math.max(env.min, ad.intensity * 0.84);
  ad.targetIntensity = Math.max(env.min, ad.targetIntensity * 0.82);
  ad.timeSinceLastHit = 0;
}

export function recordAdaptiveKill(eng: EngineState): void {
  const ad = ensureAdaptiveState(eng);
  ad.killsWindow += 1;
}

export function computePlayerPowerScore(eng: EngineState): number {
  const p = eng.player;
  if (!p) return 1;

  const weaponList = Object.values(p.weapons);
  let weaponLevels = 0;
  let evolvedCount = 0;
  for (const w of weaponList) {
    if (!w) continue;
    weaponLevels += w.level;
    if (w.evolved) evolvedCount += 1;
  }

  let passiveLevels = 0;
  for (const lvl of Object.values(p.passives)) {
    passiveLevels += lvl || 0;
  }

  const offensiveIndex = (p.damageMult / Math.max(0.45, p.cooldownMult)) * (1 + p.critChance * 0.55) * (0.7 + p.areaMult * 0.3);
  const weaponIndex = 1 + weaponLevels * 0.055 + evolvedCount * 0.32 + p.bonusProjCount * 0.16;
  const defensiveIndex = 1 + Math.max(0, (p.maxHp - 100) / 260) + p.armor * 0.025 + p.parryChance * 0.35 + Math.min(0.25, p.regenPerSec * 0.04);
  const levelIndex = 1 + Math.max(0, p.level - 1) * 0.045 + passiveLevels * 0.02;

  // Geometric-weighted power score (roughly ~1.0 at Lv1 fresh run, ~3-5+ mid/late with evolutions)
  return offensiveIndex * 0.42 + weaponIndex * 0.34 + levelIndex * 0.16 + defensiveIndex * 0.08;
}

export function getAdaptiveTier(intensity: number, diffId: DifficultyId): AdaptiveTier {
  const env = DIFFICULTY_ENVELOPES[diffId] ?? DIFFICULTY_ENVELOPES.normal;
  const span = Math.max(0.1, env.max - env.min);
  const norm = (intensity - env.min) / span;
  if (norm < 0.22) return 'calm';
  if (norm < 0.48) return 'balanced';
  if (norm < 0.72) return 'intense';
  if (norm < 0.9) return 'frenzied';
  return 'apex';
}

export function getAdaptiveMultipliers(eng: EngineState): AdaptiveMultipliers {
  const ad = ensureAdaptiveState(eng);
  const p = eng.player;
  const i = ad.intensity;
  const delta = i - 1;

  // Separate scaling curves so difficulty adapts primarily through HP & wave density,
  // while speed and damage stay fair and readable.
  const hpMult = clamp(1 + delta * 0.92, 0.72, 2.35);
  const spawnMult = clamp(1 + delta * 0.58, 0.72, 1.62);
  const dmgMult = clamp(1 + delta * 0.36, 0.75, 1.38);
  const speedMult = clamp(1 + delta * 0.16, 0.86, 1.18);

  const hpRatio = p && p.maxHp > 0 ? p.hp / p.maxHp : 1;
  const struggling = hpRatio < 0.45 || ad.recentDamageTaken > 0.55;
  const healDropBonus = struggling ? clamp((0.5 - hpRatio) * 0.045 + ad.recentDamageTaken * 0.012, 0.004, 0.028) : 0;

  return {
    intensity: i,
    hpMult,
    dmgMult,
    speedMult,
    spawnMult,
    healDropBonus,
    tier: ad.tier,
    label: ad.label,
  };
}

export function updateAdaptiveDifficulty(eng: EngineState, dt: number, maxEnemies: number): AdaptiveMultipliers {
  const ad = ensureAdaptiveState(eng);
  const p = eng.player;
  if (!p) return getAdaptiveMultipliers(eng);

  const env = DIFFICULTY_ENVELOPES[eng.difficulty] ?? DIFFICULTY_ENVELOPES.normal;

  // Decay rolling damage/hit trackers
  ad.recentDamageTaken = Math.max(0, ad.recentDamageTaken * Math.exp(-dt * 0.085));
  ad.recentHits = Math.max(0, ad.recentHits - dt * 0.18);
  ad.timeSinceLastHit += dt;

  // Update rolling kills/sec every 1.5s window
  ad.windowTimer += dt;
  if (ad.windowTimer >= 1.5) {
    const instantRate = ad.killsWindow / ad.windowTimer;
    ad.recentKillRate = ad.recentKillRate * 0.55 + instantRate * 0.45;
    ad.killsWindow = 0;
    ad.windowTimer = 0;
  }

  // 1) Opening grace ramp: eases from 0.82 -> 1.0 over the first 40s so Lv1 feels fair
  const openingRamp = 0.82 + 0.18 * clamp(eng.elapsed / 40, 0, 1);

  // 2) Player power vs expected baseline power for current elapsed time
  const powerScore = computePlayerPowerScore(eng);
  ad.playerPowerScore = powerScore;
  const expectedPower = 1.05 + (eng.elapsed / 90) * 0.95;
  const powerRatio = powerScore / Math.max(0.8, expectedPower);
  // Positive if player is ahead of curve (strong build / meta upgrades), negative if behind
  const powerAdjustment = clamp((powerRatio - 1) * 0.52, -0.22, 0.95);

  // 3) Survival & struggle relief (HP + recent damage + hits)
  const hpRatio = p.maxHp > 0 ? p.hp / p.maxHp : 1;
  const lowHpRelief = hpRatio < 0.55 ? (0.55 - hpRatio) * 0.62 : 0;
  const recentDmgRelief = clamp(ad.recentDamageTaken * 0.34, 0, 0.42);
  const noHitMomentum =
    hpRatio > 0.78 && ad.timeSinceLastHit > 12
      ? clamp((ad.timeSinceLastHit - 12) * 0.008, 0, 0.22)
      : 0;

  // 4) Crowd saturation / clear speed feedback
  const crowdRatio = eng.enemies.length / Math.max(12, maxEnemies);
  let crowdAdjustment = 0;
  if (crowdRatio > 0.68) {
    // Player is getting overwhelmed by screen density -> ease pressure
    crowdAdjustment = -clamp((crowdRatio - 0.68) * 0.85, 0, 0.28);
  } else if (crowdRatio < 0.24 && eng.elapsed > 25 && ad.recentKillRate > 0.9 && hpRatio > 0.65) {
    // Player is melting waves faster than they spawn -> push intensity up
    crowdAdjustment = clamp((0.24 - crowdRatio) * 0.95 + Math.min(0.2, ad.recentKillRate * 0.03), 0, 0.32);
  }

  // 5) Combo mastery bonus
  const combo = eng.comboCount ?? 0;
  const comboBoost = combo >= 80 && hpRatio > 0.65 ? clamp((combo - 80) / 600, 0, 0.22) : 0;

  // 6) Mode & difficulty awareness
  const diffBias = eng.difficulty === 'nightmare' ? 0.14 : eng.difficulty === 'hard' ? 0.08 : eng.difficulty === 'easy' ? -0.05 : 0;

  const rawTarget =
    openingRamp +
    diffBias +
    powerAdjustment +
    noHitMomentum +
    crowdAdjustment +
    comboBoost -
    lowHpRelief -
    recentDmgRelief;

  ad.targetIntensity = clamp(rawTarget, env.min, env.max);

  // Asymmetric smoothing: relieve pressure slightly faster than ramping up so the game feels fair
  const isEasing = ad.targetIntensity < ad.intensity;
  const rate = isEasing ? env.rampSpeed * 1.45 : env.rampSpeed;
  const alpha = 1 - Math.exp(-dt * rate);
  ad.intensity = clamp(ad.intensity + (ad.targetIntensity - ad.intensity) * alpha, env.min, env.max);

  ad.pressureScore = clamp((crowdRatio * 0.6 + ad.recentDamageTaken * 0.4 + (1 - hpRatio) * 0.5), 0, 1.5);
  ad.tier = getAdaptiveTier(ad.intensity, eng.difficulty);
  ad.label = TIER_LABELS[ad.tier];

  return getAdaptiveMultipliers(eng);
}
