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
  if (eng.particles.length >= 220) return;
  const actualCount = eng.settings?.reducedParticles
    ? Math.max(1, Math.ceil(count / 3))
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
    if (roll < 0.32) {
      eng.pickups.push(new Pickup(x, y, "gold", 8));
    } else if (roll < 0.54) {
      eng.pickups.push(new Pickup(x, y, "xp_green", 5));
    } else if (roll < 0.72 && !(eng.curses || []).includes("no_heal")) {
      eng.pickups.push(new Pickup(x, y, "heal", 25));
    } else if (roll < 0.86) {
      eng.pickups.push(new Pickup(x, y, "xp_purple", 10));
    } else if (roll < 0.92) {
      eng.pickups.push(new Pickup(x, y, "magnet", 1));
    } else if (roll < 0.96) {
      eng.pickups.push(new Pickup(x, y, "shield_orb", 1));
    } else {
      eng.pickups.push(new Pickup(x, y, "overdrive_orb", 1));
    }
  }
}

function pickEnemyType(elapsed: number): keyof typeof ENEMY_TYPES {
  const r = Math.random();
  if (elapsed < 18) {
    return r < 0.56 ? "bat" : r < 0.82 ? "spider" : "skeleton";
  }
  if (elapsed < 45) {
    return r < 0.25 ? "bat" : r < 0.5 ? "spider" : r < 0.76 ? "skeleton" : "cultist";
  }
  if (elapsed < 85) {
    if (r < 0.14) return "spider";
    if (r < 0.28) return "skeleton";
    if (r < 0.42) return "cultist";
    if (r < 0.56) return "zombie";
    if (r < 0.7) return "wraith";
    if (r < 0.8) return "hellhound";
    if (r < 0.9) return "banshee";
    return "bomber";
  }
  if (elapsed < 130) {
    if (r < 0.08) return "skeleton";
    if (r < 0.2) return "cultist";
    if (r < 0.32) return "zombie";
    if (r < 0.44) return "wraith";
    if (r < 0.56) return "werewolf";
    if (r < 0.66) return "hellhound";
    if (r < 0.76) return "banshee";
    if (r < 0.86) return "leech";
    if (r < 0.94) return "knight";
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
): Enemy {
  const p = eng.player!;
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.min(580, Math.hypot(viewW, viewH) * 0.52 + 36);
  const x = p.x + Math.cos(angle) * dist;
  const y = p.y + Math.sin(angle) * dist;

  const typeKey = forceType ?? pickEnemyType(eng.elapsed);
  const diff = getDifficultyDef(eng.difficulty);
  const mapDef = getMapDef(eng.mapId);
  const infOvertime =
    eng.mode === "infinite" ? Math.max(0, eng.elapsed - 480) : 0;
  const lateRamp = Math.max(0, eng.elapsed - 80) / 42;
  const modeHpMult =
    eng.mode === "boss_rush" ? 1.2 : eng.mode === "hyper" ? 1.15 : 1;
  const modeDmgMult =
    eng.mode === "boss_rush" || eng.mode === "hyper" ? 1.15 : 1;
  const curses = eng.curses || [];
  const curseHpMult = curses.includes("titan_foes") ? 1.35 : 1;
  const curseDmgMult = curses.includes("blood_tithe") ? 1.3 : 1;
  const curseSpdMult = curses.includes("swift_night") ? 1.22 : 1;
  const hpMult =
    (1 + eng.elapsed / 42 + lateRamp * 1.45 + infOvertime / 30) *
    diff.enemyHpMult *
    modeHpMult *
    curseHpMult;
  const dmgMult =
    (1 + eng.elapsed / 85 + infOvertime / 58) *
    diff.enemyDmgMult *
    mapDef.enemyDmgMult *
    modeDmgMult *
    curseDmgMult;
  const globalTimeSpd = 1 + Math.min(0.42, eng.elapsed / 650);
  const infSpeedScale =
    eng.mode === "infinite"
      ? 1 + Math.min(0.55, Math.max(0, eng.elapsed - 240) / 720)
      : 1;
  const dailyEnemySpd = (eng.dailyMutators ?? []).includes("turbo_speed") ? 1.18 : 1;
  const enemy = new Enemy(
    ENEMY_TYPES[typeKey],
    x,
    y,
    hpMult,
    dmgMult,
    diff.enemySpeedMult * mapDef.enemySpeedMult * globalTimeSpd * infSpeedScale * dailyEnemySpd * curseSpdMult,
  );
  eng.enemies.push(enemy);
  return enemy;
}
