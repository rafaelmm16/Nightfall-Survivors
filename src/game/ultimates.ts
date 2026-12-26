import { gameAudio } from "./audio";
import { FloatingText, Projectile } from "./entities";
import { damageEclipsePillarsInRadius } from "./finalBoss";
import { spawnParticles } from "./spawner";
import { EngineState } from "./types";

export function triggerUltimate(eng: EngineState): boolean {
  const p = eng.player;
  if (!p || eng.state !== "playing" || (eng.ultCharge ?? 0) < 100) return false;
  eng.ultCharge = 0;
  eng.enemyProjectiles = [];
  if (eng.settings?.screenShake !== false) eng.screenShake = 14;
  eng.hitstopTimer = Math.max(eng.hitstopTimer ?? 0, 0.032);
  eng.screenFlash = { color: p.charDef.color || "#fde047", alpha: 0.34 };
  if ((eng.unlockedTalents ?? []).includes("arcane_key")) {
    eng.echoBuffTimer = Math.max(eng.echoBuffTimer ?? 0, 7.0);
  }
  p.triggerAttackAnim(0.36);
  gameAudio.playUltimate();

  const noHeal = (eng.curses ?? []).includes("no_heal");
  const charId = p.charDef.id;
  const ultInfo = p.charDef.ultimate;
  const baseDmg = Math.round(185 * p.damageMult);

  const damageRadius = (cx: number, cy: number, radius: number, dmg: number, knock = 300, slow = 0, burn = 0) => {
    damageEclipsePillarsInRadius(eng, cx, cy, radius, dmg);
    const hasPillars = (eng.eclipseArena?.pillars.length ?? 0) > 0;
    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - cx;
      const dy = e.y - cy;
      const d = Math.hypot(dx, dy);
      if (d <= radius) {
        const shieldMult = e.type.id === "boss_eclipse" && hasPillars ? 0.25 : 1;
        e.hp -= Math.max(1, Math.round(dmg * shieldMult));
        e.hitFlash = 0.14;
        if (slow > 0) e.slowTimer = Math.max(e.slowTimer, slow);
        if (burn > 0) e.burnTimer = Math.max(e.burnTimer, burn);
        if (!e.isBoss && knock > 0) {
          const len = d || 1;
          e.knockX += (dx / len) * knock;
          e.knockY += (dy / len) * knock;
        }
      }
    }
  };

  if (charId === "alaric") {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 4.0);
    p.invulnTimer = Math.max(p.invulnTimer, 1.0);
    if (!noHeal) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.25));
    eng.visualEffects.push({ kind: "whip", x: p.x, y: p.y, dir: 1, range: 260, evolved: true, life: 0.35, maxLife: 0.35 });
    eng.visualEffects.push({ kind: "whip", x: p.x, y: p.y, dir: -1, range: 260, evolved: true, life: 0.35, maxLife: 0.35 });
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 320, evolved: true, life: 0.4, maxLife: 0.4 });
    spawnParticles(eng, p.x, p.y, "#e11d48", 30, 260);
    damageRadius(p.x, p.y, 330, Math.round(baseDmg * 1.15), 340);
  } else if (charId === "lyra") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.0);
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 220, evolved: true, life: 0.35, maxLife: 0.35 });
    spawnParticles(eng, p.x, p.y, "#c084fc", 26, 240);
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 460,
          vy: Math.sin(a) * 460,
          radius: 10,
          damage: 95,
          pierce: 4,
          life: 1.8,
          color: "#c084fc",
          weaponId: "wand",
          homing: true,
          evolved: true,
        }),
      );
    }
    for (const pk of eng.pickups) {
      if (pk.kind.startsWith("xp_") || pk.kind === "gold") pk.magnetized = true;
    }
  } else if (charId === "gideon") {
    p.invulnTimer = Math.max(p.invulnTimer, 3.5);
    p.parryWindowTimer = Math.max(p.parryWindowTimer, 3.5);
    p.parryFlashTimer = 0.5;
    if (!noHeal) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 340, evolved: true, life: 0.45, maxLife: 0.45 });
    spawnParticles(eng, p.x, p.y, "#fbbf24", 30, 260);
    damageRadius(p.x, p.y, 340, baseDmg, 460, 2.0);
  } else if (charId === "vesper") {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 5.0);
    p.dashCooldown = 0;
    p.invulnTimer = Math.max(p.invulnTimer, 1.2);
    spawnParticles(eng, p.x, p.y, "#06b6d4", 26, 260);
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 620,
          vy: Math.sin(a) * 620,
          radius: 9,
          damage: 115,
          pierce: 6,
          life: 1.2,
          color: "#22d3ee",
          weaponId: "dagger",
          angle: a,
          evolved: true,
        }),
      );
    }
  } else if (charId === "ignis") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.0);
    const targets = eng.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= 440);
    for (let i = 0; i < 7; i++) {
      const t = targets.length > 0 ? targets[i % targets.length] : null;
      const a = (Math.PI * 2 * i) / 7;
      const mx = t ? t.x + (Math.random() - 0.5) * 30 : p.x + Math.cos(a) * 160;
      const my = t ? t.y + (Math.random() - 0.5) * 30 : p.y + Math.sin(a) * 160;
      eng.visualEffects.push({ kind: "explosion", x: mx, y: my, radius: 135, evolved: true, life: 0.4, maxLife: 0.4 });
      spawnParticles(eng, mx, my, "#f97316", 12, 220);
      damageRadius(mx, my, 140, Math.round(baseDmg * 1.1), 220, 0, 4.5);
    }
  } else if (charId === "aurelia") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.6);
    if (!noHeal) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.3));
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 370, evolved: true, life: 0.45, maxLife: 0.45 });
    spawnParticles(eng, p.x, p.y, "#eab308", 28, 250);
    damageRadius(p.x, p.y, 370, baseDmg, 380, 1.5);
    const strongest = [...eng.enemies]
      .filter((e) => e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= 450)
      .sort((a, b) => b.hp - a.hp)
      .slice(0, 5);
    for (const e of strongest) {
      eng.visualEffects.push({ kind: "lightning", x: e.x, y: e.y, radius: 85, evolved: true, life: 0.3, maxLife: 0.3 });
      damageRadius(e.x, e.y, 90, Math.round(baseDmg * 0.85), 140);
    }
  } else if (charId === "selene") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.2);
    eng.freezeTimer = Math.max(eng.freezeTimer ?? 0, 5.5);
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 340, evolved: true, life: 0.4, maxLife: 0.4 });
    spawnParticles(eng, p.x, p.y, "#38bdf8", 30, 260);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 480,
          vy: Math.sin(a) * 480,
          radius: 11,
          damage: 105,
          pierce: 4,
          life: 1.5,
          color: "#7dd3fc",
          weaponId: "frost",
          aoeRadius: 60,
          evolved: true,
        }),
      );
    }
    for (const pk of eng.pickups) {
      if (pk.kind.startsWith("xp_") || pk.kind === "gold") pk.magnetized = true;
    }
  } else if (charId === "moros") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.2);
    spawnParticles(eng, p.x, p.y, "#c084fc", 28, 250);
    for (const e of eng.enemies) {
      if (e.hp > 0 && !e.isBoss && Math.hypot(e.x - p.x, e.y - p.y) <= 380 && e.hp <= e.maxHp * 0.45) {
        e.hp = 0;
        e.hitFlash = 0.15;
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 430,
          vy: Math.sin(a) * 430,
          radius: 19,
          damage: 135,
          pierce: 99,
          life: 1.5,
          spin: 18,
          color: "#e879f9",
          weaponId: "scythe",
          evolved: true,
        }),
      );
    }
  } else if (charId === "kaelen") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.2);
    if (!noHeal) p.hp = Math.min(p.maxHp, p.hp + 20);
    spawnParticles(eng, p.x, p.y, "#0ea5e9", 26, 240);
    const targets = eng.enemies
      .filter((e) => e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= 440)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, 12);
    let prevX = p.x;
    let prevY = p.y;
    for (const e of targets) {
      eng.visualEffects.push({
        kind: "chain",
        x: prevX,
        y: prevY,
        x2: e.x,
        y2: e.y,
        evolved: true,
        life: 0.42,
        maxLife: 0.42,
      });
      prevX = e.x;
      prevY = e.y;
      e.hp -= Math.round(baseDmg * 1.15);
      e.hitFlash = 0.14;
      e.slowTimer = Math.max(e.slowTimer, 3.0);
    }
  } else if (charId === "seraphina") {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 4.0);
    p.invulnTimer = Math.max(p.invulnTimer, 2.2);
    spawnParticles(eng, p.x, p.y, "#e879f9", 28, 250);
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 520,
          vy: Math.sin(a) * 520,
          radius: 10,
          damage: 105,
          pierce: 4,
          life: 1.6,
          color: i % 2 === 0 ? "#e879f9" : "#38bdf8",
          weaponId: "mirror_blade",
          homing: true,
          bounce: true,
          evolved: true,
        }),
      );
    }
  } else if (charId === "valerius") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.5);
    if (!noHeal) p.healWithShield(Math.round(p.maxHp * 0.25));
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 300, evolved: true, style: "holy", life: 0.4, maxLife: 0.4 });
    spawnParticles(eng, p.x, p.y, "#fde047", 28, 250);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 520,
          vy: Math.sin(a) * 520,
          radius: 16,
          damage: 125,
          pierce: 10,
          life: 1.4,
          color: "#fde047",
          weaponId: "holy_sword",
          angle: a,
          evolved: true,
        }),
      );
    }
  } else if (charId === "pyra") {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 5.0);
    p.invulnTimer = Math.max(p.invulnTimer, 1.2);
    spawnParticles(eng, p.x, p.y, "#f97316", 30, 260);
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 560,
          vy: Math.sin(a) * 560,
          radius: 11,
          damage: 110,
          pierce: 5,
          life: 1.3,
          color: i % 2 === 0 ? "#fde047" : "#f97316",
          weaponId: "ember_fan",
          angle: a,
          evolved: true,
        }),
      );
    }
    damageRadius(p.x, p.y, 280, Math.round(baseDmg * 0.9), 260, 0, 4.0);
  } else if (charId === "orion") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.4);
    for (const pk of eng.pickups) {
      if (pk.kind.startsWith("xp_") || pk.kind === "gold") pk.magnetized = true;
    }
    const pool = eng.enemies.filter((e) => e.hp > 0);
    for (let i = 0; i < 10; i++) {
      const target = pool.length > 0 ? pool[i % pool.length] : null;
      const angle = (Math.PI * 2 * i) / 10;
      const tx = target ? target.x : p.x + Math.cos(angle) * 180;
      const ty = target ? target.y : p.y + Math.sin(angle) * 180;
      eng.visualEffects.push({
        kind: "explosion",
        x: tx,
        y: ty,
        radius: 135,
        style: "arcane",
        evolved: true,
        life: 0.42,
        maxLife: 0.42,
      });
      spawnParticles(eng, tx, ty, i % 2 === 0 ? "#fde047" : "#c084fc", 10, 210);
      damageRadius(tx, ty, 135, Math.round(baseDmg * 0.85), 190);
    }
  } else if (charId === "freya") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.6);
    p.shield += 45;
    spawnParticles(eng, p.x, p.y, "#7dd3fc", 30, 250);
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 510,
          vy: Math.sin(a) * 510,
          radius: 15,
          damage: 118,
          pierce: 99,
          life: 1.6,
          spin: 20,
          color: i % 2 === 0 ? "#bae6fd" : "#38bdf8",
          weaponId: "frost_scythe",
          aoeRadius: 54,
          evolved: true,
        }),
      );
    }
    damageRadius(p.x, p.y, 260, Math.round(baseDmg * 0.7), 220, 4.0);
  } else if (charId === "nyx") {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 5.0);
    p.invulnTimer = Math.max(p.invulnTimer, 1.2);
    const targets = eng.enemies
      .filter((e) => e.hp > 0)
      .sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2))
      .slice(0, 12);
    let prevX = p.x;
    let prevY = p.y;
    for (const e of targets) {
      eng.visualEffects.push({
        kind: "chain",
        x: prevX,
        y: prevY,
        x2: e.x,
        y2: e.y,
        evolved: true,
        life: 0.35,
        maxLife: 0.35,
      });
      eng.visualEffects.push({
        kind: "lightning",
        x: e.x,
        y: e.y,
        radius: 75,
        evolved: true,
        life: 0.3,
        maxLife: 0.3,
      });
      e.hp -= Math.round(baseDmg * 1.1);
      e.hitFlash = 0.14;
      e.slowTimer = Math.max(e.slowTimer, 2.5);
      prevX = e.x;
      prevY = e.y;
    }
    spawnParticles(eng, p.x, p.y, "#fde047", 24, 240);
  } else if (charId === "draven") {
    p.invulnTimer = Math.max(p.invulnTimer, 1.8);
    const pullRadius = 420;
    for (const e of eng.enemies) {
      if (e.hp <= 0 || e.isBoss) continue;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d > 48 && d <= pullRadius) {
        const pull = Math.min(d - 44, (1 - d / pullRadius) * 190 + 65);
        e.x += (dx / d) * pull;
        e.y += (dy / d) * pull;
        e.slowTimer = Math.max(e.slowTimer, 2.5);
      }
    }
    eng.visualEffects.push({
      kind: "explosion",
      x: p.x,
      y: p.y,
      radius: 340,
      style: "arcane",
      evolved: true,
      life: 0.48,
      maxLife: 0.48,
    });
    spawnParticles(eng, p.x, p.y, "#a855f7", 34, 270);
    damageRadius(p.x, p.y, 340, Math.round(baseDmg * 1.25), 0, 2.5);
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 290,
          vy: Math.sin(a) * 290,
          radius: 15,
          damage: 135,
          pierce: 5,
          life: 2.2,
          spin: 8,
          color: i % 2 === 0 ? "#c084fc" : "#9333ea",
          weaponId: "void_orb",
          aoeRadius: 115,
          gravityPull: 185,
          evolved: true,
        }),
      );
    }
  } else if (charId === "isolde") {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 5.0);
    p.invulnTimer = Math.max(p.invulnTimer, 1.4);
    if (!noHeal) p.healWithShield(Math.round(p.maxHp * 0.18));
    eng.visualEffects.push({
      kind: "explosion",
      x: p.x,
      y: p.y,
      radius: 260,
      style: "blood",
      evolved: true,
      life: 0.36,
      maxLife: 0.36,
    });
    spawnParticles(eng, p.x, p.y, "#f43f5e", 32, 260);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + 0.2;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * 510,
          vy: Math.sin(a) * 510,
          radius: 15,
          damage: 112,
          pierce: 99,
          life: 3.4,
          spin: 24,
          color: i % 2 === 0 ? "#f43f5e" : "#e11d48",
          weaponId: "sawblade",
          screenBounce: true,
          evolved: true,
        }),
      );
    }
  } else {
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 3.0);
    p.invulnTimer = Math.max(p.invulnTimer, 0.8);
    eng.visualEffects.push({ kind: "explosion", x: p.x, y: p.y, radius: 340, evolved: true, life: 0.45, maxLife: 0.45 });
    spawnParticles(eng, p.x, p.y, "#fde047", 28, 260);
    damageRadius(p.x, p.y, 350, baseDmg, 320);
  }

  eng.floatingTexts.push(
    new FloatingText(p.x, p.y - 34, `${ultInfo.icon} ${ultInfo.name.toUpperCase()}!`, p.charDef.color || "#fde047", 19),
  );
  return true;
}
