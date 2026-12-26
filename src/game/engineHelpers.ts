import { recordAdaptiveDamage, recordAdaptiveRevival } from "./adaptiveDifficulty";
import { gameAudio } from "./audio";
import { EnemyId, WEAPONS, WeaponId } from "./data";
import { Enemy, FloatingText, Pickup, Player, Projectile } from "./entities";
import { EngineState, NightEventKind } from "./types";

export interface HazardCallbacks {
  onClearInputs: () => void;
  onGameOver: (elapsed: number, kills: number, level: number, gold: number) => void;
  onDailyProgress?: (patch: {
    kills?: number;
    bosses?: number;
    gold?: number;
    shrines?: number;
    elapsed?: number;
    level?: number;
    combo?: number;
  }) => void;
}

export type SpawnParticlesFn = (
  eng: EngineState,
  x: number,
  y: number,
  color: string,
  count: number,
  speed?: number,
) => void;

export function applyPlayerHazardDamage(
  eng: EngineState,
  p: Player,
  amount: number,
  shake: number,
  spawnParticles: SpawnParticlesFn,
  cb: HazardCallbacks,
  emitBlood = false,
): boolean {
  const isPerfectParry = p.parryWindowTimer > 0;
  if (!isPerfectParry && p.invulnTimer > 0) return false;
  // Prevent multi-frame parry spam during Gideon's 3.5s Ultimate Perfect Parry
  if (isPerfectParry && p.parryFlashTimer > 0.15) return false;
  if (isPerfectParry || (p.parryChance > 0 && Math.random() < p.parryChance)) {
    p.invulnTimer = Math.max(p.invulnTimer, 0.42);
    if (p.parryWindowTimer <= 0.5) {
      p.parryWindowTimer = 0;
    }
    p.parryFlashTimer = 0.35;
    p.dashCooldown *= 0.65;
    eng.screenFlash = { color: isPerfectParry ? "#fde047" : "#38bdf8", alpha: isPerfectParry ? 0.14 : 0.1 };
    if (!(eng.curses || []).includes("no_heal")) {
      const bastionKey = (eng.unlockedTalents ?? []).includes("bastion_key");
      p.healWithShield((isPerfectParry ? 5 : 3) + (bastionKey ? 12 : 0));
    }
    if ((eng.unlockedTalents ?? []).includes("bastion_key")) {
      eng.parryHasteTimer = Math.max(eng.parryHasteTimer ?? 0, 4.0);
    }
    eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + (isPerfectParry ? 6 : 4));
    gameAudio.playParry(isPerfectParry);
    spawnParticles(eng, p.x, p.y, isPerfectParry ? "#fde047" : "#38bdf8", 10, 210);
    const shockR = isPerfectParry ? 140 : 120;
    eng.visualEffects.push({
      kind: "explosion",
      x: p.x,
      y: p.y,
      radius: shockR,
      evolved: true,
      life: 0.22,
      maxLife: 0.22,
    });
    const riposteDmg = Math.round((isPerfectParry ? 85 : 58) * p.damageMult);
    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= shockR) {
        e.hp -= riposteDmg;
        e.hitFlash = 0.14;
        e.slowTimer = Math.max(e.slowTimer, 1.8);
        if (!e.isBoss) {
          const len = d || 1;
          e.knockX += (dx / len) * 320;
          e.knockY += (dy / len) * 320;
        }
      }
    }
    if (eng.enemyProjectiles && eng.enemyProjectiles.length > 0) {
      const remaining = [];
      for (const ep of eng.enemyProjectiles) {
        if (Math.hypot(ep.x - p.x, ep.y - p.y) <= shockR + 20) {
          // Reflect enemy projectile back as a homing counter-bolt (raw damage; damageEnemy scales by damageMult)
          eng.projectiles.push(
            new Projectile({
              x: ep.x,
              y: ep.y,
              vx: -ep.vx * 1.9,
              vy: -ep.vy * 1.9,
              radius: 9,
              damage: 95,
              pierce: 2,
              life: 1.4,
              color: "#38bdf8",
              weaponId: p.charDef.startWeapon,
              homing: true,
            }),
          );
        } else {
          remaining.push(ep);
        }
      }
      eng.enemyProjectiles = remaining;
    }
    eng.floatingTexts.push(
      new FloatingText(
        p.x,
        p.y - 30,
        isPerfectParry ? "⚔️ PARRY PERFEITO!" : "⚔️ PARRY!",
        isPerfectParry ? "#fde047" : "#38bdf8",
        isPerfectParry ? 19 : 17,
      ),
    );
    return false;
  }
  const hpBefore = p.hp;
  const shieldBefore = p.shield;
  if (!p.takeDamage(amount)) return false;

  const hpLost = Math.max(0, Math.round(hpBefore - p.hp));
  const shieldLost = Math.max(0, Math.round(shieldBefore - p.shield));

  gameAudio.playPlayerHurt();
  if (eng.settings?.screenShake !== false) {
    eng.screenShake = Math.max(eng.screenShake, shake);
  }
  if (emitBlood && hpLost > 0 && eng.particles.length < 120) {
    spawnParticles(eng, p.x, p.y, "#ef4444", 8, 150);
  }
  if (hpLost > 0) {
    eng.floatingTexts.push(
      new FloatingText(p.x, p.y - 22, `-${hpLost}`, "#f43f5e", 16),
    );
  } else if (shieldLost > 0) {
    eng.floatingTexts.push(
      new FloatingText(p.x, p.y - 22, `ESCUDO -${shieldLost}`, "#6e99ab", 14),
    );
  }
  if (hpLost > 0 || shieldLost > 0) {
    recordAdaptiveDamage(eng, hpLost, shieldLost);
    if ((eng.unlockedTalents ?? []).includes("blood_3")) {
      p.furyBuffTimer = Math.max(p.furyBuffTimer, 3.5);
    }
  }
  const thornsLvl = p.passives.thorns || 0;
  if (thornsLvl > 0 || p.baseThornsDmg > 0) {
    const thornDmg = Math.round((38 * thornsLvl + p.baseThornsDmg) * p.damageMult);
    eng.visualEffects.push({
      kind: "explosion",
      x: p.x,
      y: p.y,
      radius: 130,
      life: 0.25,
      maxLife: 0.25,
    });
    spawnParticles(eng, p.x, p.y, "#e11d48", 12, 180);
    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= 135) {
        e.hp -= thornDmg;
        e.hitFlash = 0.1;
        if (!e.isBoss) {
          const len = d || 1;
          e.knockX += (dx / len) * 240;
          e.knockY += (dy / len) * 240;
        }
      }
    }
  }
  if (eng.activeChallenge?.kind === "no_hit") {
    eng.activeChallenge = null;
    eng.challengeCooldown = 28;
    eng.bannerText = "DESAFIO INTOCÁVEL FALHOU";
    eng.bannerTimer = 2.0;
  }
  if (p.hp <= 0) {
    if (p.revivalsUsed < (p.passives.revival || 0) + p.bonusRevivals) {
      p.revivalsUsed += 1;
      recordAdaptiveRevival(eng);
      p.hp = Math.max(1, Math.round(p.maxHp * 0.5));
      p.invulnTimer = 2.5;
      eng.screenShake = 14;
      eng.visualEffects.push({
        kind: "explosion",
        x: p.x,
        y: p.y,
        radius: 170,
        evolved: true,
        life: 0.5,
        maxLife: 0.5,
      });
      spawnParticles(eng, p.x, p.y, "#fde047", 26, 260);
      gameAudio.playRevive();
      eng.bannerText = "RESSURREIÇÃO DA FÊNIX";
      eng.bannerTimer = 2.8;
      return false;
    }
    eng.state = "gameover";
    gameAudio.playGameOver();
    cb.onClearInputs();
    cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
    return true;
  }
  return false;
}

export function updateShrines(
  eng: EngineState,
  p: Player,
  dt: number,
  spawnParticles: SpawnParticlesFn,
  cb: HazardCallbacks,
): void {
  eng.shrines = eng.shrines || [];
  if (eng.shrines.length < 2 && eng.elapsed >= 12) {
    const tooClose = eng.shrines.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 350);
    if (!tooClose && Math.random() < dt * 0.14) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 320 + Math.random() * 260;
      const kinds: Array<"fury" | "heal" | "gold" | "chaos" | "magnet" | "overdrive"> = [
        "fury",
        "heal",
        "gold",
        "chaos",
        "magnet",
        "overdrive",
      ];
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
        gameAudio.playShrine();
        cb.onDailyProgress?.({ shrines: 1 });
        if (eng.activeChallenge?.kind === "shrine") {
          eng.activeChallenge.progress += 1;
        }
        if (sh.kind === "fury") {
          p.furyBuffTimer = 20;
          spawnParticles(eng, sh.x, sh.y, "#f97316", 20, 210);
          eng.bannerText = "ALTAR DA FÚRIA · +40% DANO POR 20s";
          eng.bannerTimer = 2.6;
        } else if (sh.kind === "heal") {
          if ((eng.curses || []).includes("no_heal")) {
            p.gold += 35;
            cb.onDailyProgress?.({ gold: 35 });
            spawnParticles(eng, sh.x, sh.y, "#fbbf24", 20, 210);
            eng.bannerText = "MALDIÇÃO ATIVA · +35 OURO";
            eng.bannerTimer = 2.4;
          } else {
            const healAmt = Math.round(p.maxHp * 0.6);
            p.healWithShield(healAmt);
            spawnParticles(eng, sh.x, sh.y, "#4ade80", 20, 210);
            eng.bannerText = `FONTE SAGRADA · +${healAmt} HP / ESCUDO`;
            eng.bannerTimer = 2.4;
          }
        } else if (sh.kind === "magnet") {
          for (const pk of eng.pickups) {
            if (pk.kind.startsWith("xp_") || pk.kind === "gold") pk.magnetized = true;
          }
          for (let g = 0; g < 3; g++) {
            eng.pickups.push(new Pickup(sh.x + (g - 1) * 18, sh.y, "xp_purple", 12));
          }
          spawnParticles(eng, sh.x, sh.y, "#38bdf8", 22, 220);
          eng.bannerText = "ALTAR MAGNÉTICO · GEMAS E OURO ATRAÍDOS";
          eng.bannerTimer = 2.4;
        } else if (sh.kind === "overdrive") {
          eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 25);
          p.dashCooldown = 0;
          p.furyBuffTimer = Math.max(p.furyBuffTimer, 8);
          spawnParticles(eng, sh.x, sh.y, "#fde047", 24, 240);
          eng.bannerText = "ALTAR DE CARGA · +25% ESPECIAL & FÚRIA";
          eng.bannerTimer = 2.6;
        } else if (sh.kind === "chaos") {
          const wIds = (Object.keys(p.weapons) as WeaponId[]).filter((wId) => {
            const st = p.weapons[wId];
            return st && (eng.mode === "infinite" || st.level < WEAPONS[wId].maxLevel);
          });
          if (wIds.length > 0) {
            const pickW = wIds[Math.floor(Math.random() * wIds.length)];
            p.addWeapon(pickW, eng.mode === "infinite");
            p.gold += 25;
            cb.onDailyProgress?.({ gold: 25 });
            eng.bannerText = "ALTAR DO CAOS · ARMA APRIMORADA + 25 OURO";
          } else {
            p.gold += 75;
            cb.onDailyProgress?.({ gold: 75 });
            if (!(eng.curses || []).includes("no_heal")) {
              p.healWithShield(35);
            }
            eng.bannerText = "ALTAR DO CAOS · +75 OURO";
          }
          spawnParticles(eng, sh.x, sh.y, "#c084fc", 24, 230);
          eng.bannerTimer = 2.6;
        } else {
          p.gold += 50;
          cb.onDailyProgress?.({ gold: 50 });
          spawnParticles(eng, sh.x, sh.y, "#fbbf24", 20, 210);
          eng.bannerText = "OBELISCO DE OURO · +50 OURO";
          eng.bannerTimer = 2.4;
        }
      }
    } else if (sh.progress > 0) {
      sh.progress = Math.max(0, sh.progress - dt * 0.6);
    }
  }
}

export function updateBossHazards(
  eng: EngineState,
  p: Player,
  dt: number,
  spawnParticles: SpawnParticlesFn,
  cb: HazardCallbacks,
): boolean {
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
      if (d <= t.radius + p.radius * 0.7 && applyPlayerHazardDamage(eng, p, t.damage, 9, spawnParticles, cb)) {
        return true;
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
      // Keep ep in eng.enemyProjectiles so Parry can reflect the triggering projectile itself
      const listBefore = eng.enemyProjectiles;
      if (applyPlayerHazardDamage(eng, p, ep.damage, 7, spawnParticles, cb)) {
        const idx = (eng.enemyProjectiles || []).indexOf(ep);
        if (idx !== -1) eng.enemyProjectiles!.splice(idx, 1);
        return true;
      }
      if (eng.enemyProjectiles !== listBefore) {
        // Parry replaced eng.enemyProjectiles (reflected nearby projectiles) — stop iterating stale array
        break;
      }
      enemyProjs.splice(i, 1);
    } else if (d <= p.radius + ep.radius + 26 && p.grazeCooldown <= 0) {
      p.grazeCooldown = 0.45;
      p.dashCooldown = Math.max(0, p.dashCooldown - 0.3);
      p.gold += 3;
      if (eng.activeChallenge?.kind === "gold") {
        eng.activeChallenge.progress += 3;
      }
      cb.onDailyProgress?.({ gold: 3 });
      eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 1.5);
      gameAudio.playGraze();
      spawnParticles(eng, p.x, p.y, "#38bdf8", 5, 110);
      if (eng.floatingTexts.length < 40) {
        eng.floatingTexts.push(new FloatingText(p.x, p.y - 26, "⚡ ESQUIVA! +3🪙", "#7dd3fc", 13));
      }
    }
  }

  return false;
}

export function updateInGameChallenge(
  eng: EngineState,
  p: Player,
  dt: number,
  spawnParticles: SpawnParticlesFn,
  cb: HazardCallbacks,
): boolean {
  let leveledUp = false;
  if (!eng.activeChallenge) {
    eng.challengeCooldown = (eng.challengeCooldown ?? 30) - dt;
    if (eng.challengeCooldown <= 0) {
      const rewardScale = 1 + Math.floor(eng.elapsed / 60) * 0.18;
      const templates = [
        {
          id: "kills",
          title: "Ceifa Relâmpago",
          icon: "💀",
          kind: "kills" as const,
          target: 25 + Math.floor(eng.elapsed / 45) * 6,
          duration: 35,
          rewardGold: Math.round(65 * rewardScale),
          rewardXp: Math.round(60 * rewardScale),
        },
        {
          id: "gold",
          title: "Caça ao Tesouro",
          icon: "🪙",
          kind: "gold" as const,
          target: 20 + Math.floor(eng.elapsed / 60) * 10,
          duration: 40,
          rewardGold: Math.round(75 * rewardScale),
          rewardXp: Math.round(55 * rewardScale),
        },
        {
          id: "no_hit",
          title: "Intocável",
          icon: "🛡️",
          kind: "no_hit" as const,
          target: 20,
          duration: 20,
          rewardGold: Math.round(85 * rewardScale),
          rewardXp: Math.round(75 * rewardScale),
        },
        {
          id: "survive",
          title: "Fôlego de Ferro",
          icon: "⏱️",
          kind: "survive" as const,
          target: 25,
          duration: 25,
          rewardGold: Math.round(60 * rewardScale),
          rewardXp: Math.round(60 * rewardScale),
        },
        {
          id: "destructibles",
          title: "Caça às Urnas",
          icon: "🏺",
          kind: "destructibles" as const,
          target: 5,
          duration: 35,
          rewardGold: Math.round(70 * rewardScale),
          rewardXp: Math.round(65 * rewardScale),
        },
        {
          id: "shrine",
          title: "Ritual Sagrado",
          icon: "🔥",
          kind: "shrine" as const,
          target: 1,
          duration: 45,
          rewardGold: Math.round(95 * rewardScale),
          rewardXp: Math.round(85 * rewardScale),
        },
        {
          id: "combo",
          title: "Ritmo Letal",
          icon: "⚡",
          kind: "combo" as const,
          target: Math.min(180, 35 + Math.floor(eng.elapsed / 45) * 12),
          duration: 32,
          rewardGold: Math.round(90 * rewardScale),
          rewardXp: Math.round(85 * rewardScale),
        },
      ];
      const candidates = templates.filter((t) => t.id !== eng.lastChallengeId);
      const pool = candidates.length > 0 ? candidates : templates;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      eng.lastChallengeId = pick.id;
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
      eng.bannerText = `MISSÃO: ${pick.title}`;
      eng.bannerTimer = 3.2;
    }
  } else {
    const ch = eng.activeChallenge;
    ch.timeLeft -= dt;
    if (ch.kind === "survive" || ch.kind === "no_hit") {
      ch.progress = Math.min(ch.target, ch.progress + dt);
    } else if (ch.kind === "combo") {
      ch.progress = Math.min(ch.target, Math.max(ch.progress, eng.comboCount ?? 0));
    }
    if (ch.progress >= ch.target) {
      p.gold += ch.rewardGold;
      eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 15);
      const lvls = p.gainXpLevels(ch.rewardXp);
      if (lvls > 0) {
        eng.pendingLevelUps = (eng.pendingLevelUps ?? 0) + lvls;
        leveledUp = true;
      }
      cb.onDailyProgress?.({ gold: ch.rewardGold });
      spawnParticles(eng, p.x, p.y, "#fbbf24", 20, 210);
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 34, `+${ch.rewardGold} OURO · +${ch.rewardXp} XP · +15% ULT`, "#fde047", 14),
      );
      gameAudio.playLevelUp();
      eng.bannerText = `DESAFIO CONCLUÍDO · ${ch.title}`;
      eng.bannerTimer = 2.6;
      eng.activeChallenge = null;
      eng.challengeCooldown = 35;
    } else if (ch.timeLeft <= 0) {
      eng.bannerText = `DESAFIO EXPIRADO · ${ch.title}`;
      eng.bannerTimer = 2.0;
      eng.activeChallenge = null;
      eng.challengeCooldown = 30;
    }
  }
  return leveledUp;
}

export function updateDestructibles(
  eng: EngineState,
  p: Player,
  dt: number,
  spawnParticles: SpawnParticlesFn,
): void {
  eng.destructibles = eng.destructibles || [];
  if (eng.destructibles.length < 5 && Math.random() < dt * 0.4) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 250 + Math.random() * 380;
    eng.destructibles.push({
      id: `dest_${Math.floor(eng.elapsed * 10)}_${Math.random().toString(36).slice(2, 6)}`,
      kind: Math.random() < 0.55 ? "urn" : "crate",
      x: p.x + Math.cos(ang) * dist,
      y: p.y + Math.sin(ang) * dist,
      radius: 16,
      hp: 1,
    });
  }

  for (let i = eng.destructibles.length - 1; i >= 0; i--) {
    const d = eng.destructibles[i];
    if (Math.hypot(d.x - p.x, d.y - p.y) > 1350) {
      eng.destructibles.splice(i, 1);
      continue;
    }
    let broken = p.dashTimer > 0 && Math.hypot(d.x - p.x, d.y - p.y) <= d.radius + p.radius + 6;
    if (!broken) {
      for (const proj of eng.projectiles) {
        const r = d.radius + proj.radius;
        if ((proj.x - d.x) ** 2 + (proj.y - d.y) ** 2 <= r * r) {
          broken = true;
          break;
        }
      }
    }
    if (broken) {
      eng.destructibles.splice(i, 1);
      gameAudio.playBreakDestructible();
      if (eng.activeChallenge?.kind === "destructibles") {
        eng.activeChallenge.progress += 1;
      }
      spawnParticles(eng, d.x, d.y, d.kind === "urn" ? "#cbd5e1" : "#d97706", 10, 140);
      const roll = Math.random();
      const noHeal = (eng.curses || []).includes("no_heal");
      if (roll < 0.40 || (roll < 0.56 && noHeal)) eng.pickups.push(new Pickup(d.x, d.y, "gold", 16));
      else if (roll < 0.56) eng.pickups.push(new Pickup(d.x, d.y, "heal", 30));
      else if (roll < 0.65) eng.pickups.push(new Pickup(d.x, d.y, "magnet", 1));
      else if (roll < 0.73) eng.pickups.push(new Pickup(d.x, d.y, "shield_orb", 1));
      else if (roll < 0.80) eng.pickups.push(new Pickup(d.x, d.y, "overdrive_orb", 1));
      else if (roll < 0.85) eng.pickups.push(new Pickup(d.x, d.y, "freeze_all", 1));
      else if (roll < 0.90) eng.pickups.push(new Pickup(d.x, d.y, "frenzy_orb", 1));
      else if (roll < 0.935) eng.pickups.push(new Pickup(d.x, d.y, "blood_chalice", 1));
      else if (roll < 0.965) eng.pickups.push(new Pickup(d.x, d.y, "chrono_orb", 1));
      else if (roll < 0.985) eng.pickups.push(new Pickup(d.x, d.y, "golden_nova", 1));
      else eng.pickups.push(new Pickup(d.x, d.y, "nuke", 1));
    }
  }
}

const NIGHT_EVENT_DEFS: Array<{
  kind: NightEventKind;
  title: string;
  subtitle: string;
  icon: string;
  duration: number;
}> = [
  {
    kind: "blood_moon",
    title: "Lua de Sangue",
    subtitle: "2x XP & Ouro · Inimigos +20% vel.",
    icon: "🩸",
    duration: 25,
  },
  {
    kind: "swarm",
    title: "Cerco do Enxame",
    subtitle: "Duas ondas de morcegos e aranhas",
    icon: "🦇",
    duration: 18,
  },
  {
    kind: "arcane_storm",
    title: "Tempestade Arcana",
    subtitle: "Raios fulminam inimigos no campo",
    icon: "⚡",
    duration: 22,
  },
  {
    kind: "meteor_rain",
    title: "Chuva de Meteoros",
    subtitle: "Meteoros incineram hordas e soltam ouro",
    icon: "☄️",
    duration: 20,
  },
  {
    kind: "treasure_rush",
    title: "Corrida dos Goblins",
    subtitle: "Goblins do Tesouro e moedas pelo mapa",
    icon: "🪙",
    duration: 18,
  },
  {
    kind: "eclipse_rift",
    title: "Fenda do Eclipse",
    subtitle: "Elites com orbe raro · +50% XP",
    icon: "🌑",
    duration: 22,
  },
];

function spawnSwarmRing(
  eng: EngineState,
  p: Player,
  count: number,
  viewW: number,
  viewH: number,
  spawnEnemyFn: (eng: EngineState, viewW: number, viewH: number, forceType?: EnemyId) => Enemy,
): void {
  const dist = Math.min(viewW, viewH) * 0.48 + 44;
  for (let k = 0; k < count; k++) {
    const ang = (Math.PI * 2 * k) / count;
    const mob = spawnEnemyFn(eng, viewW, viewH, k % 2 === 0 ? "bat" : "spider");
    mob.x = p.x + Math.cos(ang) * dist;
    mob.y = p.y + Math.sin(ang) * dist;
  }
}

export function triggerNightEvent(
  eng: EngineState,
  p: Player,
  viewW: number,
  viewH: number,
  spawnParticles: SpawnParticlesFn,
  spawnEnemyFn: (eng: EngineState, viewW: number, viewH: number, forceType?: EnemyId) => Enemy,
  forcedKind?: NightEventKind,
): void {
  const candidates = forcedKind
    ? NIGHT_EVENT_DEFS.filter((d) => d.kind === forcedKind)
    : NIGHT_EVENT_DEFS.filter((d) => d.kind !== eng.lastNightEventKind);
  const pool = candidates.length > 0 ? candidates : NIGHT_EVENT_DEFS;
  const pick = pool[Math.floor(Math.random() * pool.length)];

  eng.lastNightEventKind = pick.kind;
  eng.nightEvent = {
    kind: pick.kind,
    title: pick.title,
    subtitle: pick.subtitle,
    icon: pick.icon,
    duration: pick.duration,
    timeLeft: pick.duration,
    midWaveTriggered: false,
  };
  eng.bannerText = `EVENTO · ${pick.title.toUpperCase()}`;
  eng.bannerTimer = 3.2;
  gameAudio.playNightEvent();

  if (pick.kind === "blood_moon") {
    eng.screenFlash = { color: "#991b1b", alpha: 0.22 };
  } else if (pick.kind === "swarm") {
    spawnSwarmRing(eng, p, 14, viewW, viewH, spawnEnemyFn);
    eng.screenFlash = { color: "#7f1d1d", alpha: 0.16 };
  } else if (pick.kind === "arcane_storm") {
    eng.screenFlash = { color: "#0284c7", alpha: 0.18 };
  } else if (pick.kind === "meteor_rain") {
    eng.screenFlash = { color: "#ea580c", alpha: 0.2 };
  } else if (pick.kind === "treasure_rush") {
    eng.screenFlash = { color: "#ca8a04", alpha: 0.2 };
    for (let g = 0; g < 3; g++) {
      const ang = (Math.PI * 2 * g) / 3 + Math.random() * 0.4;
      const dist = 230 + Math.random() * 70;
      const gob = spawnEnemyFn(eng, viewW, viewH, "treasure_goblin");
      gob.x = p.x + Math.cos(ang) * dist;
      gob.y = p.y + Math.sin(ang) * dist;
      spawnParticles(eng, gob.x, gob.y, "#fbbf24", 12, 160);
    }
    for (let c = 0; c < 10; c++) {
      const ang = (Math.PI * 2 * c) / 10 + Math.random() * 0.2;
      const dist = 140 + Math.random() * 140;
      eng.pickups.push(new Pickup(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, "gold", 14));
    }
  } else if (pick.kind === "eclipse_rift") {
    eng.screenFlash = { color: "#6b21a8", alpha: 0.24 };
    const eliteKinds: EnemyId[] = ["werewolf", "knight", "wraith"];
    for (let k = 0; k < 2; k++) {
      const ang = Math.PI * k + Math.random() * 0.6;
      const dist = 260 + Math.random() * 60;
      const eliteType = eliteKinds[Math.floor(Math.random() * eliteKinds.length)];
      const elite = spawnEnemyFn(eng, viewW, viewH, eliteType);
      elite.x = p.x + Math.cos(ang) * dist;
      elite.y = p.y + Math.sin(ang) * dist;
      elite.isMiniBoss = true;
      elite.maxHp = Math.round(elite.maxHp * 3.4);
      elite.hp = elite.maxHp;
      elite.radius = Math.round(elite.radius * 1.25);
      elite.xp *= 4;
      spawnParticles(eng, elite.x, elite.y, "#c084fc", 18, 190);
    }
    const orbKinds = ["overdrive_orb", "shield_orb", "frenzy_orb"] as const;
    const orbKind = orbKinds[Math.floor(Math.random() * orbKinds.length)];
    const orbAng = Math.random() * Math.PI * 2;
    eng.pickups.push(new Pickup(p.x + Math.cos(orbAng) * 145, p.y + Math.sin(orbAng) * 145, orbKind, 1));
  }
}

export function updateNightEvents(
  eng: EngineState,
  p: Player,
  dt: number,
  viewW: number,
  viewH: number,
  spawnParticles: SpawnParticlesFn,
  spawnEnemyFn: (eng: EngineState, viewW: number, viewH: number, forceType?: EnemyId) => Enemy,
  damageEnemyFn: (e: Enemy, dmg: number, wId: WeaponId) => void,
): void {
  if (!eng.nightEvent) {
    if (!eng.eclipseArena && eng.elapsed >= (eng.nextNightEventTime ?? 70)) {
      eng.nextNightEventTime = eng.elapsed + 85;
      triggerNightEvent(eng, p, viewW, viewH, spawnParticles, spawnEnemyFn);
    }
  } else {
    const ev = eng.nightEvent;
    ev.timeLeft -= dt;

    // Mid-event ambush / bonus triggers
    if (!ev.midWaveTriggered && ev.timeLeft <= ev.duration * 0.5) {
      ev.midWaveTriggered = true;
      if (ev.kind === "swarm") {
        spawnSwarmRing(eng, p, 10, viewW, viewH, spawnEnemyFn);
        eng.floatingTexts.push(new FloatingText(p.x, p.y - 34, "SEGUNDA ONDA DO ENXAME!", "#f97316", 15));
      } else if (ev.kind === "treasure_rush") {
        const ang = Math.random() * Math.PI * 2;
        const gob = spawnEnemyFn(eng, viewW, viewH, "treasure_goblin");
        gob.x = p.x + Math.cos(ang) * 250;
        gob.y = p.y + Math.sin(ang) * 250;
        spawnParticles(eng, gob.x, gob.y, "#fde047", 14, 170);
        eng.floatingTexts.push(new FloatingText(p.x, p.y - 34, "GOBLIN EXTRA APARECEU!", "#fbbf24", 15));
      }
    }

    if (ev.kind === "arcane_storm" && Math.random() < dt * 1.65 && eng.enemies.length > 0) {
      const target = eng.enemies[Math.floor(Math.random() * eng.enemies.length)];
      if (target && target.hp > 0) {
        eng.visualEffects.push({
          kind: "lightning",
          x: target.x,
          y: target.y,
          radius: 58,
          style: "arcane",
          life: 0.25,
          maxLife: 0.25,
        });
        spawnParticles(eng, target.x, target.y, "#38bdf8", 10, 180);
        damageEnemyFn(target, 75 + p.level * 3, "lightning");
      }
    } else if (ev.kind === "meteor_rain" && Math.random() < dt * 1.15) {
      const target =
        eng.enemies.length > 0 ? eng.enemies[Math.floor(Math.random() * eng.enemies.length)] : null;
      const mx = target ? target.x + (Math.random() - 0.5) * 40 : p.x + (Math.random() - 0.5) * 380;
      const my = target ? target.y + (Math.random() - 0.5) * 40 : p.y + (Math.random() - 0.5) * 280;
      const blastR = 92;
      eng.visualEffects.push({
        kind: "explosion",
        x: mx,
        y: my,
        radius: blastR,
        style: "fire",
        evolved: true,
        life: 0.34,
        maxLife: 0.34,
      });
      spawnParticles(eng, mx, my, "#fb923c", 14, 210);
      eng.screenShake = Math.max(eng.screenShake, 3.5);
      const dmg = 95 + p.level * 4;
      for (const e of eng.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - mx, e.y - my) <= blastR + e.radius) {
          damageEnemyFn(e, dmg, "meteor");
        }
      }
      if (Math.random() < 0.38) {
        eng.pickups.push(new Pickup(mx, my, Math.random() < 0.65 ? "gold" : "xp_green", 12));
      }
    } else if (ev.kind === "eclipse_rift" && Math.random() < dt * 0.7 && eng.enemies.length > 0) {
      // Arcane void pulse hurting random nearby enemies during eclipse rift
      const target = eng.enemies[Math.floor(Math.random() * eng.enemies.length)];
      if (target && target.hp > 0) {
        eng.visualEffects.push({
          kind: "aura",
          x: target.x,
          y: target.y,
          radius: 64,
          style: "arcane",
          life: 0.28,
          maxLife: 0.28,
        });
        spawnParticles(eng, target.x, target.y, "#c084fc", 9, 150);
        damageEnemyFn(target, 50 + p.level * 2, "void_orb");
      }
    }

    if (ev.timeLeft <= 0) {
      eng.nightEvent = null;
    }
  }
}

export function updateBiomeZones(
  eng: EngineState,
  p: Player,
  dt: number,
  damageEnemyFn: (e: Enemy, dmg: number, wId: WeaponId) => void,
): void {
  eng.biomeZones = eng.biomeZones || [];
  if (eng.biomeZones.length < 3 && eng.elapsed >= 8 && Math.random() < dt * 0.24) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 155 + Math.random() * 245;
    const kind =
      eng.mapId === "volcano"
        ? "magma"
        : eng.mapId === "glacier"
          ? "frost"
          : eng.mapId === "swamp"
            ? "acid"
            : eng.mapId === "cathedral"
              ? "sanctified"
              : eng.mapId === "abyss"
                ? "void_well"
                : eng.mapId === "desert"
                  ? "sandstorm"
                  : eng.mapId === "citadel"
                    ? "storm_spire"
                    : eng.mapId === "blood_forest"
                      ? "blood_bloom"
                      : eng.mapId === "sunken_ruins"
                        ? "tidal_surge"
                        : "spirit";
    eng.biomeZones.push({
      id: `bz_${Math.floor(eng.elapsed * 10)}_${Math.random().toString(36).slice(2, 6)}`,
      kind,
      x: p.x + Math.cos(ang) * dist,
      y: p.y + Math.sin(ang) * dist,
      radius:
        kind === "void_well" || kind === "sandstorm" || kind === "tidal_surge"
          ? 88
          : kind === "blood_bloom"
            ? 82
            : 78,
      life: 14,
      maxLife: 14,
    });
  }

  for (let i = eng.biomeZones.length - 1; i >= 0; i--) {
    const z = eng.biomeZones[i];
    z.life -= dt;
    if (z.life <= 0 || Math.hypot(p.x - z.x, p.y - z.y) > 1300) {
      eng.biomeZones.splice(i, 1);
      continue;
    }
    const playerDist = Math.hypot(p.x - z.x, p.y - z.y);
    const playerInside = playerDist <= z.radius + p.radius;

    // Tactical player interactions per biome
    if (playerInside) {
      if (z.kind === "spirit") {
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 0.45);
        eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + dt * 3.0);
      } else if (z.kind === "sanctified") {
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 0.45);
        if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt * 0.8);
        const maxShield = Math.round(p.maxHp * 0.38);
        if (p.shield < maxShield) {
          p.shield = Math.min(maxShield, p.shield + dt * 8);
        }
      } else if (z.kind === "magma") {
        // Fighting near volcanic fissures ignites ember fury
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 0.35);
      } else if (z.kind === "frost") {
        // Ice skating: rapid dash cooldown recovery inside frost zones
        if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt * 1.4);
      } else if (z.kind === "sandstorm") {
        // Tailwind surge: rapid dash recharge + mild fury
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 0.3);
        if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt * 1.6);
      } else if (z.kind === "storm_spire") {
        // Voltaic conduit: rapidly charges Ultimate while fighting inside the spire
        eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + dt * 5.5);
      } else if (z.kind === "blood_bloom") {
        // Sanguine floral altar: grants Fury + small heal/shield pulse unless no_heal curse is active
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 0.5);
        if (!(eng.curses || []).includes("no_heal")) {
          const healAmt = dt * 5.0;
          const missing = Math.max(0, p.maxHp - p.hp);
          const toHp = Math.min(missing, healAmt);
          p.hp += toHp;
          const overflow = healAmt - toHp;
          if (overflow > 0) {
            const maxShield = Math.round(p.maxHp * 0.35);
            if (p.shield < maxShield) {
              p.shield = Math.min(maxShield, p.shield + overflow * 1.1);
            }
          }
        }
      } else if (z.kind === "tidal_surge") {
        // Abyssal current: accelerates player dash cooldown & charges Ultimate
        if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt * 1.5);
        eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + dt * 4.0);
      }
    }

    // Abyss void_well also pulls nearby XP/Gold pickups toward the center for huge combos
    if (z.kind === "void_well") {
      for (const pk of eng.pickups) {
        if (!pk.kind.startsWith("xp_") && pk.kind !== "gold") continue;
        const pdx = z.x - pk.x;
        const pdy = z.y - pk.y;
        const pd = Math.hypot(pdx, pdy);
        if (pd > 12 && pd <= z.radius * 1.9) {
          pk.x += (pdx / pd) * 110 * dt;
          pk.y += (pdy / pd) * 110 * dt;
        }
      }
    }

    for (const e of eng.enemies) {
      if (e.hp <= 0) continue;
      const dx = z.x - e.x;
      const dy = z.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d <= z.radius + e.radius) {
        if (z.kind === "magma") {
          e.burnTimer = Math.max(e.burnTimer, 2.0);
          if (Math.random() < dt * 2.6) damageEnemyFn(e, 24, "fireball");
        } else if (z.kind === "frost") {
          e.slowTimer = Math.max(e.slowTimer, 2.0);
          if (Math.random() < dt * 2.2) damageEnemyFn(e, 14, "frost");
        } else if (z.kind === "acid") {
          e.poisonTimer = Math.max(e.poisonTimer, 2.8);
          if (Math.random() < dt * 2.4) damageEnemyFn(e, 20, "poison");
        } else if (z.kind === "sanctified") {
          if (Math.random() < dt * 2.5) damageEnemyFn(e, 20, "holy_sword");
        } else if (z.kind === "void_well") {
          e.slowTimer = Math.max(e.slowTimer, 1.0);
          if (!e.isBoss && d > 8) {
            const pull = 72 * dt;
            e.x += (dx / d) * pull;
            e.y += (dy / d) * pull;
          }
          if (Math.random() < dt * 2.4) damageEnemyFn(e, 18, "void_orb");
        } else if (z.kind === "sandstorm") {
          // Swirl enemies tangentially + pull lightly
          if (!e.isBoss && d > 8) {
            const nx = dx / d;
            const ny = dy / d;
            e.x += (nx * 24 - ny * 68) * dt;
            e.y += (ny * 24 + nx * 68) * dt;
          }
          if (Math.random() < dt * 2.3) damageEnemyFn(e, 16, "boomerang");
        } else if (z.kind === "storm_spire") {
          e.slowTimer = Math.max(e.slowTimer, 1.1);
          if (Math.random() < dt * 2.8) damageEnemyFn(e, 24, "thunder_bell");
        } else if (z.kind === "blood_bloom") {
          // Weakens & drains enemies inside with crimson floral thorns
          e.slowTimer = Math.max(e.slowTimer, 1.2);
          e.burnTimer = Math.max(e.burnTimer, 1.5);
          if (Math.random() < dt * 2.5) damageEnemyFn(e, 22, "blood_lance");
        } else if (z.kind === "tidal_surge") {
          // Slows enemies inside with hydro undertow & pulses abyssal damage
          e.slowTimer = Math.max(e.slowTimer, 2.2);
          if (!e.isBoss && d > 10) {
            const nx = dx / d;
            const ny = dy / d;
            e.x += (nx * 18 + ny * 46) * dt;
            e.y += (ny * 18 - nx * 46) * dt;
          }
          if (Math.random() < dt * 2.4) damageEnemyFn(e, 19, "abyssal_storm");
        } else if (z.kind === "spirit") {
          if (Math.random() < dt * 2.2) damageEnemyFn(e, 15, "aura");
        }
      }
    }
  }
}
