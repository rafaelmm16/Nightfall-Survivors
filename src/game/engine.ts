import {
  createInitialAdaptiveState,
  getAdaptiveMultipliers,
  recordAdaptiveKill,
  updateAdaptiveDifficulty,
} from "./adaptiveDifficulty";
import { gameAudio } from "./audio";
import { isBranchMastered } from "./constellation";
import {
  ArcanaId,
  CurseId,
  DASH_STYLES,
  DifficultyId,
  ENEMY_TYPES,
  MapId,
  WeaponId,
} from "./data";
import { Enemy, FloatingText, Particle, Pickup, Projectile } from "./entities";
import {
  createKillEffectParticles,
  createTrailParticles,
  getDamageTextOptions,
} from "./render/cosmetics";
import {
  ChestReward,
  EngineState,
  GameMode,
  HYPER_MODE_DURATION,
  TIMED_MODE_DURATION,
  UpgradeChoice,
} from "./types";
import { updateEnemies, updateProjectiles } from "./combatLoop";
import {
  applyPlayerHazardDamage,
  triggerNightEvent,
  updateBiomeZones,
  updateBossHazards,
  updateDestructibles,
  updateInGameChallenge,
  updateNightEvents,
  updateShrines,
} from "./engineHelpers";
import {
  getDifficultyDef,
  getMapDef,
  pickBiomeMiniBossType,
  spawnBiomeBoss,
  spawnEnemy,
  spawnParticles,
  spawnScatteredItems,
  spawnWaveFormation,
} from "./spawner";
import { clampPlayersToEclipseArena, spawnFinalEclipseBoss, updateEclipseArena } from "./finalBoss";
import {
  getMerchantRerollCost,
  purchaseMerchantOffer,
  rerollMerchantOffers,
  spawnWanderingMerchantNow,
  updateWanderingMerchant,
} from "./merchant";
import {
  buildChestReward,
  buildUpgradePool,
  pickBestAutoUpgradeIndex,
  pickRandomUpgradeIndex,
} from "./upgradePool";
import { triggerUltimate } from "./ultimates";
import { updateWeapons } from "./weapons";
import {
  detonateVolatileTrap,
  handleBountyDefeated,
  spawnBountyTarget,
  spawnVolatileTrap,
  updateBountyContract,
  updateVolatileTraps,
} from "./worldEvents";

export {
  buildChestReward,
  buildUpgradePool,
  getDifficultyDef,
  getMapDef,
  getMerchantRerollCost,
  pickBestAutoUpgradeIndex,
  pickRandomUpgradeIndex,
  purchaseMerchantOffer,
  rerollMerchantOffers,
  spawnWanderingMerchantNow,
  triggerNightEvent,
  triggerUltimate,
  spawnEnemy,
  spawnParticles,
  spawnScatteredItems,
  spawnVolatileTrap,
  detonateVolatileTrap,
  spawnBountyTarget,
};

export function createInitialEngineState(
  difficulty: DifficultyId = "normal",
  mode: GameMode = "timed",
  mapId: MapId = "graveyard",
  curses: CurseId[] = [],
  arcanas: ArcanaId[] = [],
): EngineState {
  return {
    state: "menu",
    difficulty,
    mode,
    mapId,
    curses,
    arcanas,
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
    nextBossTime: mode === "boss_rush" ? 12 : 60,
    bossCount: 0,
    freezeTimer: 0,
    maxCombo: 0,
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
    nextMiniBossTime: 40,
    rerollsLeft: 3,
    banishesLeft: 2,
    banishedIds: [],
    shrines: [],
    volatileTraps: [],
    nextVolatileTrapTime: 10,
    bounty: null,
    nextBountyTime: 48,
    destructibles: [],
    nightEvent: null,
    nextNightEventTime: 75,
    comboCount: 0,
    comboTimer: 0,
    ultCharge: 0,
    nextGoblinTime: 75,
    nextFormationTime: 30,
    formationCount: 0,
    adaptive: createInitialAdaptiveState(),
  };
}

export function triggerDash(eng: EngineState, dirX?: number, dirY?: number): boolean {
  const p = eng.player;
  if (!p || eng.state !== "playing" || p.dashCooldown > 0) return false;
  const useJoyDir = dirX === undefined && dirY === undefined && eng.joyVec.active;
  let dx = dirX ?? (useJoyDir ? eng.joyVec.x : p.facingX);
  let dy = dirY ?? (useJoyDir ? eng.joyVec.y : p.facingY);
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
  p.dashTimer = 0.21 * p.dashPowerMult;
  p.dashMaxDuration = p.dashTimer;
  p.dashCooldown = p.dashCooldownDuration;
  p.parryWindowTimer = 0.24;
  p.invulnTimer = Math.max(p.invulnTimer, 0.22 * p.dashPowerMult);
  const dashStyleId = eng.settings?.dashStyle ?? "classic";
  const dashStyle = DASH_STYLES.find((d) => d.id === dashStyleId) || DASH_STYLES[0];
  spawnParticles(eng, p.x, p.y, dashStyle.color, 6, 170);
  spawnParticles(eng, p.x, p.y, dashStyle.secondaryColor, 3, 130);
  if (dashStyleId === "thunder_step") {
    eng.visualEffects.push({
      kind: "lightning",
      x: p.x,
      y: p.y,
      radius: 60,
      evolved: true,
      life: 0.22,
      maxLife: 0.22,
    });
  } else if (dashStyleId !== "classic") {
    const styleMap =
      dashStyleId === "crimson_blink"
        ? "blood"
        : dashStyleId === "glacial_slide"
          ? "frost"
          : dashStyleId === "shadow_clone"
            ? "arcane"
            : "fire";
    eng.visualEffects.push({
      kind: "explosion",
      x: p.x,
      y: p.y,
      radius: 56,
      style: styleMap,
      life: 0.2,
      maxLife: 0.2,
    });
  }
  const dashDmg = Math.round(22 * p.damageMult);
  for (const e of eng.enemies) {
    if (e.hp <= 0) continue;
    const ex = e.x - p.x;
    const ey = e.y - p.y;
    const d = Math.hypot(ex, ey);
    if (d <= 85) {
      e.hp -= dashDmg;
      e.hitFlash = 0.08;
      const len = d || 1;
      e.knockX += (ex / len) * 210;
      e.knockY += (ey / len) * 210;
    }
  }
  if ((eng.unlockedTalents ?? []).includes("shadow_3b") && eng.projectiles.length < 110) {
    const baseAng = Math.atan2(dy, dx);
    for (let k = -1; k <= 1; k++) {
      const ang = baseAng + k * 0.42;
      eng.projectiles.push(
        new Projectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * 560 * p.projSpeedMult,
          vy: Math.sin(ang) * 560 * p.projSpeedMult,
          radius: 7,
          damage: 34,
          pierce: 2 + p.bonusPierce,
          life: 0.9,
          color: "#c084fc",
          weaponId: "dagger",
          angle: ang,
          homing: true,
          evolved: true,
        }),
      );
    }
  }
  gameAudio.playDash();
  return true;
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
  onMerchantOpen?: () => void;
  onSyncHud: (activeBoss: Enemy | null) => void;
  onClearInputs: () => void;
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

export function updateEngine(
  eng: EngineState,
  dt: number,
  viewW: number,
  viewH: number,
  cb: EngineCallbacks,
): void {
  if (eng.state !== "playing" || !eng.player) return;
  const p = eng.player;

  // Selective micro-hitstop for weighty boss kills / ultimates / super-crits
  if ((eng.hitstopCooldown ?? 0) > 0) {
    eng.hitstopCooldown = Math.max(0, (eng.hitstopCooldown ?? 0) - dt);
  }
  if ((eng.hitstopTimer ?? 0) > 0) {
    eng.hitstopTimer = Math.max(0, (eng.hitstopTimer ?? 0) - dt);
    if (eng.screenShake > 0) eng.screenShake = Math.max(0, eng.screenShake - dt * 18);
    return;
  }

  eng.elapsed += dt;
  if ((eng.freezeTimer ?? 0) > 0) {
    eng.freezeTimer = Math.max(0, (eng.freezeTimer ?? 0) - dt);
  }
  const timedLimit = eng.mode === "hyper" ? HYPER_MODE_DURATION : TIMED_MODE_DURATION;
  if (eng.mode === "timed" || eng.mode === "hyper" || eng.mode === "daily_seed") {
    if (!eng.finalBossSpawned && eng.elapsed >= timedLimit - 10 && eng.elapsed - dt < timedLimit - 10) {
      eng.bannerText = "10s PARA O DESPERTAR DO SENHOR DO ECLIPSE";
      eng.bannerTimer = 3.5;
      gameAudio.playBossWarning();
    }
    if (!eng.finalBossSpawned && eng.elapsed >= timedLimit) {
      spawnFinalEclipseBoss(eng);
    }
  }
  if ((eng.echoBuffTimer ?? 0) > 0) eng.echoBuffTimer = Math.max(0, (eng.echoBuffTimer ?? 0) - dt);
  if ((eng.parryHasteTimer ?? 0) > 0) eng.parryHasteTimer = Math.max(0, (eng.parryHasteTimer ?? 0) - dt);

  if (eng.eclipseArena) {
    const arenaRes = updateEclipseArena(eng, dt, cb);
    if (arenaRes.gameOver) return;
    if (arenaRes.bossDefeated) {
      eng.worldDestroyed = true;
      eng.state = "gameover";
      if (eng.settings?.screenShake !== false) eng.screenShake = 20;
      spawnParticles(eng, p.x, p.y, "#fde047", 40, 320);
      gameAudio.playVictory();
      cb.onDailyProgress?.({ elapsed: Math.floor(eng.elapsed), level: p.level });
      cb.onClearInputs();
      cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
      return;
    }
  }
  if (eng.elapsed >= 60) {
    cb.onUnlock({
      charId: "vesper",
      weaponId: "dagger",
      label: "Vesper & Adaga Sombria",
    });
  }
  if (eng.screenShake > 0)
    eng.screenShake = Math.max(0, eng.screenShake - dt * 28);
  if (eng.screenFlash && eng.screenFlash.alpha > 0) {
    eng.screenFlash.alpha = Math.max(0, eng.screenFlash.alpha - dt * 1.4);
    if (eng.screenFlash.alpha <= 0.01) eng.screenFlash = null;
  }
  if (eng.bannerTimer > 0) eng.bannerTimer -= dt;
  if ((eng.comboTimer ?? 0) > 0) {
    // Risk/reward: higher fever tiers drain combo slightly faster, pushing aggressive play
    const feverDecayMult =
      p.comboFeverTier === 3 ? 1.65 : p.comboFeverTier === 2 ? 1.38 : p.comboFeverTier === 1 ? 1.18 : 1;
    eng.comboTimer = (eng.comboTimer ?? 0) - dt * feverDecayMult;
    if (eng.comboTimer <= 0) {
      eng.comboCount = 0;
      p.comboFeverTier = 0;
    }
  }

  let mx = 0;
  let my = 0;
  const coOp = Boolean(eng.coOpMode && eng.player2);
  if (eng.keys["KeyW"] || (!coOp && eng.keys["ArrowUp"])) my -= 1;
  if (eng.keys["KeyS"] || (!coOp && eng.keys["ArrowDown"])) my += 1;
  if (eng.keys["KeyA"] || (!coOp && eng.keys["ArrowLeft"])) mx -= 1;
  if (eng.keys["KeyD"] || (!coOp && eng.keys["ArrowRight"])) mx += 1;
  if (eng.joyVec.active) {
    mx += eng.joyVec.x;
    my += eng.joyVec.y;
  }

  // Co-op Player 2 controls (Arrow keys) + auto-fire & pickup magnet
  if (coOp && eng.player2) {
    const p2 = eng.player2;
    let p2x = 0;
    let p2y = 0;
    if (eng.keys["ArrowUp"]) p2y -= 1;
    if (eng.keys["ArrowDown"]) p2y += 1;
    if (eng.keys["ArrowLeft"]) p2x -= 1;
    if (eng.keys["ArrowRight"]) p2x += 1;
    const p2mag = Math.hypot(p2x, p2y);
    p2.isMoving = p2mag > 0.01;
    p2.moveBlend += ((p2.isMoving ? 1 : 0) - p2.moveBlend) * Math.min(1, dt * 13);
    if (p2mag > 0.01) {
      const hyperSpd = eng.mode === "hyper" ? 1.35 : 1;
      p2x /= p2mag;
      p2y /= p2mag;
      p2.facingX = p2x;
      p2.facingY = p2y;
      if (Math.abs(p2x) > 0.08) p2.facingSign = p2x >= 0 ? 1 : -1;
      p2.x += p2x * p2.speed * hyperSpd * dt;
      p2.y += p2y * p2.speed * hyperSpd * dt;
      p2.walkAnim += dt * ((p2.speed * hyperSpd) / 185);
    }
    p2.displayHp += (p2.hp - p2.displayHp) * Math.min(1, dt * 7);
    // Keep P2 tethered within visible camera bounds around P1
    const maxDx = Math.max(220, viewW * 0.44);
    const maxDy = Math.max(180, viewH * 0.44);
    p2.x = Math.max(p.x - maxDx, Math.min(p.x + maxDx, p2.x));
    p2.y = Math.max(p.y - maxDy, Math.min(p.y + maxDy, p2.y));

    // P2 auto-attack bolt
    const p2w = p2.weapons[p2.charDef.startWeapon];
    if (p2w) {
      p2w.timer -= dt;
      if (p2w.timer <= 0 && eng.enemies.length > 0) {
        p2w.timer = 0.55 * p.cooldownMult;
        let near: Enemy | null = null;
        let best = 380 * 380;
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const d2 = (e.x - p2.x) ** 2 + (e.y - p2.y) ** 2;
          if (d2 < best) {
            best = d2;
            near = e;
          }
        }
        if (near) {
          const ang = Math.atan2(near.y - p2.y, near.x - p2.x);
          eng.projectiles.push(
            new Projectile({
              x: p2.x,
              y: p2.y,
              vx: Math.cos(ang) * 500,
              vy: Math.sin(ang) * 500,
              radius: 8,
              damage: 24 + p.level * 4,
              pierce: 2,
              life: 1.2,
              color: "#38bdf8",
              weaponId: p2.charDef.startWeapon,
              homing: true,
            }),
          );
        }
      }
    }
    // P2 attracts nearby gems
    for (const pk of eng.pickups) {
      if (pk.kind !== "chest" && !pk.magnetized) {
        const d2 = (pk.x - p2.x) ** 2 + (pk.y - p2.y) ** 2;
        if (d2 <= p.pickupRadius * p.pickupRadius) pk.magnetized = true;
      }
    }
  }

  const mag = Math.hypot(mx, my);
  if (mag > 0.01) {
    mx /= mag;
    my /= mag;
    p.facingX = mx;
    p.facingY = my;
    if (Math.abs(mx) > 0.08) p.facingSign = mx >= 0 ? 1 : -1;
  }

  if (eng.keys["Space"] || eng.keys["ShiftLeft"] || eng.keys["ShiftRight"]) {
    triggerDash(eng, mag > 0.01 ? mx : p.facingX, mag > 0.01 ? my : p.facingY);
  }
  if (eng.keys["KeyQ"] || eng.keys["KeyE"]) {
    triggerUltimate(eng);
  }

  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.parryWindowTimer > 0) p.parryWindowTimer = Math.max(0, p.parryWindowTimer - dt);
  if (p.parryFlashTimer > 0) p.parryFlashTimer = Math.max(0, p.parryFlashTimer - dt);
  if (p.grazeCooldown > 0) p.grazeCooldown = Math.max(0, p.grazeCooldown - dt);
  if (p.furyBuffTimer > 0) p.furyBuffTimer = Math.max(0, p.furyBuffTimer - dt);
  if (p.attackAnimTimer > 0) p.attackAnimTimer = Math.max(0, p.attackAnimTimer - dt);
  if (p.hurtAnimTimer > 0) p.hurtAnimTimer = Math.max(0, p.hurtAnimTimer - dt);
  if (p.dashRecoverTimer > 0) p.dashRecoverTimer = Math.max(0, p.dashRecoverTimer - dt);
  if (p.collectAnimTimer > 0) p.collectAnimTimer = Math.max(0, p.collectAnimTimer - dt);
  if (p.levelUpAnimTimer > 0) p.levelUpAnimTimer = Math.max(0, p.levelUpAnimTimer - dt);
  if (p.displayHp > p.hp) {
    p.displayHp = Math.max(p.hp, p.displayHp - Math.max(18, (p.displayHp - p.hp) * 4.5) * dt);
  } else {
    p.displayHp = p.hp;
  }

  const movingNow = p.dashTimer > 0 || mag > 0.01;
  p.isMoving = movingNow;
  p.moveBlend += ((movingNow ? 1 : 0) - p.moveBlend) * Math.min(1, dt * 13);

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    if (p.dashTimer === 0) {
      p.dashRecoverTimer = 0.16;
      if (!eng.settings?.reducedParticles && eng.particles.length < 160) {
        eng.particles.push(new Particle(p.x, p.y + 14, 0, 0, "rgba(235, 226, 208, 0.7)", 12, 0.2, "ring"));
      }
    }
    const hyperSpd = eng.mode === "hyper" ? 1.35 : 1;
    if (Math.abs(p.dashDirX) > 0.08) p.facingSign = p.dashDirX >= 0 ? 1 : -1;
    p.x += p.dashDirX * p.speed * hyperSpd * 2.85 * p.dashPowerMult * dt;
    p.y += p.dashDirY * p.speed * hyperSpd * 2.85 * p.dashPowerMult * dt;
    p.walkAnim += dt * 2.2;
    if (eng.particles.length < 130) {
      const dashStyle = DASH_STYLES.find((d) => d.id === (eng.settings?.dashStyle ?? "classic")) || DASH_STYLES[0];
      spawnParticles(eng, p.x, p.y, Math.random() < 0.65 ? dashStyle.color : dashStyle.secondaryColor, 1, 55);
    }
  } else if (mag > 0.01) {
    const hyperSpd = eng.mode === "hyper" ? 1.35 : 1;
    const speedRatio = Math.max(0.85, Math.min(1.65, (p.speed * hyperSpd) / 185));
    p.x += mx * p.speed * hyperSpd * dt;
    p.y += my * p.speed * hyperSpd * dt;
    p.walkAnim += dt * speedRatio;
    p.stepDustTimer -= dt * speedRatio;
    if (p.stepDustTimer <= 0) {
      p.stepDustTimer = 0.24;
      if (!eng.settings?.reducedParticles && eng.particles.length < 140) {
        const dustColor =
          eng.mapId === "glacier"
            ? "#bae6fd"
            : eng.mapId === "volcano"
              ? "#fb923c"
              : eng.mapId === "swamp"
                ? "#86efac"
                : eng.mapId === "cathedral"
                  ? "#fda4af"
                  : eng.mapId === "abyss"
                    ? "#d8b4fe"
                    : eng.mapId === "desert"
                      ? "#fbbf24"
                      : eng.mapId === "citadel"
                        ? "#7dd3fc"
                        : eng.mapId === "blood_forest"
                          ? "#fb7185"
                          : eng.mapId === "sunken_ruins"
                            ? "#2dd4bf"
                            : "#a8a29e";
        spawnParticles(eng, p.x - mx * 6, p.y + 15, dustColor, 2, 28);
      }
    }
    const trailId = eng.settings?.trailSkin;
    if (trailId && trailId !== "none" && eng.particles.length < 190 && Math.random() < dt * 24) {
      const spawned = createTrailParticles(p.x, p.y, trailId);
      for (const sp of spawned) eng.particles.push(sp);
    }
  } else {
    p.stepDustTimer = 0.08;
  }

  // Clamp players inside Eclipse Arena after movement/dash so they never visually clip outside
  if (eng.eclipseArena) {
    clampPlayersToEclipseArena(eng);
  }

  // Interactive shrines & Wandering Merchant
  updateShrines(eng, p, dt, spawnParticles, cb);
  if (
    cb.onMerchantOpen &&
    updateWanderingMerchant(eng, dt, () => {
      cb.onClearInputs();
      cb.onSyncHud(null);
      cb.onMerchantOpen?.();
    })
  ) {
    return;
  }

  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  // Sync Combo Fever tier (50 / 120 / 250 consecutive kills grant real combat overdrive)
  const cCount = eng.comboCount ?? 0;
  const nextFever: 0 | 1 | 2 | 3 = cCount >= 250 ? 3 : cCount >= 120 ? 2 : cCount >= 50 ? 1 : 0;
  if (nextFever > p.comboFeverTier && nextFever !== 0) {
    const label =
      nextFever === 3
        ? "🔥 ÊXTASE DO ECLIPSE! (+30% DMG · -15% CD · ÍMÃ+)"
        : nextFever === 2
          ? "⚡ FRENESI CARMESIM! (+18% DMG · -10% CD · ÍMÃ+)"
          : "💨 RITMO SOMBRIO! (+10% VEL · +10% XP)";
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 46, label, "#fde047", 15, { isCrit: true }));
    gameAudio.playFeverUp(nextFever);
    eng.screenFlash = {
      color: nextFever === 3 ? "#f43f5e" : nextFever === 2 ? "#fb923c" : "#fde047",
      alpha: 0.14,
    };
  }
  p.comboFeverTier = nextFever;
  const curses = eng.curses || [];
  const noHeal = curses.includes("no_heal");
  if (!noHeal && p.regenPerSec > 0 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + p.regenPerSec * dt);
  }

  const diff = getDifficultyDef(eng.difficulty);
  const curseSpawnMult = curses.includes("frenzy") ? 1.45 : 1;
  const modeSpawnMult = eng.mode === "hyper" ? 1.2 : eng.mode === "boss_rush" ? 1.15 : 1;
  const baseMaxEnemies = eng.isTouch
    ? Math.min(185, 30 + Math.floor(eng.elapsed * 1.15))
    : Math.min(400, 38 + Math.floor(eng.elapsed * 1.55));
  const adaptive = updateAdaptiveDifficulty(eng, dt, baseMaxEnemies);
  const maxEnemies = Math.max(
    18,
    Math.min(eng.isTouch ? 210 : 440, Math.round(baseMaxEnemies * (0.78 + adaptive.spawnMult * 0.24))),
  );
  eng.spawnTimer -= dt;
  const spawnInterval = Math.max(
    0.09,
    (0.84 - eng.elapsed * 0.0052) /
      (diff.spawnRateMult * adaptive.spawnMult * curseSpawnMult * modeSpawnMult),
  );
  if (!eng.eclipseArena && eng.spawnTimer <= 0 && eng.enemies.length < maxEnemies) {
    eng.spawnTimer = spawnInterval;
    const baseBatch =
      eng.elapsed > 180
        ? 5
        : eng.elapsed > 110
          ? 4
          : eng.elapsed > 55
            ? 3
            : eng.elapsed > 22
              ? 2
              : 1;
    const batch = Math.max(
      1,
      Math.min(6, Math.round(baseBatch * (adaptive.spawnMult > 1.25 ? 1.18 : adaptive.spawnMult < 0.85 ? 0.78 : 1))),
    );
    for (let i = 0; i < batch; i++) spawnEnemy(eng, viewW, viewH);
  }

  // Periodic tactical formations (encirclement ring / forward ambush) paced by adaptive director
  if (
    !eng.eclipseArena &&
    eng.elapsed >= (eng.nextFormationTime ?? 30) &&
    eng.enemies.length < maxEnemies - 6
  ) {
    const hpRatio = p.maxHp > 0 ? p.hp / p.maxHp : 1;
    if (hpRatio < 0.35 && (eng.adaptive?.recentDamageTaken ?? 0) > 0.45) {
      // Player is critically low — delay ambush slightly to allow recovery
      eng.nextFormationTime = eng.elapsed + 10;
    } else {
      const fIdx = eng.formationCount ?? 0;
      eng.formationCount = fIdx + 1;
      const baseGap = eng.mode === "hyper" ? 22 : 30;
      const adaptiveGap = Math.round(baseGap / Math.max(0.75, Math.min(1.25, adaptive.spawnMult)));
      eng.nextFormationTime = eng.elapsed + adaptiveGap;
      spawnWaveFormation(eng, viewW, viewH);
    }
  }

  if (eng.pickups.length < 130 && Math.random() < dt * 0.16) {
    spawnScatteredItems(eng, 1, 480, 860);
  }

  const hasBossAlive = eng.enemies.some((e) => e.isBoss && e.hp > 0);
  if (!eng.eclipseArena) {
    if (!hasBossAlive && eng.elapsed >= eng.nextBossTime) {
      eng.nextBossTime = Number.POSITIVE_INFINITY;
      eng.bossCount++;
      const boss = spawnBiomeBoss(eng, viewW, viewH, eng.bossCount);
      gameAudio.playBossWarning();
      eng.screenShake = 10;
      eng.bannerText = `${boss.type.name} CHEGOU!`;
      eng.bannerTimer = 3.2;
    } else if (eng.elapsed >= (eng.nextMiniBossTime ?? 48)) {
      eng.nextMiniBossTime = eng.elapsed + 48;
      const mbType = pickBiomeMiniBossType(eng.mapId);
      const mb = spawnEnemy(eng, viewW, viewH, mbType);
      mb.isMiniBoss = true;
      const affixes: Array<"swift" | "vampiric" | "explosive"> = ["swift", "vampiric", "explosive"];
      mb.affix = affixes[Math.floor(Math.random() * affixes.length)];
      mb.maxHp = Math.round(mb.maxHp * 5.5);
      mb.hp = mb.maxHp;
      mb.damage = Math.round(mb.damage * 1.5);
      mb.speed *= 1.08;
      if (mb.affix === "swift") mb.speed *= 1.35;
      mb.radius = Math.round(mb.radius * 1.32);
      mb.xp *= 4;
      const affixLabel = mb.affix === "swift" ? "Veloz" : mb.affix === "vampiric" ? "Vampírico" : "Explosivo";
      eng.bannerText = `MINICHEFE (${affixLabel}): ${mb.type.name}`;
      eng.bannerTimer = 2.6;
    } else if (eng.elapsed >= (eng.nextGoblinTime ?? 75)) {
      eng.nextGoblinTime = eng.elapsed + 75;
      spawnEnemy(eng, viewW, viewH, "treasure_goblin");
      eng.bannerText = "DUENDE DO TESOURO AVISTADO!";
      eng.bannerTimer = 2.6;
    }
  }

  const handleEnemyDeath = (enemy: Enemy) => {
    if (enemy.dead) return;
    enemy.dead = true;
    p.kills++;
    recordAdaptiveKill(eng);
    if ((enemy.isBoss || enemy.isMiniBoss || enemy.type.id === "treasure_goblin") && (eng.hitstopCooldown ?? 0) <= 0) {
      eng.hitstopTimer = Math.max(eng.hitstopTimer ?? 0, enemy.isBoss ? 0.036 : 0.022);
      eng.hitstopCooldown = 0.28;
    }

    const killEffectId = eng.settings?.killEffect ?? "classic";
    if (
      killEffectId !== "classic" &&
      !eng.settings?.reducedParticles &&
      eng.particles.length < 175
    ) {
      const spawned = createKillEffectParticles(enemy.x, enemy.y, killEffectId, enemy.isBoss);
      for (const sp of spawned) eng.particles.push(sp);
    } else if (!eng.settings?.reducedParticles && eng.particles.length < 165) {
      const popColor = enemy.isBoss ? "#fde047" : enemy.isMiniBoss ? "#fbbf24" : enemy.type.color || "#cbd5e1";
      eng.particles.push(
        new Particle(
          enemy.x,
          enemy.y,
          0,
          0,
          popColor,
          enemy.isBoss ? 26 : enemy.isMiniBoss ? 18 : 11,
          enemy.isBoss ? 0.34 : 0.2,
          "ring",
        ),
      );
    }

    // ❄️ Elemental Shatter on slowed enemy death
    const talents = eng.unlockedTalents ?? [];
    const hasOverload = talents.includes("tempest_3b");
    const elemMult = hasOverload ? 1.6 : 1;
    if (enemy.slowTimer > 0 && eng.projectiles.length < 85) {
      for (let sh = 0; sh < 3; sh++) {
        const ang = (Math.PI * 2 * sh) / 3 + Math.random() * 0.4;
        eng.projectiles.push(
          new Projectile({
            x: enemy.x,
            y: enemy.y,
            vx: Math.cos(ang) * 390 * p.projSpeedMult,
            vy: Math.sin(ang) * 390 * p.projSpeedMult,
            radius: hasOverload ? 7 : 5,
            damage: Math.round(28 * elemMult),
            pierce: (hasOverload ? 3 : 2) + p.bonusPierce,
            life: hasOverload ? 0.72 : 0.55,
            color: "#bae6fd",
            weaponId: "frost",
            evolved: hasOverload,
          }),
        );
      }
    }

    // 🔥 Elemental Ignite Spread on burning enemy death
    if (enemy.burnTimer > 0) {
      const igniteR = (hasOverload ? 102 : 76) * p.areaMult;
      eng.visualEffects.push({
        kind: "explosion",
        x: enemy.x,
        y: enemy.y,
        radius: igniteR,
        evolved: hasOverload,
        life: 0.22,
        maxLife: 0.22,
      });
      const igniteR2 = (igniteR + 2) * (igniteR + 2);
      for (const other of eng.enemies) {
        if (other === enemy || other.hp <= 0) continue;
        const bdx = other.x - enemy.x;
        const bdy = other.y - enemy.y;
        if (bdx * bdx + bdy * bdy <= igniteR2) {
          other.burnTimer = Math.max(other.burnTimer, 2.5);
          other.hp -= Math.round(22 * elemMult * p.damageMult);
          other.hitFlash = 0.08;
        }
      }
    }
    if (talents.includes("carnage_3b") && (enemy.isBoss || enemy.isMiniBoss)) {
      p.furyBuffTimer = Math.max(p.furyBuffTimer, 6.0);
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 40, "FRENESI DE ABATE!", "#f97316", 16),
      );
    }
    if (talents.includes("eclipse_key") && (enemy.isBoss || enemy.isMiniBoss)) {
      const healAmt = Math.round(p.maxHp * 0.25);
      if (!noHeal) p.hp = Math.min(p.maxHp, p.hp + healAmt);
      eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 35);
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 56, "SOBERANO DO ECLIPSE!", "#f97316", 16),
      );
    }
    if (
      talents.includes("tempest_key") &&
      (enemy.burnTimer > 0 || enemy.slowTimer > 0 || enemy.poisonTimer > 0) &&
      eng.visualEffects.length < 28 &&
      Math.random() < 0.3
    ) {
      let stormTarget: Enemy | null = null;
      let bestStormD2 = 280 * 280;
      for (const other of eng.enemies) {
        if (other === enemy || other.hp <= 0) continue;
        const d2 = (other.x - enemy.x) ** 2 + (other.y - enemy.y) ** 2;
        if (d2 < bestStormD2) {
          bestStormD2 = d2;
          stormTarget = other;
        }
      }
      if (stormTarget) {
        const boltR = 52 * p.areaMult;
        eng.visualEffects.push({
          kind: "lightning",
          x: stormTarget.x,
          y: stormTarget.y,
          radius: boltR,
          evolved: true,
          life: 0.22,
          maxLife: 0.22,
        });
        const boltDmg = Math.round(45 * p.damageMult);
        for (const cand of eng.enemies) {
          if (cand.hp <= 0) continue;
          const ldx = cand.x - stormTarget.x;
          const ldy = cand.y - stormTarget.y;
          if (ldx * ldx + ldy * ldy <= boltR * boltR) {
            cand.hp -= boltDmg;
            cand.hitFlash = 0.08;
          }
        }
      }
    }
    if (talents.includes("blood_key") && p.kills > 0 && p.kills % 15 === 0) {
      const pulseR = 110 * p.areaMult;
      eng.visualEffects.push({
        kind: "explosion",
        x: p.x,
        y: p.y,
        radius: pulseR,
        style: "blood",
        evolved: true,
        life: 0.28,
        maxLife: 0.28,
      });
      const pulseDmg = Math.round(35 * p.damageMult);
      for (const other of eng.enemies) {
        if (other.hp <= 0) continue;
        const pdx = other.x - p.x;
        const pdy = other.y - p.y;
        if (pdx * pdx + pdy * pdy <= pulseR * pulseR) {
          other.hp -= pulseDmg;
          other.hitFlash = 0.09;
        }
      }
      if (!noHeal) {
        p.healWithShield(6);
      }
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 34, "SENHOR DA NOITE +6", "#fb7185", 14),
      );
    }
    if (p.arcanas.includes("harvest") && p.kills % 30 === 0) {
      if (!noHeal) {
        p.hp = Math.min(p.maxHp, p.hp + 8);
      }
      p.gold += 10;
      cb.onDailyProgress?.({ gold: 10 });
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 36, "COLHEITA: +10 ouro", "#f43f5e", 15),
      );
    }
    const ultGainMult = ((eng.unlockedTalents ?? []).includes("arcane_2") ? 1.25 : 1) * p.ultGainMult;
    eng.ultCharge = Math.min(
      100,
      (eng.ultCharge ?? 0) + (enemy.isBoss ? 12 : enemy.isMiniBoss ? 4 : 0.65) * ultGainMult,
    );
    eng.comboCount = (eng.comboCount ?? 0) + 1;
    eng.maxCombo = Math.max(eng.maxCombo ?? 0, eng.comboCount);
    eng.comboTimer = 3.8;
    if (
      (eng.unlockedTalents ?? []).includes("shadow_key") &&
      eng.comboCount > 0 &&
      eng.comboCount % 25 === 0
    ) {
      p.dashCooldown = 0;
      const harvestR2 = 380 * 380;
      for (const pk of eng.pickups) {
        if (pk.kind.startsWith("xp_") || pk.kind === "gold") {
          const pdx = pk.x - p.x;
          const pdy = pk.y - p.y;
          if (pdx * pdx + pdy * pdy <= harvestR2) {
            pk.magnetized = true;
          }
        }
      }
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 36, "COLHEITA SOMBRIA · DASH!", "#e6c987", 15),
      );
    }
    const vampLvl = p.passives.vampirism || 0;
    const vampChance = vampLvl * 0.06 + p.baseLifestealChance;
    const hasBloodChalice = talents.includes("blood_2b");
    if (!noHeal && vampChance > 0 && (p.hp < p.maxHp || hasBloodChalice) && Math.random() < vampChance) {
      if (hasBloodChalice) {
        p.healWithShield(1);
      } else {
        p.hp = Math.min(p.maxHp, p.hp + 1);
      }
    }
    if (
      eng.comboCount === 50 ||
      eng.comboCount === 100 ||
      eng.comboCount === 200 ||
      eng.comboCount === 400
    ) {
      eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 5);
      gameAudio.playComboMilestone();
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 42, `COMBO ${eng.comboCount}x! (+5% ULT)`, "#fde047", 19),
      );
    }
    if (eng.activeChallenge?.kind === "kills") {
      eng.activeChallenge.progress += 1;
    }
    cb.onDailyProgress?.({ kills: 1, bosses: enemy.isBoss ? 1 : 0 });
    if (p.kills === 100) {
      cb.onUnlock({ weaponId: "fireball", label: "Lança Infernal" });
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
      gameAudio.playBossDeath();
      cb.onUnlock({ charId: "ignis", label: "Ignis, o Piromante" });
      eng.nextBossTime = eng.elapsed + (eng.mode === "boss_rush" ? 18 : 38);
      eng.pickups.push(new Pickup(enemy.x, enemy.y, "chest", 1));
      if (eng.settings?.screenShake !== false) eng.screenShake = 12;
      eng.bannerText = "CHEFE DERROTADO! PEGUE O BAÚ!";
      eng.bannerTimer = 2.5;
    } else if (enemy.isBounty) {
      handleBountyDefeated(eng, enemy, (g) => {
        if (g > 0) cb.onDailyProgress?.({ gold: g });
      });
    } else if (enemy.isMiniBoss) {
      gameAudio.playEnemyDeath(true);
      if (enemy.affix === "explosive") {
        eng.visualEffects.push({
          kind: "explosion",
          x: enemy.x,
          y: enemy.y,
          radius: 95,
          life: 0.35,
          maxLife: 0.35,
        });
        if (Math.hypot(p.x - enemy.x, p.y - enemy.y) <= 95) {
          applyPlayerHazardDamage(eng, p, 20, 8, spawnParticles, cb);
        }
      }
      if (Math.random() < 0.55) {
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "chest", 1));
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - 16, "BAÚ!", "#fbbf24", 16),
        );
      } else {
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "xp_purple", 15));
        eng.pickups.push(new Pickup(enemy.x + 12, enemy.y, "gold", 35));
      }
      spawnParticles(eng, enemy.x, enemy.y, "#fbbf24", 14, 180);
    } else {
      gameAudio.playEnemyDeath(false);
      if (enemy.type.id === "treasure_goblin") {
        for (let g = 0; g < 5; g++) {
          eng.pickups.push(
            new Pickup(
              enemy.x + (Math.random() - 0.5) * 26,
              enemy.y + (Math.random() - 0.5) * 26,
              "gold",
              12,
            ),
          );
        }
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "xp_purple", 25));
        eng.pickups.push(new Pickup(enemy.x, enemy.y - 10, "frenzy_orb", 1));
        spawnParticles(eng, enemy.x, enemy.y, "#fde047", 20, 220);
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - 18, "SAQUE DOURADO!", "#fde047", 17),
        );
        return;
      }
      if (enemy.type.id === "bomber") {
        eng.visualEffects.push({
          kind: "explosion",
          x: enemy.x,
          y: enemy.y,
          radius: 75,
          life: 0.3,
          maxLife: 0.3,
        });
        spawnParticles(eng, enemy.x, enemy.y, "#84cc16", 14, 190);
        for (const other of eng.enemies) {
          if (other !== enemy && other.hp > 0 && Math.hypot(other.x - enemy.x, other.y - enemy.y) <= 75) {
            other.hp -= 45;
          }
        }
        if (Math.hypot(p.x - enemy.x, p.y - enemy.y) <= 75) {
          applyPlayerHazardDamage(eng, p, 18, 7, spawnParticles, cb);
        }
      } else if (enemy.type.id === "summoner") {
        for (let s = 0; s < 2; s++) {
          const sk = spawnEnemy(eng, viewW, viewH, "skeleton");
          sk.x = enemy.x + (s === 0 ? -20 : 20);
          sk.y = enemy.y + (Math.random() - 0.5) * 20;
          sk.maxHp = Math.round(sk.maxHp * 0.6);
          sk.hp = sk.maxHp;
        }
      }
      const roll = Math.random();
      const adaptiveHealBonus = getAdaptiveMultipliers(eng).healDropBonus;
      const healThreshold = 0.014 + adaptiveHealBonus;
      if (roll < healThreshold && !noHeal)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "heal", 30));
      else if (roll < healThreshold + 0.006)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "magnet", 1));
      else if (roll < healThreshold + 0.01)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "nuke", 1));
      else if (roll < healThreshold + 0.013)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "freeze_all", 1));
      else if (roll < healThreshold + 0.016)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "frenzy_orb", 1));
      else if (roll < healThreshold + 0.0195)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "blood_chalice", 45));
      else if (roll < healThreshold + 0.0225)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "chrono_orb", 1));
      else if (roll < healThreshold + 0.0255)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "golden_nova", 30));
      else if (roll < healThreshold + 0.0535)
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "gold", 7));
      else if (eng.pickups.length < 200) {
        const xpKind =
          enemy.xp >= 8
            ? "xp_purple"
            : enemy.xp >= 3
              ? "xp_green"
              : "xp_blue";
        eng.pickups.push(new Pickup(enemy.x, enemy.y, xpKind, enemy.xp));
      } else {
        let nearestXp: Pickup | null = null;
        let bestD2 = Infinity;
        for (const pk of eng.pickups) {
          if (!pk.kind.startsWith("xp_")) continue;
          const d2 = (pk.x - p.x) ** 2 + (pk.y - p.y) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            nearestXp = pk;
          }
        }
        if (nearestXp) nearestXp.value += enemy.xp;
      }
    }
  };

  const damageEnemy = (
    enemy: Enemy,
    rawDamage: number,
    weaponId: WeaponId,
    knockDirX = 0,
    knockDirY = 0,
    knockForce = 90,
  ) => {
    if (enemy.dead) return;
    const cardCritBonus =
      weaponId === "phantom_cards"
        ? p.weapons.phantom_cards?.evolved
          ? 0.32
          : 0.18
        : 0;
    const isCrit = Math.random() < p.critChance + cardCritBonus;
    const talents = eng.unlockedTalents ?? [];
    const hasSuperCrit = talents.includes("carnage_key");
    const cardCritDmg =
      weaponId === "phantom_cards" && p.weapons.phantom_cards?.evolved ? 0.35 : 0;
    const critMult = isCrit ? p.critDmgMult + (hasSuperCrit ? 0.5 : 0) + cardCritDmg : 1;
    const hasExecutioner = talents.includes("carnage_2b");
    const execMult =
      hasExecutioner && (enemy.isBoss || enemy.isMiniBoss || enemy.hp <= enemy.maxHp * 0.4)
        ? 1.2
        : 1;
    if (talents.includes("tempest_2b") && Math.random() < 0.22) {
      if (Math.random() < 0.5) {
        enemy.burnTimer = Math.max(enemy.burnTimer, 2.5);
      } else {
        enemy.slowTimer = Math.max(enemy.slowTimer, 2.0);
      }
    }
    const statusBonusMult =
      talents.includes("tempest_3") &&
      (enemy.burnTimer > 0 || enemy.slowTimer > 0 || enemy.poisonTimer > 0)
        ? 1.1
        : 1;
    const armorMult = enemy.type.id === "knight" ? 0.72 : 1;
    const pillarShieldMult =
      enemy.type.id === "boss_eclipse" && (eng.eclipseArena?.pillars.length ?? 0) > 0 ? 0.25 : 1;
    const cCount = eng.comboCount ?? 0;
    const comboDmgMult =
      cCount >= 400 ? 1.25 : cCount >= 200 ? 1.18 : cCount >= 80 ? 1.1 : cCount >= 25 ? 1.05 : 1;
    const isExplosiveWeapon =
      weaponId === "fireball" ||
      weaponId === "meteor" ||
      weaponId === "thermo_orb" ||
      weaponId === "nova_pulse" ||
      weaponId === "eclipse_nova" ||
      weaponId === "celestial_lance" ||
      weaponId === "void_orb" ||
      weaponId === "plague_flask" ||
      weaponId === "abyssal_storm" ||
      weaponId === "starfall" ||
      weaponId === "astral_tempest" ||
      weaponId === "inferno_mortar";
    const cataclysmDmgMult =
      isExplosiveWeapon && p.arcanas.includes("cataclysm") ? 1.28 : 1;
    let dmg = Math.max(
      1,
      Math.round(
        rawDamage *
          p.damageMult *
          comboDmgMult *
          critMult *
          execMult *
          statusBonusMult *
          armorMult *
          pillarShieldMult *
          cataclysmDmgMult,
      ),
    );
    if (isCrit && (hasSuperCrit || (eng.relics ?? []).includes("explosive_crits"))) {
      const carnageMasteryMult = isBranchMastered("carnage", talents) ? 1.15 : 1;
      const blastR = ((eng.relics ?? []).includes("explosive_crits") ? 65 : 55) * p.areaMult * carnageMasteryMult;
      const blastDmgMult = p.arcanas.includes("cataclysm") ? 0.51 : 0.4;
      eng.visualEffects.push({
        kind: "explosion",
        x: enemy.x,
        y: enemy.y,
        radius: blastR,
        life: 0.2,
        maxLife: 0.2,
      });
      for (const other of eng.enemies) {
        if (other === enemy || other.hp <= 0) continue;
        const cdx = other.x - enemy.x;
        const cdy = other.y - enemy.y;
        if (cdx * cdx + cdy * cdy <= blastR * blastR) {
          other.hp -= Math.round(dmg * blastDmgMult);
          other.hitFlash = 0.07;
        }
      }
    }
    if (isCrit && talents.includes("tempest_key") && eng.visualEffects.length < 24 && Math.random() < 0.3) {
      const boltR = 48 * p.areaMult;
      eng.visualEffects.push({
        kind: "lightning",
        x: enemy.x,
        y: enemy.y,
        radius: boltR,
        evolved: true,
        life: 0.2,
        maxLife: 0.2,
      });
      const boltDmg = Math.round(rawDamage * 1.2 * p.damageMult);
      for (const other of eng.enemies) {
        if (other === enemy || other.hp <= 0) continue;
        const ldx = other.x - enemy.x;
        const ldy = other.y - enemy.y;
        if (ldx * ldx + ldy * ldy <= boltR * boltR) {
          other.hp -= boltDmg;
          other.hitFlash = 0.07;
        }
      }
    }

    const isFireWeapon =
      weaponId === "fireball" ||
      weaponId === "meteor" ||
      weaponId === "totem" ||
      weaponId === "thermo_orb" ||
      weaponId === "eclipse_nova" ||
      weaponId === "celestial_lance" ||
      weaponId === "ember_fan" ||
      weaponId === "solar_eclipse" ||
      weaponId === "grimoire_beam" ||
      weaponId === "apocalypse_beam" ||
      weaponId === "starfall" ||
      weaponId === "inferno_mortar";
    const isFrostWeapon =
      weaponId === "frost" ||
      weaponId === "thermo_orb" ||
      weaponId === "chrono_eclipse" ||
      weaponId === "frost_scythe" ||
      weaponId === "glacial_reaper";
    const isLightningWeapon =
      weaponId === "lightning" ||
      weaponId === "soul_chain" ||
      weaponId === "eclipse_nova" ||
      weaponId === "soul_vortex" ||
      weaponId === "storm_javelin" ||
      weaponId === "abyssal_storm" ||
      weaponId === "apocalypse_beam" ||
      weaponId === "thunder_bell" ||
      weaponId === "astral_tempest";
    if (isFireWeapon) enemy.burnTimer = Math.max(enemy.burnTimer, 2.5);
    if (isFrostWeapon) enemy.slowTimer = Math.max(enemy.slowTimer, 2.2);
    if (weaponId === "poison" || weaponId === "plague_flask" || weaponId === "chrono_eclipse") {
      enemy.poisonTimer = Math.max(enemy.poisonTimer, 3.0);
    }

    if ((isFireWeapon && enemy.slowTimer > 0) || (isFrostWeapon && enemy.burnTimer > 0)) {
      enemy.slowTimer = 0;
      enemy.burnTimer = 0;
      dmg = Math.round(dmg * 1.6);
      if (eng.visualEffects.length < (eng.isTouch ? 14 : 22)) {
        eng.visualEffects.push({
          kind: "explosion",
          x: enemy.x,
          y: enemy.y,
          radius: 56,
          life: 0.2,
          maxLife: 0.2,
        });
      }
      gameAudio.playReaction("thermal");
      if (eng.floatingTexts.length < (eng.isTouch ? 14 : 20)) {
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - enemy.radius - 14, "TÉRMICO!", "#38bdf8", 12),
        );
      }
    } else if (isLightningWeapon && enemy.poisonTimer > 0) {
      enemy.poisonTimer = 0;
      dmg = Math.round(dmg * 1.55);
      gameAudio.playReaction("overload");
      if (eng.floatingTexts.length < (eng.isTouch ? 14 : 20)) {
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - enemy.radius - 14, "SOBRECARGA!", "#a3e635", 12),
        );
      }
    }

    enemy.hp -= dmg;
    if (isCrit && !enemy.isBoss && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.18) {
      enemy.hp = 0;
      if (eng.floatingTexts.length < (eng.isTouch ? 14 : 20)) {
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - enemy.radius - 14, "EXECUÇÃO", "#f43f5e", 13),
        );
      }
    }
    enemy.hitFlash = 0.09;
    if (!enemy.isBoss) {
      enemy.knockX += knockDirX * knockForce;
      enemy.knockY += knockDirY * knockForce;
    }
    if (p.weapons[weaponId]) {
      p.weapons[weaponId]!.damageDealt += dmg;
    }
    const maxFloatTexts = eng.isTouch ? 12 : 18;
    const allowChipText = isCrit || dmg >= 45 || eng.floatingTexts.length < 6;
    if (eng.settings?.showDamageNumbers !== false && allowChipText && eng.floatingTexts.length < maxFloatTexts) {
      const dmgStyle = getDamageTextOptions(eng.settings?.damageStyle, isCrit);
      eng.floatingTexts.push(
        new FloatingText(
          enemy.x + (Math.random() - 0.5) * 12,
          enemy.y - enemy.radius - 4,
          isCrit ? `${dmg}!` : String(dmg),
          isCrit ? dmgStyle.critColor : dmg >= 45 ? dmgStyle.heavyColor : dmgStyle.normalColor,
          isCrit ? 14 : dmg >= 45 ? 12.5 : 11,
          {
            outlineColor: dmgStyle.outlineColor,
            isCrit,
          },
        ),
      );
    }
    if (isCrit) {
      gameAudio.playCrit();
    } else {
      gameAudio.playHit(dmg >= 45);
    }

    if (enemy.hp <= 0) {
      handleEnemyDeath(enemy);
    }
  };

  updateWeapons(
    eng,
    dt,
    damageEnemy,
    (x, y, color, count, speed) => spawnParticles(eng, x, y, color, count, speed),
    viewW,
    viewH,
  );

  updateProjectiles(eng, dt, damageEnemy, viewW, viewH);

  const { activeBoss, gameOver } = updateEnemies(eng, p, dt, cb);
  if (gameOver) return;

  gameAudio.setBossMusic(Boolean(activeBoss), activeBoss?.type.id === "boss_eclipse");

  if (updateBossHazards(eng, p, dt, spawnParticles, cb)) {
    return;
  }

  updateDestructibles(eng, p, dt, spawnParticles);
  updateVolatileTraps(eng, p, dt, damageEnemy);
  updateBountyContract(eng, viewW, viewH, dt);
  updateBiomeZones(eng, p, dt, damageEnemy);
  updateNightEvents(eng, p, dt, viewW, viewH, spawnParticles, spawnEnemy, damageEnemy);

  for (let pass = 0; pass < 4; pass++) {
    let resolvedAny = false;
    for (let i = 0; i < eng.enemies.length; i++) {
      const e = eng.enemies[i];
      if (e.hp <= 0 && !e.dead) {
        handleEnemyDeath(e);
        resolvedAny = true;
        if ((eng.state as string) === "gameover") return;
      }
    }
    if (!resolvedAny) break;
  }

  eng.enemies = eng.enemies.filter((e) => e.hp > 0);

  const famLvl = p.passives.familiar || 0;
  if (famLvl > 0) {
    const famAngle = eng.elapsed * 2.4;
    const homeX = p.x + Math.cos(famAngle) * 62;
    const homeY = p.y + Math.sin(famAngle) * 62;
    if (!eng.familiarPos) {
      eng.familiarPos = { x: homeX, y: homeY };
    }

    // Swoop toward nearest valuable pickup within 250px
    let targetX = homeX;
    let targetY = homeY;
    let bestPkDist = (200 + famLvl * 20) ** 2;
    for (let i = 0; i < eng.pickups.length; i++) {
      const pk = eng.pickups[i];
      if (pk.kind === "chest" || pk.magnetized) continue;
      const dx = pk.x - p.x;
      const dy = pk.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestPkDist) {
        bestPkDist = d2;
        targetX = pk.x;
        targetY = pk.y;
      }
    }

    const followSpeed = Math.min(1, dt * (6.5 + famLvl * 0.6));
    eng.familiarPos.x += (targetX - eng.familiarPos.x) * followSpeed;
    eng.familiarPos.y += (targetY - eng.familiarPos.y) * followSpeed;

    const famX = eng.familiarPos.x;
    const famY = eng.familiarPos.y;
    const famMagR = 135 + famLvl * 28;
    const famMagRSq = famMagR * famMagR;
    for (let i = 0; i < eng.pickups.length; i++) {
      const pk = eng.pickups[i];
      if (pk.kind !== "chest" && !pk.magnetized) {
        const dx = pk.x - famX;
        const dy = pk.y - famY;
        if (dx * dx + dy * dy <= famMagRSq) {
          pk.magnetized = true;
        }
      }
    }

    eng.familiarTimer = (eng.familiarTimer ?? 0) - dt;
    if (eng.familiarTimer <= 0 && eng.enemies.length > 0) {
      eng.familiarTimer = Math.max(0.36, 1.05 - famLvl * 0.13);
      let nearest: Enemy | null = null;
      let bestD = 360 * 360;
      for (const e of eng.enemies) {
        if (e.hp <= 0) continue;
        const dx = e.x - famX;
        const dy = e.y - famY;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD) {
          bestD = d2;
          nearest = e;
        }
      }
      if (nearest) {
        eng.familiarShots = (eng.familiarShots ?? 0) + 1;
        const isSuperOrb = famLvl >= 5 && eng.familiarShots % 5 === 0;
        const boltCount = isSuperOrb ? 1 : famLvl >= 5 ? 3 : famLvl >= 3 ? 2 : 1;
        const baseAng = Math.atan2(nearest.y - famY, nearest.x - famX);
        for (let b = 0; b < boltCount; b++) {
          const spread = boltCount === 1 ? 0 : (b - (boltCount - 1) / 2) * 0.22;
          const ang = baseAng + spread;
          eng.projectiles.push(
            new Projectile({
              x: famX,
              y: famY,
              vx: Math.cos(ang) * (isSuperOrb ? 420 : 500),
              vy: Math.sin(ang) * (isSuperOrb ? 420 : 500),
              radius: isSuperOrb ? 13 : 7,
              damage: isSuperOrb ? 65 + famLvl * 16 : 22 + famLvl * 12,
              pierce: isSuperOrb ? 1 : 1 + (famLvl >= 4 ? 1 : 0),
              life: 1.4,
              color: isSuperOrb ? "#fde047" : famLvl >= 5 ? "#f0abfc" : "#a855f7",
              weaponId: "wand",
              homing: true,
              aoeRadius: isSuperOrb ? 68 * p.areaMult : 0,
            }),
          );
        }
      }
    }
  }

  // Consolidate distant low-value XP gems if pickup count grows too large
  if (eng.pickups.length > 160) {
    let pooledXp = 0;
    let poolX = 0;
    let poolY = 0;
    let pooledCount = 0;
    for (let i = eng.pickups.length - 1; i >= 0 && eng.pickups.length > 130; i--) {
      const pk = eng.pickups[i];
      if (pk.kind === "xp_blue" && !pk.magnetized) {
        const dx = pk.x - p.x;
        const dy = pk.y - p.y;
        if (dx * dx + dy * dy > 380 * 380) {
          pooledXp += pk.value;
          poolX = pk.x;
          poolY = pk.y;
          pooledCount++;
          eng.pickups[i] = eng.pickups[eng.pickups.length - 1];
          eng.pickups.pop();
        }
      }
    }
    if (pooledCount > 0 && pooledXp > 0) {
      eng.pickups.push(new Pickup(poolX, poolY, "xp_purple", pooledXp));
    }
  }

  const feverMagnetMult = p.comboFeverTier === 3 ? 1.65 : p.comboFeverTier === 2 ? 1.32 : 1;
  const pRadius = p.pickupRadius * feverMagnetMult;
  const pRadiusSq = pRadius * pRadius;
  const collectRadiusSq = (p.radius + 14) * (p.radius + 14);
  const comboCnt = eng.comboCount ?? 0;
  const comboMult =
    comboCnt >= 400 ? 2.0 : comboCnt >= 200 ? 1.5 : comboCnt >= 80 ? 1.25 : comboCnt >= 25 ? 1.1 : 1;
  const eventXpMult =
    eng.nightEvent?.kind === "blood_moon" ? 2 : eng.nightEvent?.kind === "eclipse_rift" ? 1.5 : 1;
  const eventGoldMult =
    eng.nightEvent?.kind === "blood_moon" ? 2 : eng.nightEvent?.kind === "treasure_rush" ? 1.5 : 1;
  let leveledUp = false;
  for (let i = eng.pickups.length - 1; i >= 0; i--) {
    const pk = eng.pickups[i];
    if (pk.spawnAnim < 1) {
      pk.spawnAnim = Math.min(1, pk.spawnAnim + dt * 4.6);
    }
    const dx = p.x - pk.x;
    const dy = p.y - pk.y;
    const distSq = dx * dx + dy * dy;

    if (pk.kind !== "chest" && distSq <= pRadiusSq) pk.magnetized = true;
    if (pk.magnetized && distSq > 1) {
      pk.magnetTime += dt;
      const dist = Math.sqrt(distSq);
      // Brief outward anticipation kick before accelerating smoothly into the player
      if (pk.magnetTime < 0.085) {
        const kickSpd = 120 * (1 - pk.magnetTime / 0.085);
        pk.x -= (dx / dist) * kickSpd * dt;
        pk.y -= (dy / dist) * kickSpd * dt;
      } else {
        const pullSpd = Math.min(760, 360 + (pk.magnetTime - 0.085) * 1150);
        pk.x += (dx / dist) * pullSpd * dt;
        pk.y += (dy / dist) * pullSpd * dt;
      }
    }

    if (distSq <= collectRadiusSq) {
      eng.pickups[i] = eng.pickups[eng.pickups.length - 1];
      eng.pickups.pop();
      p.triggerCollectAnim(0.14);
      const mapDef = getMapDef(eng.mapId);
      const curseXpMult =
        (curses.includes("no_heal") ? 1.25 : 1) *
        (curses.includes("swift_night") ? 1.3 : 1) *
        (curses.includes("blood_tithe") ? 1.2 : 1);
      const curseGoldMult =
        (curses.includes("frenzy") ? 1.3 : 1) *
        (curses.includes("titan_foes") ? 1.35 : 1) *
        (curses.includes("blood_tithe") ? 1.4 : 1);
      if (pk.kind.startsWith("xp_")) {
        gameAudio.playGem();
        const lvls = p.gainXpLevels(
          Math.max(1, Math.round(pk.value * mapDef.xpMult * comboMult * eventXpMult * curseXpMult)),
        );
        if (lvls > 0) {
          p.triggerLevelUpAnim(0.55);
          eng.pendingLevelUps = (eng.pendingLevelUps ?? 0) + lvls;
          leveledUp = true;
          if ((eng.unlockedTalents ?? []).includes("bastion_3b")) {
            const maxAegis = Math.round(p.maxHp * 0.6);
            p.shield = Math.max(p.shield, Math.min(maxAegis, p.shield + 20 * lvls));
          }
        }
      } else if (pk.kind === "heal") {
        if (!noHeal) {
          p.healWithShield(pk.value);
          eng.floatingTexts.push(
            new FloatingText(p.x, p.y - 24, `+${pk.value} HP`, "#4ade80", 15),
          );
        }
        gameAudio.playHeal();
      } else if (pk.kind === "gold") {
        const gained = Math.max(1, Math.round(pk.value * diff.goldMult * p.goldBonusMult * mapDef.goldMult * comboMult * eventGoldMult * curseGoldMult));
        p.gold += gained;
        if (eng.activeChallenge?.kind === "gold") {
          eng.activeChallenge.progress += gained;
        }
        cb.onDailyProgress?.({ gold: gained });
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 24, `+${gained} 🪙`, "#fbbf24", 14),
        );
        gameAudio.playCoin();
      } else if (pk.kind === "magnet") {
        for (const other of eng.pickups) {
          if (other.kind.startsWith("xp_") || other.kind === "gold")
            other.magnetized = true;
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 26, "ÍMÃ GLOBAL!", "#38bdf8", 15),
        );
        gameAudio.playMagnet();
      } else if (pk.kind === "nuke") {
        gameAudio.playNuke();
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
        for (const e of [...eng.enemies]) {
          if (e.hp <= 0) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d <= 650) {
            damageEnemy(e, e.isBoss ? 220 : 9999, "lightning", 0, 0, 200);
          }
        }
        for (let ni = 0; ni < eng.enemies.length; ni++) {
          const ne = eng.enemies[ni];
          if (ne.hp <= 0 && !ne.dead) {
            handleEnemyDeath(ne);
            if ((eng.state as string) === "gameover") return;
          }
        }
        eng.enemies = eng.enemies.filter((e) => e.hp > 0);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "💥 ROSÁRIO ASTRAL!", "#fde047", 17),
        );
      } else if (pk.kind === "freeze_all") {
        gameAudio.playFreeze();
        eng.freezeTimer = 4.0;
        spawnParticles(eng, p.x, p.y, "#38bdf8", 22, 220);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "⏳ CONGELAMENTO TOTAL (4s)!", "#38bdf8", 17),
        );
      } else if (pk.kind === "frenzy_orb") {
        gameAudio.playShrine();
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 6.0);
        spawnParticles(eng, p.x, p.y, "#f97316", 22, 220);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "🔥 FRENESI ARCANO (6s)!", "#fb923c", 17),
        );
      } else if (pk.kind === "overdrive_orb") {
        gameAudio.playMagnet();
        eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 45);
        p.dashCooldown = 0;
        spawnParticles(eng, p.x, p.y, "#a855f7", 24, 230);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "⚡ SOBRECARGA (+45% ULT)!", "#e879f9", 17),
        );
      } else if (pk.kind === "shield_orb") {
        gameAudio.playParry(true);
        const maxShield = Math.round(p.maxHp * 0.4);
        p.shield = Math.max(p.shield, maxShield);
        spawnParticles(eng, p.x, p.y, "#38bdf8", 22, 210);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, `🛡️ ÉGIDE (+${maxShield} ESCUDO)!`, "#7dd3fc", 17),
        );
      } else if (pk.kind === "blood_chalice") {
        gameAudio.playHeal();
        if (noHeal) {
          p.gold += 40;
          if (eng.activeChallenge?.kind === "gold") {
            eng.activeChallenge.progress += 40;
          }
          cb.onDailyProgress?.({ gold: 40 });
        } else {
          p.healWithShield(45);
        }
        const pulseR = 210 * p.areaMult;
        const pulseR2 = pulseR * pulseR;
        const pulseDmg = Math.round((75 + p.level * 6) * p.damageMult);
        eng.visualEffects.push({
          kind: "explosion",
          x: p.x,
          y: p.y,
          radius: pulseR,
          style: "blood",
          evolved: true,
          life: 0.36,
          maxLife: 0.36,
        });
        spawnParticles(eng, p.x, p.y, "#e11d48", 24, 230);
        for (const e of [...eng.enemies]) {
          if (e.hp <= 0) continue;
          const edx = e.x - p.x;
          const edy = e.y - p.y;
          const d2 = edx * edx + edy * edy;
          if (d2 <= pulseR2) {
            const d = Math.sqrt(d2) || 1;
            e.hp -= pulseDmg;
            e.hitFlash = 0.1;
            if (!e.isBoss) {
              e.knockX += (edx / d) * 220;
              e.knockY += (edy / d) * 220;
            }
          }
        }
        for (let bi = 0; bi < eng.enemies.length; bi++) {
          const be = eng.enemies[bi];
          if (be.hp <= 0 && !be.dead) {
            handleEnemyDeath(be);
            if ((eng.state as string) === "gameover") return;
          }
        }
        eng.enemies = eng.enemies.filter((e) => e.hp > 0);
        eng.floatingTexts.push(
          new FloatingText(
            p.x,
            p.y - 28,
            noHeal ? "🩸 CÁLICE CARMESIM (+40 🪙)!" : "🩸 CÁLICE CARMESIM (+45 HP)!",
            "#fb7185",
            17,
          ),
        );
      } else if (pk.kind === "chrono_orb") {
        gameAudio.playFreeze();
        for (const e of eng.enemies) {
          if (e.hp > 0) {
            e.slowTimer = Math.max(e.slowTimer, 5.5);
          }
        }
        if (eng.enemyProjectiles && eng.enemyProjectiles.length > 0) {
          for (const ep of eng.enemyProjectiles) {
            if (eng.particles.length < 150) {
              spawnParticles(eng, ep.x, ep.y, "#67e8f9", 3, 100);
            }
          }
          eng.enemyProjectiles = [];
        }
        p.dashCooldown = 0;
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 5.0);
        eng.visualEffects.push({
          kind: "explosion",
          x: p.x,
          y: p.y,
          radius: 280,
          style: "frost",
          evolved: true,
          life: 0.36,
          maxLife: 0.36,
        });
        spawnParticles(eng, p.x, p.y, "#38bdf8", 26, 230);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "⏳ ORBE TEMPORAL (LENTIDÃO + FÚRIA)!", "#67e8f9", 17),
        );
      } else if (pk.kind === "golden_nova") {
        gameAudio.playMagnet();
        gameAudio.playCoin();
        p.gold += 30;
        if (eng.activeChallenge?.kind === "gold") {
          eng.activeChallenge.progress += 30;
        }
        cb.onDailyProgress?.({ gold: 30 });
        for (const other of eng.pickups) {
          if (other.kind.startsWith("xp_") || other.kind === "gold") {
            other.magnetized = true;
          }
        }
        const novaR = 280 * p.areaMult;
        const novaR2 = novaR * novaR;
        const novaDmg = Math.round((65 + p.level * 5) * p.damageMult);
        eng.screenShake = Math.max(eng.screenShake, 10);
        eng.visualEffects.push({
          kind: "explosion",
          x: p.x,
          y: p.y,
          radius: novaR,
          style: "holy",
          evolved: true,
          life: 0.4,
          maxLife: 0.4,
        });
        spawnParticles(eng, p.x, p.y, "#fde047", 28, 250);
        let bonusGoldDrops = 0;
        for (const e of [...eng.enemies]) {
          if (e.hp <= 0) continue;
          const edx = e.x - p.x;
          const edy = e.y - p.y;
          const d2 = edx * edx + edy * edy;
          if (d2 <= novaR2) {
            const d = Math.sqrt(d2) || 1;
            e.hp -= novaDmg;
            e.hitFlash = 0.1;
            if (!e.isBoss) {
              e.knockX += (edx / d) * 190;
              e.knockY += (edy / d) * 190;
            }
            if (bonusGoldDrops < 12) {
              bonusGoldDrops++;
              const coin = new Pickup(e.x, e.y, "gold", 6);
              coin.magnetized = true;
              eng.pickups.push(coin);
            }
          }
        }
        for (let gi = 0; gi < eng.enemies.length; gi++) {
          const ge = eng.enemies[gi];
          if (ge.hp <= 0 && !ge.dead) {
            handleEnemyDeath(ge);
            if ((eng.state as string) === "gameover") return;
          }
        }
        eng.enemies = eng.enemies.filter((e) => e.hp > 0);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "✨ ORBE DE MIDAS (+30 🪙 · ÍMÃ)!", "#fde047", 17),
        );
      } else if (pk.kind === "chest") {
        gameAudio.playChest();
        spawnParticles(eng, p.x, p.y, "#fbbf24", 24, 240);
        const reward = buildChestReward(eng, cb.unlockedWeapons, diff.goldMult);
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
    if (eng.particles[i].life <= 0) {
      eng.particles[i] = eng.particles[eng.particles.length - 1];
      eng.particles.pop();
    }
  }
  for (let i = eng.floatingTexts.length - 1; i >= 0; i--) {
    eng.floatingTexts[i].update(dt);
    if (eng.floatingTexts[i].life <= 0) {
      eng.floatingTexts[i] = eng.floatingTexts[eng.floatingTexts.length - 1];
      eng.floatingTexts.pop();
    }
  }
  for (let i = eng.visualEffects.length - 1; i >= 0; i--) {
    eng.visualEffects[i].life -= dt;
    if (eng.visualEffects[i].life <= 0) {
      eng.visualEffects[i] = eng.visualEffects[eng.visualEffects.length - 1];
      eng.visualEffects.pop();
    }
  }

  if (updateInGameChallenge(eng, p, dt, spawnParticles, cb)) {
    leveledUp = true;
  }

  eng.hudTick += dt;
  const hudSyncInterval = eng.isTouch ? 0.16 : 0.08;
  if (eng.hudTick >= hudSyncInterval || leveledUp) {
    eng.hudTick = 0;
    cb.onDailyProgress?.({ elapsed: Math.floor(eng.elapsed), level: p.level, combo: eng.maxCombo ?? 0 });
    cb.onSyncHud(activeBoss);
  }

  if (leveledUp || (eng.pendingLevelUps ?? 0) > 0) {
    eng.pendingLevelUps = Math.max(0, (eng.pendingLevelUps ?? 1) - 1);
    const pool = buildUpgradePool(eng, cb.unlockedWeapons);
    if (pool.length === 0) {
      if (!noHeal) {
        p.hp = Math.min(p.maxHp, p.hp + 30);
      }
      p.gold += 25;
      cb.onDailyProgress?.({ gold: 25 });
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 26, noHeal ? "+25 Ouro!" : "+30 HP & +25 Ouro!", "#fbbf24", 15),
      );
    } else {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const choices = pool.slice(0, 3);
      eng.upgradeChoices = choices;
      gameAudio.playLevelUp();
      eng.state = "levelup";
      cb.onLevelUp(choices);
    }
  }
}
