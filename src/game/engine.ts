import { gameAudio } from "./audio";
import {
  DIFFICULTIES,
  DifficultyId,
  ENEMY_TYPES,
  MapId,
  MAPS,
  PASSIVES,
  PassiveId,
  WEAPONS,
  WeaponId,
} from "./data";
import { Enemy, FloatingText, Particle, Pickup } from "./entities";
import {
  ChestReward,
  ChestRewardItem,
  EngineState,
  GameMode,
  TIMED_MODE_DURATION,
  UpgradeChoice,
} from "./types";
import { updateWeapons } from "./weapons";

export function getDifficultyDef(id: DifficultyId) {
  return DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];
}

export function getMapDef(id?: MapId) {
  return MAPS.find((m) => m.id === id) || MAPS[0];
}

export function createInitialEngineState(
  difficulty: DifficultyId = "normal",
  mode: GameMode = "timed",
  mapId: MapId = "graveyard",
): EngineState {
  return {
    state: "menu",
    difficulty,
    mode,
    mapId,
    worldDestroyed: false,
    player: null,
    enemies: [],
    projectiles: [],
    enemyProjectiles: [],
    telegraphs: [],
    pickups: [],
    particles: [],
    floatingTexts: [],
    visualEffects: [],
    elapsed: 0,
    spawnTimer: 0,
    nextBossTime: 60,
    bossCount: 0,
    screenShake: 0,
    orbAngle: 0,
    bannerText: "",
    bannerTimer: 0,
    keys: {},
    joyVec: { x: 0, y: 0, active: false },
    upgradeChoices: [],
    hudTick: 0,
    activeChallenge: null,
    challengeCooldown: 30,
    nextMiniBossTime: 35,
    rerollsLeft: 3,
    banishesLeft: 2,
    banishedIds: [],
    shrines: [],
  };
}

export function triggerDash(eng: EngineState, dirX?: number, dirY?: number): boolean {
  const p = eng.player;
  if (!p || eng.state !== "playing" || p.dashCooldown > 0) return false;
  let dx = dirX ?? p.facingX;
  let dy = dirY ?? p.facingY;
  const mag = Math.hypot(dx, dy);
  if (mag > 0.01) {
    dx /= mag;
    dy /= mag;
  } else {
    dx = p.facingX || 1;
    dy = p.facingY || 0;
  }
  p.dashDirX = dx;
  p.dashDirY = dy;
  p.dashTimer = 0.22;
  p.dashCooldown = 4.0;
  p.invulnTimer = Math.max(p.invulnTimer, 0.26);
  spawnParticles(eng, p.x, p.y, "#38bdf8", 12, 180);
  gameAudio.playShoot("axe");
  return true;
}

export function buildUpgradePool(
  eng: EngineState,
  unlockedWeapons: WeaponId[],
): UpgradeChoice[] {
  const p = eng.player;
  if (!p) return [];
  const pool: UpgradeChoice[] = [];
  const weaponCount = Object.keys(p.weapons).length;
  const passiveCount = Object.keys(p.passives).length;

  const banished = eng.banishedIds || [];
  for (const [id, def] of Object.entries(WEAPONS) as Array<
    [WeaponId, (typeof WEAPONS)[WeaponId]]
  >) {
    if (banished.includes(`weapon:${id}`)) continue;
    const owned = p.weapons[id];
    if (owned) {
      if (owned.level < def.maxLevel) {
        pool.push({
          kind: "weapon",
          id,
          nextLevel: owned.level + 1,
          isNew: false,
          name: def.name,
          icon: def.icon,
          desc: def.levelDesc[owned.level] || def.description,
        });
      } else if (
        !owned.evolved &&
        (p.passives[def.evolution.passive] || 0) > 0
      ) {
        pool.push({
          kind: "weapon",
          id,
          nextLevel: def.maxLevel,
          isNew: false,
          isEvolution: true,
          name: def.evolution.name,
          icon: def.evolution.icon,
          desc: def.evolution.description,
        });
      } else if (eng.mode === "infinite") {
        pool.push({
          kind: "weapon",
          id,
          nextLevel: owned.level + 1,
          isNew: false,
          name: owned.evolved ? def.evolution.name : def.name,
          icon: owned.evolved ? def.evolution.icon : def.icon,
          desc: "+18% de dano e -4% recarga (Escala Infinita).",
        });
      }
    } else if (weaponCount < 6 && unlockedWeapons.includes(id)) {
      pool.push({
        kind: "weapon",
        id,
        nextLevel: 1,
        isNew: true,
        name: def.name,
        icon: def.icon,
        desc: def.description,
      });
    }
  }

  for (const [id, def] of Object.entries(PASSIVES) as Array<
    [PassiveId, (typeof PASSIVES)[PassiveId]]
  >) {
    if (banished.includes(`passive:${id}`)) continue;
    const lvl = p.passives[id] || 0;
    if (lvl > 0) {
      if (lvl < def.maxLevel || eng.mode === "infinite") {
        pool.push({
          kind: "passive",
          id,
          nextLevel: lvl + 1,
          isNew: false,
          name: def.name,
          icon: def.icon,
          desc:
            lvl >= def.maxLevel
              ? `${def.description} (Nível Infinito)`
              : def.description,
        });
      }
    } else if (passiveCount < 6) {
      pool.push({
        kind: "passive",
        id,
        nextLevel: 1,
        isNew: true,
        name: def.name,
        icon: def.icon,
        desc: def.description,
      });
    }
  }

  return pool;
}

export function spawnParticles(
  eng: EngineState,
  x: number,
  y: number,
  color: string,
  count = 6,
  speed = 130,
): void {
  for (let i = 0; i < count; i++) {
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
    } else if (roll < 0.58) {
      eng.pickups.push(new Pickup(x, y, "xp_green", 5));
    } else if (roll < 0.78) {
      eng.pickups.push(new Pickup(x, y, "heal", 25));
    } else if (roll < 0.92) {
      eng.pickups.push(new Pickup(x, y, "xp_purple", 10));
    } else {
      eng.pickups.push(new Pickup(x, y, "magnet", 1));
    }
  }
}

export function spawnEnemy(
  eng: EngineState,
  viewW: number,
  viewH: number,
  forceType?: keyof typeof ENEMY_TYPES,
): Enemy {
  const p = eng.player!;
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.hypot(viewW, viewH) * 0.56 + 60;
  const x = p.x + Math.cos(angle) * dist;
  const y = p.y + Math.sin(angle) * dist;

  let typeKey = forceType;
  if (!typeKey) {
    const r = Math.random();
    if (eng.elapsed < 25) {
      typeKey = r < 0.62 ? "bat" : r < 0.85 ? "spider" : "skeleton";
    } else if (eng.elapsed < 60) {
      typeKey =
        r < 0.3
          ? "bat"
          : r < 0.55
            ? "spider"
            : r < 0.8
              ? "skeleton"
              : "cultist";
    } else if (eng.elapsed < 105) {
      typeKey =
        r < 0.16
          ? "spider"
          : r < 0.36
            ? "skeleton"
            : r < 0.56
              ? "cultist"
              : r < 0.8
                ? "zombie"
                : "wraith";
    } else if (eng.elapsed < 155) {
      typeKey =
        r < 0.14
          ? "skeleton"
          : r < 0.32
            ? "cultist"
            : r < 0.52
              ? "zombie"
              : r < 0.76
                ? "wraith"
                : "gargoyle";
    } else {
      typeKey =
        r < 0.12
          ? "cultist"
          : r < 0.3
            ? "zombie"
            : r < 0.52
              ? "wraith"
              : r < 0.78
                ? "gargoyle"
                : "demon";
    }
  }

  const diff = getDifficultyDef(eng.difficulty);
  const mapDef = getMapDef(eng.mapId);
  const infOvertime =
    eng.mode === "infinite" ? Math.max(0, eng.elapsed - 600) : 0;
  const hpMult = (1 + eng.elapsed / 95 + infOvertime / 65) * diff.enemyHpMult;
  const dmgMult =
    (1 + eng.elapsed / 180 + infOvertime / 130) * diff.enemyDmgMult * mapDef.enemyDmgMult;
  const infSpeedScale =
    eng.mode === "infinite"
      ? 1 + Math.min(0.65, Math.max(0, eng.elapsed - 300) / 900)
      : 1;
  const enemy = new Enemy(
    ENEMY_TYPES[typeKey],
    x,
    y,
    hpMult,
    dmgMult,
    diff.enemySpeedMult * mapDef.enemySpeedMult * infSpeedScale,
  );
  eng.enemies.push(enemy);
  return enemy;
}

export interface EngineCallbacks {
  unlockedWeapons: WeaponId[];
  onUnlock: (opts: {
    charId?: string;
    weaponId?: WeaponId;
    label: string;
  }) => void;
  onGameOver: (
    elapsed: number,
    kills: number,
    level: number,
    gold: number,
  ) => void;
  onLevelUp: (choices: UpgradeChoice[]) => void;
  onChestOpen: (reward: ChestReward) => void;
  onSyncHud: (activeBoss: Enemy | null) => void;
  onClearInputs: () => void;
  onDailyProgress?: (patch: {
    kills?: number;
    bosses?: number;
    gold?: number;
    elapsed?: number;
    level?: number;
  }) => void;
}

export function updateEngine(
  eng: EngineState,
  dt: number,
  viewW: number,
  viewH: number,
  cb: EngineCallbacks,
): void {
  if (eng.state !== "playing" || !eng.player) return;
  const p = eng.player;

  eng.elapsed += dt;
  if (eng.mode === "timed") {
    if (eng.elapsed >= 590 && eng.elapsed - dt < 590) {
      eng.bannerText = "⚠️ 10s PARA A DESTRUIÇÃO DO MUNDO!";
      eng.bannerTimer = 3.5;
      gameAudio.playBossWarning();
    }
    if (eng.elapsed >= TIMED_MODE_DURATION) {
      eng.elapsed = TIMED_MODE_DURATION;
      eng.worldDestroyed = true;
      eng.state = "gameover";
      eng.screenShake = 20;
      spawnParticles(eng, p.x, p.y, "#ef4444", 36, 320);
      gameAudio.playChest();
      cb.onClearInputs();
      cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
      return;
    }
  }
  if (eng.elapsed >= 60) {
    cb.onUnlock({
      charId: "vesper",
      weaponId: "dagger",
      label: "🥷 Vesper & 🗡️ Adaga Sombria",
    });
  }
  if (eng.screenShake > 0)
    eng.screenShake = Math.max(0, eng.screenShake - dt * 28);
  if (eng.bannerTimer > 0) eng.bannerTimer -= dt;

  let mx = 0;
  let my = 0;
  if (eng.keys["KeyW"] || eng.keys["ArrowUp"]) my -= 1;
  if (eng.keys["KeyS"] || eng.keys["ArrowDown"]) my += 1;
  if (eng.keys["KeyA"] || eng.keys["ArrowLeft"]) mx -= 1;
  if (eng.keys["KeyD"] || eng.keys["ArrowRight"]) mx += 1;
  if (eng.joyVec.active) {
    mx += eng.joyVec.x;
    my += eng.joyVec.y;
  }

  const mag = Math.hypot(mx, my);
  if (mag > 0.01) {
    mx /= mag;
    my /= mag;
    p.facingX = mx;
    p.facingY = my;
  }

  if (eng.keys["Space"] || eng.keys["ShiftLeft"] || eng.keys["ShiftRight"]) {
    triggerDash(eng, mag > 0.01 ? mx : p.facingX, mag > 0.01 ? my : p.facingY);
  }

  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.furyBuffTimer > 0) p.furyBuffTimer = Math.max(0, p.furyBuffTimer - dt);

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.x += p.dashDirX * p.speed * 2.85 * dt;
    p.y += p.dashDirY * p.speed * 2.85 * dt;
    p.walkAnim += dt * 2;
    if (eng.particles.length < 130) {
      spawnParticles(eng, p.x, p.y, "#7dd3fc", 1, 50);
    }
  } else if (mag > 0.01) {
    p.x += mx * p.speed * dt;
    p.y += my * p.speed * dt;
    p.walkAnim += dt;
  }

  // Interactive shrines
  eng.shrines = eng.shrines || [];
  if (eng.shrines.length < 2 && eng.elapsed >= 12) {
    const tooClose = eng.shrines.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 350);
    if (!tooClose && Math.random() < dt * 0.14) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 320 + Math.random() * 260;
      const kinds: Array<"fury" | "heal" | "gold"> = ["fury", "heal", "gold"];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      eng.shrines.push({
        id: `shrine_${Math.floor(eng.elapsed * 10)}_${Math.random().toString(36).slice(2, 6)}`,
        kind,
        x: p.x + Math.cos(ang) * dist,
        y: p.y + Math.sin(ang) * dist,
        radius: 52,
        progress: 0,
        duration: 2.5,
      });
    }
  }

  for (let i = eng.shrines.length - 1; i >= 0; i--) {
    const sh = eng.shrines[i];
    const d = Math.hypot(p.x - sh.x, p.y - sh.y);
    if (d > 1400) {
      eng.shrines.splice(i, 1);
      continue;
    }
    if (d <= sh.radius + p.radius * 0.5) {
      sh.progress += dt;
      if (sh.progress >= sh.duration) {
        eng.shrines.splice(i, 1);
        gameAudio.playChest();
        if (sh.kind === "fury") {
          p.furyBuffTimer = 20;
          spawnParticles(eng, sh.x, sh.y, "#f97316", 20, 210);
          eng.bannerText = "🔥 ALTAR DA FÚRIA: +40% Dano por 20s!";
          eng.bannerTimer = 2.6;
        } else if (sh.kind === "heal") {
          const healAmt = Math.round(p.maxHp * 0.6);
          p.hp = Math.min(p.maxHp, p.hp + healAmt);
          spawnParticles(eng, sh.x, sh.y, "#4ade80", 20, 210);
          eng.bannerText = `💚 FONTE SAGRADA: +${healAmt} HP!`;
          eng.bannerTimer = 2.4;
        } else {
          p.gold += 50;
          cb.onDailyProgress?.({ gold: 50 });
          spawnParticles(eng, sh.x, sh.y, "#fbbf24", 20, 210);
          eng.bannerText = "🪙 OBELISCO DOURADO: +50 Ouro!";
          eng.bannerTimer = 2.4;
        }
      }
    } else if (sh.progress > 0) {
      sh.progress = Math.max(0, sh.progress - dt * 0.6);
    }
  }

  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  if (p.regenPerSec > 0 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + p.regenPerSec * dt);
  }

  const diff = getDifficultyDef(eng.difficulty);
  eng.spawnTimer -= dt;
  const maxEnemies = Math.min(180, 26 + Math.floor(eng.elapsed * 0.85));
  const spawnInterval = Math.max(
    0.12,
    (0.95 - eng.elapsed * 0.0045) / diff.spawnRateMult,
  );
  if (eng.spawnTimer <= 0 && eng.enemies.length < maxEnemies) {
    eng.spawnTimer = spawnInterval;
    const batch = eng.elapsed > 90 ? 3 : eng.elapsed > 40 ? 2 : 1;
    for (let i = 0; i < batch; i++) spawnEnemy(eng, viewW, viewH);
  }

  if (eng.pickups.length < 160 && Math.random() < dt * 0.3) {
    spawnScatteredItems(eng, 1, 460, 840);
  }

  const hasBossAlive = eng.enemies.some((e) => e.isBoss && e.hp > 0);
  if (!hasBossAlive && eng.elapsed >= eng.nextBossTime) {
    eng.nextBossTime = Number.POSITIVE_INFINITY;
    eng.bossCount++;
    const bossOrder: Array<keyof typeof ENEMY_TYPES> = [
      "boss_vampire",
      "boss_necromancer",
      "boss_golem",
      "boss_dragon",
    ];
    const bossType = bossOrder[(eng.bossCount - 1) % bossOrder.length];
    const boss = spawnEnemy(eng, viewW, viewH, bossType);
    gameAudio.playBossWarning();
    eng.screenShake = 10;
    eng.bannerText = `⚠️ ${boss.type.name} CHEGOU!`;
    eng.bannerTimer = 3.2;
  } else if (eng.elapsed >= (eng.nextMiniBossTime ?? 35)) {
    eng.nextMiniBossTime = eng.elapsed + 35;
    const pool =
      eng.elapsed < 120
        ? ["skeleton", "cultist"]
        : ["cultist", "wraith", "gargoyle", "demon"];
    const mbType = pool[
      Math.floor(Math.random() * pool.length)
    ] as keyof typeof ENEMY_TYPES;
    const mb = spawnEnemy(eng, viewW, viewH, mbType);
    mb.isMiniBoss = true;
    mb.maxHp = Math.round(mb.maxHp * 4.5);
    mb.hp = mb.maxHp;
    mb.damage = Math.round(mb.damage * 1.35);
    mb.radius = Math.round(mb.radius * 1.32);
    mb.xp *= 4;
    eng.bannerText = `⚔️ MINICHEFE: ${mb.type.name}`;
    eng.bannerTimer = 2.6;
  }

  const damageEnemy = (
    enemy: Enemy,
    rawDamage: number,
    weaponId: WeaponId,
    knockDirX = 0,
    knockDirY = 0,
    knockForce = 90,
  ) => {
    const isCrit = Math.random() < p.critChance;
    const critMult = isCrit ? 1.85 : 1;
    const dmg = Math.max(1, Math.round(rawDamage * p.damageMult * critMult));
    enemy.hp -= dmg;
    enemy.hitFlash = 0.09;
    if (!enemy.isBoss) {
      enemy.knockX += knockDirX * knockForce;
      enemy.knockY += knockDirY * knockForce;
    }
    if (p.weapons[weaponId]) {
      p.weapons[weaponId]!.damageDealt += dmg;
    }
    if (eng.floatingTexts.length < 40) {
      eng.floatingTexts.push(
        new FloatingText(
          enemy.x + (Math.random() - 0.5) * 14,
          enemy.y - enemy.radius - 4,
          isCrit ? `${dmg}!` : String(dmg),
          isCrit ? "#fde047" : dmg >= 45 ? "#fbbf24" : "#ffffff",
          isCrit ? 17 : dmg >= 45 ? 16 : 13,
        ),
      );
    }
    gameAudio.playHit();

    if (enemy.hp <= 0) {
      p.kills++;
      if (eng.activeChallenge?.kind === "kills") {
        eng.activeChallenge.progress += 1;
      }
      cb.onDailyProgress?.({ kills: 1, bosses: enemy.isBoss ? 1 : 0 });
      if (p.kills === 100) {
        cb.onUnlock({ weaponId: "fireball", label: "🔥 Lança Infernal" });
      }
      if (eng.particles.length < 120) {
        spawnParticles(
          eng,
          enemy.x,
          enemy.y,
          enemy.type.color,
          enemy.isBoss ? 18 : 5,
          enemy.isBoss ? 220 : 120,
        );
      }
      if (enemy.isBoss) {
        cb.onUnlock({ charId: "ignis", label: "🌋 Ignis, o Piromante" });
        eng.nextBossTime = eng.elapsed + 45;
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "chest", 1));
        eng.screenShake = 12;
        eng.bannerText = "CHEFE DERROTADO! PEGUE O BAÚ!";
        eng.bannerTimer = 2.5;
      } else if (enemy.isMiniBoss) {
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "chest", 1));
        spawnParticles(eng, enemy.x, enemy.y, "#fbbf24", 14, 180);
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - 16, "BAÚ!", "#fbbf24", 16),
        );
      } else {
        const roll = Math.random();
        if (roll < 0.012)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "heal", 30));
        else if (roll < 0.018)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "magnet", 1));
        else if (roll < 0.022)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "nuke", 1));
        else if (roll < 0.052)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "gold", 5));
        else if (eng.pickups.length < 200) {
          const xpKind =
            enemy.xp >= 8
              ? "xp_purple"
              : enemy.xp >= 3
                ? "xp_green"
                : "xp_blue";
          eng.pickups.push(new Pickup(enemy.x, enemy.y, xpKind, enemy.xp));
        } else {
          const existing = eng.pickups.find((pk) => pk.kind.startsWith("xp_"));
          if (existing) existing.value += enemy.xp;
        }
      }
    }
  };

  updateWeapons(eng, dt, damageEnemy, (x, y, color, count, speed) =>
    spawnParticles(eng, x, y, color, count, speed),
  );

  for (let i = eng.projectiles.length - 1; i >= 0; i--) {
    const proj = eng.projectiles[i];
    proj.update(dt);
    if (proj.life <= 0) {
      eng.projectiles.splice(i, 1);
      continue;
    }
    for (const e of eng.enemies) {
      if (e.hp <= 0 || proj.hitSet.has(e)) continue;
      const dx = e.x - proj.x;
      const dy = e.y - proj.y;
      const r = e.radius + proj.radius;
      if (dx * dx + dy * dy <= r * r) {
        proj.hitSet.add(e);
        const len = Math.hypot(proj.vx, proj.vy) || 1;
        if (proj.aoeRadius > 0) {
          const r2 = proj.aoeRadius * proj.aoeRadius;
          eng.visualEffects.push({
            kind: "explosion",
            x: proj.x,
            y: proj.y,
            radius: proj.aoeRadius,
            life: 0.25,
            maxLife: 0.25,
          });
          if (eng.particles.length < 120) {
            spawnParticles(eng, proj.x, proj.y, "#fb923c", 10, 190);
          }
          for (const other of eng.enemies) {
            if (other.hp <= 0) continue;
            const odx = other.x - proj.x;
            const ody = other.y - proj.y;
            if (odx * odx + ody * ody <= r2) {
              const olen = Math.hypot(odx, ody) || 1;
              if (proj.weaponId === "frost" || proj.weaponId === "poison")
                other.slowTimer = Math.max(other.slowTimer, 1.5);
              damageEnemy(
                other,
                proj.damage,
                proj.weaponId,
                odx / olen,
                ody / olen,
                100,
              );
            }
          }
        } else {
          if (proj.weaponId === "frost")
            e.slowTimer = Math.max(e.slowTimer, 1.5);
          damageEnemy(
            e,
            proj.damage,
            proj.weaponId,
            proj.vx / len,
            proj.vy / len,
            80,
          );
        }
        proj.pierce--;
        if (proj.pierce <= 0) {
          eng.projectiles.splice(i, 1);
          break;
        }
      }
    }
  }

  let activeBoss: Enemy | null = null;
  for (let i = 0; i < eng.enemies.length; i++) {
    const e = eng.enemies[i];
    if (e.hp <= 0) continue;
    if (e.isBoss) activeBoss = e;

    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (e.orbHitCooldown > 0) e.orbHitCooldown -= dt;

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 1) e.facingX = dx >= 0 ? 1 : -1;

    const spd = e.speed * (e.slowTimer > 0 ? 0.55 : 1);
    e.x += ((dx / dist) * spd + e.knockX) * dt;
    e.y += ((dy / dist) * spd + e.knockY) * dt;
    e.knockX *= 0.82;
    e.knockY *= 0.82;

    for (let j = i + 1; j < Math.min(eng.enemies.length, i + 14); j++) {
      const o = eng.enemies[j];
      if (o.hp <= 0) continue;
      const sdx = e.x - o.x;
      const sdy = e.y - o.y;
      const minDist = e.radius + o.radius;
      const d2 = sdx * sdx + sdy * sdy;
      if (d2 > 0 && d2 < minDist * minDist) {
        const d = Math.sqrt(d2);
        const push = (minDist - d) * 0.45;
        const nx = sdx / d;
        const ny = sdy / d;
        e.x += nx * push;
        e.y += ny * push;
        o.x -= nx * push;
        o.y -= ny * push;
      }
    }

    if (e.isBoss || e.isMiniBoss) {
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 560) {
        e.attackCooldown = e.isBoss ? 5.2 : 7.5;
        if (e.isBoss && Math.random() < 0.5) {
          eng.enemyProjectiles = eng.enemyProjectiles || [];
          const baseAngle = Math.atan2(p.y - e.y, p.x - e.x);
          const count = 6;
          for (let k = 0; k < count; k++) {
            const ang = baseAngle + ((k - (count - 1) / 2) * Math.PI) / 5;
            eng.enemyProjectiles.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * 210,
              vy: Math.sin(ang) * 210,
              radius: 8,
              damage: Math.round(e.damage * 0.85),
              life: 3.2,
              color: "#f43f5e",
            });
          }
        } else {
          eng.telegraphs = eng.telegraphs || [];
          eng.telegraphs.push({
            x: p.x,
            y: p.y,
            radius: e.isBoss ? 86 : 64,
            timeLeft: 1.15,
            maxTime: 1.15,
            damage: Math.round(e.damage * 1.15),
          });
        }
      }
    }

    if (dist <= p.radius + e.radius - 3) {
      if (!eng.godMode && p.takeDamage(e.damage)) {
        gameAudio.playPlayerHurt();
        eng.screenShake = 8;
        if (eng.particles.length < 120) {
          spawnParticles(eng, p.x, p.y, "#ef4444", 8, 150);
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 22, `-${e.damage}`, "#f43f5e", 16),
        );
        if (eng.activeChallenge?.kind === "no_hit") {
          eng.activeChallenge = null;
          eng.challengeCooldown = 28;
          eng.bannerText = "❌ DESAFIO INTOCÁVEL FALHOU!";
          eng.bannerTimer = 2.0;
        }
        if (p.hp <= 0) {
          eng.state = "gameover";
          gameAudio.playGameOver();
          cb.onClearInputs();
          cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
          return;
        }
      }
    }
  }

  gameAudio.setBossMusic(Boolean(activeBoss));

  const telegraphs = eng.telegraphs || [];
  for (let i = telegraphs.length - 1; i >= 0; i--) {
    const t = telegraphs[i];
    t.timeLeft -= dt;
    if (t.timeLeft <= 0) {
      telegraphs.splice(i, 1);
      eng.visualEffects.push({
        kind: "explosion",
        x: t.x,
        y: t.y,
        radius: t.radius,
        life: 0.35,
        maxLife: 0.35,
      });
      spawnParticles(eng, t.x, t.y, "#f43f5e", 12, 190);
      const d = Math.hypot(p.x - t.x, p.y - t.y);
      if (d <= t.radius + p.radius * 0.7 && !eng.godMode && p.takeDamage(t.damage)) {
        gameAudio.playPlayerHurt();
        eng.screenShake = 9;
        eng.floatingTexts.push(new FloatingText(p.x, p.y - 22, `-${t.damage}`, "#f43f5e", 16));
        if (eng.activeChallenge?.kind === "no_hit") {
          eng.activeChallenge = null;
          eng.challengeCooldown = 28;
          eng.bannerText = "❌ DESAFIO INTOCÁVEL FALHOU!";
          eng.bannerTimer = 2.0;
        }
        if (p.hp <= 0) {
          eng.state = "gameover";
          gameAudio.playGameOver();
          cb.onClearInputs();
          cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
          return;
        }
      }
    }
  }

  const enemyProjs = eng.enemyProjectiles || [];
  for (let i = enemyProjs.length - 1; i >= 0; i--) {
    const ep = enemyProjs[i];
    ep.x += ep.vx * dt;
    ep.y += ep.vy * dt;
    ep.life -= dt;
    if (ep.life <= 0) {
      enemyProjs.splice(i, 1);
      continue;
    }
    const d = Math.hypot(p.x - ep.x, p.y - ep.y);
    if (d <= p.radius + ep.radius) {
      enemyProjs.splice(i, 1);
      if (!eng.godMode && p.takeDamage(ep.damage)) {
        gameAudio.playPlayerHurt();
        eng.screenShake = 7;
        eng.floatingTexts.push(new FloatingText(p.x, p.y - 22, `-${ep.damage}`, "#f43f5e", 16));
        if (eng.activeChallenge?.kind === "no_hit") {
          eng.activeChallenge = null;
          eng.challengeCooldown = 28;
          eng.bannerText = "❌ DESAFIO INTOCÁVEL FALHOU!";
          eng.bannerTimer = 2.0;
        }
        if (p.hp <= 0) {
          eng.state = "gameover";
          gameAudio.playGameOver();
          cb.onClearInputs();
          cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
          return;
        }
      }
    }
  }

  eng.enemies = eng.enemies.filter((e) => e.hp > 0);

  const pRadius = p.pickupRadius;
  let leveledUp = false;
  for (let i = eng.pickups.length - 1; i >= 0; i--) {
    const pk = eng.pickups[i];
    const dx = p.x - pk.x;
    const dy = p.y - pk.y;
    const dist = Math.hypot(dx, dy);

    if (pk.kind !== "chest" && dist <= pRadius) pk.magnetized = true;
    if (pk.magnetized && dist > 1) {
      pk.x += (dx / dist) * 480 * dt;
      pk.y += (dy / dist) * 480 * dt;
    }

    if (dist <= p.radius + 14) {
      eng.pickups.splice(i, 1);
      const mapDef = getMapDef(eng.mapId);
      if (pk.kind.startsWith("xp_")) {
        gameAudio.playGem();
        if (p.gainXp(Math.max(1, Math.round(pk.value * mapDef.xpMult)))) leveledUp = true;
      } else if (pk.kind === "heal") {
        p.hp = Math.min(p.maxHp, p.hp + pk.value);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 24, `+${pk.value} HP`, "#4ade80", 15),
        );
        gameAudio.playGem();
      } else if (pk.kind === "gold") {
        const gained = Math.max(1, Math.round(pk.value * diff.goldMult * p.goldBonusMult * mapDef.goldMult));
        p.gold += gained;
        if (eng.activeChallenge?.kind === "gold") {
          eng.activeChallenge.progress += gained;
        }
        cb.onDailyProgress?.({ gold: gained });
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 24, `+${gained} 🪙`, "#fbbf24", 14),
        );
        gameAudio.playGem();
      } else if (pk.kind === "magnet") {
        for (const other of eng.pickups) {
          if (other.kind.startsWith("xp_") || other.kind === "gold")
            other.magnetized = true;
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 26, "ÍMÃ GLOBAL!", "#38bdf8", 15),
        );
        gameAudio.playLevelUp();
      } else if (pk.kind === "nuke") {
        gameAudio.playChest();
        eng.screenShake = 14;
        eng.visualEffects.push({
          kind: "explosion",
          x: p.x,
          y: p.y,
          radius: 360,
          evolved: true,
          life: 0.4,
          maxLife: 0.4,
        });
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d <= 650) {
            damageEnemy(e, e.isBoss ? 220 : 9999, "lightning", 0, 0, 200);
          }
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "💥 ROSÁRIO ASTRAL!", "#fde047", 17),
        );
      } else if (pk.kind === "chest") {
        gameAudio.playChest();
        spawnParticles(eng, p.x, p.y, "#fbbf24", 24, 240);

        const chestRoll = Math.random();
        const tier: 1 | 3 | 5 = chestRoll < 0.1 ? 5 : chestRoll < 0.35 ? 3 : 1;
        const goldMultTier = tier === 5 ? 3 : tier === 3 ? 2 : 1;
        const goldBonus = Math.max(
          50,
          Math.round(50 * goldMultTier * diff.goldMult),
        );
        const healBonus = 40;

        const pool = buildUpgradePool(eng, cb.unlockedWeapons);
        const evolutions = pool.filter((c) => c.isEvolution);
        const normals = pool
          .filter((c) => !c.isEvolution)
          .sort(() => Math.random() - 0.5);
        const ordered = [...evolutions, ...normals].slice(0, tier);

        const items: ChestRewardItem[] = ordered.map((c) => ({
          title: c.isEvolution ? c.name : `${c.name} (Nv ${c.nextLevel})`,
          subtitle: c.isEvolution ? `Evolução desbloqueada! ${c.desc}` : c.desc,
          icon: c.icon,
          isEvolution: !!c.isEvolution,
          kind: c.kind,
          itemId: c.id,
        }));

        const lead = items[0];
        const hasEvo = items.some((it) => it.isEvolution);
        const reward: ChestReward =
          items.length > 0
            ? {
                tier,
                title:
                  items.length > 1
                    ? `Baú com ${items.length} Power-Ups!`
                    : lead.title,
                subtitle:
                  items.length > 1
                    ? "Você recebeu múltiplas melhorias de uma só vez:"
                    : lead.subtitle,
                icon: tier === 5 ? "👑" : tier === 3 ? "💎" : lead.icon,
                isEvolution: hasEvo,
                gold: goldBonus,
                heal: healBonus,
                items,
              }
            : {
                tier: 1,
                title: "Tesouro da Madrugada",
                subtitle: "Todas as armas e passivos já estão no nível máximo!",
                icon: "👑",
                isEvolution: false,
                gold: goldBonus,
                heal: healBonus,
                items: [],
              };

        eng.state = "chest";
        cb.onClearInputs();
        cb.onSyncHud(activeBoss);
        cb.onChestOpen(reward);
        return;
      }
    }
  }

  for (let i = eng.particles.length - 1; i >= 0; i--) {
    eng.particles[i].update(dt);
    if (eng.particles[i].life <= 0) eng.particles.splice(i, 1);
  }
  for (let i = eng.floatingTexts.length - 1; i >= 0; i--) {
    eng.floatingTexts[i].update(dt);
    if (eng.floatingTexts[i].life <= 0) eng.floatingTexts.splice(i, 1);
  }
  for (let i = eng.visualEffects.length - 1; i >= 0; i--) {
    eng.visualEffects[i].life -= dt;
    if (eng.visualEffects[i].life <= 0) eng.visualEffects.splice(i, 1);
  }

  if (!eng.activeChallenge) {
    eng.challengeCooldown = (eng.challengeCooldown ?? 30) - dt;
    if (eng.challengeCooldown <= 0) {
      const templates = [
        {
          id: "kills",
          title: "Ceifa Relâmpago",
          icon: "💀",
          kind: "kills" as const,
          target: 25 + Math.floor(eng.elapsed / 45) * 5,
          duration: 35,
          rewardGold: 45,
          rewardXp: 60,
        },
        {
          id: "gold",
          title: "Caça ao Tesouro",
          icon: "🪙",
          kind: "gold" as const,
          target: 20 + Math.floor(eng.elapsed / 60) * 10,
          duration: 40,
          rewardGold: 55,
          rewardXp: 50,
        },
        {
          id: "no_hit",
          title: "Intocável",
          icon: "🛡️",
          kind: "no_hit" as const,
          target: 20,
          duration: 20,
          rewardGold: 60,
          rewardXp: 70,
        },
        {
          id: "survive",
          title: "Fôlego de Ferro",
          icon: "⏱️",
          kind: "survive" as const,
          target: 25,
          duration: 25,
          rewardGold: 40,
          rewardXp: 55,
        },
      ];
      const pick = templates[Math.floor(Math.random() * templates.length)];
      eng.activeChallenge = {
        ...pick,
        progress: 0,
        timeLeft: pick.duration,
      };
      spawnParticles(eng, p.x, p.y, "#fbbf24", 18, 210);
      eng.visualEffects.push({
        kind: "explosion",
        x: p.x,
        y: p.y,
        radius: 115,
        evolved: true,
        life: 0.45,
        maxLife: 0.45,
      });
      gameAudio.playLevelUp();
      eng.bannerText = `🎯 MISSÃO: ${pick.title}!`;
      eng.bannerTimer = 3.2;
    }
  } else {
    const ch = eng.activeChallenge;
    ch.timeLeft -= dt;
    if (ch.kind === "survive" || ch.kind === "no_hit") {
      ch.progress = Math.min(ch.target, ch.progress + dt);
    }
    if (ch.progress >= ch.target) {
      p.gold += ch.rewardGold;
      if (p.gainXp(ch.rewardXp)) leveledUp = true;
      cb.onDailyProgress?.({ gold: ch.rewardGold });
      spawnParticles(eng, p.x, p.y, "#fbbf24", 20, 210);
      eng.floatingTexts.push(
        new FloatingText(
          p.x,
          p.y - 34,
          `+${ch.rewardGold}🪙 +${ch.rewardXp}XP`,
          "#fde047",
          16,
        ),
      );
      gameAudio.playLevelUp();
      eng.bannerText = `✅ DESAFIO CONCLUÍDO: ${ch.title}!`;
      eng.bannerTimer = 2.6;
      eng.activeChallenge = null;
      eng.challengeCooldown = 35;
    } else if (ch.timeLeft <= 0) {
      eng.bannerText = `❌ DESAFIO EXPIRADO: ${ch.title}`;
      eng.bannerTimer = 2.0;
      eng.activeChallenge = null;
      eng.challengeCooldown = 30;
    }
  }

  eng.hudTick += dt;
  if (eng.hudTick >= 0.08 || leveledUp) {
    eng.hudTick = 0;
    cb.onDailyProgress?.({ elapsed: Math.floor(eng.elapsed), level: p.level });
    cb.onSyncHud(activeBoss);
  }

  if (leveledUp) {
    const pool = buildUpgradePool(eng, cb.unlockedWeapons);
    if (pool.length === 0) {
      p.hp = Math.min(p.maxHp, p.hp + 30);
      p.gold += 25;
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 26, "+30 HP & +25 Ouro!", "#fbbf24", 15),
      );
    } else {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const choices = pool.slice(0, 3);
      eng.upgradeChoices = choices;
      gameAudio.playLevelUp();
      cb.onClearInputs();
      eng.state = "levelup";
      cb.onLevelUp(choices);
    }
  }
}
