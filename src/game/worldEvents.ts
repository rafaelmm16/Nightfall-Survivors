import { gameAudio } from './audio';
import type { EnemyId, WeaponId } from './data';
import { type Enemy, FloatingText, Pickup, type Player, Projectile } from './entities';
import { spawnEnemy, spawnParticles } from './spawner';
import type { EngineState, VolatileTrap, VolatileTrapKind } from './types';

export type TrapDamageEnemyFn = (
  enemy: Enemy,
  rawDamage: number,
  weaponId: WeaponId,
  knockDirX?: number,
  knockDirY?: number,
  knockForce?: number,
) => void;

const TRAP_KINDS: VolatileTrapKind[] = ['fire_keg', 'frost_crystal', 'storm_coil', 'void_mine'];

function createTrap(kind: VolatileTrapKind, x: number, y: number, elapsed: number): VolatileTrap {
  const blastRadius =
    kind === 'storm_coil' ? 245 : kind === 'void_mine' ? 230 : kind === 'frost_crystal' ? 180 : 175;
  return {
    id: `trap_${Math.floor(elapsed * 10)}_${Math.random().toString(36).slice(2, 6)}`,
    kind,
    x,
    y,
    radius: 19,
    blastRadius,
    life: 38,
    maxLife: 38,
  };
}

export function spawnVolatileTrap(
  eng: EngineState,
  p: Player,
  forcedKind?: VolatileTrapKind,
  overridePos?: { x: number; y: number },
): VolatileTrap {
  eng.volatileTraps = eng.volatileTraps || [];
  const kind = forcedKind ?? TRAP_KINDS[Math.floor(Math.random() * TRAP_KINDS.length)];
  const ang = Math.random() * Math.PI * 2;
  const dist = 210 + Math.random() * 210;
  const x = overridePos ? overridePos.x : p.x + Math.cos(ang) * dist;
  const y = overridePos ? overridePos.y : p.y + Math.sin(ang) * dist;

  const trap = createTrap(kind, x, y, eng.elapsed);
  eng.volatileTraps.push(trap);

  // 40% chance to spawn a complementary elemental partner nearby for thrilling chain reactions
  const maxTraps = eng.isTouch ? 3 : 4;
  if (!overridePos && eng.volatileTraps.length < maxTraps && Math.random() < 0.4) {
    const partnerPool = TRAP_KINDS.filter((k) => k !== kind);
    const partnerKind = partnerPool[Math.floor(Math.random() * partnerPool.length)];
    const pairAng = ang + (Math.random() < 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.45);
    const pairDist = 135 + Math.random() * 55;
    eng.volatileTraps.push(
      createTrap(partnerKind, x + Math.cos(pairAng) * pairDist, y + Math.sin(pairAng) * pairDist, eng.elapsed),
    );
  }

  return trap;
}

export function detonateVolatileTrap(
  eng: EngineState,
  trap: VolatileTrap,
  damageEnemy: TrapDamageEnemyFn,
  chainDepth = 1,
): void {
  const p = eng.player;
  if (!p) return;

  const chainMult = 1 + (chainDepth - 1) * 0.35;
  const baseDmg = Math.round((115 + p.level * 14) * chainMult);
  const blastR = trap.blastRadius * (0.92 + Math.min(0.35, (p.areaMult - 1) * 0.45));

  if (eng.settings?.screenShake !== false) {
    eng.screenShake = Math.max(eng.screenShake, chainDepth >= 2 ? 12 : 8.5);
  }
  if ((eng.hitstopCooldown ?? 0) <= 0) {
    eng.hitstopTimer = Math.max(eng.hitstopTimer ?? 0, chainDepth >= 2 ? 0.026 : 0.016);
    eng.hitstopCooldown = 0.25;
  }

  if (trap.kind === 'fire_keg') {
    eng.visualEffects.push({
      kind: 'explosion',
      x: trap.x,
      y: trap.y,
      radius: blastR,
      style: 'fire',
      evolved: true,
      life: 0.38,
      maxLife: 0.38,
    });
    spawnParticles(eng, trap.x, trap.y, '#f97316', 18, 250);
    spawnParticles(eng, trap.x, trap.y, '#fde047', 10, 210);
    eng.screenFlash = { color: '#ea580c', alpha: 0.14 };
    gameAudio.playReaction('thermal');

    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - trap.x;
      const dy = e.y - trap.y;
      const d = Math.hypot(dx, dy);
      if (d <= blastR + e.radius) {
        const len = d || 1;
        e.burnTimer = Math.max(e.burnTimer, 4.0);
        damageEnemy(e, baseDmg, 'fireball', dx / len, dy / len, 290);
      }
    }
    eng.floatingTexts.push(new FloatingText(trap.x, trap.y - 24, '🔥 DETONAÇÃO RÚNICA!', '#fb923c', 16));
  } else if (trap.kind === 'frost_crystal') {
    eng.visualEffects.push({
      kind: 'explosion',
      x: trap.x,
      y: trap.y,
      radius: blastR,
      style: 'frost',
      evolved: true,
      life: 0.4,
      maxLife: 0.4,
    });
    spawnParticles(eng, trap.x, trap.y, '#7dd3fc', 20, 240);
    eng.screenFlash = { color: '#38bdf8', alpha: 0.12 };
    gameAudio.playFreeze();

    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - trap.x;
      const dy = e.y - trap.y;
      const d = Math.hypot(dx, dy);
      if (d <= blastR + e.radius) {
        const len = d || 1;
        e.slowTimer = Math.max(e.slowTimer, 4.5);
        damageEnemy(e, Math.round(baseDmg * 0.85), 'frost', dx / len, dy / len, 175);
      }
    }
    // Spray 8 piercing glacial shards radially
    const shardCount = 8;
    for (let s = 0; s < shardCount; s++) {
      if (eng.projectiles.length >= 135) break;
      const a = (Math.PI * 2 * s) / shardCount;
      eng.projectiles.push(
        new Projectile({
          x: trap.x,
          y: trap.y,
          vx: Math.cos(a) * 470 * p.projSpeedMult,
          vy: Math.sin(a) * 470 * p.projSpeedMult,
          radius: 8,
          damage: Math.round(52 * chainMult),
          pierce: 4 + p.bonusPierce,
          life: 0.85,
          color: '#7dd3fc',
          weaponId: 'frost',
          angle: a,
          evolved: true,
        }),
      );
    }
    eng.floatingTexts.push(new FloatingText(trap.x, trap.y - 24, '❄️ NOVA CRIOGÊNICA!', '#7dd3fc', 16));
  } else if (trap.kind === 'storm_coil') {
    eng.visualEffects.push({
      kind: 'lightning',
      x: trap.x,
      y: trap.y,
      radius: 90,
      evolved: true,
      life: 0.34,
      maxLife: 0.34,
    });
    spawnParticles(eng, trap.x, trap.y, '#fde047', 18, 250);
    eng.screenFlash = { color: '#38bdf8', alpha: 0.13 };
    gameAudio.playReaction('overload');

    const targets = eng.enemies
      .filter((e) => e.hp > 0 && Math.hypot(e.x - trap.x, e.y - trap.y) <= blastR)
      .sort((a, b) => Math.hypot(a.x - trap.x, a.y - trap.y) - Math.hypot(b.x - trap.x, b.y - trap.y))
      .slice(0, 10);

    let prevX = trap.x;
    let prevY = trap.y;
    for (const target of targets) {
      eng.visualEffects.push({
        kind: 'chain',
        x: prevX,
        y: prevY,
        x2: target.x,
        y2: target.y,
        evolved: true,
        life: 0.32,
        maxLife: 0.32,
      });
      prevX = target.x;
      prevY = target.y;
      damageEnemy(target, Math.round(baseDmg * 0.95), 'lightning', 0, 0, 110);
    }
    p.dashCooldown = 0;
    eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 15);
    eng.floatingTexts.push(new FloatingText(trap.x, trap.y - 24, '⚡ SOBRECARGA · +15% ULT & DASH!', '#fde047', 15));
  } else {
    // void_mine: pulls enemies tightly inward then erupts in an arcane blast
    eng.visualEffects.push({
      kind: 'explosion',
      x: trap.x,
      y: trap.y,
      radius: blastR * 0.78,
      style: 'arcane',
      evolved: true,
      life: 0.42,
      maxLife: 0.42,
    });
    spawnParticles(eng, trap.x, trap.y, '#c084fc', 20, 220);
    eng.screenFlash = { color: '#9333ea', alpha: 0.14 };
    gameAudio.playReaction('overload');

    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = trap.x - e.x;
      const dy = trap.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d <= blastR + e.radius) {
        if (!e.isBoss && d > 18) {
          e.x += dx * 0.72;
          e.y += dy * 0.72;
        }
        e.slowTimer = Math.max(e.slowTimer, 2.5);
        damageEnemy(e, Math.round(baseDmg * 0.9), 'void_orb', 0, 0, 40);
      }
    }
    eng.floatingTexts.push(new FloatingText(trap.x, trap.y - 24, '🌀 SINGULARIDADE!', '#d8b4fe', 16));
  }

  // Chain-reaction bonus rewards!
  if (chainDepth >= 2) {
    eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 8);
    const coins = Math.min(6, chainDepth * 2);
    for (let c = 0; c < coins; c++) {
      const a = (Math.PI * 2 * c) / coins + Math.random() * 0.3;
      eng.pickups.push(new Pickup(trap.x + Math.cos(a) * 26, trap.y + Math.sin(a) * 26, 'gold', 8));
    }
    eng.floatingTexts.push(
      new FloatingText(trap.x, trap.y - 44, `💥 REAÇÃO EM CADEIA ×${chainDepth}!`, '#fde047', 18),
    );
    eng.bannerText = `REAÇÃO EM CADEIA ×${chainDepth}!`;
    eng.bannerTimer = 2.0;
  }

  // Prime any other nearby volatile traps for staggered domino chain detonations
  const chainRange = 245;
  for (const other of eng.volatileTraps || []) {
    if (other === trap || other.primedTimer !== undefined) continue;
    if (Math.hypot(other.x - trap.x, other.y - trap.y) <= chainRange) {
      other.primedTimer = 0.16;
      other.chainDepth = chainDepth + 1;
      spawnParticles(eng, other.x, other.y, '#fde047', 6, 130);
    }
  }
}

export function updateVolatileTraps(
  eng: EngineState,
  p: Player,
  dt: number,
  damageEnemy: TrapDamageEnemyFn,
): void {
  eng.volatileTraps = eng.volatileTraps || [];
  const maxTraps = eng.isTouch ? 3 : 4;

  if (!eng.eclipseArena && eng.elapsed >= (eng.nextVolatileTrapTime ?? 12)) {
    eng.nextVolatileTrapTime = eng.elapsed + (eng.mode === 'hyper' ? 13 : 17);
    if (eng.volatileTraps.length < maxTraps) {
      spawnVolatileTrap(eng, p);
    }
  }

  for (let i = eng.volatileTraps.length - 1; i >= 0; i--) {
    const trap = eng.volatileTraps[i];
    trap.life -= dt;
    if (trap.life <= 0 || Math.hypot(trap.x - p.x, trap.y - p.y) > 1350) {
      eng.volatileTraps.splice(i, 1);
      continue;
    }

    // Handle primed chain-reaction countdown
    if (trap.primedTimer !== undefined) {
      trap.primedTimer -= dt;
      if (trap.primedTimer <= 0) {
        eng.volatileTraps.splice(i, 1);
        detonateVolatileTrap(eng, trap, damageEnemy, trap.chainDepth ?? 2);
      }
      continue;
    }

    // Trigger by Dashing near/through the trap OR hitting with any player projectile
    let triggered =
      p.dashTimer > 0 && Math.hypot(trap.x - p.x, trap.y - p.y) <= trap.radius + p.radius + 16;

    if (!triggered) {
      for (const proj of eng.projectiles) {
        const hitR = trap.radius + proj.radius + 4;
        const dx = proj.x - trap.x;
        const dy = proj.y - trap.y;
        if (dx * dx + dy * dy <= hitR * hitR) {
          triggered = true;
          break;
        }
      }
    }

    if (triggered) {
      eng.volatileTraps.splice(i, 1);
      detonateVolatileTrap(eng, trap, damageEnemy, 1);
    }
  }
}

export function spawnBountyTarget(eng: EngineState, viewW: number, viewH: number): Enemy | null {
  const p = eng.player;
  if (!p) return null;

  const pool: EnemyId[] =
    eng.elapsed < 85
      ? ['werewolf', 'hellhound', 'cultist']
      : ['knight', 'wraith', 'gargoyle', 'demon', 'werewolf'];
  const picked = pool[Math.floor(Math.random() * pool.length)];

  const ang = Math.random() * Math.PI * 2;
  const dist = Math.min(440, Math.hypot(viewW, viewH) * 0.44);
  const foe = spawnEnemy(eng, viewW, viewH, picked, {
    x: p.x + Math.cos(ang) * dist,
    y: p.y + Math.sin(ang) * dist,
  });

  foe.isMiniBoss = true;
  foe.isBounty = true;
  foe.maxHp = Math.round(foe.maxHp * 3.4);
  foe.hp = foe.maxHp;
  foe.speed *= 1.1;
  foe.radius = Math.round(foe.radius * 1.28);
  foe.xp *= 5;

  const duration = 24;
  eng.bounty = {
    enemyName: foe.type.name,
    timeLeft: duration,
    duration,
    rewardGold: 85 + Math.floor(eng.elapsed / 35) * 10,
  };
  eng.bannerText = `ALVO PROCURADO: ${foe.type.name.toUpperCase()} (${duration}s)`;
  eng.bannerTimer = 3.0;
  eng.screenFlash = { color: '#eab308', alpha: 0.16 };
  spawnParticles(eng, foe.x, foe.y, '#fde047', 22, 220);
  gameAudio.playBossWarning();
  return foe;
}

export function updateBountyContract(eng: EngineState, viewW: number, viewH: number, dt: number): void {
  if (eng.eclipseArena) return;

  if (!eng.bounty) {
    if (eng.elapsed >= (eng.nextBountyTime ?? 48)) {
      eng.nextBountyTime = eng.elapsed + 82;
      spawnBountyTarget(eng, viewW, viewH);
    }
    return;
  }

  const bountyEnemy = eng.enemies.find((e) => e.isBounty && e.hp > 0);
  if (!bountyEnemy) {
    eng.bounty = null;
    return;
  }

  eng.bounty.timeLeft -= dt;
  if (eng.bounty.timeLeft <= 0) {
    // Bounty escaped in a puff of golden mist
    bountyEnemy.hp = 0;
    bountyEnemy.dead = true;
    spawnParticles(eng, bountyEnemy.x, bountyEnemy.y, '#fde047', 16, 170);
    eng.floatingTexts.push(new FloatingText(bountyEnemy.x, bountyEnemy.y - 22, 'ESCAPOU!', '#fbbf24', 15));
    eng.bannerText = 'ALVO PROCURADO ESCAPOU!';
    eng.bannerTimer = 2.2;
    eng.bounty = null;
  }
}

export function handleBountyDefeated(
  eng: EngineState,
  enemy: Enemy,
  onDailyGold?: (gold: number) => void,
): void {
  const p = eng.player;
  if (!p) return;

  const rewardGold = eng.bounty?.rewardGold ?? 90;
  eng.bounty = null;
  eng.nextBountyTime = Math.max(eng.nextBountyTime ?? 0, eng.elapsed + 72);

  // Golden piñata coin & XP fountain!
  const coinCount = 10;
  const perCoin = Math.max(8, Math.round(rewardGold / coinCount));
  for (let c = 0; c < coinCount; c++) {
    const a = (Math.PI * 2 * c) / coinCount + Math.random() * 0.25;
    const d = 24 + Math.random() * 38;
    eng.pickups.push(new Pickup(enemy.x + Math.cos(a) * d, enemy.y + Math.sin(a) * d, 'gold', perCoin));
  }
  for (let g = 0; g < 5; g++) {
    const a = (Math.PI * 2 * g) / 5 + 0.3;
    const d = 18 + Math.random() * 30;
    eng.pickups.push(new Pickup(enemy.x + Math.cos(a) * d, enemy.y + Math.sin(a) * d, 'xp_purple', 14));
  }

  // Guaranteed rare power-up orb
  const rareOrbs = ['overdrive_orb', 'frenzy_orb', 'shield_orb', 'nuke'] as const;
  const orb = rareOrbs[Math.floor(Math.random() * rareOrbs.length)];
  eng.pickups.push(new Pickup(enemy.x, enemy.y - 10, orb, 1));

  eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 22);
  eng.comboCount = (eng.comboCount ?? 0) + 15;
  eng.maxCombo = Math.max(eng.maxCombo ?? 0, eng.comboCount);
  eng.comboTimer = 4.2;
  if ((eng.hitstopCooldown ?? 0) <= 0) {
    eng.hitstopTimer = Math.max(eng.hitstopTimer ?? 0, 0.032);
    eng.hitstopCooldown = 0.28;
  }
  if (eng.settings?.screenShake !== false) {
    eng.screenShake = Math.max(eng.screenShake, 11);
  }
  eng.screenFlash = { color: '#fde047', alpha: 0.22 };
  eng.visualEffects.push({
    kind: 'explosion',
    x: enemy.x,
    y: enemy.y,
    radius: 135,
    style: 'holy',
    evolved: true,
    life: 0.42,
    maxLife: 0.42,
  });
  spawnParticles(eng, enemy.x, enemy.y, '#fde047', 26, 260);
  eng.floatingTexts.push(
    new FloatingText(enemy.x, enemy.y - 28, '👑 RECOMPENSA COLETADA! +22% ULT', '#fde047', 18),
  );
  eng.bannerText = 'ALVO ABATIDO · JACKPOT DOURADO!';
  eng.bannerTimer = 2.8;
  onDailyGold?.(0);
  gameAudio.playChest();
}
