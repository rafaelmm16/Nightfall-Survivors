import { gameAudio } from "./audio";
import { FloatingText, Player } from "./entities";
import { EngineState } from "./types";

export interface HazardCallbacks {
  onClearInputs: () => void;
  onGameOver: (elapsed: number, kills: number, level: number, gold: number) => void;
  onDailyProgress?: (patch: {
    kills?: number;
    bosses?: number;
    gold?: number;
    elapsed?: number;
    level?: number;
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
  if (eng.godMode || !p.takeDamage(amount)) return false;

  gameAudio.playPlayerHurt();
  eng.screenShake = Math.max(eng.screenShake, shake);
  if (emitBlood && eng.particles.length < 120) {
    spawnParticles(eng, p.x, p.y, "#ef4444", 8, 150);
  }
  eng.floatingTexts.push(
    new FloatingText(p.x, p.y - 22, `-${amount}`, "#f43f5e", 16),
  );
  if (eng.activeChallenge?.kind === "no_hit") {
    eng.activeChallenge = null;
    eng.challengeCooldown = 28;
    eng.bannerText = "❌ DESAFIO INTOCÁVEL FALHOU!";
    eng.bannerTimer = 2.0;
  }
  if (p.hp <= 0) {
    if (p.revivalsUsed < (p.passives.revival || 0)) {
      p.revivalsUsed += 1;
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
      gameAudio.playChest();
      eng.bannerText = "🔥 RESSURREIÇÃO DA FÊNIX!";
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
      enemyProjs.splice(i, 1);
      if (applyPlayerHazardDamage(eng, p, ep.damage, 7, spawnParticles, cb)) {
        return true;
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
        new FloatingText(p.x, p.y - 34, `+${ch.rewardGold}🪙 +${ch.rewardXp}XP`, "#fde047", 16),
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
  return leveledUp;
}
