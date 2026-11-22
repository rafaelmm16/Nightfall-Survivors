import { gameAudio } from './audio';
import { ENEMY_TYPES } from './data';
import { Enemy, FloatingText } from './entities';
import { applyPlayerHazardDamage, HazardCallbacks } from './engineHelpers';
import { spawnParticles } from './spawner';
import { EngineState } from './types';

export function spawnFinalEclipseBoss(eng: EngineState): void {
  const p = eng.player;
  if (!p || eng.finalBossSpawned) return;
  eng.finalBossSpawned = true;
  eng.merchant = null;

  const arenaRadius = 430;
  eng.eclipseArena = {
    cx: p.x,
    cy: p.y,
    radius: arenaRadius,
    phase: 1,
    laserAngle: 0,
    pillars: [],
  };

  // Clear weak enemies to focus on the Final Boss duel
  eng.enemies = eng.enemies.filter((e) => e.isBoss);

  const boss = new Enemy(ENEMY_TYPES.boss_eclipse, p.x, p.y - 240, 1.35, 1.15, 1);
  boss.attackCooldown = 2.0;
  eng.enemies.push(boss);

  eng.bannerText = '🌑 CHEFE FINAL: O SENHOR DO ECLIPSE DESPERTOU!';
  eng.bannerTimer = 4.0;
  eng.screenFlash = { color: '#9333ea', alpha: 0.42 };
  if (eng.settings?.screenShake !== false) eng.screenShake = 18;
  gameAudio.playBossWarning();
  spawnParticles(eng, boss.x, boss.y, '#e879f9', 36, 280);
}

export function updateEclipseArena(
  eng: EngineState,
  dt: number,
  cb: HazardCallbacks,
): { bossDefeated: boolean; gameOver: boolean } {
  const arena = eng.eclipseArena;
  const p = eng.player;
  if (!arena || !p) return { bossDefeated: false, gameOver: false };

  // Keep player (and P2) inside the Runic Arena
  const clampToArena = (unit: { x: number; y: number; radius: number }) => {
    const dx = unit.x - arena.cx;
    const dy = unit.y - arena.cy;
    const d = Math.hypot(dx, dy);
    const maxD = arena.radius - unit.radius - 6;
    if (d > maxD && d > 0) {
      unit.x = arena.cx + (dx / d) * maxD;
      unit.y = arena.cy + (dy / d) * maxD;
    }
  };
  clampToArena(p);
  if (eng.player2 && eng.player2.hp > 0) clampToArena(eng.player2);

  const boss = eng.enemies.find((e) => e.type.id === 'boss_eclipse' && e.hp > 0);
  if (!boss) {
    eng.eclipseArena = null;
    eng.finalBossDefeated = true;
    p.gold += 300;
    cb.onDailyProgress?.({ gold: 300 });
    return { bossDefeated: true, gameOver: false };
  }

  const hpRatio = boss.hp / boss.maxHp;

  // Phase 2 transition: spawn 3 Obsidian Shield Pillars
  if (arena.phase === 1 && hpRatio <= 0.65) {
    arena.phase = 2;
    arena.pillars = [0, 1, 2].map((i) => {
      const a = (Math.PI * 2 * i) / 3 - Math.PI / 2;
      return {
        x: arena.cx + Math.cos(a) * (arena.radius * 0.62),
        y: arena.cy + Math.sin(a) * (arena.radius * 0.62),
        radius: 26,
        hp: Math.round(320 * p.damageMult),
        maxHp: Math.round(320 * p.damageMult),
      };
    });
    eng.bannerText = '🌑 FASE 2: DESTRUA OS PILARES DE OBSIDIANA!';
    eng.bannerTimer = 3.5;
    eng.screenFlash = { color: '#c084fc', alpha: 0.3 };
    gameAudio.playBossWarning();
  }

  // Phase 3 transition: Rotating Eclipse Lasers
  if (arena.phase < 3 && hpRatio <= 0.32) {
    arena.phase = 3;
    arena.pillars = [];
    boss.enraged = true;
    boss.speed *= 1.2;
    eng.bannerText = '🔥 FASE FINAL: LASERS DO ECLIPSE ATIVADOS!';
    eng.bannerTimer = 3.5;
    eng.screenFlash = { color: '#f43f5e', alpha: 0.35 };
    gameAudio.playBossWarning();
  }

  // Damage pillars with player projectiles
  for (let i = arena.pillars.length - 1; i >= 0; i--) {
    const pil = arena.pillars[i];
    for (let j = eng.projectiles.length - 1; j >= 0; j--) {
      const proj = eng.projectiles[j];
      if (proj.hitPillars.has(pil)) continue;
      const dx = proj.x - pil.x;
      const dy = proj.y - pil.y;
      const r = pil.radius + proj.radius;
      if (dx * dx + dy * dy <= r * r) {
        proj.hitPillars.add(pil);
        pil.hp -= proj.damage;
        proj.pierce--;
        spawnParticles(eng, pil.x, pil.y, '#c084fc', 3, 100);
        if (proj.pierce <= 0) {
          eng.projectiles[j] = eng.projectiles[eng.projectiles.length - 1];
          eng.projectiles.pop();
        }
      }
    }
    if (pil.hp <= 0) {
      arena.pillars.splice(i, 1);
      spawnParticles(eng, pil.x, pil.y, '#fde047', 20, 220);
      eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 18);
      eng.floatingTexts.push(new FloatingText(pil.x, pil.y - 20, '💥 PILAR DESTRUÍDO!', '#fde047', 16));
      gameAudio.playChest();
    }
  }

  // Phase 3 rotating twin laser beams
  if (arena.phase === 3) {
    arena.laserAngle += dt * 0.58;
    for (let b = 0; b < 2; b++) {
      const ang = arena.laserAngle + b * Math.PI;
      const lx = Math.cos(ang);
      const ly = Math.sin(ang);
      const rx = p.x - boss.x;
      const ry = p.y - boss.y;
      const projDist = rx * lx + ry * ly;
      if (projDist > 24 && projDist < arena.radius * 1.6) {
        const perpDist = Math.abs(rx * ly - ry * lx);
        if (perpDist <= p.radius + 10) {
          if (applyPlayerHazardDamage(eng, p, 26, 8, spawnParticles, cb, true)) {
            return { bossDefeated: false, gameOver: true };
          }
        }
      }
    }
  }

  return { bossDefeated: false, gameOver: false };
}
