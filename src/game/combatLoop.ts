import { Enemy, FloatingText, Player, Projectile } from "./entities";
import { applyPlayerHazardDamage, HazardCallbacks } from "./engineHelpers";
import { enemyGrid } from "./spatialGrid";
import { spawnParticles } from "./spawner";
import { EngineState } from "./types";
import { DamageEnemyFn } from "./weapons";

const queryScratch: Enemy[] = [];
const aoeScratch: Enemy[] = [];

export function updateProjectiles(
  eng: EngineState,
  dt: number,
  damageEnemy: DamageEnemyFn,
  viewW = 1280,
  viewH = 720,
): void {
  const p = eng.player;
  const maxRangeX = Math.min(460, viewW * 0.52 + 24);
  const maxRangeY = Math.min(400, viewH * 0.52 + 24);
  enemyGrid.build(eng.enemies);

  for (let i = eng.projectiles.length - 1; i >= 0; i--) {
    const proj = eng.projectiles[i];
    if (proj.homing && eng.enemies.length > 0 && p) {
      let nearest: Enemy | null = null;
      let bestD = Infinity;
      const nearby = enemyGrid.queryRadius(proj.x, proj.y, 280, queryScratch);
      for (let k = 0; k < nearby.length; k++) {
        const e = nearby[k];
        if (e.hp <= 0 || proj.hitSet.has(e)) continue;
        if (Math.abs(e.x - p.x) > maxRangeX || Math.abs(e.y - p.y) > maxRangeY) continue;
        const dx = e.x - proj.x;
        const dy = e.y - proj.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD) {
          bestD = d2;
          nearest = e;
        }
      }
      if (nearest) {
        const curSpd = Math.hypot(proj.vx, proj.vy) || 400;
        const desiredAng = Math.atan2(nearest.y - proj.y, nearest.x - proj.x);
        const curAng = Math.atan2(proj.vy, proj.vx);
        let diffAng = desiredAng - curAng;
        while (diffAng > Math.PI) diffAng -= Math.PI * 2;
        while (diffAng < -Math.PI) diffAng += Math.PI * 2;
        const newAng = curAng + Math.max(-7 * dt, Math.min(7 * dt, diffAng));
        proj.vx = Math.cos(newAng) * curSpd;
        proj.vy = Math.sin(newAng) * curSpd;
      }
    }
    proj.update(dt);
    // Gravitational pull for Void Orb / Blood Saw / Abyssal Storm
    if (proj.gravityPull > 0 && eng.enemies.length > 0) {
      const pullR = proj.gravityPull;
      const pullList = enemyGrid.queryRadius(proj.x, proj.y, pullR, aoeScratch);
      for (let gIdx = 0; gIdx < pullList.length; gIdx++) {
        const ge = pullList[gIdx];
        if (ge.hp <= 0 || ge.isBoss) continue;
        const gdx = proj.x - ge.x;
        const gdy = proj.y - ge.y;
        const gd = Math.hypot(gdx, gdy);
        if (gd > 10 && gd <= pullR) {
          const strength = (1 - gd / pullR) * 195 * dt;
          ge.x += (gdx / gd) * strength;
          ge.y += (gdy / gd) * strength;
        }
      }
    }

    // Screen-edge bouncing for Sawblade / Blood Saw
    if (proj.screenBounce && p) {
      const boundX = Math.max(200, viewW * 0.48);
      const boundY = Math.max(150, viewH * 0.47);
      let bounced = false;
      if (proj.x < p.x - boundX && proj.vx < 0) {
        proj.x = p.x - boundX;
        proj.vx = -proj.vx;
        bounced = true;
      } else if (proj.x > p.x + boundX && proj.vx > 0) {
        proj.x = p.x + boundX;
        proj.vx = -proj.vx;
        bounced = true;
      }
      if (proj.y < p.y - boundY && proj.vy < 0) {
        proj.y = p.y - boundY;
        proj.vy = -proj.vy;
        bounced = true;
      } else if (proj.y > p.y + boundY && proj.vy > 0) {
        proj.y = p.y + boundY;
        proj.vy = -proj.vy;
        bounced = true;
      }
      if (bounced) {
        proj.hitSet.clear();
        proj.pierce = Math.max(proj.pierce, 25);
        if (eng.particles.length < 140) {
          spawnParticles(eng, proj.x, proj.y, proj.color, 5, 140);
        }
      }
    }

    const outOfRange =
      !proj.screenBounce &&
      p &&
      (Math.abs(proj.x - p.x) > maxRangeX || Math.abs(proj.y - p.y) > maxRangeY);
    if (proj.life <= 0 || outOfRange) {
      if (proj.life <= 0 && !outOfRange && proj.weaponId === "inferno_mortar" && proj.aoeRadius > 0) {
        const r2 = proj.aoeRadius * proj.aoeRadius;
        eng.visualEffects.push({
          kind: "explosion",
          x: proj.x,
          y: proj.y,
          radius: proj.aoeRadius,
          style: "fire",
          evolved: proj.evolved,
          life: 0.3,
          maxLife: 0.3,
        });
        if (eng.particles.length < 150) {
          spawnParticles(eng, proj.x, proj.y, proj.evolved ? "#f43f5e" : "#f97316", 12, 210);
        }
        eng.screenShake = Math.max(eng.screenShake, proj.evolved ? 5 : 2.5);
        const landTargets = enemyGrid.queryRadius(proj.x, proj.y, proj.aoeRadius + 40, aoeScratch);
        for (let aIdx = 0; aIdx < landTargets.length; aIdx++) {
          const other = landTargets[aIdx];
          if (other.hp <= 0) continue;
          const odx = other.x - proj.x;
          const ody = other.y - proj.y;
          if (odx * odx + ody * ody <= r2) {
            const olen = Math.hypot(odx, ody) || 1;
            other.burnTimer = Math.max(other.burnTimer, proj.evolved ? 4.5 : 3.2);
            damageEnemy(other, proj.damage, "inferno_mortar", odx / olen, ody / olen, 130);
          }
        }
        if (proj.splitOnHit && !proj.splitDone && eng.projectiles.length < 130) {
          proj.splitDone = true;
          const emberCount = proj.splitCount || 4;
          const emberColors = ["#fde047", "#f97316", "#ef4444", "#fb923c"];
          for (let s = 0; s < emberCount; s++) {
            const ang = (Math.PI * 2 * s) / emberCount + 0.4;
            const shard = new Projectile({
              x: proj.x,
              y: proj.y,
              vx: Math.cos(ang) * 340,
              vy: Math.sin(ang) * 340,
              radius: 7,
              damage: Math.round(proj.damage * 0.55),
              pierce: 1,
              life: 0.55,
              color: emberColors[s % emberColors.length],
              weaponId: "inferno_mortar",
              aoeRadius: 42,
              angle: ang,
              evolved: proj.evolved,
            });
            shard.splitDone = true;
            eng.projectiles.push(shard);
          }
        }
      }
      eng.projectiles[i] = eng.projectiles[eng.projectiles.length - 1];
      eng.projectiles.pop();
      continue;
    }
    if (eng.enemyProjectiles && eng.enemyProjectiles.length > 0) {
      for (let epIdx = eng.enemyProjectiles.length - 1; epIdx >= 0; epIdx--) {
        const ep = eng.enemyProjectiles[epIdx];
        const r = proj.radius + ep.radius + 4;
        const dx = proj.x - ep.x;
        const dy = proj.y - ep.y;
        if (dx * dx + dy * dy <= r * r) {
          eng.enemyProjectiles[epIdx] = eng.enemyProjectiles[eng.enemyProjectiles.length - 1];
          eng.enemyProjectiles.pop();
          eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 1);
          spawnParticles(eng, ep.x, ep.y, "#38bdf8", 8, 150);
          if (eng.floatingTexts.length < 40) {
            eng.floatingTexts.push(
              new FloatingText(ep.x, ep.y - 12, "⚔️ PARRY!", "#38bdf8", 14),
            );
          }
          break;
        }
      }
    }
    const hitCandidates = enemyGrid.queryRadius(proj.x, proj.y, proj.radius + 46, queryScratch);
    for (let cIdx = 0; cIdx < hitCandidates.length; cIdx++) {
      const e = hitCandidates[cIdx];
      if (e.hp <= 0 || proj.hitSet.has(e)) continue;
      const dx = e.x - proj.x;
      const dy = e.y - proj.y;
      const r = e.radius + proj.radius;
      if (dx * dx + dy * dy <= r * r) {
        proj.hitSet.add(e);
        const len = Math.hypot(proj.vx, proj.vy) || 1;
        if (proj.aoeRadius > 0) {
          const r2 = proj.aoeRadius * proj.aoeRadius;
          const fxStyle =
            proj.weaponId === "poison" || proj.weaponId === "plague_flask"
              ? "poison"
              : proj.weaponId === "frost" || proj.weaponId === "thermo_orb" || proj.weaponId === "frost_scythe"
                ? "frost"
                : proj.weaponId === "eclipse_nova" || proj.weaponId === "void_orb" || proj.weaponId === "abyssal_storm"
                  ? "arcane"
                  : proj.weaponId === "celestial_lance"
                    ? "blood"
                    : "fire";
          eng.visualEffects.push({
            kind: "explosion",
            x: proj.x,
            y: proj.y,
            radius: proj.aoeRadius,
            style: fxStyle,
            life: 0.25,
            maxLife: 0.25,
          });
          if (eng.particles.length < 150) {
            spawnParticles(eng, proj.x, proj.y, proj.color, 9, 190);
          }
          const aoeTargets = enemyGrid.queryRadius(proj.x, proj.y, proj.aoeRadius + 40, aoeScratch);
          for (let aIdx = 0; aIdx < aoeTargets.length; aIdx++) {
            const other = aoeTargets[aIdx];
            if (other.hp <= 0) continue;
            const odx = other.x - proj.x;
            const ody = other.y - proj.y;
            if (odx * odx + ody * ody <= r2) {
              const olen = Math.hypot(odx, ody) || 1;
              if (
                proj.weaponId === "frost" ||
                proj.weaponId === "frost_scythe" ||
                proj.weaponId === "poison" ||
                proj.weaponId === "plague_flask" ||
                proj.weaponId === "thermo_orb" ||
                proj.weaponId === "chrono_eclipse"
              ) {
                other.slowTimer = Math.max(other.slowTimer, 1.5);
              }
              if (proj.weaponId === "chrono_eclipse") {
                other.poisonTimer = Math.max(other.poisonTimer, 3.0);
              }
              if (proj.weaponId === "inferno_mortar") {
                other.burnTimer = Math.max(other.burnTimer, proj.evolved ? 4.5 : 3.2);
              }
              damageEnemy(
                other,
                proj.damage,
                proj.weaponId,
                odx / olen,
                ody / olen,
                proj.weaponId === "inferno_mortar" ? 130 : 100,
              );
            }
          }
          if (proj.weaponId === "inferno_mortar") {
            eng.screenShake = Math.max(eng.screenShake, proj.evolved ? 5 : 2.5);
          }
        } else {
          if (proj.weaponId === "frost" || proj.weaponId === "thermo_orb" || proj.weaponId === "frost_scythe") {
            e.slowTimer = Math.max(e.slowTimer, 1.5);
          }
          if (eng.particles.length < 160) {
            spawnParticles(eng, e.x, e.y, proj.color, 3, 120);
          }
          damageEnemy(
            e,
            proj.damage,
            proj.weaponId,
            proj.vx / len,
            proj.vy / len,
            80,
          );
        }
        // Blood Saw / Evolved Sawblade lifesteal pulse on hit
        if (
          p &&
          (proj.weaponId === "blood_saw" || (proj.weaponId === "sawblade" && proj.evolved)) &&
          !(eng.curses ?? []).includes("no_heal") &&
          Math.random() < 0.16
        ) {
          p.healWithShield(1);
        }
        // Chain lightning on hit (Storm Javelin, Abyssal Storm)
        if (proj.chainOnHit > 0 && eng.visualEffects.length < 36) {
          const nearbyChain = enemyGrid.queryRadius(e.x, e.y, 175, aoeScratch);
          let chained = 0;
          let prevX = e.x;
          let prevY = e.y;
          for (let ci = 0; ci < nearbyChain.length && chained < proj.chainOnHit; ci++) {
            const ce = nearbyChain[ci];
            if (ce === e || ce.hp <= 0 || proj.hitSet.has(ce)) continue;
            chained++;
            eng.visualEffects.push({
              kind: "chain",
              x: prevX,
              y: prevY,
              x2: ce.x,
              y2: ce.y,
              evolved: proj.evolved,
              life: 0.2,
              maxLife: 0.2,
            });
            prevX = ce.x;
            prevY = ce.y;
            damageEnemy(ce, Math.round(proj.damage * 0.65), proj.weaponId, 0, 0, 50);
          }
        }
        // Prism shatter split on impact (Prism Turret, Plague Flask splinters, Evolved Inferno Mortar embers)
        if (proj.splitOnHit && !proj.splitDone && eng.projectiles.length < 130) {
          proj.splitDone = true;
          const shardCount = proj.splitCount || 4;
          const colors =
            proj.weaponId === "plague_flask"
              ? ["#84cc16", "#bef264", "#f43f5e", "#4ade80"]
              : proj.weaponId === "inferno_mortar"
                ? ["#fde047", "#f97316", "#ef4444", "#fb923c"]
                : ["#38bdf8", "#e879f9", "#fde047", "#fb7185", "#4ade80", "#c084fc"];
          for (let s = 0; s < shardCount; s++) {
            const ang = (Math.PI * 2 * s) / shardCount + 0.35;
            const shard = new Projectile({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * (proj.weaponId === "inferno_mortar" ? 340 : 430),
              vy: Math.sin(ang) * (proj.weaponId === "inferno_mortar" ? 340 : 430),
              radius: proj.weaponId === "plague_flask" ? 6 : 7,
              damage: Math.round(proj.damage * (proj.weaponId === "inferno_mortar" ? 0.55 : 0.72)),
              pierce: proj.weaponId === "inferno_mortar" ? 1 : Math.max(1, proj.pierce),
              life: proj.weaponId === "inferno_mortar" ? 0.55 : 0.75,
              color: colors[s % colors.length],
              weaponId: proj.weaponId,
              aoeRadius: proj.weaponId === "inferno_mortar" ? 42 : 0,
              angle: ang,
              evolved: proj.evolved,
            });
            shard.hitSet.add(e);
            shard.splitDone = true;
            eng.projectiles.push(shard);
          }
        }
        proj.pierce--;
        if (proj.pierce <= 0) {
          eng.projectiles[i] = eng.projectiles[eng.projectiles.length - 1];
          eng.projectiles.pop();
          break;
        }
        if (proj.bounce) {
          let nextTarget: Enemy | null = null;
          let bestDist = 240 * 240;
          const bounceList = enemyGrid.queryRadius(proj.x, proj.y, 240, aoeScratch);
          for (let bIdx = 0; bIdx < bounceList.length; bIdx++) {
            const cand = bounceList[bIdx];
            if (cand.hp <= 0 || proj.hitSet.has(cand)) continue;
            if (p && (Math.abs(cand.x - p.x) > maxRangeX || Math.abs(cand.y - p.y) > maxRangeY)) continue;
            const bdx = cand.x - proj.x;
            const bdy = cand.y - proj.y;
            const d2 = bdx * bdx + bdy * bdy;
            if (d2 < bestDist) {
              bestDist = d2;
              nextTarget = cand;
            }
          }
          const spd = Math.hypot(proj.vx, proj.vy) || 440;
          if (nextTarget) {
            const ang = Math.atan2(nextTarget.y - proj.y, nextTarget.x - proj.x);
            proj.vx = Math.cos(ang) * spd;
            proj.vy = Math.sin(ang) * spd;
          } else {
            proj.vx = -proj.vx;
            proj.vy = -proj.vy;
          }
        }
      }
    }
  }
}

export function updateEnemies(
  eng: EngineState,
  p: Player,
  dt: number,
  cb: HazardCallbacks,
): { activeBoss: Enemy | null; gameOver: boolean } {
  let activeBoss: Enemy | null = null;
  for (let i = 0; i < eng.enemies.length; i++) {
    const e = eng.enemies[i];
    if (e.hp <= 0) continue;
    if (e.isBoss) activeBoss = e;

    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (e.spawnAnim < 1) e.spawnAnim = Math.min(1, e.spawnAnim + dt * 3.4);
    if (e.burnTimer > 0) {
      e.burnTimer -= dt;
      if (e.hp > 1) e.hp = Math.max(1, e.hp - 10 * dt);
    }
    if (e.poisonTimer > 0) {
      e.poisonTimer -= dt;
      if (e.hp > 1) e.hp = Math.max(1, e.hp - 12 * dt);
    }
    if (e.orbHitCooldown > 0) e.orbHitCooldown -= dt;

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    // Despawn far-away non-boss enemies so running in one direction never soft-locks spawning
    if (!e.isBoss && !e.isMiniBoss && dist > 1500) {
      e.hp = 0;
      e.dead = true;
      continue;
    }
    if (Math.abs(dx) > 6) e.facingX = dx >= 0 ? 1 : -1;

    const isFrozen = (eng.freezeTimer ?? 0) > 0;
    if (!isFrozen) {
      e.animTime += dt;
    }
    if (!isFrozen && (e.isBoss || e.isMiniBoss || e.type.id === "banshee" || e.type.id === "lich_acolyte" || e.type.id === "cultist")) {
      const range = e.type.id === "banshee" ? 480 : e.type.id === "cultist" ? 420 : e.type.id === "lich_acolyte" ? 460 : 560;
      if (dist < range && e.attackCooldown > 0 && e.attackCooldown <= 0.55) {
        e.castCharge = Math.max(0, Math.min(1, 1 - e.attackCooldown / 0.55));
      } else {
        e.castCharge = 0;
      }
    } else {
      e.castCharge = 0;
    }
    const bloodMult = eng.nightEvent?.kind === "blood_moon" ? 1.2 : 1;
    const hyperEnemySpd = eng.mode === "hyper" ? 1.35 : 1;
    let spd = isFrozen
      ? 0
      : e.speed * bloodMult * hyperEnemySpd * (e.slowTimer > 0 ? 0.55 : 1);
    let forwardScale = 1;
    let zigX = 0;
    let zigY = 0;

    if (!isFrozen) {
      const eid = e.type.id;
      if (eid === "leech") {
        const perp = Math.sin(eng.elapsed * 7 + e.seed) * 0.65;
        zigX = (-dy / dist) * perp * spd;
        zigY = (dx / dist) * perp * spd;
      } else if (eid === "bat") {
        const perp = Math.sin(eng.elapsed * 5.2 + e.seed) * 0.48;
        zigX = (-dy / dist) * perp * spd;
        zigY = (dx / dist) * perp * spd;
      } else if (eid === "wraith" || eid === "banshee") {
        const perp = Math.sin(eng.elapsed * 2.4 + e.seed) * 0.42;
        zigX = (-dy / dist) * perp * spd;
        zigY = (dx / dist) * perp * spd;
        if (eid === "banshee" && dist < 240) {
          forwardScale = 0.45;
        }
      } else if (eid === "spider" || eid === "werewolf" || eid === "hellhound") {
        const cycle = (e.animTime + e.seed) % 2.6;
        if (cycle < 0.35) {
          forwardScale = 0.45;
        } else if (cycle < 0.8) {
          forwardScale = 1.95;
        }
      } else if (eid === "knight") {
        const cycle = (e.animTime + e.seed) % 4.4;
        if (cycle < 0.4) {
          forwardScale = 0.55;
        } else if (cycle < 1.05) {
          forwardScale = 1.75;
        }
      } else if (eid === "zombie") {
        forwardScale = 0.72 + 0.45 * Math.abs(Math.sin(eng.elapsed * 3.8 + e.seed));
      } else if (eid === "bomber" && dist < 220) {
        spd *= 1.25;
      } else if (eid === "cultist" || eid === "lich_acolyte" || eid === "summoner") {
        const perp = Math.sin(eng.elapsed * 2.1 + e.seed) * 0.32;
        zigX = (-dy / dist) * perp * spd;
        zigY = (dx / dist) * perp * spd;
      }
    }
    // Predictive flanking: fast predators & wraiths cut ahead of the player's movement vector
    let aimDx = dx;
    let aimDy = dy;
    let aimDist = dist;
    if (
      !isFrozen &&
      p.isMoving &&
      dist > 125 &&
      dist < 360 &&
      (e.type.id === "spider" || e.type.id === "werewolf" || e.type.id === "hellhound" || e.type.id === "wraith")
    ) {
      const lead = e.type.id === "hellhound" || e.type.id === "werewolf" ? 95 : 68;
      aimDx = p.x + p.facingX * lead - e.x;
      aimDy = p.y + p.facingY * lead - e.y;
      aimDist = Math.hypot(aimDx, aimDy) || 1;
    }

    e.x += ((aimDx / aimDist) * spd * forwardScale + zigX + e.knockX) * dt;
    e.y += ((aimDy / aimDist) * spd * forwardScale + zigY + e.knockY) * dt;
    e.knockX *= 0.82;
    e.knockY *= 0.82;

    if (!isFrozen && e.type.id === "banshee") {
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 480) {
        e.attackCooldown = 2.4;
        eng.enemyProjectiles = eng.enemyProjectiles || [];
        const ang = Math.atan2(p.y - e.y, p.x - e.x);
        eng.enemyProjectiles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(ang) * 255,
          vy: Math.sin(ang) * 255,
          radius: 7,
          damage: Math.max(10, Math.round(e.damage * 0.82)),
          life: 2.6,
          color: "#67e8f9",
        });
      }
    } else if (!isFrozen && e.type.id === "cultist") {
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 420) {
        e.attackCooldown = 3.5;
        eng.enemyProjectiles = eng.enemyProjectiles || [];
        const ang = Math.atan2(p.y - e.y, p.x - e.x);
        eng.enemyProjectiles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(ang) * 205,
          vy: Math.sin(ang) * 205,
          radius: 7,
          damage: Math.max(10, Math.round(e.damage * 0.78)),
          life: 2.7,
          color: "#f43f5e",
        });
      }
    } else if (!isFrozen && e.type.id === "lich_acolyte") {
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 460) {
        e.attackCooldown = 3.4;
        eng.enemyProjectiles = eng.enemyProjectiles || [];
        const ang = Math.atan2(p.y - e.y, p.x - e.x);
        eng.enemyProjectiles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(ang) * 215,
          vy: Math.sin(ang) * 215,
          radius: 8,
          damage: Math.max(11, Math.round(e.damage * 0.85)),
          life: 2.9,
          color: "#c084fc",
        });
      }
    }

    enemyGrid.forEachNeighbor(e.x, e.y, (o) => {
      if (o === e || o.hp <= 0) return;
      const sdx = e.x - o.x;
      const sdy = e.y - o.y;
      const minDist = e.radius + o.radius;
      const d2 = sdx * sdx + sdy * sdy;
      if (d2 > 0 && d2 < minDist * minDist) {
        const d = Math.sqrt(d2);
        const push = (minDist - d) * 0.3;
        const nx = sdx / d;
        const ny = sdy / d;
        e.x += nx * push;
        e.y += ny * push;
        o.x -= nx * push;
        o.y -= ny * push;
      }
    });

    if (!isFrozen && (e.isBoss || e.isMiniBoss)) {
      if (e.isBoss && e.type.id !== "boss_eclipse" && !e.enraged && e.hp <= e.maxHp * 0.4) {
        e.enraged = true;
        e.speed *= 1.22;
        e.attackCooldown = Math.min(e.attackCooldown, 1.2);
        eng.bannerText = `${e.type.name.toUpperCase()} ENTROU EM FÚRIA`;
        eng.bannerTimer = 2.6;
        eng.screenFlash = { color: "#ef4444", alpha: 0.24 };
      }
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 560) {
        e.attackCooldown = e.isBoss ? (e.enraged ? 3.2 : 4.3) : 6.0;
        if (e.isBoss && Math.random() < 0.55) {
          eng.enemyProjectiles = eng.enemyProjectiles || [];
          const baseAngle = Math.atan2(p.y - e.y, p.x - e.x);
          const count = e.enraged ? 9 : 7;
          for (let k = 0; k < count; k++) {
            const ang = baseAngle + ((k - (count - 1) / 2) * Math.PI) / 5;
            eng.enemyProjectiles.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * (e.enraged ? 270 : 230),
              vy: Math.sin(ang) * (e.enraged ? 270 : 230),
              radius: 8,
              damage: Math.round(e.damage * 0.9),
              life: 3.2,
              color: e.enraged ? "#fb923c" : "#f43f5e",
            });
          }
        } else {
          eng.telegraphs = eng.telegraphs || [];
          eng.telegraphs.push({
            x: p.x,
            y: p.y,
            radius: e.isBoss ? 90 : 68,
            timeLeft: 0.98,
            maxTime: 0.98,
            damage: Math.round(e.damage * 1.2),
          });
        }
      }
    }

    if (dist <= p.radius + e.radius - 3) {
      if (e.affix === "vampiric" && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * 0.08));
      }
      if (applyPlayerHazardDamage(eng, p, e.damage, 8, spawnParticles, cb, true)) {
        return { activeBoss, gameOver: true };
      }
    }
  }
  return { activeBoss, gameOver: false };
}
