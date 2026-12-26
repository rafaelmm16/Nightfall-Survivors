import { gameAudio } from './audio';
import { getWeaponStats, WeaponId } from './data';
import { Enemy, Projectile } from './entities';
import { damageEclipsePillarsInRadius } from './finalBoss';
import { EngineState } from './types';

const TARGET_REQUIRED_WEAPONS = new Set<WeaponId>([
  'wand',
  'fireball',
  'lightning',
  'scythe',
  'frost',
  'poison',
  'meteor',
  'crossbow',
  'totem',
  'thermo_orb',
  'soul_chain',
  'mirror_blade',
  'eclipse_nova',
  'chakram',
  'soul_vortex',
  'blood_lance',
  'celestial_lance',
  'void_orb',
  'rune_turret',
  'storm_javelin',
  'plague_flask',
  'abyssal_storm',
  'gravity_bell',
  'prism_turret',
  'astral_tempest',
  'phantom_cards',
  'inferno_mortar',
]);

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
  spawnParticles: SpawnParticlesFn,
  viewW = 1280,
  viewH = 720
): void {
  const p = eng.player;
  if (!p) return;
  const maxTargetX = Math.min(440, viewW * 0.5 + 16);
  const maxTargetY = Math.min(380, viewH * 0.5 + 16);
  const getVisibleEnemies = () =>
    eng.enemies.filter(
      (e) => e.hp > 0 && Math.abs(e.x - p.x) <= maxTargetX && Math.abs(e.y - p.y) <= maxTargetY
    );
  const rageLvl = p.passives.rage_charm || 0;
  const comboBonus = rageLvl > 0 ? Math.min(0.45, (eng.comboCount ?? 0) * 0.002 * rageLvl) : 0;
  const hyperCd = eng.mode === 'hyper' ? 0.8 : 1;
  const echoCd = (eng.echoBuffTimer ?? 0) > 0 ? 0.6 : 1;
  const parryHasteCd = (eng.parryHasteTimer ?? 0) > 0 ? 0.7 : 1;
  const dailyHasteCd = (eng.dailyMutators ?? []).includes('arcane_haste') ? 0.7 : 1;
  const cdMult = (p.cooldownMult * hyperCd * echoCd * parryHasteCd * dailyHasteCd) / (1 + comboBonus);

  const baseBonusCount = (p.arcanas.includes('multishot') ? 1 : 0) + p.bonusProjCount;

  for (const [id, wState] of Object.entries(p.weapons) as Array<
    [WeaponId, NonNullable<(typeof p.weapons)[WeaponId]>]
  >) {
    const rawStats = getWeaponStats(id, wState.level, wState.evolved);
    const echoBonus = p.echoChance > 0 && Math.random() < p.echoChance ? 1 : 0;
    const bonusCount = baseBonusCount + echoBonus;
    const stats = {
      ...rawStats,
      ...(bonusCount > 0 && rawStats.count !== undefined && id !== 'orbs'
        ? { count: rawStats.count + bonusCount }
        : {}),
      ...(p.bonusPierce > 0 && rawStats.pierce !== undefined
        ? { pierce: rawStats.pierce + p.bonusPierce }
        : {}),
    };

    if (id === 'orbs') {
      eng.orbAngle += (stats.rotSpeed ?? 2.6) * dt;
      const count = stats.count ?? 2;
      const radius = (stats.radius ?? 78) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const a = eng.orbAngle + (i * Math.PI * 2) / count;
        const ox = p.x + Math.cos(a) * radius;
        const oy = p.y + Math.sin(a) * radius;
        damageEclipsePillarsInRadius(eng, ox, oy, 14, Math.max(1, Math.round(stats.damage * p.damageMult * dt * 3.5)));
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
        const radius = (stats.radius ?? 74) * p.areaMult;
        damageEclipsePillarsInRadius(eng, p.x, p.y, radius, Math.max(1, Math.round(stats.damage * p.damageMult)));
        eng.visualEffects.push({
          kind: 'aura',
          x: p.x,
          y: p.y,
          radius,
          evolved: wState.evolved,
          life: 0.22,
          maxLife: 0.22,
        });
        const r2 = radius * radius;
        const auraKnock = wState.evolved ? 95 : wState.level >= 6 ? 75 : 45;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          if (dx * dx + dy * dy <= r2) {
            e.slowTimer = 0.4;
            const len = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'aura', dx / len, dy / len, auraKnock);
          }
        }
      }
      continue;
    }

    wState.timer -= dt;
    if (wState.timer > 0) continue;
    const visibleEnemies = getVisibleEnemies();
    if (TARGET_REQUIRED_WEAPONS.has(id) && visibleEnemies.length === 0) {
      wState.timer = 0;
      continue;
    }
    wState.timer = (stats.cooldown ?? 1.0) * cdMult;
    p.triggerAttackAnim(0.13);

    if (id === 'whip') {
      gameAudio.playShoot('whip');
      const dir = p.facingX >= 0 ? 1 : -1;
      const dirs = stats.bothSides ? [dir, -dir] : [dir];
      const range = (stats.range ?? 135) * p.areaMult;
      let healed = false;
      for (const d of dirs) {
        damageEclipsePillarsInRadius(eng, p.x + d * (range * 0.5), p.y, range * 0.55, Math.max(1, Math.round(stats.damage * p.damageMult)));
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
              if (wState.evolved && !healed && !(eng.curses ?? []).includes('no_heal')) {
                healed = true;
                p.hp = Math.min(p.maxHp, p.hp + 2);
              }
            }
          }
        }
      }
    } else if (id === 'wand') {
      const sorted = visibleEnemies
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
            evolved: Boolean(wState.evolved),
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
              evolved: true,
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
      gameAudio.playShoot('blade');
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
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'fireball') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('fire');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 340;
      const aoeRadius = (stats.aoeRadius ?? 56) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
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
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'lightning') {
      const candidates = visibleEnemies;
      if (candidates.length === 0) continue;
      gameAudio.playShoot('lightning');
      const count = stats.count ?? 1;
      const aoeRadius = (stats.aoeRadius ?? 46) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        const tx = target.x;
        const ty = target.y;
        eng.visualEffects.push({
          kind: 'lightning',
          x: tx,
          y: ty,
          radius: aoeRadius,
          evolved: wState.evolved,
          life: 0.24,
          maxLife: 0.24,
        });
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
    } else if (id === 'hammer') {
      const aoeRadius = (stats.aoeRadius ?? 90) * p.areaMult;
      const count = stats.count ?? 1;
      gameAudio.playShoot('whip');
      for (let i = 0; i < count; i++) {
        const angle = count === 1 ? (p.facingX >= 0 ? 0 : Math.PI) : (Math.PI * 2 * i) / count;
        const offsetDist = count === 1 ? 52 : 68;
        const tx = p.x + Math.cos(angle) * offsetDist;
        const ty = p.y + Math.sin(angle) * offsetDist;
        eng.visualEffects.push({
          kind: 'explosion',
          x: tx,
          y: ty,
          radius: aoeRadius,
          evolved: wState.evolved,
          style: 'holy',
          life: 0.28,
          maxLife: 0.28,
        });
        if (eng.particles.length < 140) {
          spawnParticles(tx, ty, wState.evolved ? '#fde047' : '#f59e0b', 10, 220);
        }
        eng.screenShake = Math.max(eng.screenShake, wState.evolved ? 6 : 3);
        const r2 = aoeRadius * aoeRadius;
        damageEclipsePillarsInRadius(eng, tx, ty, aoeRadius, Math.max(1, Math.round(stats.damage * p.damageMult)));
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - tx;
          const dy = e.y - ty;
          if (dx * dx + dy * dy <= r2) {
            const dist = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'hammer', dx / dist, dy / dist, 320);
          }
        }
      }
    } else if (id === 'scythe') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('blade');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 380;
      const pierce = stats.pierce ?? 4;
      let nearest = visibleEnemies[0];
      let bestDist = Infinity;
      for (const e of visibleEnemies) {
        const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      for (let i = 0; i < count; i++) {
        const spread = count === 1 ? 0 : (i - (count - 1) / 2) * 0.34;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 16 : 12,
            damage: stats.damage,
            pierce,
            life: 1.5,
            spin: 14,
            color: wState.evolved ? '#fb7185' : '#cbd5e1',
            weaponId: 'scythe',
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'frost') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('frost');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 440;
      const pierce = stats.pierce ?? 2;
      const aoeRadius = (stats.aoeRadius ?? 0) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 10 : 7,
            damage: stats.damage,
            pierce,
            life: 1.4,
            color: wState.evolved ? '#e0f2fe' : '#38bdf8',
            weaponId: 'frost',
            aoeRadius,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'boomerang') {
      gameAudio.playShoot('holy');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 440;
      const pierce = stats.pierce ?? 99;
      let baseAngle = Math.atan2(p.facingY, p.facingX);
      if (eng.enemies.length > 0) {
        let nearest: Enemy | null = null;
        let bestDist = Infinity;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
          if (d < bestDist) {
            bestDist = d;
            nearest = e;
          }
        }
        if (nearest) baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      }
      for (let i = 0; i < count; i++) {
        const spread = count === 1 ? 0 : (i - (count - 1) / 2) * 0.36;
        const angle = baseAngle + spread;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx,
            vy,
            accelX: -vx * 1.45,
            accelY: -vy * 1.45,
            radius: wState.evolved ? 16 : 12,
            damage: stats.damage,
            pierce,
            life: 2.1,
            spin: 18,
            color: wState.evolved ? '#fde047' : '#e0f2fe',
            weaponId: 'boomerang',
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'poison') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('poison');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 340;
      const aoeRadius = (stats.aoeRadius ?? 64) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const angle = Math.atan2(target.y - p.y, target.x - p.x) + (Math.random() - 0.5) * 0.25;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 12 : 9,
            damage: stats.damage,
            pierce: 1,
            life: 1.5,
            spin: 12,
            color: wState.evolved ? '#84cc16' : '#4ade80',
            weaponId: 'poison',
            aoeRadius,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'spear') {
      gameAudio.playShoot('holy');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 640;
      const pierce = stats.pierce ?? 5;
      let baseAngle = Math.atan2(p.facingY, p.facingX);
      if (eng.enemies.length > 0) {
        let nearest: Enemy | null = null;
        let bestDist = Infinity;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
          if (d < bestDist) {
            bestDist = d;
            nearest = e;
          }
        }
        if (nearest) baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      }
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.1;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 11 : 8,
            damage: stats.damage,
            pierce,
            life: 1.35,
            color: wState.evolved ? '#fde047' : '#f59e0b',
            weaponId: 'spear',
            angle,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'meteor') {
      const candidates = visibleEnemies;
      if (candidates.length === 0) continue;
      gameAudio.playShoot('fire');
      const count = stats.count ?? 1;
      const aoeRadius = (stats.aoeRadius ?? 68) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        const tx = target.x + (Math.random() - 0.5) * 24;
        const ty = target.y + (Math.random() - 0.5) * 24;
        eng.visualEffects.push({
          kind: 'explosion',
          x: tx,
          y: ty,
          radius: aoeRadius,
          evolved: wState.evolved,
          style: 'arcane',
          life: 0.3,
          maxLife: 0.3,
        });
        if (eng.particles.length < 140) {
          spawnParticles(tx, ty, wState.evolved ? '#38bdf8' : '#c084fc', 12, 230);
        }
        eng.screenShake = Math.max(eng.screenShake, wState.evolved ? 6 : 3);
        const r2 = aoeRadius * aoeRadius;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - tx;
          const dy = e.y - ty;
          if (dx * dx + dy * dy <= r2) {
            const dist = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'meteor', dx / dist, dy / dist, 180);
          }
        }
      }
    } else if (id === 'crossbow') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('bow');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 580;
      const pierce = stats.pierce ?? 2;
      let nearest = visibleEnemies[0];
      let bestDist = Infinity;
      for (const e of visibleEnemies) {
        const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.14;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 9 : 7,
            damage: stats.damage,
            pierce,
            life: 1.5,
            color: wState.evolved ? '#fde047' : '#38bdf8',
            weaponId: 'crossbow',
            angle,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'totem') {
      const aoeRadius = (stats.aoeRadius ?? 96) * p.areaMult;
      gameAudio.playShoot('totem');
      eng.visualEffects.push({
        kind: 'explosion',
        x: p.x,
        y: p.y,
        radius: aoeRadius,
        evolved: wState.evolved,
        style: 'holy',
        life: 0.35,
        maxLife: 0.35,
      });
      if (eng.particles.length < 140) {
        spawnParticles(p.x, p.y, wState.evolved ? '#fef08a' : '#f59e0b', 10, 200);
      }
      const r2 = aoeRadius * aoeRadius;
      for (const e of eng.enemies) {
        if (e.hp <= 0) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        if (dx * dx + dy * dy <= r2) {
          const dist = Math.hypot(dx, dy) || 1;
          damageEnemy(e, stats.damage, 'totem', dx / dist, dy / dist, 240);
        }
      }
    } else if (id === 'thermo_orb') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('fire');
      const count = stats.count ?? 4;
      const speed = stats.speed ?? 470;
      const aoeRadius = (stats.aoeRadius ?? 105) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 14,
            damage: stats.damage,
            pierce: stats.pierce ?? 4,
            life: 1.7,
            color: i % 2 === 0 ? '#f97316' : '#38bdf8',
            weaponId: 'thermo_orb',
            aoeRadius,
            evolved: true,
          })
        );
      }
    } else if (id === 'crimson_reap') {
      gameAudio.playShoot('whip');
      const count = stats.count ?? 4;
      const speed = stats.speed ?? 490;
      const pierce = stats.pierce ?? 8;
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.PI * 2 * i) / count;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 17,
            damage: stats.damage,
            pierce,
            life: 1.4,
            spin: 16,
            color: '#fb7185',
            weaponId: 'crimson_reap',
            evolved: true,
          })
        );
      }
    } else if (id === 'soul_chain') {
      const alive = visibleEnemies;
      if (alive.length === 0) continue;
      gameAudio.playShoot('lightning');
      const maxJumps = stats.count ?? 3;
      const jumpRange = (stats.range ?? 155) * p.areaMult;
      let current: Enemy | null = null;
      let bestDist = Infinity;
      for (const e of alive) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < bestDist && d < 520) {
          bestDist = d;
          current = e;
        }
      }
      if (!current) continue;
      const hit = new Set<Enemy>();
      let prevX = p.x;
      let prevY = p.y;
      for (let j = 0; j < maxJumps && current; j++) {
        hit.add(current);
        const targetX = current.x;
        const targetY = current.y;
        eng.visualEffects.push({
          kind: 'chain',
          x: prevX,
          y: prevY,
          x2: targetX,
          y2: targetY,
          evolved: wState.evolved,
          life: 0.28,
          maxLife: 0.28,
        });
        prevX = targetX;
        prevY = targetY;
        damageEnemy(current, stats.damage, 'soul_chain', 0, 0, 40);
        spawnParticles(targetX, targetY, wState.evolved ? '#e879f9' : '#38bdf8', 7, 130);
        let nextTarget: Enemy | null = null;
        let nextDist = jumpRange;
        for (const cand of alive) {
          if (hit.has(cand) || cand.hp <= 0) continue;
          const d = Math.hypot(cand.x - current.x, cand.y - current.y);
          if (d <= nextDist) {
            nextDist = d;
            nextTarget = cand;
          }
        }
        current = nextTarget;
      }
    } else if (id === 'mirror_blade') {
      const alive = eng.enemies.filter((e) => e.hp > 0);
      if (alive.length === 0) continue;
      gameAudio.playShoot('wand');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 450;
      const pierce = stats.pierce ?? 1;
      for (let i = 0; i < count; i++) {
        const target = alive[i % alive.length];
        const angle = Math.atan2(target.y - p.y, target.x - p.x) + (Math.random() - 0.5) * 0.25;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 11 : 8,
            damage: stats.damage,
            pierce,
            life: 2.0,
            color: wState.evolved ? '#fde047' : '#c084fc',
            weaponId: 'mirror_blade',
            homing: true,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'eclipse_nova') {
      gameAudio.playShoot('void');
      const aoeRadius = (stats.aoeRadius ?? 145) * p.areaMult;
      const count = stats.count ?? 3;
      eng.visualEffects.push({
        kind: 'explosion',
        x: p.x,
        y: p.y,
        radius: aoeRadius,
        evolved: true,
        life: 0.35,
        maxLife: 0.35,
      });
      spawnParticles(p.x, p.y, '#fde047', 12, 180);
      for (const e of eng.enemies) {
        if (e.hp <= 0) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= aoeRadius + e.radius) {
          const len = d || 1;
          damageEnemy(e, stats.damage, 'eclipse_nova', -dx / len, -dy / len, 90);
        }
      }
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + eng.elapsed;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            radius: 14,
            damage: Math.round(stats.damage * 0.7),
            pierce: 6,
            life: 1.1,
            color: '#a855f7',
            weaponId: 'eclipse_nova',
            aoeRadius: 70 * p.areaMult,
            evolved: true,
          })
        );
      }
    } else if (id === 'chakram') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('blade');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 440;
      const pierce = stats.pierce ?? 3;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[i % visibleEnemies.length];
        const angle = Math.atan2(target.y - p.y, target.x - p.x) + (i - (count - 1) / 2) * 0.25;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 14 : 11,
            damage: stats.damage,
            pierce,
            life: 2.3,
            spin: 22,
            color: wState.evolved ? '#fde047' : '#f97316',
            weaponId: 'chakram',
            bounce: true,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'soul_vortex') {
      const alive = visibleEnemies;
      if (alive.length === 0) continue;
      gameAudio.playShoot('void');
      const count = stats.count ?? 5;
      const speed = stats.speed ?? 540;
      const pierce = stats.pierce ?? 6;
      for (let i = 0; i < count; i++) {
        const target = alive[i % alive.length];
        const angle = Math.atan2(target.y - p.y, target.x - p.x) + (i - (count - 1) / 2) * 0.22;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 12,
            damage: stats.damage,
            pierce,
            life: 2.1,
            color: i % 2 === 0 ? '#38bdf8' : '#e879f9',
            weaponId: 'soul_vortex',
            homing: true,
            bounce: true,
            evolved: true,
          })
        );
      }
      // Also chain abyssal lightning across up to 4 closest enemies
      let current: Enemy | null = alive[0];
      const hit = new Set<Enemy>();
      let prevX = p.x;
      let prevY = p.y;
      for (let j = 0; j < 4 && current; j++) {
        hit.add(current);
        const targetX = current.x;
        const targetY = current.y;
        eng.visualEffects.push({
          kind: 'chain',
          x: prevX,
          y: prevY,
          x2: targetX,
          y2: targetY,
          evolved: true,
          life: 0.28,
          maxLife: 0.28,
        });
        prevX = targetX;
        prevY = targetY;
        damageEnemy(current, Math.round(stats.damage * 0.65), 'soul_vortex', 0, 0, 50);
        let nextTarget: Enemy | null = null;
        let nextDist = (stats.range ?? 220) * p.areaMult;
        for (const cand of alive) {
          if (hit.has(cand) || cand.hp <= 0) continue;
          const d = Math.hypot(cand.x - current.x, cand.y - current.y);
          if (d <= nextDist) {
            nextDist = d;
            nextTarget = cand;
          }
        }
        current = nextTarget;
      }
    } else if (id === 'nova_pulse') {
      const aoeRadius = (stats.aoeRadius ?? 92) * p.areaMult;
      const count = stats.count ?? 4;
      const speed = stats.speed ?? 410;
      const pierce = stats.pierce ?? 2;
      gameAudio.playShoot('totem');
      eng.visualEffects.push({
        kind: 'explosion',
        x: p.x,
        y: p.y,
        radius: aoeRadius,
        evolved: wState.evolved,
        style: 'star',
        life: 0.32,
        maxLife: 0.32,
      });
      if (eng.particles.length < 150) {
        spawnParticles(p.x, p.y, wState.evolved ? '#fde047' : '#38bdf8', 10, 210);
      }
      const r2 = aoeRadius * aoeRadius;
      for (const e of visibleEnemies) {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        if (dx * dx + dy * dy <= r2) {
          const dist = Math.hypot(dx, dy) || 1;
          damageEnemy(e, stats.damage, 'nova_pulse', dx / dist, dy / dist, 150);
        }
      }
      const rotOffset = Math.floor(eng.elapsed * 2) % 2 === 0 ? 0 : Math.PI / count;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rotOffset;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 10 : 7,
            damage: Math.round(stats.damage * 0.78),
            pierce,
            life: 1.25,
            spin: 12,
            color: wState.evolved ? '#fde047' : '#7dd3fc',
            weaponId: 'nova_pulse',
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'blood_lance') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('bow');
      const count = stats.count ?? 1;
      const speed = stats.speed ?? 580;
      const pierce = stats.pierce ?? 4;
      // Prioritize highest HP target (Boss / MiniBoss / Tank)
      const sortedByHp = [...visibleEnemies].sort((a, b) => b.hp - a.hp);
      const primary = sortedByHp[0];
      const baseAngle = Math.atan2(primary.y - p.y, primary.x - p.x);
      for (let i = 0; i < count; i++) {
        const spread = count === 1 ? 0 : (i - (count - 1) / 2) * 0.14;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 12 : 8,
            damage: stats.damage,
            pierce,
            life: 1.3,
            color: wState.evolved ? '#f43f5e' : '#e11d48',
            weaponId: 'blood_lance',
            angle,
            evolved: Boolean(wState.evolved),
          })
        );
      }
      if (wState.evolved && p.hp < p.maxHp && !(eng.curses ?? []).includes('no_heal')) {
        p.hp = Math.min(p.maxHp, p.hp + 2);
      }
    } else if (id === 'celestial_lance') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('holy');
      const count = stats.count ?? 4;
      const speed = stats.speed ?? 660;
      const pierce = stats.pierce ?? 10;
      const aoeRadius = (stats.aoeRadius ?? 115) * p.areaMult;
      const sortedByHp = [...visibleEnemies].sort((a, b) => b.hp - a.hp);
      const primary = sortedByHp[0];
      const baseAngle = Math.atan2(primary.y - p.y, primary.x - p.x);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.16;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 13,
            damage: stats.damage,
            pierce,
            life: 1.4,
            color: i % 2 === 0 ? '#fde047' : '#f43f5e',
            weaponId: 'celestial_lance',
            aoeRadius,
            angle,
            evolved: true,
          })
        );
      }
      if (!(eng.curses ?? []).includes('no_heal')) {
        p.healWithShield(3);
      }
    } else if (id === 'holy_sword') {
      gameAudio.playShoot('holy');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 440) * p.projSpeedMult;
      const pierce = stats.pierce ?? 3;
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      const dirs = stats.bothSides ? [baseAngle, baseAngle + Math.PI] : [baseAngle];
      for (const dirAngle of dirs) {
        for (let i = 0; i < count; i++) {
          const spread = count === 1 ? 0 : (i - (count - 1) / 2) * 0.16;
          const angle = dirAngle + spread;
          eng.projectiles.push(
            new Projectile({
              x: p.x,
              y: p.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              radius: wState.evolved ? 13 : 10,
              damage: stats.damage,
              pierce,
              life: 1.25 * p.durationMult,
              color: wState.evolved ? '#fde047' : '#facc15',
              weaponId: 'holy_sword',
              angle,
              evolved: Boolean(wState.evolved),
            })
          );
        }
      }
    } else if (id === 'void_orb') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('void');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 220) * p.projSpeedMult;
      const aoeRadius = (stats.aoeRadius ?? 68) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 14 : 10,
            damage: stats.damage,
            pierce: stats.pierce ?? 1,
            life: 2.0 * p.durationMult,
            spin: 6,
            color: wState.evolved ? '#c084fc' : '#9333ea',
            weaponId: 'void_orb',
            aoeRadius,
            gravityPull: wState.evolved ? 175 : 130,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'ember_fan') {
      gameAudio.playShoot('fire');
      const count = stats.count ?? 3;
      const speed = (stats.speed ?? 440) * p.projSpeedMult;
      const pierce = stats.pierce ?? 1;
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      const arc = wState.evolved ? 1.4 : 0.72;
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (count === 1 ? 0 : ((i / (count - 1)) - 0.5) * arc);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed * 1.18,
            vy: Math.sin(angle) * speed * 1.18,
            radius: wState.evolved ? 9 : 7,
            damage: stats.damage,
            pierce,
            life: 1.25 * p.durationMult,
            drag: 1.45,
            color: wState.evolved ? '#fde047' : '#fb923c',
            weaponId: 'ember_fan',
            angle,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'rune_turret') {
      const sorted = visibleEnemies
        .map((e) => ({ e, d2: (e.x - p.x) ** 2 + (e.y - p.y) ** 2 }))
        .sort((a, b) => a.d2 - b.d2);
      if (sorted.length === 0) continue;
      gameAudio.playShoot('wand');
      const count = stats.count ?? 2;
      const speed = (stats.speed ?? 490) * p.projSpeedMult;
      const pierce = stats.pierce ?? 1;
      for (let i = 0; i < count; i++) {
        const target = sorted[i % sorted.length].e;
        const turretAngle = eng.elapsed * 2.2 + (i * Math.PI * 2) / Math.max(1, count);
        const sx = p.x + Math.cos(turretAngle) * 34;
        const sy = p.y + Math.sin(turretAngle) * 34;
        const angle = Math.atan2(target.y - sy, target.x - sx);
        eng.projectiles.push(
          new Projectile({
            x: sx,
            y: sy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 9 : 6,
            damage: stats.damage,
            pierce,
            life: 1.55 * p.durationMult,
            color: wState.evolved ? '#38bdf8' : '#818cf8',
            weaponId: 'rune_turret',
            angle,
            homing: true,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'phantom_claw') {
      gameAudio.playShoot('blade');
      const count = stats.count ?? 1;
      const range = (stats.range ?? 95) * p.areaMult;
      const r2 = range * range;
      const dirs = wState.evolved ? [1, -1] : [p.facingX >= 0 ? 1 : -1];
      let healed = false;
      for (let c = 0; c < count; c++) {
        for (const d of dirs) {
          eng.visualEffects.push({
            kind: 'claw',
            x: p.x,
            y: p.y + (c - (count - 1) / 2) * 14,
            dir: d,
            range,
            evolved: wState.evolved,
            life: 0.2,
            maxLife: 0.2,
          });
        }
      }
      for (const e of eng.enemies) {
        if (e.hp <= 0) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        if (dx * dx + dy * dy <= r2) {
          const len = Math.hypot(dx, dy) || 1;
          damageEnemy(e, stats.damage * Math.max(1, count * 0.75), 'phantom_claw', dx / len, dy / len, 110);
          if (wState.evolved && !healed && !(eng.curses ?? []).includes('no_heal')) {
            healed = true;
            p.hp = Math.min(p.maxHp, p.hp + 2);
          }
        }
      }
    } else if (id === 'storm_javelin') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('lightning');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 620) * p.projSpeedMult;
      const pierce = stats.pierce ?? 4;
      const aoeRadius = (stats.aoeRadius ?? 0) * p.areaMult;
      const sorted = [...visibleEnemies].sort(
        (a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2)
      );
      for (let i = 0; i < count; i++) {
        const target = sorted[i % sorted.length];
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 11 : 8,
            damage: stats.damage,
            pierce,
            life: 1.4 * p.durationMult,
            color: wState.evolved ? '#fde047' : '#38bdf8',
            weaponId: 'storm_javelin',
            aoeRadius,
            angle,
            chainOnHit: wState.evolved ? 3 : 2,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'lunar_disc') {
      gameAudio.playShoot('frost');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 340) * p.projSpeedMult;
      const pierce = stats.pierce ?? 5;
      for (let i = 0; i < count; i++) {
        const angle = eng.elapsed * 2.2 + (Math.PI * 2 * i) / count;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx,
            vy,
            accelX: -vy * 0.9,
            accelY: vx * 0.9,
            radius: wState.evolved ? 13 : 10,
            damage: stats.damage,
            pierce,
            life: 2.0 * p.durationMult,
            spin: 18,
            color: wState.evolved ? '#e9d5ff' : '#cbd5e1',
            weaponId: 'lunar_disc',
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'plague_flask') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('poison');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 320) * p.projSpeedMult;
      const aoeRadius = (stats.aoeRadius ?? 62) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const angle = Math.atan2(target.y - p.y, target.x - p.x) + (Math.random() - 0.5) * 0.2;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 95,
            gravity: 260,
            radius: wState.evolved ? 12 : 9,
            damage: stats.damage,
            pierce: 1,
            life: 1.5 * p.durationMult,
            spin: 14,
            color: wState.evolved ? '#f43f5e' : '#84cc16',
            weaponId: 'plague_flask',
            aoeRadius,
            splitOnHit: true,
            splitCount: wState.evolved ? 4 : 3,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'solar_eclipse') {
      gameAudio.playShoot('holy');
      const count = stats.count ?? 8;
      const speed = (stats.speed ?? 560) * p.projSpeedMult;
      const pierce = stats.pierce ?? 10;
      for (let i = 0; i < count; i++) {
        const angle = eng.elapsed * 0.8 + (Math.PI * 2 * i) / count;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 14,
            damage: stats.damage,
            pierce,
            life: 1.45 * p.durationMult,
            color: i % 2 === 0 ? '#fde047' : '#f97316',
            weaponId: 'solar_eclipse',
            angle,
            waveAmp: 85,
            waveFreq: 9,
            evolved: true,
          })
        );
      }
    } else if (id === 'abyssal_storm') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('void');
      const count = stats.count ?? 5;
      const speed = (stats.speed ?? 680) * p.projSpeedMult;
      const pierce = stats.pierce ?? 8;
      const aoeRadius = (stats.aoeRadius ?? 105) * p.areaMult;
      const sorted = [...visibleEnemies].sort((a, b) => b.hp - a.hp);
      const primary = sorted[0];
      const baseAngle = Math.atan2(primary.y - p.y, primary.x - p.x);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.22;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 12,
            damage: stats.damage,
            pierce,
            life: 1.5 * p.durationMult,
            spin: 8,
            color: i % 2 === 0 ? '#a855f7' : '#38bdf8',
            weaponId: 'abyssal_storm',
            aoeRadius,
            gravityPull: 160,
            chainOnHit: 3,
            angle,
            evolved: true,
          })
        );
      }
    } else if (id === 'grimoire_beam' || id === 'apocalypse_beam') {
      const isApoc = id === 'apocalypse_beam';
      gameAudio.playShoot(isApoc ? 'void' : 'lightning');
      const count = stats.count ?? (isApoc ? 6 : 1);
      const beamLen = (stats.range ?? 480) * Math.min(1.45, 0.8 + p.areaMult * 0.25);
      const halfWidth = ((stats.aoeRadius ?? 22) * p.areaMult) * 0.72;
      let baseAngle = Math.atan2(p.facingY, p.facingX);
      if (visibleEnemies.length > 0 && !wState.evolved && !isApoc) {
        const nearest = visibleEnemies.reduce((best, cur) =>
          (cur.x - p.x) ** 2 + (cur.y - p.y) ** 2 < (best.x - p.x) ** 2 + (best.y - p.y) ** 2 ? cur : best
        );
        baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      } else if (wState.evolved || isApoc) {
        baseAngle = eng.elapsed * 1.1;
      }

      for (let b = 0; b < count; b++) {
        const ang = baseAngle + (Math.PI * 2 * b) / count;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        eng.visualEffects.push({
          kind: 'beam',
          x: p.x,
          y: p.y,
          angle: ang,
          range: beamLen,
          radius: halfWidth * 1.4,
          evolved: Boolean(wState.evolved || isApoc),
          style: isApoc ? 'prism' : 'blood',
          color: isApoc ? (b % 2 === 0 ? '#e879f9' : '#38bdf8') : wState.evolved ? '#f59e0b' : '#f43f5e',
          life: 0.26,
          maxLife: 0.26,
        });

        let spawnedShards = 0;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const rx = e.x - p.x;
          const ry = e.y - p.y;
          const proj = rx * dx + ry * dy;
          if (proj < 0 || proj > beamLen) continue;
          const perp = Math.abs(rx * dy - ry * dx);
          if (perp <= halfWidth + e.radius) {
            damageEnemy(e, stats.damage, id, dx, dy, 120);
            if (isApoc && spawnedShards < 2 && eng.projectiles.length < 130) {
              spawnedShards++;
              const sAng = ang + (spawnedShards === 1 ? 0.5 : -0.5);
              eng.projectiles.push(
                new Projectile({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(sAng) * 460,
                  vy: Math.sin(sAng) * 460,
                  radius: 8,
                  damage: Math.round(stats.damage * 0.55),
                  pierce: 4,
                  life: 0.9,
                  color: spawnedShards === 1 ? '#38bdf8' : '#fde047',
                  weaponId: 'apocalypse_beam',
                  homing: true,
                  evolved: true,
                })
              );
            }
          }
        }
        // Damage Eclipse Pillars along the beam
        for (let step = 80; step <= beamLen; step += 90) {
          damageEclipsePillarsInRadius(
            eng,
            p.x + dx * step,
            p.y + dy * step,
            halfWidth,
            Math.max(1, Math.round(stats.damage * p.damageMult * 0.65))
          );
        }
      }
    } else if (id === 'sawblade' || id === 'blood_saw') {
      const isBloodSaw = id === 'blood_saw';
      gameAudio.playShoot('blade');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 380) * p.projSpeedMult;
      const lifeBonus = wState.level >= 4 ? 1.2 : 0;
      for (let i = 0; i < count; i++) {
        const angle = eng.elapsed * 1.4 + (Math.PI * 2 * i) / count + 0.45;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: isBloodSaw ? 17 : wState.evolved ? 15 : 12,
            damage: stats.damage,
            pierce: 99,
            life: (3.2 + lifeBonus) * p.durationMult,
            spin: 22,
            color: isBloodSaw ? '#e11d48' : wState.evolved ? '#f43f5e' : '#cbd5e1',
            weaponId: id,
            screenBounce: true,
            gravityPull: isBloodSaw ? 145 : 0,
            evolved: Boolean(wState.evolved || isBloodSaw),
          })
        );
      }
    } else if (id === 'gravity_bell') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('totem');
      const count = stats.count ?? 1;
      const aoeRadius = (stats.aoeRadius ?? 92) * p.areaMult;
      const pullR = aoeRadius * 1.55;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const cx = target.x;
        const cy = target.y;
        eng.visualEffects.push({
          kind: 'explosion',
          x: cx,
          y: cy,
          radius: aoeRadius,
          evolved: wState.evolved,
          style: wState.evolved ? 'arcane' : 'holy',
          life: 0.34,
          maxLife: 0.34,
        });
        spawnParticles(cx, cy, wState.evolved ? '#e879f9' : '#2dd4bf', 14, 180);
        damageEclipsePillarsInRadius(eng, cx, cy, aoeRadius, Math.max(1, Math.round(stats.damage * p.damageMult)));
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = cx - e.x;
          const dy = cy - e.y;
          const d = Math.hypot(dx, dy);
          if (d <= pullR && !e.isBoss && d > 8) {
            const pullForce = (1 - d / pullR) * (wState.evolved ? 64 : 46);
            e.x += (dx / d) * pullForce;
            e.y += (dy / d) * pullForce;
          }
          if (d <= aoeRadius + e.radius) {
            e.slowTimer = Math.max(e.slowTimer, 1.4);
            damageEnemy(e, stats.damage, 'gravity_bell', 0, 0, 20);
          }
        }
      }
    } else if (id === 'prism_turret') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('holy');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 440) * p.projSpeedMult;
      const pierce = stats.pierce ?? 2;
      const sorted = [...visibleEnemies].sort(
        (a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2)
      );
      for (let i = 0; i < count; i++) {
        const target = sorted[i % sorted.length];
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 12 : 9,
            damage: stats.damage,
            pierce,
            life: 1.5 * p.durationMult,
            color: wState.evolved ? '#fde047' : '#e879f9',
            weaponId: 'prism_turret',
            angle,
            splitOnHit: true,
            splitCount: wState.evolved ? 6 : 4,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'chrono_eclipse') {
      gameAudio.playShoot('frost');
      const count = stats.count ?? 6;
      const speed = (stats.speed ?? 430) * p.projSpeedMult;
      const aoeRadius = (stats.aoeRadius ?? 105) * p.areaMult;
      for (let i = 0; i < count; i++) {
        const angle = eng.elapsed * 2.4 + (Math.PI * 2 * i) / count;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx,
            vy,
            accelX: -vy * 0.85,
            accelY: vx * 0.85,
            radius: 14,
            damage: stats.damage,
            pierce: 99,
            life: 2.2 * p.durationMult,
            spin: 20,
            color: i % 2 === 0 ? '#84cc16' : '#38bdf8',
            weaponId: 'chrono_eclipse',
            aoeRadius,
            evolved: true,
          })
        );
      }
    } else if (id === 'starfall') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('fire');
      const count = stats.count ?? 2;
      const aoeRadius = (stats.aoeRadius ?? 68) * p.areaMult;
      const r2 = aoeRadius * aoeRadius;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const tx = target.x + (Math.random() - 0.5) * 24;
        const ty = target.y + (Math.random() - 0.5) * 24;
        eng.visualEffects.push({
          kind: 'explosion',
          x: tx,
          y: ty,
          radius: aoeRadius,
          style: wState.evolved ? 'holy' : 'arcane',
          evolved: wState.evolved,
          life: 0.34,
          maxLife: 0.34,
        });
        spawnParticles(tx, ty, wState.evolved ? '#fde047' : '#c084fc', 8, 165);
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - tx;
          const dy = e.y - ty;
          if (dx * dx + dy * dy <= r2) {
            const len = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'starfall', dx / len, dy / len, 95);
          }
        }
      }
    } else if (id === 'frost_scythe') {
      gameAudio.playShoot('frost');
      const count = stats.count ?? 2;
      const speed = (stats.speed ?? 440) * p.projSpeedMult;
      const pierce = stats.pierce ?? 4;
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      for (let i = 0; i < count; i++) {
        const spread = count === 1 ? 0 : (i - (count - 1) / 2) * 0.28;
        const angle = baseAngle + spread;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 15 : 11,
            damage: stats.damage,
            pierce,
            life: 1.55 * p.durationMult,
            spin: 18,
            color: wState.evolved ? '#e0f2fe' : '#38bdf8',
            weaponId: 'frost_scythe',
            aoeRadius: wState.evolved ? (stats.aoeRadius ?? 48) * p.areaMult : 0,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'thunder_bell') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('lightning');
      const count = stats.count ?? 4;
      const range = (stats.range ?? 260) * p.areaMult;
      const range2 = range * range;
      const sorted = visibleEnemies
        .filter((e) => (e.x - p.x) ** 2 + (e.y - p.y) ** 2 <= range2)
        .sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2));
      if (sorted.length === 0) continue;
      let prevX = p.x;
      let prevY = p.y;
      const hits = Math.min(count, sorted.length);
      for (let i = 0; i < hits; i++) {
        const target = sorted[i];
        eng.visualEffects.push({
          kind: 'chain',
          x: prevX,
          y: prevY,
          x2: target.x,
          y2: target.y,
          evolved: wState.evolved,
          life: 0.24,
          maxLife: 0.24,
        });
        damageEnemy(target, stats.damage, 'thunder_bell', 0, 0, 40);
        target.slowTimer = Math.max(target.slowTimer, wState.evolved ? 1.8 : 1.0);
        prevX = target.x;
        prevY = target.y;
      }
      if (wState.evolved) {
        eng.visualEffects.push({
          kind: 'explosion',
          x: p.x,
          y: p.y,
          radius: (stats.aoeRadius ?? 72) * p.areaMult,
          style: 'frost',
          evolved: true,
          life: 0.26,
          maxLife: 0.26,
        });
      }
    } else if (id === 'astral_tempest') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('lightning');
      const count = stats.count ?? 7;
      const aoeRadius = (stats.aoeRadius ?? 118) * p.areaMult;
      const r2 = aoeRadius * aoeRadius;
      let prevX = p.x;
      let prevY = p.y;
      for (let i = 0; i < count; i++) {
        const target = visibleEnemies[Math.floor(Math.random() * visibleEnemies.length)];
        const tx = target.x + (Math.random() - 0.5) * 18;
        const ty = target.y + (Math.random() - 0.5) * 18;
        eng.visualEffects.push({
          kind: 'chain',
          x: prevX,
          y: prevY,
          x2: tx,
          y2: ty,
          evolved: true,
          life: 0.28,
          maxLife: 0.28,
        });
        eng.visualEffects.push({
          kind: 'explosion',
          x: tx,
          y: ty,
          radius: aoeRadius,
          style: i % 2 === 0 ? 'holy' : 'arcane',
          evolved: true,
          life: 0.34,
          maxLife: 0.34,
        });
        spawnParticles(tx, ty, i % 2 === 0 ? '#fde047' : '#38bdf8', 10, 185);
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - tx;
          const dy = e.y - ty;
          if (dx * dx + dy * dy <= r2) {
            const len = Math.hypot(dx, dy) || 1;
            damageEnemy(e, stats.damage, 'astral_tempest', dx / len, dy / len, 110);
          }
        }
        prevX = tx;
        prevY = ty;
      }
    } else if (id === 'glacial_reaper') {
      gameAudio.playShoot('frost');
      const count = stats.count ?? 7;
      const speed = (stats.speed ?? 540) * p.projSpeedMult;
      const aoeRadius = (stats.aoeRadius ?? 56) * p.areaMult;
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.PI * 2 * i) / count;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            accelX: -Math.cos(angle) * speed * 1.45,
            accelY: -Math.sin(angle) * speed * 1.45,
            radius: 16,
            damage: stats.damage,
            pierce: 99,
            life: 2.1 * p.durationMult,
            spin: 22,
            color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
            weaponId: 'glacial_reaper',
            aoeRadius,
            evolved: true,
          })
        );
      }
    } else if (id === 'phantom_cards') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('blade');
      const count = stats.count ?? 3;
      const speed = (stats.speed ?? 540) * p.projSpeedMult;
      const pierce = stats.pierce ?? 3;
      let nearest = visibleEnemies[0];
      let bestDist = Infinity;
      for (const e of visibleEnemies) {
        const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      }
      const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      const arc = wState.evolved ? 0.84 : 0.56;
      for (let i = 0; i < count; i++) {
        const angle = count === 1 ? baseAngle : baseAngle + (i / (count - 1) - 0.5) * arc;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: wState.evolved ? 11 : 8,
            damage: stats.damage,
            pierce,
            life: (wState.evolved ? 2.2 : 1.75) * p.durationMult,
            spin: 22,
            color: wState.evolved ? '#fde047' : i % 2 === 0 ? '#e879f9' : '#f43f5e',
            weaponId: 'phantom_cards',
            bounce: true,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    } else if (id === 'inferno_mortar') {
      if (visibleEnemies.length === 0) continue;
      gameAudio.playShoot('fire');
      const count = stats.count ?? 1;
      const speed = (stats.speed ?? 310) * p.projSpeedMult;
      const aoeRadius = (stats.aoeRadius ?? 84) * p.areaMult;
      const sampleCount = Math.min(12, visibleEnemies.length);
      const step = Math.max(1, Math.floor(visibleEnemies.length / sampleCount));
      const scored: Array<{ e: Enemy; cluster: number }> = [];
      for (let idx = 0; idx < visibleEnemies.length && scored.length < sampleCount; idx += step) {
        const cand = visibleEnemies[idx];
        let cluster = 0;
        for (let j = 0; j < visibleEnemies.length; j++) {
          const other = visibleEnemies[j];
          const dx = other.x - cand.x;
          const dy = other.y - cand.y;
          if (dx * dx + dy * dy <= 115 * 115) cluster++;
        }
        scored.push({ e: cand, cluster });
      }
      scored.sort((a, b) => b.cluster - a.cluster);
      const gravity = 360;
      for (let i = 0; i < count; i++) {
        const target = scored[i % scored.length].e;
        const jitterX = i >= scored.length ? (Math.random() - 0.5) * 44 : (Math.random() - 0.5) * 18;
        const jitterY = i >= scored.length ? (Math.random() - 0.5) * 44 : (Math.random() - 0.5) * 18;
        const dx = target.x + jitterX - p.x;
        const dy = target.y + jitterY - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const flightTime = Math.max(0.35, Math.min(1.05, dist / Math.max(180, speed)));
        const vx = dx / flightTime;
        const vy = dy / flightTime - 0.5 * gravity * flightTime;
        eng.projectiles.push(
          new Projectile({
            x: p.x,
            y: p.y - 8,
            vx,
            vy,
            gravity,
            radius: wState.evolved ? 15 : 12,
            damage: stats.damage,
            pierce: 1,
            life: flightTime + 0.08,
            spin: 9,
            color: wState.evolved ? '#f43f5e' : '#f97316',
            weaponId: 'inferno_mortar',
            aoeRadius,
            splitOnHit: Boolean(wState.evolved),
            splitCount: 4,
            evolved: Boolean(wState.evolved),
          })
        );
      }
    }
  }
}

