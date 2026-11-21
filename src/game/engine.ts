import { gameAudio } from "./audio";
import {
  ArcanaId,
  CurseId,
  DAMAGE_STYLES,
  DifficultyId,
  ENEMY_TYPES,
  MapId,
  TRAIL_SKINS,
  WeaponId,
} from "./data";
import { Enemy, FloatingText, Pickup, Projectile } from "./entities";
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
  spawnEnemy,
  spawnParticles,
  spawnScatteredItems,
} from "./spawner";
import { spawnFinalEclipseBoss, updateEclipseArena } from "./finalBoss";
import { purchaseMerchantOffer, updateWanderingMerchant } from "./merchant";
import { buildChestReward, buildUpgradePool } from "./upgradePool";
import { triggerUltimate } from "./ultimates";
import { updateWeapons } from "./weapons";

export {
  buildChestReward,
  buildUpgradePool,
  getDifficultyDef,
  getMapDef,
  purchaseMerchantOffer,
  triggerUltimate,
  spawnEnemy,
  spawnParticles,
  spawnScatteredItems,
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
    nextBossTime: mode === "boss_rush" ? 10 : 60,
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
    pendingLevelUps: 0,
    hudTick: 0,
    activeChallenge: null,
    challengeCooldown: 30,
    nextMiniBossTime: 35,
    rerollsLeft: 3,
    banishesLeft: 2,
    banishedIds: [],
    shrines: [],
    destructibles: [],
    nightEvent: null,
    nextNightEventTime: 90,
    comboCount: 0,
    comboTimer: 0,
    ultCharge: 0,
    nextGoblinTime: 75,
  };
}

export function triggerDash(eng: EngineState, dirX?: number, dirY?: number): boolean {
  const p = eng.player;
  if (!p || eng.state !== "playing" || p.dashCooldown > 0) return false;
  let dx = dirX ?? p.facingX;
  let dy = dirY ?? p.facingY;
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
  p.dashTimer = 0.22 * p.dashPowerMult;
  p.dashCooldown = p.dashCooldownDuration;
  p.parryWindowTimer = 0.35;
  p.invulnTimer = Math.max(p.invulnTimer, 0.26 * p.dashPowerMult);
  spawnParticles(eng, p.x, p.y, "#38bdf8", 12, 180);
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
  gameAudio.playShoot("axe");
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
    elapsed?: number;
    level?: number;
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

  eng.elapsed += dt;
  if ((eng.freezeTimer ?? 0) > 0) {
    eng.freezeTimer = Math.max(0, (eng.freezeTimer ?? 0) - dt);
  }
  const timedLimit = eng.mode === "hyper" ? HYPER_MODE_DURATION : TIMED_MODE_DURATION;
  if (eng.mode === "timed" || eng.mode === "hyper" || eng.mode === "daily_seed") {
    if (!eng.finalBossSpawned && eng.elapsed >= timedLimit - 10 && eng.elapsed - dt < timedLimit - 10) {
      eng.bannerText = "⚠️ 10s PARA O DESPERTAR DO SENHOR DO ECLIPSE!";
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
      gameAudio.playChest();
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
      label: "🥷 Vesper & 🗡️ Adaga Sombria",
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
    eng.comboTimer = (eng.comboTimer ?? 0) - dt;
    if (eng.comboTimer <= 0) eng.comboCount = 0;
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
    if (p2mag > 0.01) {
      p2x /= p2mag;
      p2y /= p2mag;
      p2.facingX = p2x;
      p2.facingY = p2y;
      p2.x += p2x * p2.speed * dt;
      p2.y += p2y * p2.speed * dt;
      p2.walkAnim += dt;
    }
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
              damage: Math.round((24 + p.level * 4) * p.damageMult),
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

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    const hyperSpd = eng.mode === "hyper" ? 1.35 : 1;
    p.x += p.dashDirX * p.speed * hyperSpd * 2.85 * p.dashPowerMult * dt;
    p.y += p.dashDirY * p.speed * hyperSpd * 2.85 * p.dashPowerMult * dt;
    p.walkAnim += dt * 2;
    if (eng.particles.length < 130) {
      spawnParticles(eng, p.x, p.y, "#7dd3fc", 1, 50);
    }
  } else if (mag > 0.01) {
    const hyperSpd = eng.mode === "hyper" ? 1.35 : 1;
    p.x += mx * p.speed * hyperSpd * dt;
    p.y += my * p.speed * hyperSpd * dt;
    p.walkAnim += dt;
    const trailId = eng.settings?.trailSkin;
    if (trailId && trailId !== "none" && eng.particles.length < 180 && Math.random() < dt * 18) {
      const trailDef = TRAIL_SKINS.find((t) => t.id === trailId);
      if (trailDef) {
        spawnParticles(eng, p.x, p.y + 12, trailDef.color, 1, 35);
      }
    }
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
  if (p.regenPerSec > 0 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + p.regenPerSec * dt);
  }

  const diff = getDifficultyDef(eng.difficulty);
  const curses = eng.curses || [];
  const curseSpawnMult = curses.includes("frenzy") ? 1.4 : 1;
  eng.spawnTimer -= dt;
  const maxEnemies = Math.min(210, 30 + Math.floor(eng.elapsed * 1.05));
  const spawnInterval = Math.max(
    0.1,
    (0.9 - eng.elapsed * 0.0048) / (diff.spawnRateMult * curseSpawnMult),
  );
  if (eng.spawnTimer <= 0 && eng.enemies.length < maxEnemies) {
    eng.spawnTimer = spawnInterval;
    const batch = eng.elapsed > 150 ? 4 : eng.elapsed > 80 ? 3 : eng.elapsed > 30 ? 2 : 1;
    for (let i = 0; i < batch; i++) spawnEnemy(eng, viewW, viewH);
  }

  if (eng.pickups.length < 160 && Math.random() < dt * 0.3) {
    spawnScatteredItems(eng, 1, 460, 840);
  }

  const hasBossAlive = eng.enemies.some((e) => e.isBoss && e.hp > 0);
  if (!hasBossAlive && eng.elapsed >= eng.nextBossTime) {
    eng.nextBossTime = Number.POSITIVE_INFINITY;
    eng.bossCount++;
    const bossOrder: Array<keyof typeof ENEMY_TYPES> = [
      "boss_vampire",
      "boss_necromancer",
      "boss_golem",
      "boss_dragon",
      "boss_reaper",
      "boss_hydra",
    ];
    const bossType = bossOrder[(eng.bossCount - 1) % bossOrder.length];
    const boss = spawnEnemy(eng, viewW, viewH, bossType);
    gameAudio.playBossWarning();
    eng.screenShake = 10;
    eng.bannerText = `⚠️ ${boss.type.name} CHEGOU!`;
    eng.bannerTimer = 3.2;
  } else if (eng.elapsed >= (eng.nextMiniBossTime ?? 65)) {
    eng.nextMiniBossTime = eng.elapsed + 60;
    const pool =
      eng.elapsed < 120
        ? ["skeleton", "cultist", "hellhound"]
        : ["cultist", "wraith", "werewolf", "lich_acolyte", "gargoyle", "demon"];
    const mbType = pool[
      Math.floor(Math.random() * pool.length)
    ] as keyof typeof ENEMY_TYPES;
    const mb = spawnEnemy(eng, viewW, viewH, mbType);
    mb.isMiniBoss = true;
    const affixes: Array<"swift" | "vampiric" | "explosive"> = ["swift", "vampiric", "explosive"];
    mb.affix = affixes[Math.floor(Math.random() * affixes.length)];
    mb.maxHp = Math.round(mb.maxHp * 4.5);
    mb.hp = mb.maxHp;
    mb.damage = Math.round(mb.damage * 1.35);
    if (mb.affix === "swift") mb.speed *= 1.35;
    mb.radius = Math.round(mb.radius * 1.32);
    mb.xp *= 4;
    const affixLabel = mb.affix === "swift" ? "Veloz" : mb.affix === "vampiric" ? "Vampírico" : "Explosivo";
    eng.bannerText = `⚔️ MINICHEFE (${affixLabel}): ${mb.type.name}`;
    eng.bannerTimer = 2.6;
  } else if (eng.elapsed >= (eng.nextGoblinTime ?? 75)) {
    eng.nextGoblinTime = eng.elapsed + 75;
    spawnEnemy(eng, viewW, viewH, "treasure_goblin");
    eng.bannerText = "💰 DUENDE DO TESOURO AVISTADO!";
    eng.bannerTimer = 2.6;
  }

  const damageEnemy = (
    enemy: Enemy,
    rawDamage: number,
    weaponId?: WeaponId,
    knockDirX = 0,
    knockDirY = 0,
    knockForce = 90,
  ) => {
<<<<<<< HEAD
    if (enemy.hp <= 0) return;
=======
    if (enemy.dead) return;
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
    const isCrit = Math.random() < p.critChance;
    const hasSuperCrit = (eng.unlockedTalents ?? []).includes("carnage_key");
    const critMult = isCrit ? (hasSuperCrit ? 2.35 : 1.85) : 1;
    const armorMult = enemy.type.id === "knight" ? 0.72 : 1;
    const pillarShieldMult =
      enemy.type.id === "boss_eclipse" && (eng.eclipseArena?.pillars.length ?? 0) > 0 ? 0.25 : 1;
    const cCount = eng.comboCount ?? 0;
    const comboDmgMult =
      cCount >= 400 ? 1.25 : cCount >= 200 ? 1.18 : cCount >= 80 ? 1.1 : cCount >= 25 ? 1.05 : 1;
    let dmg = Math.max(
      1,
      Math.round(rawDamage * p.damageMult * comboDmgMult * critMult * armorMult * pillarShieldMult),
    );
    if (isCrit && (hasSuperCrit || (eng.relics ?? []).includes("explosive_crits"))) {
      const blastR = (eng.relics ?? []).includes("explosive_crits") ? 65 : 55;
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
          other.hp -= Math.round(dmg * 0.4);
          other.hitFlash = 0.07;
        }
      }
    }

    const isFireWeapon = weaponId === "fireball" || weaponId === "meteor" || weaponId === "totem";
    const isFrostWeapon = weaponId === "frost";
    const isLightningWeapon = weaponId === "lightning" || weaponId === "soul_chain";
    if (isFireWeapon) enemy.burnTimer = Math.max(enemy.burnTimer, 2.5);
    if (weaponId === "poison") enemy.poisonTimer = Math.max(enemy.poisonTimer, 3.0);

    if ((isFireWeapon && enemy.slowTimer > 0) || (isFrostWeapon && enemy.burnTimer > 0)) {
      enemy.slowTimer = 0;
      enemy.burnTimer = 0;
      dmg = Math.round(dmg * 1.6);
      eng.visualEffects.push({
        kind: "explosion",
        x: enemy.x,
        y: enemy.y,
        radius: 68,
        life: 0.25,
        maxLife: 0.25,
      });
      if (eng.floatingTexts.length < 40) {
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - enemy.radius - 16, "❄️🔥 CHOQUE TÉRMICO!", "#38bdf8", 14),
        );
      }
    } else if (isLightningWeapon && enemy.poisonTimer > 0) {
      enemy.poisonTimer = 0;
      dmg = Math.round(dmg * 1.55);
      if (eng.floatingTexts.length < 40) {
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - enemy.radius - 16, "⚡🧪 SOBRECARGA!", "#a3e635", 14),
        );
      }
    }

    enemy.hp -= dmg;
    if (isCrit && !enemy.isBoss && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.18) {
      enemy.hp = 0;
      if (eng.floatingTexts.length < 40) {
        eng.floatingTexts.push(
          new FloatingText(enemy.x, enemy.y - enemy.radius - 14, "EXECUTADO!", "#f43f5e", 15),
        );
      }
    }
    enemy.hitFlash = 0.09;
    if (!enemy.isBoss) {
      enemy.knockX += knockDirX * knockForce;
      enemy.knockY += knockDirY * knockForce;
    }
    if (weaponId && p.weapons[weaponId]) {
      p.weapons[weaponId]!.damageDealt += dmg;
    }
    if (eng.settings?.showDamageNumbers !== false && eng.floatingTexts.length < 40) {
      const dmgStyle = DAMAGE_STYLES.find((d) => d.id === eng.settings?.damageStyle) || DAMAGE_STYLES[0];
      eng.floatingTexts.push(
        new FloatingText(
          enemy.x + (Math.random() - 0.5) * 14,
          enemy.y - enemy.radius - 4,
          isCrit ? `${dmg}!` : String(dmg),
          isCrit ? dmgStyle.critColor : dmg >= 45 ? dmgStyle.heavyColor : dmgStyle.normalColor,
          isCrit ? 17 : dmg >= 45 ? 16 : 13,
        ),
      );
    }
    gameAudio.playHit();

    if (enemy.hp <= 0) {
      enemy.dead = true;
      p.kills++;

      // ❄️ Elemental Shatter on slowed enemy death
      if (enemy.slowTimer > 0 && eng.projectiles.length < 85) {
        for (let sh = 0; sh < 3; sh++) {
          const ang = (Math.PI * 2 * sh) / 3 + Math.random() * 0.4;
          eng.projectiles.push(
            new Projectile({
              x: enemy.x,
              y: enemy.y,
              vx: Math.cos(ang) * 390,
              vy: Math.sin(ang) * 390,
              radius: 5,
              damage: Math.round(28 * p.damageMult),
              pierce: 2,
              life: 0.55,
              color: "#bae6fd",
              weaponId: "frost",
            }),
          );
        }
      }

      // 🔥 Elemental Ignite Spread on burning enemy death
      if (enemy.burnTimer > 0) {
        eng.visualEffects.push({
          kind: "explosion",
          x: enemy.x,
          y: enemy.y,
          radius: 76,
          life: 0.22,
          maxLife: 0.22,
        });
        for (const other of eng.enemies) {
          if (other === enemy || other.hp <= 0) continue;
          const bdx = other.x - enemy.x;
          const bdy = other.y - enemy.y;
          if (bdx * bdx + bdy * bdy <= 78 * 78) {
            other.burnTimer = Math.max(other.burnTimer, 2.5);
            other.hp -= Math.round(22 * p.damageMult);
            other.hitFlash = 0.08;
          }
        }
      }
      if (p.arcanas.includes("harvest") && p.kills % 30 === 0) {
        if (!curses.includes("no_heal")) {
          p.hp = Math.min(p.maxHp, p.hp + 8);
        }
        p.gold += 10;
        cb.onDailyProgress?.({ gold: 10 });
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 36, "🩸 COLHEITA: +10 🪙", "#f43f5e", 15),
        );
      }
      const ultGainMult = (eng.unlockedTalents ?? []).includes("arcane_2") ? 1.25 : 1;
      eng.ultCharge = Math.min(
        100,
        (eng.ultCharge ?? 0) + (enemy.isBoss ? 25 : enemy.isMiniBoss ? 10 : 2) * ultGainMult,
      );
      eng.comboCount = (eng.comboCount ?? 0) + 1;
      eng.maxCombo = Math.max(eng.maxCombo ?? 0, eng.comboCount);
      eng.comboTimer = 3.8;
      const vampLvl = p.passives.vampirism || 0;
      if (vampLvl > 0 && p.hp < p.maxHp && Math.random() < vampLvl * 0.06) {
        p.hp = Math.min(p.maxHp, p.hp + 1);
      }
      if (
        eng.comboCount === 50 ||
        eng.comboCount === 100 ||
        eng.comboCount === 200 ||
        eng.comboCount === 400
      ) {
        eng.ultCharge = Math.min(100, (eng.ultCharge ?? 0) + 10);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 42, `🔥 COMBO ${eng.comboCount}x! (+10% ULT)`, "#fde047", 19),
        );
      }
      if (eng.activeChallenge?.kind === "kills") {
        eng.activeChallenge.progress += 1;
      }
      cb.onDailyProgress?.({ kills: 1, bosses: enemy.isBoss ? 1 : 0 });
      if (p.kills === 100) {
        cb.onUnlock({ weaponId: "fireball", label: "🔥 Lança Infernal" });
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
        cb.onUnlock({ charId: "ignis", label: "🌋 Ignis, o Piromante" });
        eng.nextBossTime = eng.elapsed + (eng.mode === "boss_rush" ? 25 : 45);
        eng.pickups.push(new Pickup(enemy.x, enemy.y, "chest", 1));
        if (eng.settings?.screenShake !== false) eng.screenShake = 12;
        eng.bannerText = "CHEFE DERROTADO! PEGUE O BAÚ!";
        eng.bannerTimer = 2.5;
      } else if (enemy.isMiniBoss) {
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
          eng.pickups.push(new Pickup(enemy.x + 12, enemy.y, "gold", 20));
        }
        spawnParticles(eng, enemy.x, enemy.y, "#fbbf24", 14, 180);
      } else {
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
            new FloatingText(enemy.x, enemy.y - 18, "💰 SAQUE DOURADO!", "#fde047", 17),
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
        if (roll < 0.012 && !curses.includes("no_heal"))
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "heal", 30));
        else if (roll < 0.018)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "magnet", 1));
        else if (roll < 0.022)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "nuke", 1));
        else if (roll < 0.025)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "freeze_all", 1));
        else if (roll < 0.028)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "frenzy_orb", 1));
        else if (roll < 0.056)
          eng.pickups.push(new Pickup(enemy.x, enemy.y, "gold", 5));
        else if (eng.pickups.length < 200) {
          const xpKind =
            enemy.xp >= 8
              ? "xp_purple"
              : enemy.xp >= 3
                ? "xp_green"
                : "xp_blue";
          eng.pickups.push(new Pickup(enemy.x, enemy.y, xpKind, enemy.xp));
        } else {
          const existing = eng.pickups.find((pk) => pk.kind.startsWith("xp_"));
          if (existing) existing.value += enemy.xp;
        }
      }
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

<<<<<<< HEAD
  for (let i = eng.projectiles.length - 1; i >= 0; i--) {
    const proj = eng.projectiles[i];
    proj.update(dt);
    if (proj.life <= 0) {
      eng.projectiles.splice(i, 1);
      continue;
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
            color: proj.color,
            life: 0.25,
            maxLife: 0.25,
          });
          if (eng.particles.length < 120) {
            spawnParticles(eng, proj.x, proj.y, proj.color, 10, 190);
          }
          for (const other of eng.enemies) {
            if (other.hp <= 0) continue;
            const odx = other.x - proj.x;
            const ody = other.y - proj.y;
            if (odx * odx + ody * ody <= r2) {
              const olen = Math.hypot(odx, ody) || 1;
              if (proj.weaponId === "frost" || proj.weaponId === "poison")
                other.slowTimer = Math.max(other.slowTimer, 1.5);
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
          if (proj.weaponId === "frost")
            e.slowTimer = Math.max(e.slowTimer, 1.5);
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
      }
    }
  }

  let activeBoss: Enemy | null = null;
  for (let i = 0; i < eng.enemies.length; i++) {
    const e = eng.enemies[i];
    if (e.hp <= 0) continue;
    if (e.isBoss) activeBoss = e;

    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (e.orbHitCooldown > 0) e.orbHitCooldown -= dt;

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 1) e.facingX = dx >= 0 ? 1 : -1;

    const spd = e.speed * (e.slowTimer > 0 ? 0.55 : 1);
    e.x += ((dx / dist) * spd + e.knockX) * dt;
    e.y += ((dy / dist) * spd + e.knockY) * dt;
    e.knockX *= 0.82;
    e.knockY *= 0.82;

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

    if (dist <= p.radius + e.radius - 3) {
      const actualDmg = !eng.godMode ? p.takeDamage(e.damage) : 0;
      if (actualDmg > 0) {
        gameAudio.playPlayerHurt();
        eng.screenShake = 8;
        if (eng.particles.length < 120) {
          spawnParticles(eng, p.x, p.y, "#ef4444", 8, 150);
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 22, `-${actualDmg}`, "#f43f5e", 16),
        );
        if (eng.activeChallenge?.kind === "no_hit") {
          eng.activeChallenge = null;
          eng.challengeCooldown = 28;
          eng.bannerText = "❌ DESAFIO INTOCÁVEL FALHOU!";
          eng.bannerTimer = 2.0;
        }
        if (p.hp <= 0) {
          eng.state = "gameover";
          gameAudio.playGameOver();
          cb.onClearInputs();
          cb.onGameOver(eng.elapsed, p.kills, p.level, p.gold);
          return;
        }
      }
=======
  updateProjectiles(eng, dt, damageEnemy, viewW, viewH);

  const { activeBoss, gameOver } = updateEnemies(eng, p, dt, cb);
  if (gameOver) return;

  gameAudio.setBossMusic(Boolean(activeBoss));

  if (updateBossHazards(eng, p, dt, spawnParticles, cb)) {
    return;
  }

  for (const e of eng.enemies) {
    if (e.hp <= 0 && !e.dead) {
      damageEnemy(e, 0, p.charDef.startWeapon);
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
    }
  }

  eng.enemies = eng.enemies.filter((e) => e.hp > 0);

  updateDestructibles(eng, p, dt, spawnParticles);
  updateBiomeZones(eng, p, dt, damageEnemy);
  updateNightEvents(eng, p, dt, viewW, viewH, spawnParticles, spawnEnemy, damageEnemy);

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

  const pRadius = p.pickupRadius;
<<<<<<< HEAD
  let openedChest = false;
=======
  const pRadiusSq = pRadius * pRadius;
  const collectRadiusSq = (p.radius + 14) * (p.radius + 14);
  const comboCnt = eng.comboCount ?? 0;
  const comboMult =
    comboCnt >= 400 ? 2.0 : comboCnt >= 200 ? 1.5 : comboCnt >= 80 ? 1.25 : comboCnt >= 25 ? 1.1 : 1;
  const eventRewardMult = eng.nightEvent?.kind === "blood_moon" ? 2 : 1;
  let leveledUp = false;
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  for (let i = eng.pickups.length - 1; i >= 0; i--) {
    const pk = eng.pickups[i];
    const dx = p.x - pk.x;
    const dy = p.y - pk.y;
    const distSq = dx * dx + dy * dy;

    if (pk.kind !== "chest" && distSq <= pRadiusSq) pk.magnetized = true;
    if (pk.magnetized && distSq > 1) {
      const dist = Math.sqrt(distSq);
      pk.x += (dx / dist) * 480 * dt;
      pk.y += (dy / dist) * 480 * dt;
    }

    if (distSq <= collectRadiusSq) {
      eng.pickups[i] = eng.pickups[eng.pickups.length - 1];
      eng.pickups.pop();
      const mapDef = getMapDef(eng.mapId);
      const curseXpMult = curses.includes("no_heal") ? 1.25 : 1;
      const curseGoldMult = curses.includes("frenzy") ? 1.3 : 1;
      if (pk.kind.startsWith("xp_")) {
        gameAudio.playGem();
<<<<<<< HEAD
        eng.pendingLevelUps += p.gainXp(pk.value);
=======
        if (p.gainXp(Math.max(1, Math.round(pk.value * mapDef.xpMult * comboMult * eventRewardMult * curseXpMult)))) leveledUp = true;
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
      } else if (pk.kind === "heal") {
        p.healWithShield(pk.value);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 24, `+${pk.value} HP`, "#4ade80", 15),
        );
        gameAudio.playGem();
      } else if (pk.kind === "gold") {
        const gained = Math.max(1, Math.round(pk.value * diff.goldMult * p.goldBonusMult * mapDef.goldMult * comboMult * eventRewardMult * curseGoldMult));
        p.gold += gained;
        if (eng.activeChallenge?.kind === "gold") {
          eng.activeChallenge.progress += gained;
        }
        cb.onDailyProgress?.({ gold: gained });
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 24, `+${gained} 🪙`, "#fbbf24", 14),
        );
        gameAudio.playGem();
      } else if (pk.kind === "magnet") {
        for (const other of eng.pickups) {
          if (other.kind.startsWith("xp_") || other.kind === "gold")
            other.magnetized = true;
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 26, "ÍMÃ GLOBAL!", "#38bdf8", 15),
        );
        gameAudio.playLevelUp();
      } else if (pk.kind === "nuke") {
        gameAudio.playChest();
        eng.screenShake = 14;
        eng.visualEffects.push({
          kind: "explosion",
          x: p.x,
          y: p.y,
          radius: 360,
          evolved: true,
          color: "#fde047",
          life: 0.4,
          maxLife: 0.4,
        });
        for (const e of eng.enemies) {
          if (e.hp <= 0) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d <= 650) {
            const nukeDmg = e.isBoss || e.isMiniBoss ? 220 : Math.ceil(e.hp / Math.max(0.1, p.damageMult));
            damageEnemy(e, nukeDmg, undefined, 0, 0, 200);
          }
        }
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "💥 ROSÁRIO ASTRAL!", "#fde047", 17),
        );
      } else if (pk.kind === "freeze_all") {
        gameAudio.playLevelUp();
        eng.freezeTimer = 4.0;
        spawnParticles(eng, p.x, p.y, "#38bdf8", 22, 220);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "⏳ CONGELAMENTO TOTAL (4s)!", "#38bdf8", 17),
        );
      } else if (pk.kind === "frenzy_orb") {
        gameAudio.playLevelUp();
        p.furyBuffTimer = Math.max(p.furyBuffTimer, 6.0);
        spawnParticles(eng, p.x, p.y, "#f97316", 22, 220);
        eng.floatingTexts.push(
          new FloatingText(p.x, p.y - 28, "🔥 FRENESI ARCANO (6s)!", "#fb923c", 17),
        );
      } else if (pk.kind === "chest") {
        openedChest = true;
        gameAudio.playChest();
        spawnParticles(eng, p.x, p.y, "#fbbf24", 24, 240);
<<<<<<< HEAD

        const chestRoll = Math.random();
        const tier: 1 | 3 | 5 = chestRoll < 0.1 ? 5 : chestRoll < 0.35 ? 3 : 1;
        const goldMultTier = tier === 5 ? 3 : tier === 3 ? 2 : 1;
        const goldBonus = Math.max(
          50,
          Math.round(50 * goldMultTier * diff.goldMult * p.goldBonusMult),
        );
        const healBonus = 40;

        const pool = buildUpgradePool(eng, cb.unlockedWeapons);
        const evolutions = pool.filter((c) => c.isEvolution);
        const normals = pool
          .filter((c) => !c.isEvolution)
          .sort(() => Math.random() - 0.5);
        const ordered = [...evolutions, ...normals].slice(0, tier);

        const items: ChestRewardItem[] = ordered.map((c) => ({
          title: c.isEvolution ? c.name : `${c.name} (Nv ${c.nextLevel})`,
          subtitle: c.isEvolution ? `Evolução desbloqueada! ${c.desc}` : c.desc,
          icon: c.icon,
          isEvolution: !!c.isEvolution,
          kind: c.kind,
          itemId: c.id,
        }));

        const lead = items[0];
        const hasEvo = items.some((it) => it.isEvolution);
        const reward: ChestReward =
          items.length > 0
            ? {
                tier,
                title:
                  items.length > 1
                    ? `Baú com ${items.length} Power-Ups!`
                    : lead.title,
                subtitle:
                  items.length > 1
                    ? "Você recebeu múltiplas melhorias de uma só vez:"
                    : lead.subtitle,
                icon: tier === 5 ? "👑" : tier === 3 ? "💎" : lead.icon,
                isEvolution: hasEvo,
                gold: goldBonus,
                heal: healBonus,
                items,
              }
            : {
                tier: 1,
                title: "Tesouro da Madrugada",
                subtitle: "Todas as armas e passivos já estão no nível máximo!",
                icon: "👑",
                isEvolution: false,
                gold: goldBonus,
                heal: healBonus,
                items: [],
              };

=======
        const reward = buildChestReward(eng, cb.unlockedWeapons, diff.goldMult);
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
        eng.state = "chest";
        cb.onClearInputs();
        cb.onSyncHud(activeBoss);
        cb.onChestOpen(reward);
        break;
      }
    }
  }
  if (openedChest) return;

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

<<<<<<< HEAD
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
      eng.pendingLevelUps += p.gainXp(ch.rewardXp);
      cb.onDailyProgress?.({ gold: ch.rewardGold });
      spawnParticles(eng, p.x, p.y, "#fbbf24", 20, 210);
      eng.floatingTexts.push(
        new FloatingText(
          p.x,
          p.y - 34,
          `+${ch.rewardGold}🪙 +${ch.rewardXp}XP`,
          "#fde047",
          16,
        ),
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
=======
  if (updateInGameChallenge(eng, p, dt, spawnParticles, cb)) {
    leveledUp = true;
>>>>>>> fd0329eb344d6436de31b57b6045700a6fe7e71e
  }

  eng.hudTick += dt;
  if (eng.hudTick >= 0.08 || eng.pendingLevelUps > 0) {
    eng.hudTick = 0;
    cb.onDailyProgress?.({ elapsed: Math.floor(eng.elapsed), level: p.level });
    cb.onSyncHud(activeBoss);
  }

  if (eng.pendingLevelUps > 0) {
    eng.pendingLevelUps--;
    const pool = buildUpgradePool(eng, cb.unlockedWeapons);
    if (pool.length === 0) {
      p.hp = Math.min(p.maxHp, p.hp + 30);
      p.gold += 25;
      eng.floatingTexts.push(
        new FloatingText(p.x, p.y - 26, "+30 HP & +25 Ouro!", "#fbbf24", 15),
      );
    } else {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const choices = pool.slice(0, 3);
      eng.upgradeChoices = choices;
      gameAudio.playLevelUp();
      cb.onClearInputs();
      eng.state = "levelup";
      cb.onLevelUp(choices);
    }
  }
}
