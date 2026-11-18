import { Enemy, FloatingText, Player } from "./entities";
import { applyPlayerHazardDamage, HazardCallbacks } from "./engineHelpers";
import { spawnParticles } from "./spawner";
import { EngineState } from "./types";
import { DamageEnemyFn } from "./weapons";

export function updateProjectiles(
  eng: EngineState,
  dt: number,
  damageEnemy: DamageEnemyFn,
): void {
  for (let i = eng.projectiles.length - 1; i >= 0; i--) {
    const proj = eng.projectiles[i];
    if (proj.homing && eng.enemies.length > 0) {
      let nearest: Enemy | null = null;
      let bestD = Infinity;
      for (const e of eng.enemies) {
        if (e.hp <= 0 || proj.hitSet.has(e)) continue;
        const d2 = (e.x - proj.x) ** 2 + (e.y - proj.y) ** 2;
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
    if (proj.life <= 0) {
      eng.projectiles.splice(i, 1);
      continue;
    }
    if (eng.enemyProjectiles && eng.enemyProjectiles.length > 0) {
      for (let epIdx = eng.enemyProjectiles.length - 1; epIdx >= 0; epIdx--) {
        const ep = eng.enemyProjectiles[epIdx];
        const r = proj.radius + ep.radius + 4;
        if ((proj.x - ep.x) ** 2 + (proj.y - ep.y) ** 2 <= r * r) {
          eng.enemyProjectiles.splice(epIdx, 1);
          eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 3);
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
              if (
                proj.weaponId === "frost" ||
                proj.weaponId === "poison" ||
                proj.weaponId === "thermo_orb"
              ) {
                other.slowTimer = Math.max(other.slowTimer, 1.5);
              }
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
          if (proj.weaponId === "frost" || proj.weaponId === "thermo_orb") {
            e.slowTimer = Math.max(e.slowTimer, 1.5);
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
        proj.pierce--;
        if (proj.pierce <= 0) {
          eng.projectiles.splice(i, 1);
          break;
        }
        if (proj.bounce) {
          let nextTarget: Enemy | null = null;
          let bestDist = 280 * 280;
          for (const cand of eng.enemies) {
            if (cand.hp <= 0 || proj.hitSet.has(cand)) continue;
            const d2 = (cand.x - proj.x) ** 2 + (cand.y - proj.y) ** 2;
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
    if (e.burnTimer > 0) e.burnTimer -= dt;
    if (e.poisonTimer > 0) {
      e.poisonTimer -= dt;
      e.hp -= 12 * dt;
    }
    if (e.orbHitCooldown > 0) e.orbHitCooldown -= dt;

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 1) e.facingX = dx >= 0 ? 1 : -1;

    const isFrozen = (eng.freezeTimer ?? 0) > 0;
    const bloodMult = eng.nightEvent?.kind === "blood_moon" ? 1.2 : 1;
    const hyperEnemySpd = eng.mode === "hyper" ? 1.35 : 1;
    const spd = isFrozen
      ? 0
      : e.speed * bloodMult * hyperEnemySpd * (e.slowTimer > 0 ? 0.55 : 1);
    let zigX = 0;
    let zigY = 0;
    if (!isFrozen && e.type.id === "leech") {
      const perp = Math.sin(eng.elapsed * 7 + e.seed) * 0.65;
      zigX = (-dy / dist) * perp * spd;
      zigY = (dx / dist) * perp * spd;
    }
    e.x += ((dx / dist) * spd + zigX + e.knockX) * dt;
    e.y += ((dy / dist) * spd + zigY + e.knockY) * dt;
    e.knockX *= 0.82;
    e.knockY *= 0.82;

    if (!isFrozen && e.type.id === "banshee") {
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 480) {
        e.attackCooldown = 3.4;
        eng.enemyProjectiles = eng.enemyProjectiles || [];
        const ang = Math.atan2(p.y - e.y, p.x - e.x);
        eng.enemyProjectiles.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(ang) * 210,
          vy: Math.sin(ang) * 210,
          radius: 7,
          damage: Math.max(8, Math.round(e.damage * 0.7)),
          life: 2.6,
          color: "#67e8f9",
        });
      }
    }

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
