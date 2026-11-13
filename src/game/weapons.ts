import { gameAudio } from './audio';
import { WEAPONS, WeaponId } from './data';
import { Enemy, Projectile } from './entities';
import { EngineState } from './types';

export type DamageEnemyFn = (
  enemy: Enemy,
  rawDamage: number,
  weaponId: WeaponId,
  knockDirX?: number,
  knockDirY?: number,
  knockForce?: number
) => void;

export type SpawnParticlesFn = (
  x: number,
  y: number,
  color: string,
  count?: number,
  speed?: number
) => void;

export function updateWeapons(
  eng: EngineState,
  dt: number,
  damageEnemy: DamageEnemyFn,
  spawnParticles: SpawnParticlesFn
): void {
  const p = eng.player;
  if (!p) return;
  const cdMult = p.cooldownMult;

  for (const [id, wState] of Object.entries(p.weapons) as Array<
    [WeaponId, NonNullable<(typeof p.weapons)[WeaponId]>]
  >) {
    const stats = WEAPONS[id].getStats(wState.level, wState.evolved);

    if (id === 'orbs') {
      eng.orbAngle += (stats.rotSpeed ?? 2.6) * dt;
      const count = stats.count ?? 2;
      const radius = stats.radius ?? 78;
      for (let i = 0; i < count; i++) {
        const a = eng.orbAngle + (i * Math.PI * 2) / count;
        const ox = p.x + Math.cos(a) * radius;
        const oy = p.y + Math.sin(a) * radius;
        for (const e of eng.enemies) {
          if (e.hp <= 0 || e.orbHitCooldown > 0) continue;
          const dx = e.x - ox;
          const dy = e.y - oy;
          const r = e.radius + 12;
          if (dx * dx + dy * dy <= r * r) {
            e.orbHitCooldown = 0.35;
            const len = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'orbs', dx / len, dy / len, 130);
          }
        }
      }
      continue;
    }

    if (id === 'aura') {
      wState.timer -= dt;
      if (wState.timer <= 0) {
        wState.timer = (stats.interval ?? 0.5) * cdMult;
        const radius = stats.radius ?? 74;
        eng.visualEffects.push({ kind: 'aura', x: p.x, y: p.y, radius, life: 0.22, maxLife: 0.22 });
        const r2 = radius * radius;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          if (dx * dx + dy * dy <= r2) {
            e.slowTimer = 0.4;
            const len = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'aura', dx / len, dy / len, 45);
          }
        }
      }
      continue;
    }

    wState.timer -= dt;
    if (wState.timer > 0) continue;
    wState.timer = (stats.cooldown ?? 1.0) * cdMult;

    if (id === 'whip') {
      gameAudio.playShoot('whip');
      const dir = p.facingX >= 0 ? 1 : -1;
      const dirs = stats.bothSides ? [dir, -dir] : [dir];
      const range = stats.range ?? 135;
      let healed = false;
      for (const d of dirs) {
        eng.visualEffects.push({
          kind: 'whip',
          x: p.x,
          y: p.y,
          dir: d,
          range,
          evolved: wState.evolved,
          life: 0.18,
          maxLife: 0.18,
        });
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          if (d > 0 ? dx >= -15 && dx <= range + e.radius : dx <= 15 && dx >= -range - e.radius) {
            if (Math.abs(dy) <= (wState.evolved ? 64 : 44) + e.radius) {
              damageEnemy(e, stats.damage, 'whip', d, 0, 120);
              if (wState.evolved && !healed) {
                healed = true;
                p.hp = Math.min(p.maxHp, p.hp + 2);
              }
            }
          }
        }
      }
    } else if (id === 'wand') {
      const sorted = eng.enemies
        .filter((e) => e.hp > 0)
        .map((e) => ({ e, d2: (e.x - p.x) ** 2 + (e.y - p.y) ** 2 }))
        .sort((a, b) => a.d2 - b.d2);
      if (sorted.length === 0) continue;
      gameAudio.playShoot('wand');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 440;
      for (let i = 0; i < count; i++) {
        const target = sorted[i % sorted.length].e;
        const angle = Math.atan2(target.y - p.y, target.x - p.x) + (i > 0 ? (Math.random() - 0.5) * 0.15 : 0);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 8 : 6,
            damage: stats.damage,
            pierce: stats.pierce ?? 1,
            life: 1.6,
            color: wState.evolved ? '#fbbf24' : '#38bdf8',
            weaponId: 'wand',
          })
        );
      }
    } else if (id === 'axe') {
      gameAudio.playShoot('axe');
      const count = stats.count ?? 1;
      if (wState.evolved) {
        const speed = stats.speed ?? 340;
        for (let i = 0; i < count; i++) {
          const a = (i * Math.PI * 2) / count + eng.elapsed;
          eng.projectiles.push(
            new Projectile({
              x: p.x,
              y: p.y,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              radius: 18,
              damage: stats.damage,
              pierce: stats.pierce ?? 99,
              life: 2.0,
              color: '#f43f5e',
              weaponId: 'axe',
              spin: 18,
            })
          );
        }
      } else {
        const dir = p.facingX >= 0 ? 1 : -1;
        for (let i = 0; i < count; i++) {
          const spread = (i - (count - 1) / 2) * 80 + (Math.random() - 0.5) * 50;
          eng.projectiles.push(
            new Projectile({
              x: p.x,
              y: p.y - 10,
              vx: dir * (130 + Math.random() * 60) + spread,
              vy: -360 - Math.random() * 70,
              radius: 14,
              damage: stats.damage,
              pierce: stats.pierce ?? 3,
              life: 1.8,
              color: '#e2e8f0',
              weaponId: 'axe',
              gravity: 640,
              spin: dir * 14,
            })
          );
        }
      }
    } else if (id === 'dagger') {
      gameAudio.playShoot('wand');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 560;
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.08;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 7,
            damage: stats.damage,
            pierce: stats.pierce ?? 1,
            life: 1.2,
            color: wState.evolved ? '#c084fc' : '#22d3ee',
            weaponId: 'dagger',
            angle,
          })
        );
      }
    } else if (id === 'fireball') {
      if (eng.enemies.length === 0) continue;
      gameAudio.playShoot('axe');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 340;
      const aoeRadius = stats.aoeRadius ?? 56;
      for (let i = 0; i < count; i++) {
        const target = eng.enemies[Math.floor(Math.random() * eng.enemies.length)];
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 13 : 9,
            damage: stats.damage,
            pierce: 1,
            life: 1.8,
            color: wState.evolved ? '#f43f5e' : '#f97316',
            weaponId: 'fireball',
            aoeRadius,
          })
        );
      }
    } else if (id === 'lightning') {
      const candidates = eng.enemies.filter((e) => {
        if (e.hp <= 0) return false;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        return dx * dx + dy * dy <= 420 * 420;
      });
      if (candidates.length === 0) continue;
      gameAudio.playShoot('lightning');
      const count = stats.count ?? 1;
      const aoeRadius = stats.aoeRadius ?? 46;
      for (let i = 0; i < count; i++) {
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        const tx = target.x;
        const ty = target.y;
        eng.visualEffects.push({ kind: 'lightning', x: tx, y: ty, radius: aoeRadius, life: 0.24, maxLife: 0.24 });
        if (eng.particles.length < 120) {
          spawnParticles(tx, ty, '#fde047', 6, 160);
        }
        const r2 = aoeRadius * aoeRadius;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - tx;
          const dy = e.y - ty;
          if (dx * dx + dy * dy <= r2) {
            damageEnemy(e, stats.damage, 'lightning', 0, 0, 40);
          }
        }
      }
    }
  }
}

