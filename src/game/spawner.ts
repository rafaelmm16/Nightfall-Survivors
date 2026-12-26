import { getAdaptiveMultipliers } from "./adaptiveDifficulty";
import { DIFFICULTIES, DifficultyId, ENEMY_TYPES, MapId, MAPS } from "./data";
import { Enemy, Particle, Pickup } from "./entities";
import { EngineState } from "./types";

export function getDifficultyDef(id: DifficultyId) {
  return DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];
}

export function getMapDef(id?: MapId) {
  return MAPS.find((m) => m.id === id) || MAPS[0];
}

export function spawnParticles(
  eng: EngineState,
  x: number,
  y: number,
  color: string,
  count = 6,
  speed = 130,
): void {
  const maxParticles = eng.isTouch ? 75 : 220;
  if (eng.particles.length >= maxParticles) return;
  const actualCount = eng.settings?.reducedParticles
    ? Math.max(1, Math.ceil(count / 3))
    : eng.isTouch
      ? Math.max(1, Math.ceil(count / 2))
      : count;
  for (let i = 0; i < actualCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.4 + Math.random() * 0.7);
    eng.particles.push(
      new Particle(
        x,
        y,
        Math.cos(a) * s,
        Math.sin(a) * s,
        color,
        2.5 + Math.random() * 2.5,
        0.25 + Math.random() * 0.25,
      ),
    );
  }
}

export function spawnScatteredItems(
  eng: EngineState,
  count: number,
  minRadius = 200,
  maxRadius = 780,
): void {
  const p = eng.player;
  if (!p) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = minRadius + Math.random() * (maxRadius - minRadius);
    const x = p.x + Math.cos(angle) * dist;
    const y = p.y + Math.sin(angle) * dist;
    const roll = Math.random();
    if (roll < 0.35) {
      eng.pickups.push(new Pickup(x, y, "gold", 8));
    } else if (roll < 0.64) {
      eng.pickups.push(new Pickup(x, y, "xp_green", 5));
    } else if (roll < 0.76 && !(eng.curses || []).includes("no_heal")) {
      eng.pickups.push(new Pickup(x, y, "heal", 22));
    } else if (roll < 0.87) {
      eng.pickups.push(new Pickup(x, y, "xp_purple", 10));
    } else if (roll < 0.915) {
      eng.pickups.push(new Pickup(x, y, "magnet", 1));
    } else if (roll < 0.945) {
      eng.pickups.push(new Pickup(x, y, "shield_orb", 1));
    } else if (roll < 0.968) {
      eng.pickups.push(new Pickup(x, y, "overdrive_orb", 1));
    } else if (roll < 0.98) {
      eng.pickups.push(new Pickup(x, y, "blood_chalice", 1));
    } else if (roll < 0.991) {
      eng.pickups.push(new Pickup(x, y, "chrono_orb", 1));
    } else {
      eng.pickups.push(new Pickup(x, y, "golden_nova", 1));
    }
  }
}

export type WaveFormationKind = "ring" | "ambush" | "phalanx" | "pincer";

export interface MapSpawnProfile {
  early: Array<keyof typeof ENEMY_TYPES>;
  mid: Array<keyof typeof ENEMY_TYPES>;
  late: Array<keyof typeof ENEMY_TYPES>;
  miniBossPool: Array<keyof typeof ENEMY_TYPES>;
  bossOrder: Array<keyof typeof ENEMY_TYPES>;
  bossEscort: keyof typeof ENEMY_TYPES;
  fastMob: keyof typeof ENEMY_TYPES;
  heavyMob: keyof typeof ENEMY_TYPES;
  rangedMob: keyof typeof ENEMY_TYPES;
  formations: WaveFormationKind[];
}

export const MAP_SPAWN_PROFILES: Record<MapId, MapSpawnProfile> = {
  graveyard: {
    early: ["bat", "bat", "skeleton", "zombie", "spider"],
    mid: ["skeleton", "zombie", "cultist", "wraith", "werewolf", "banshee"],
    late: ["wraith", "werewolf", "lich_acolyte", "banshee", "summoner", "knight", "leech"],
    miniBossPool: ["skeleton", "werewolf", "wraith", "lich_acolyte", "summoner"],
    bossOrder: ["boss_vampire", "boss_necromancer", "boss_reaper", "boss_golem", "boss_hydra", "boss_dragon"],
    bossEscort: "skeleton",
    fastMob: "bat",
    heavyMob: "zombie",
    rangedMob: "cultist",
    formations: ["ring", "ambush", "pincer"],
  },
  volcano: {
    early: ["hellhound", "spider", "bomber", "skeleton", "bat"],
    mid: ["hellhound", "bomber", "demon", "cultist", "werewolf", "gargoyle"],
    late: ["demon", "gargoyle", "bomber", "hellhound", "knight", "lich_acolyte"],
    miniBossPool: ["hellhound", "bomber", "demon", "gargoyle"],
    bossOrder: ["boss_dragon", "boss_golem", "boss_hydra", "boss_vampire", "boss_reaper", "boss_necromancer"],
    bossEscort: "hellhound",
    fastMob: "hellhound",
    heavyMob: "demon",
    rangedMob: "bomber",
    formations: ["pincer", "phalanx", "ring"],
  },
  glacier: {
    early: ["bat", "spider", "wraith", "skeleton"],
    mid: ["wraith", "banshee", "werewolf", "skeleton", "knight", "cultist"],
    late: ["knight", "lich_acolyte", "gargoyle", "banshee", "wraith", "werewolf"],
    miniBossPool: ["wraith", "banshee", "werewolf", "knight", "gargoyle"],
    bossOrder: ["boss_reaper", "boss_golem", "boss_necromancer", "boss_dragon", "boss_vampire", "boss_hydra"],
    bossEscort: "wraith",
    fastMob: "werewolf",
    heavyMob: "knight",
    rangedMob: "banshee",
    formations: ["ambush", "phalanx", "ring"],
  },
  swamp: {
    early: ["spider", "spider", "zombie", "leech", "bat"],
    mid: ["leech", "zombie", "bomber", "spider", "cultist", "wraith"],
    late: ["leech", "summoner", "bomber", "wraith", "zombie", "banshee", "demon"],
    miniBossPool: ["leech", "zombie", "bomber", "summoner"],
    bossOrder: ["boss_hydra", "boss_necromancer", "boss_golem", "boss_vampire", "boss_reaper", "boss_dragon"],
    bossEscort: "leech",
    fastMob: "spider",
    heavyMob: "zombie",
    rangedMob: "bomber",
    formations: ["ring", "pincer", "ambush"],
  },
  cathedral: {
    early: ["bat", "cultist", "skeleton", "leech"],
    mid: ["knight", "cultist", "banshee", "leech", "wraith", "gargoyle"],
    late: ["knight", "gargoyle", "lich_acolyte", "demon", "banshee", "summoner"],
    miniBossPool: ["knight", "cultist", "gargoyle", "lich_acolyte"],
    bossOrder: ["boss_vampire", "boss_reaper", "boss_necromancer", "boss_dragon", "boss_golem", "boss_hydra"],
    bossEscort: "knight",
    fastMob: "bat",
    heavyMob: "knight",
    rangedMob: "cultist",
    formations: ["phalanx", "ambush", "ring"],
  },
  abyss: {
    early: ["wraith", "cultist", "bat", "spider"],
    mid: ["wraith", "banshee", "lich_acolyte", "summoner", "cultist", "leech"],
    late: ["lich_acolyte", "summoner", "demon", "gargoyle", "banshee", "wraith"],
    miniBossPool: ["wraith", "banshee", "lich_acolyte", "summoner", "demon"],
    bossOrder: ["boss_necromancer", "boss_reaper", "boss_dragon", "boss_hydra", "boss_vampire", "boss_golem"],
    bossEscort: "wraith",
    fastMob: "wraith",
    heavyMob: "gargoyle",
    rangedMob: "lich_acolyte",
    formations: ["ring", "pincer", "phalanx"],
  },
  desert: {
    early: ["spider", "skeleton", "hellhound", "bat"],
    mid: ["hellhound", "werewolf", "bomber", "skeleton", "cultist", "gargoyle"],
    late: ["werewolf", "gargoyle", "knight", "demon", "bomber", "hellhound"],
    miniBossPool: ["hellhound", "werewolf", "gargoyle", "knight"],
    bossOrder: ["boss_golem", "boss_dragon", "boss_hydra", "boss_reaper", "boss_vampire", "boss_necromancer"],
    bossEscort: "hellhound",
    fastMob: "hellhound",
    heavyMob: "gargoyle",
    rangedMob: "cultist",
    formations: ["pincer", "ambush", "ring"],
  },
  citadel: {
    early: ["bat", "knight", "cultist", "hellhound"],
    mid: ["knight", "banshee", "lich_acolyte", "hellhound", "gargoyle", "bomber"],
    late: ["knight", "gargoyle", "lich_acolyte", "demon", "banshee", "summoner"],
    miniBossPool: ["knight", "lich_acolyte", "gargoyle", "demon"],
    bossOrder: ["boss_dragon", "boss_reaper", "boss_golem", "boss_vampire", "boss_necromancer", "boss_hydra"],
    bossEscort: "knight",
    fastMob: "hellhound",
    heavyMob: "knight",
    rangedMob: "lich_acolyte",
    formations: ["phalanx", "pincer", "ambush"],
  },
  blood_forest: {
    early: ["bat", "spider", "werewolf", "leech", "skeleton"],
    mid: ["werewolf", "leech", "hellhound", "cultist", "banshee", "zombie"],
    late: ["werewolf", "leech", "demon", "banshee", "summoner", "knight", "hellhound"],
    miniBossPool: ["werewolf", "leech", "hellhound", "demon", "banshee"],
    bossOrder: ["boss_vampire", "boss_hydra", "boss_reaper", "boss_dragon", "boss_necromancer", "boss_golem"],
    bossEscort: "werewolf",
    fastMob: "werewolf",
    heavyMob: "leech",
    rangedMob: "banshee",
    formations: ["ambush", "pincer", "ring"],
  },
  sunken_ruins: {
    early: ["leech", "spider", "wraith", "skeleton", "bat"],
    mid: ["leech", "wraith", "banshee", "gargoyle", "cultist", "knight"],
    late: ["gargoyle", "lich_acolyte", "summoner", "wraith", "knight", "leech", "banshee"],
    miniBossPool: ["gargoyle", "wraith", "lich_acolyte", "summoner", "knight"],
    bossOrder: ["boss_hydra", "boss_golem", "boss_necromancer", "boss_reaper", "boss_dragon", "boss_vampire"],
    bossEscort: "gargoyle",
    fastMob: "wraith",
    heavyMob: "gargoyle",
    rangedMob: "lich_acolyte",
    formations: ["ring", "phalanx", "ambush"],
  },
};

export function getMapSpawnProfile(mapId?: MapId): MapSpawnProfile {
  return MAP_SPAWN_PROFILES[mapId ?? "graveyard"] ?? MAP_SPAWN_PROFILES.graveyard;
}

export function pickEnemyType(elapsed: number, mapId?: MapId): keyof typeof ENEMY_TYPES {
  const profile = getMapSpawnProfile(mapId);
  const pool =
    elapsed < 42 ? profile.early : elapsed < 108 ? profile.mid : profile.late;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickBiomeMiniBossType(mapId?: MapId): keyof typeof ENEMY_TYPES {
  const profile = getMapSpawnProfile(mapId);
  return profile.miniBossPool[Math.floor(Math.random() * profile.miniBossPool.length)];
}

export function getBiomeBossType(mapId: MapId | undefined, bossCount: number): keyof typeof ENEMY_TYPES {
  const profile = getMapSpawnProfile(mapId);
  const idx = Math.max(0, bossCount - 1) % profile.bossOrder.length;
  return profile.bossOrder[idx];
}

export function spawnEnemy(
  eng: EngineState,
  viewW: number,
  viewH: number,
  forceType?: keyof typeof ENEMY_TYPES,
  overridePos?: { x: number; y: number },
): Enemy {
  const p = eng.player!;
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.min(560, Math.hypot(viewW, viewH) * 0.5 + 32);
  const x = overridePos ? overridePos.x : p.x + Math.cos(angle) * dist;
  const y = overridePos ? overridePos.y : p.y + Math.sin(angle) * dist;

  const typeKey = forceType ?? pickEnemyType(eng.elapsed, eng.mapId);
  const diff = getDifficultyDef(eng.difficulty);
  const mapDef = getMapDef(eng.mapId);
  const adaptive = getAdaptiveMultipliers(eng);
  const infOvertime =
    eng.mode === "infinite" ? Math.max(0, eng.elapsed - 480) : 0;
  const lateRamp = Math.max(0, eng.elapsed - 110) / 72;
  const modeHpMult =
    eng.mode === "boss_rush" ? 1.18 : eng.mode === "hyper" ? 1.12 : 1;
  const modeDmgMult =
    eng.mode === "boss_rush" || eng.mode === "hyper" ? 1.12 : 1;
  const curses = eng.curses || [];
  const curseHpMult = curses.includes("titan_foes") ? 1.35 : 1;
  const curseDmgMult = curses.includes("blood_tithe") ? 1.3 : 1;
  const curseSpdMult = curses.includes("swift_night") ? 1.22 : 1;
  const hpMult =
    (1 + eng.elapsed / 56 + lateRamp * 0.95 + infOvertime / 34) *
    diff.enemyHpMult *
    adaptive.hpMult *
    modeHpMult *
    curseHpMult;
  const dmgMult =
    (1 + eng.elapsed / 110 + infOvertime / 64) *
    diff.enemyDmgMult *
    adaptive.dmgMult *
    mapDef.enemyDmgMult *
    modeDmgMult *
    curseDmgMult;
  const globalTimeSpd = 1 + Math.min(0.28, eng.elapsed / 820);
  const infSpeedScale =
    eng.mode === "infinite"
      ? 1 + Math.min(0.42, Math.max(0, eng.elapsed - 260) / 800)
      : 1;
  const dailyEnemySpd = (eng.dailyMutators ?? []).includes("turbo_speed") ? 1.15 : 1;
  const enemy = new Enemy(
    ENEMY_TYPES[typeKey],
    x,
    y,
    hpMult,
    dmgMult,
    diff.enemySpeedMult *
      adaptive.speedMult *
      mapDef.enemySpeedMult *
      globalTimeSpd *
      infSpeedScale *
      dailyEnemySpd *
      curseSpdMult,
  );
  eng.enemies.push(enemy);
  return enemy;
}

/**
 * Spawns a coordinated, biome-native tactical formation around the player
 * (ring, ambush, phalanx, or pincer) to create distinct combat peaks.
 */
export function spawnWaveFormation(
  eng: EngineState,
  viewW: number,
  viewH: number,
  kind?: WaveFormationKind,
): WaveFormationKind {
  const p = eng.player;
  if (!p) return kind ?? "ring";
  const profile = getMapSpawnProfile(eng.mapId);
  const chosenKind =
    kind ?? profile.formations[(eng.formationCount ?? 0) % profile.formations.length];
  const ringR = Math.min(395, Math.max(255, Math.min(viewW, viewH) * 0.48));
  const adaptive = getAdaptiveMultipliers(eng);
  const forwardAng = Math.atan2(p.facingY || 0, p.facingX || 1);

  if (chosenKind === "ring") {
    const baseCount = eng.isTouch ? 8 : 12;
    const count = Math.max(
      6,
      Math.min(eng.isTouch ? 12 : 16, Math.round(baseCount * (0.75 + adaptive.spawnMult * 0.28))),
    );
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count;
      const type = i % 4 === 0 ? profile.rangedMob : profile.fastMob;
      spawnEnemy(eng, viewW, viewH, type, {
        x: p.x + Math.cos(a) * ringR,
        y: p.y + Math.sin(a) * ringR,
      });
    }
    eng.bannerText = "CERCO DA HORDA!";
    eng.bannerTimer = 2.0;
  } else if (chosenKind === "phalanx") {
    // Double-line war phalanx perpendicular to player heading: heavy shields in front, ranged casters behind
    const perpX = -Math.sin(forwardAng);
    const perpY = Math.cos(forwardAng);
    const dirX = Math.cos(forwardAng);
    const dirY = Math.sin(forwardAng);
    const frontDist = ringR * 0.92;
    const backDist = ringR * 1.12;
    const halfWidth = eng.isTouch ? 2 : 3;
    for (let k = -halfWidth; k <= halfWidth; k++) {
      spawnEnemy(eng, viewW, viewH, profile.heavyMob, {
        x: p.x + dirX * frontDist + perpX * k * 44,
        y: p.y + dirY * frontDist + perpY * k * 44,
      });
    }
    for (let k = -halfWidth + 1; k <= halfWidth - 1; k++) {
      spawnEnemy(eng, viewW, viewH, profile.rangedMob, {
        x: p.x + dirX * backDist + perpX * k * 54,
        y: p.y + dirY * backDist + perpY * k * 54,
      });
    }
    eng.bannerText = "FALANGE DE GUERRA!";
    eng.bannerTimer = 2.0;
  } else if (chosenKind === "pincer") {
    // Dual fast flanking wedges closing simultaneously from left and right
    const wedgeCount = eng.isTouch ? 4 : 5;
    for (const side of [-1, 1]) {
      const sideAng = forwardAng + side * (Math.PI / 2);
      for (let i = 0; i < wedgeCount; i++) {
        const spread = (i - (wedgeCount - 1) / 2) * 0.22;
        const a = sideAng + spread;
        const r = ringR * (0.86 + Math.abs(i - (wedgeCount - 1) / 2) * 0.08);
        const type = i === Math.floor(wedgeCount / 2) ? profile.heavyMob : profile.fastMob;
        spawnEnemy(eng, viewW, viewH, type, {
          x: p.x + Math.cos(a) * r,
          y: p.y + Math.sin(a) * r,
        });
      }
    }
    eng.bannerText = "PINÇA DUPLA!";
    eng.bannerTimer = 2.0;
  } else {
    // Tactical ambush: heavy vanguard in front + fast flankers + ranged backline
    for (let k = -1; k <= 1; k++) {
      const a = forwardAng + k * 0.32;
      spawnEnemy(eng, viewW, viewH, profile.heavyMob, {
        x: p.x + Math.cos(a) * (ringR * 0.92),
        y: p.y + Math.sin(a) * (ringR * 0.92),
      });
    }
    for (const side of [-1.25, 1.25]) {
      const a = forwardAng + side;
      spawnEnemy(eng, viewW, viewH, profile.fastMob, {
        x: p.x + Math.cos(a) * (ringR * 0.88),
        y: p.y + Math.sin(a) * (ringR * 0.88),
      });
    }
    for (const offset of [-0.5, 0.5]) {
      const a = forwardAng + offset;
      spawnEnemy(eng, viewW, viewH, profile.rangedMob, {
        x: p.x + Math.cos(a) * (ringR * 1.1),
        y: p.y + Math.sin(a) * (ringR * 1.1),
      });
    }
    eng.bannerText = "EMBOSCADA TÁTICA!";
    eng.bannerTimer = 2.0;
  }
  return chosenKind;
}

/**
 * Spawns the biome's signature boss ahead of the player's movement arc
 * together with a coordinated biome-native escort squad.
 */
export function spawnBiomeBoss(
  eng: EngineState,
  viewW: number,
  viewH: number,
  bossCount: number,
): Enemy {
  const p = eng.player!;
  const profile = getMapSpawnProfile(eng.mapId);
  const bossType = getBiomeBossType(eng.mapId, bossCount);
  const forwardAng = Math.atan2(p.facingY || 0, p.facingX || 1);
  const spawnDist = Math.min(460, Math.hypot(viewW, viewH) * 0.45 + 30);
  const bx = p.x + Math.cos(forwardAng) * spawnDist;
  const by = p.y + Math.sin(forwardAng) * spawnDist;

  const boss = spawnEnemy(eng, viewW, viewH, bossType, { x: bx, y: by });

  // Spawn biome-native escort wing flanking the boss
  const escortCount = eng.isTouch ? 3 : 5;
  for (let i = 0; i < escortCount; i++) {
    const offset = (i - (escortCount - 1) / 2) * 0.42;
    const ea = forwardAng + Math.PI + offset;
    const ex = bx + Math.cos(ea) * 76;
    const ey = by + Math.sin(ea) * 76;
    const guardType = i === 0 || i === escortCount - 1 ? profile.rangedMob : profile.bossEscort;
    spawnEnemy(eng, viewW, viewH, guardType, { x: ex, y: ey });
  }

  return boss;
}
