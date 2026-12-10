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
    if (roll < 0.36) {
      eng.pickups.push(new Pickup(x, y, "gold", 8));
    } else if (roll < 0.66) {
      eng.pickups.push(new Pickup(x, y, "xp_green", 5));
    } else if (roll < 0.78 && !(eng.curses || []).includes("no_heal")) {
      eng.pickups.push(new Pickup(x, y, "heal", 22));
    } else if (roll < 0.90) {
      eng.pickups.push(new Pickup(x, y, "xp_purple", 10));
    } else if (roll < 0.95) {
      eng.pickups.push(new Pickup(x, y, "magnet", 1));
    } else if (roll < 0.98) {
      eng.pickups.push(new Pickup(x, y, "shield_orb", 1));
    } else {
      eng.pickups.push(new Pickup(x, y, "overdrive_orb", 1));
    }
  }
}

function pickEnemyType(elapsed: number): keyof typeof ENEMY_TYPES {
  const r = Math.random();
  if (elapsed < 16) {
    return r < 0.48 ? "bat" : r < 0.8 ? "spider" : "skeleton";
  }
  if (elapsed < 40) {
    return r < 0.2 ? "bat" : r < 0.46 ? "spider" : r < 0.72 ? "skeleton" : "cultist";
  }
  if (elapsed < 70) {
    if (r < 0.14) return "spider";
    if (r < 0.28) return "skeleton";
    if (r < 0.44) return "cultist";
    if (r < 0.58) return "zombie";
    if (r < 0.72) return "hellhound";
    if (r < 0.86) return "banshee";
    return "bomber";
  }
  if (elapsed < 110) {
    if (r < 0.1) return "cultist";
    if (r < 0.22) return "zombie";
    if (r < 0.35) return "wraith";
    if (r < 0.49) return "werewolf";
    if (r < 0.62) return "hellhound";
    if (r < 0.74) return "banshee";
    if (r < 0.84) return "leech";
    if (r < 0.93) return "knight";
    return "bomber";
  }
  if (r < 0.08) return "cultist";
  if (r < 0.16) return "zombie";
  if (r < 0.27) return "wraith";
  if (r < 0.38) return "werewolf";
  if (r < 0.48) return "lich_acolyte";
  if (r < 0.58) return "banshee";
  if (r < 0.69) return "leech";
  if (r < 0.78) return "knight";
  if (r < 0.86) return "bomber";
  if (r < 0.92) return "summoner";
  if (r < 0.96) return "demon";
  return "gargoyle";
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

  const typeKey = forceType ?? pickEnemyType(eng.elapsed);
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
 * Spawns a coordinated tactical formation around the player (encirclement ring or forward ambush)
 * to create distinct combat peaks that reward active Dash and Perfect Parry positioning.
 */
export function spawnWaveFormation(
  eng: EngineState,
  viewW: number,
  viewH: number,
  kind: "ring" | "ambush",
): void {
  const p = eng.player;
  if (!p) return;
  const ringR = Math.min(390, Math.max(255, Math.min(viewW, viewH) * 0.48));

  const adaptive = getAdaptiveMultipliers(eng);
  if (kind === "ring") {
    const baseCount = eng.isTouch ? 8 : 12;
    const count = Math.max(6, Math.min(eng.isTouch ? 12 : 16, Math.round(baseCount * (0.75 + adaptive.spawnMult * 0.28))));
    const fastType: keyof typeof ENEMY_TYPES =
      eng.elapsed < 45 ? "spider" : eng.elapsed < 95 ? "hellhound" : "werewolf";
    const rangedType: keyof typeof ENEMY_TYPES = eng.elapsed < 55 ? "cultist" : "banshee";
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count;
      const type = i % 4 === 0 ? rangedType : fastType;
      spawnEnemy(eng, viewW, viewH, type, {
        x: p.x + Math.cos(a) * ringR,
        y: p.y + Math.sin(a) * ringR,
      });
    }
    eng.bannerText = "CERCO DA HORDA!";
    eng.bannerTimer = 2.0;
  } else {
    const forwardAng = Math.atan2(p.facingY || 0, p.facingX || 1);
    const frontType: keyof typeof ENEMY_TYPES =
      eng.elapsed < 50 ? "skeleton" : eng.elapsed < 100 ? "knight" : "gargoyle";
    const flankType: keyof typeof ENEMY_TYPES =
      eng.elapsed < 45 ? "spider" : "hellhound";
    const rangedType: keyof typeof ENEMY_TYPES =
      eng.elapsed < 55 ? "cultist" : "banshee";

    // Front vanguard blocking the player's path
    for (let k = -1; k <= 1; k++) {
      const a = forwardAng + k * 0.32;
      spawnEnemy(eng, viewW, viewH, frontType, {
        x: p.x + Math.cos(a) * (ringR * 0.92),
        y: p.y + Math.sin(a) * (ringR * 0.92),
      });
    }
    // Two fast flankers closing from the sides
    for (const side of [-1.25, 1.25]) {
      const a = forwardAng + side;
      spawnEnemy(eng, viewW, viewH, flankType, {
        x: p.x + Math.cos(a) * (ringR * 0.88),
        y: p.y + Math.sin(a) * (ringR * 0.88),
      });
    }
    // Two ranged casters behind the vanguard
    for (const offset of [-0.5, 0.5]) {
      const a = forwardAng + offset;
      spawnEnemy(eng, viewW, viewH, rangedType, {
        x: p.x + Math.cos(a) * (ringR * 1.1),
        y: p.y + Math.sin(a) * (ringR * 1.1),
      });
    }
    eng.bannerText = "EMBOSCADA TÁTICA!";
    eng.bannerTimer = 2.0;
  }
}
