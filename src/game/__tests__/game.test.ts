import { describe, expect, it } from 'vitest';
import {
  getAdaptiveMultipliers,
  recordAdaptiveDamage,
  recordAdaptiveKill,
  recordAdaptiveRevival,
  updateAdaptiveDifficulty,
} from '../adaptiveDifficulty';
import {
  detonateVolatileTrap,
  handleBountyDefeated,
  spawnBountyTarget,
  spawnVolatileTrap,
  updateBountyContract,
  updateVolatileTraps,
} from '../worldEvents';
import { MUSIC_TRACKS, SoundEngine } from '../audio';
import { DEFAULT_SETTINGS, resolveAutoPickMode } from '../types';
import {
  ACHIEVEMENTS,
  ARCANAS,
  AURA_SKINS,
  CHARACTERS,
  CURSES,
  DAMAGE_STYLES,
  DASH_STYLES,
  DEFAULT_UNLOCKED_WEAPONS,
  EVOLVED_WEAPON_MAX_EXTRA_LEVELS,
  getDailyChallengesForDate,
  getEvolvedWeaponMaxLevel,
  getHeroMasteryProgress,
  getWeaponStats,
  HERO_ACCESSORIES,
  KILL_EFFECTS,
  MAPS,
  PASSIVES,
  PERM_UPGRADES,
  TRAIL_SKINS,
  WEAPONS,
} from '../data';
import { getDailySeedConfig } from '../dailySeed';
import {
  getBiomeBossType,
  MAP_SPAWN_PROFILES,
  pickEnemyType,
  spawnBiomeBoss,
  spawnWaveFormation,
} from '../spawner';
import {
  createKillEffectParticles,
  createTrailParticles,
  getDamageTextOptions,
} from '../render/cosmetics';
import {
  applyConstellationTalents,
  ASCENSION_TIERS,
  canRefundTalent,
  canUnlockTalent,
  countMasteredBranches,
  isBranchMastered,
  TALENT_BRANCHES,
  TALENT_NODES,
} from '../constellation';
import {
  buildChestReward,
  buildUpgradePool,
  createInitialEngineState,
  getMerchantRerollCost,
  pickBestAutoUpgradeIndex,
  pickRandomUpgradeIndex,
  purchaseMerchantOffer,
  rerollMerchantOffers,
  spawnEnemy,
  spawnParticles,
  spawnWanderingMerchantNow,
  triggerDash,
  triggerNightEvent,
  triggerUltimate,
} from '../engine';
import { spawnFinalEclipseBoss, updateEclipseArena } from '../finalBoss';
import { applyPlayerHazardDamage, updateBiomeZones, updateBossHazards, updateNightEvents } from '../engineHelpers';
import { MAP_PROP_SPRITES } from '../icons/propSprites';
import { buildMerchantOffers } from '../merchant';
import { Enemy, Pickup, Player, Projectile } from '../entities';
import { updateEnemies, updateProjectiles } from '../combatLoop';
import { updateWeapons } from '../weapons';
import { updateEngine } from '../engine';
import { EnemySpatialGrid } from '../spatialGrid';
import { getDefaultMeta, getStorageDiagnostics, importSaveData, loadMeta, saveMeta } from '../storage';
import { ENEMY_TYPES } from '../data';
import { CHARACTER_ANIM_SPRITES, CHARACTER_SPRITES } from '../icons/characterSprites';
import { ENEMY_SPRITES } from '../icons/enemySprites';
import { PASSIVE_SPRITES, PICKUP_SPRITES, UPGRADE_SPRITES } from '../icons/itemSprites';
import { EVOLVED_WEAPON_SPRITES, PROJECTILE_SPRITES, WEAPON_SPRITES } from '../icons/weaponSprites';
import { formatMissionValue, getAchievementValue } from '../types';

describe('Survivor Game Core Logic', () => {
  it('scales weapon stats beyond max level in infinite mode', () => {
    const base = getWeaponStats('whip', 8, false);
    const over = getWeaponStats('whip', 12, false);
    expect(over.damage).toBeGreaterThan(base.damage);
    if (base.cooldown !== undefined && over.cooldown !== undefined) {
      expect(over.cooldown).toBeLessThanOrEqual(base.cooldown);
    }
  });

  it('offers evolution in buildUpgradePool when weapon is max level and passive is owned', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const charDef = CHARACTERS[0];
    const player = new Player(charDef, {});
    const startW = charDef.startWeapon;
    const def = WEAPONS[startW];
    player.weapons[startW] = { level: def.maxLevel, timer: 0, damageDealt: 0, evolved: false };
    player.passives[def.evolution.passive] = 1;
    eng.player = player;

    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    const evo = pool.find((c) => c.kind === 'weapon' && c.id === startW && c.isEvolution);
    expect(evo).toBeDefined();
    expect(evo?.name).toBe(def.evolution.name);
  });

  it('excludes banished items from buildUpgradePool', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.player = new Player(CHARACTERS[0], {});
    eng.banishedIds = ['passive:boots', 'weapon:wand'];

    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    expect(pool.some((c) => c.kind === 'passive' && c.id === 'boots')).toBe(false);
    expect(pool.some((c) => c.kind === 'weapon' && c.id === 'wand')).toBe(false);
  });

  it('generates deterministic daily challenges with 3 distinct kinds and supports custom reroll IDs', () => {
    const a = getDailyChallengesForDate('2026-11-16');
    const b = getDailyChallengesForDate('2026-11-16');
    expect(a).toHaveLength(3);
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
    expect(new Set(a.map((c) => c.kind)).size).toBe(3);

    const custom = getDailyChallengesForDate('2026-11-16', ['d_kills_150', 'd_boss_1', 'd_evo_1']);
    expect(custom.map((c) => c.id)).toEqual(['d_kills_150', 'd_boss_1', 'd_evo_1']);
    expect(formatMissionValue('survive_sec', 185)).toBe('03:05');
  });

  it('rejects invalid save JSON and accepts valid save JSON', () => {
    expect(importSaveData('not-json')).toBeNull();
    const valid = importSaveData(
      JSON.stringify({ meta: { totalGold: 420, unlockedChars: ['alaric'], unlockedWeapons: ['whip'] } })
    );
    expect(valid).not.toBeNull();
    expect(valid?.totalGold).toBe(420);
  });

  it('reduces dash cooldown and boosts area with dash and area passives', () => {
    const player = new Player(CHARACTERS[0], {});
    expect(player.dashCooldownDuration).toBe(4);
    expect(player.areaMult).toBe(1);

    player.addPassive('dash');
    player.addPassive('area');
    expect(player.dashCooldownDuration).toBeLessThan(4);
    expect(player.areaMult).toBeCloseTo(1.15);
  });

  it('revives the player instead of game over when revival passive is owned', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.addPassive('revival');
    player.hp = 10;
    eng.player = player;

    const isGameOver = applyPlayerHazardDamage(
      eng,
      player,
      50,
      5,
      () => {},
      { onClearInputs: () => {}, onGameOver: () => {} }
    );

    expect(isGameOver).toBe(false);
    expect(player.revivalsUsed).toBe(1);
    expect(player.hp).toBe(Math.round(player.maxHp * 0.5));
    expect(player.invulnTimer).toBeGreaterThan(0);
  });

  it('offers secret fusion thermo_orb when fireball and frost are both evolved', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.weapons.fireball = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.frost = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    eng.player = player;

    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    const fusion = pool.find((c) => c.id === 'thermo_orb');
    expect(fusion).toBeDefined();
    expect(fusion?.fusionConsume).toEqual(['fireball', 'frost']);
  });

  it('offers secret fusions crimson_reap and eclipse_nova when prerequisites are evolved', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.weapons.whip = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.scythe = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.totem = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.lightning = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.soul_chain = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.mirror_blade = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    eng.player = player;

    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    const crimson = pool.find((c) => c.id === 'crimson_reap');
    const eclipse = pool.find((c) => c.id === 'eclipse_nova');
    const vortex = pool.find((c) => c.id === 'soul_vortex');
    expect(crimson?.fusionConsume).toEqual(['whip', 'scythe']);
    expect(eclipse?.fusionConsume).toEqual(['totem', 'lightning']);
    expect(vortex?.fusionConsume).toEqual(['soul_chain', 'mirror_blade']);
  });

  it('builds a chest reward with gold, heal, and valid items', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.player = new Player(CHARACTERS[0], {});
    const reward = buildChestReward(eng, DEFAULT_UNLOCKED_WEAPONS, 1);
    expect(reward.gold).toBeGreaterThanOrEqual(50);
    expect(reward.heal).toBe(40);
    expect(reward.items.length).toBeGreaterThanOrEqual(1);
    for (const item of reward.items) {
      if (item.kind === 'weapon' && !item.fusionConsume) {
        expect(eng.player.weapons[item.itemId as keyof typeof eng.player.weapons]).toBeDefined();
      } else if (item.kind === 'passive') {
        expect(eng.player.passives[item.itemId as keyof typeof eng.player.passives]).toBeDefined();
      }
    }
  });

  it('computes achievement progress via getAchievementValue including cumulative gold, runs, and talents', () => {
    expect(ACHIEVEMENTS.length).toBe(32);
    const meta = getDefaultMeta();
    meta.totalGold = 200;
    meta.unlockedTalents = ['carnage_1', 'carnage_2', 'bastion_1', 'arcane_1', 'shadow_1', 'blood_1'];
    meta.achievements = {
      claimed: [],
      stats: {
        totalKills: 300,
        totalBosses: 2,
        totalEvos: 1,
        maxElapsed: 120,
        maxCombo: 210,
        totalRuns: 6,
        totalGoldEarned: 1250,
      },
    };
    const comboAch = ACHIEVEMENTS.find((a) => a.id === 'ach_combo_200')!;
    const goldAch = ACHIEVEMENTS.find((a) => a.id === 'ach_gold_1000')!;
    const runsAch = ACHIEVEMENTS.find((a) => a.id === 'ach_runs_5')!;
    const talentsAch = ACHIEVEMENTS.find((a) => a.id === 'ach_talents_6')!;
    expect(getAchievementValue(comboAch, meta)).toBe(210);
    expect(getAchievementValue(goldAch, meta)).toBe(1250); // never drops when gold is spent
    expect(getAchievementValue(runsAch, meta)).toBe(6);
    expect(getAchievementValue(talentsAch, meta)).toBe(6);
  });

  it('scales xpToNext steeply on level up and stores selected curses', () => {
    const player = new Player(CHARACTERS[0], {});
    const initialXpReq = player.xpToNext;
    player.gainXp(initialXpReq);
    expect(player.level).toBe(2);
    expect(player.xpToNext).toBeGreaterThan(initialXpReq);

    const eng = createInitialEngineState('normal', 'hyper', 'swamp', [CURSES[0].id, CURSES[2].id]);
    expect(eng.curses).toEqual(['frenzy', 'no_heal']);
    expect(eng.mode).toBe('hyper');
    expect(eng.mapId).toBe('swamp');
  });

  it('validates and sanitizes save backups with zod in importSaveData', () => {
    expect(importSaveData('invalid json')).toBeNull();
    expect(importSaveData(JSON.stringify({ wrong: true }))).toBeNull();

    const valid = importSaveData(
      JSON.stringify({
        meta: {
          totalGold: 999,
          permUpgrades: { might: 3 },
          unlockedChars: ['alaric', 'aurelia'],
          unlockedWeapons: ['whip', 'chakram'],
        },
      })
    );
    expect(valid).not.toBeNull();
    expect(valid?.totalGold).toBe(999);
    expect(valid?.unlockedChars).toContain('aurelia');
    expect(valid?.unlockedWeapons).toContain('chakram');
  });

  it('queries nearby enemies accurately using EnemySpatialGrid', () => {
    const grid = new EnemySpatialGrid();
    const near = new Enemy(ENEMY_TYPES.bat, 100, 100, 1, 1, 1);
    const far = new Enemy(ENEMY_TYPES.bat, 1200, 1200, 1, 1, 1);
    grid.build([near, far]);

    const results: Enemy[] = [];
    grid.queryRadius(110, 110, 80, results);
    expect(results).toContain(near);
    expect(results).not.toContain(far);
  });

  it('triggers Perfect Parry during dash parryWindowTimer and reflects projectiles', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.hp = 60;
    player.parryWindowTimer = 0.3;
    eng.player = player;
    eng.enemyProjectiles = [
      { x: 30, y: 0, vx: -100, vy: 0, radius: 8, damage: 15, life: 2, color: '#f43f5e' },
    ];

    const isGameOver = applyPlayerHazardDamage(
      eng,
      player,
      40,
      5,
      () => {},
      { onClearInputs: () => {}, onGameOver: () => {} }
    );

    expect(isGameOver).toBe(false);
    expect(player.hp).toBeGreaterThan(60); // Healed on Perfect Parry
    expect(eng.enemyProjectiles.length).toBe(0); // Reflected
    expect(eng.projectiles.length).toBe(1); // Counter-bolt spawned
    expect(eng.ultCharge).toBeGreaterThan(0);
  });

  it('executes distinct character-specific Ultimates for Selene, Gideon, and Vesper', () => {
    const seleneDef = CHARACTERS.find((c) => c.id === 'selene')!;
    const engS = createInitialEngineState('normal', 'timed', 'glacier');
    engS.state = 'playing';
    engS.player = new Player(seleneDef, {});
    engS.ultCharge = 100;
    expect(triggerUltimate(engS)).toBe(true);
    expect(engS.freezeTimer).toBeGreaterThanOrEqual(5.5);
    expect(engS.projectiles.length).toBe(12);

    const vesperDef = CHARACTERS.find((c) => c.id === 'vesper')!;
    const engV = createInitialEngineState('normal', 'timed', 'graveyard');
    engV.state = 'playing';
    engV.player = new Player(vesperDef, {});
    engV.player.dashCooldown = 3;
    engV.ultCharge = 100;
    expect(triggerUltimate(engV)).toBe(true);
    expect(engV.player.dashCooldown).toBe(0);
    expect(engV.projectiles.length).toBe(20);
  });

  it('scales Player damageMult with Midas Power and exposes nova_pulse / blood_lance stats', () => {
    const player = new Player(CHARACTERS[0], {});
    const baseDmg = player.damageMult;
    player.gold = 500; // +15% Midas bonus
    expect(player.damageMult).toBeCloseTo(baseDmg * 1.15);

    const novaStats = getWeaponStats('nova_pulse', 8, true);
    const lanceStats = getWeaponStats('blood_lance', 8, true);
    expect(novaStats.count).toBe(8);
    expect(lanceStats.pierce).toBe(10);
  });

  it('converts excess healing into temporary shield and offers 5th secret fusion celestial_lance', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.hp = player.maxHp;
    player.healWithShield(40);
    expect(player.shield).toBeGreaterThan(0);

    const prevHp = player.hp;
    const prevShield = player.shield;
    player.takeDamage(10);
    expect(player.shield).toBeLessThan(prevShield);
    expect(player.hp).toBe(prevHp);

    player.weapons.nova_pulse = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    player.weapons.blood_lance = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    eng.player = player;
    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    const fusion = pool.find((c) => c.id === 'celestial_lance');
    expect(fusion).toBeDefined();
    expect(fusion?.fusionConsume).toEqual(['nova_pulse', 'blood_lance']);
  });
  it('generates deterministic Daily Seed runs and spawns Final Boss Eclipse Arena phases', () => {
    const d1 = getDailySeedConfig('2026-11-19');
    const d2 = getDailySeedConfig('2026-11-19');
    expect(d1).toEqual(d2);
    expect(d1.mutators.length).toBe(2);

    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.player = new Player(CHARACTERS[0], {});
    spawnFinalEclipseBoss(eng);
    expect(eng.eclipseArena).toBeDefined();
    expect(eng.enemies.some((e) => e.type.id === 'boss_eclipse')).toBe(true);

    // Drop boss to 50% HP -> triggers Phase 2 with 3 Obsidian Pillars
    const boss = eng.enemies.find((e) => e.type.id === 'boss_eclipse')!;
    boss.hp = boss.maxHp * 0.5;
    updateEclipseArena(eng, 0.016, { onClearInputs: () => {}, onGameOver: () => {} });
    expect(eng.eclipseArena?.phase).toBe(2);
    expect(eng.eclipseArena?.pillars.length).toBe(3);

    // Test Wandering Merchant purchase
    eng.player.gold = 100;
    eng.merchant = {
      x: 0,
      y: 0,
      radius: 34,
      life: 30,
      maxLife: 45,
      offers: [
        { id: 'explosive_crits', name: 'Crítico Explosivo', icon: '💥', cost: 65, description: '' },
      ],
    };
    const res = purchaseMerchantOffer(eng, 'explosive_crits');
    expect(res.bought).toBe(true);
    expect(eng.player.gold).toBe(35);
    expect(eng.relics).toContain('explosive_crits');
  });

  it('attributes crossbow and crimson_reap projectiles to their own weaponId and scales fireball AoE by areaMult', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.weapons = {
      crossbow: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      crimson_reap: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      fireball: { level: 1, timer: 0, damageDealt: 0, evolved: false },
    };
    player.baseAreaMult = 2.0;
    eng.player = player;
    eng.enemies.push(new Enemy(ENEMY_TYPES.bat, 120, 0, 1, 1, 1));

    updateWeapons(eng, 0.016, () => {}, () => {}, 1280, 720);

    expect(eng.projectiles.some((pr) => pr.weaponId === 'crossbow')).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'crimson_reap')).toBe(true);
    const fbProj = eng.projectiles.find((pr) => pr.weaponId === 'fireball');
    expect(fbProj).toBeDefined();
    expect(fbProj!.aoeRadius).toBeGreaterThanOrEqual(112);
  });

  it('blocks passive regen and heal pickups when no_heal curse is active', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard', ['no_heal']);
    const gideon = CHARACTERS.find((c) => c.id === 'gideon')!;
    const player = new Player(gideon, {});
    player.hp = 50;
    eng.player = player;
    eng.state = 'playing';
    eng.pickups.push(new Pickup(player.x, player.y, 'heal', 30));

    updateEngine(eng, 0.5, 1280, 720, {
      unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
      onUnlock: () => {},
      onGameOver: () => {},
      onLevelUp: () => {},
      onChestOpen: () => {},
      onSyncHud: () => {},
      onClearInputs: () => {},
    });

    expect(player.hp).toBe(50);
  });

  it('applies burn DoT and prevents frozen bosses from firing attacks', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    eng.player = player;
    eng.freezeTimer = 3.0;
    const boss = new Enemy(ENEMY_TYPES.boss_vampire, 200, 0, 1, 1, 1);
    boss.burnTimer = 2.0;
    boss.attackCooldown = 0.01;
    const initialHp = boss.hp;
    eng.enemies.push(boss);

    updateEnemies(eng, player, 0.5, { onClearInputs: () => {}, onGameOver: () => {} });

    expect(boss.hp).toBeLessThan(initialHp);
    expect(eng.enemyProjectiles?.length ?? 0).toBe(0);
    expect(eng.telegraphs?.length ?? 0).toBe(0);
  });

  it('prevents a single piercing projectile from hitting an Eclipse Pillar across multiple frames', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.player = new Player(CHARACTERS[0], {});
    spawnFinalEclipseBoss(eng);
    const boss = eng.enemies.find((e) => e.type.id === 'boss_eclipse')!;
    boss.hp = boss.maxHp * 0.5;
    updateEclipseArena(eng, 0.016, { onClearInputs: () => {}, onGameOver: () => {} });

    const pil = eng.eclipseArena!.pillars[0];
    const startHp = pil.hp;
    eng.projectiles.push(
      new Projectile({
        x: pil.x,
        y: pil.y,
        vx: 0,
        vy: 0,
        radius: 10,
        damage: 25,
        pierce: 10,
        life: 2,
        weaponId: 'scythe',
      }),
    );

    updateEclipseArena(eng, 0.016, { onClearInputs: () => {}, onGameOver: () => {} });
    updateEclipseArena(eng, 0.016, { onClearInputs: () => {}, onGameOver: () => {} });
    expect(pil.hp).toBe(startHp - Math.round(25 * eng.player.damageMult));
  });

  it('defines valid 16x16 pixel sprites for all base weapons, evolutions, and dedicated projectiles', () => {
    const validateSprite = (name: string, sp: { w: number; h: number; palette: Record<string, string>; rows: string[] }) => {
      expect(sp, `missing sprite ${name}`).toBeDefined();
      expect(sp.rows.length, `${name} row count`).toBe(sp.h);
      for (let r = 0; r < sp.rows.length; r++) {
        expect(sp.rows[r].length, `${name} row ${r} length`).toBe(sp.w);
        for (const ch of sp.rows[r]) {
          if (ch !== '.') {
            expect(sp.palette[ch], `${name} row ${r} unknown pixel '${ch}'`).toBeDefined();
          }
        }
      }
    };

    for (const def of Object.values(WEAPONS)) {
      validateSprite(`base:${def.id}`, WEAPON_SPRITES[def.id]);
      if (!def.fusionOnly) {
        validateSprite(`evo:${def.id}`, EVOLVED_WEAPON_SPRITES[def.id]);
      }
    }

    for (const [key, sp] of Object.entries(PROJECTILE_SPRITES)) {
      validateSprite(`proj:${key}`, sp);
    }
    for (const id of Object.keys(PASSIVES)) {
      validateSprite(`passive:${id}`, PASSIVE_SPRITES[id]);
    }
    for (const u of PERM_UPGRADES) {
      validateSprite(`upgrade:${u.id}`, UPGRADE_SPRITES[u.id]);
    }

    // Verify evolved flag propagates onto fired projectiles
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const player = new Player(CHARACTERS[0], {});
    player.weapons = {
      crossbow: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      spear: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    eng.player = player;
    eng.enemies.push(new Enemy(ENEMY_TYPES.bat, 120, 0, 1, 1, 1));
    updateWeapons(eng, 0.016, () => {}, () => {}, 1280, 720);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'crossbow' && pr.evolved)).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'spear' && pr.evolved)).toBe(true);
  });

  it('enforces 8-branch 4-tier talent prerequisites, safe node refunds, mastery bonuses, and dash daggers', () => {
    expect(TALENT_BRANCHES.length).toBe(8);
    expect(TALENT_NODES.length).toBe(48);

    // 4-tier diamond unlock: tier 3 required before Keystone, either fork satisfies Keystone
    expect(canUnlockTalent('carnage_key', ['carnage_1', 'carnage_2'])).toBe(false);
    expect(canUnlockTalent('carnage_key', ['carnage_1', 'carnage_2b', 'carnage_3b'])).toBe(true);

    // Safe single-node refund: cannot orphan a Keystone, CAN refund one tier-3 fork if the other keeps Keystone valid
    expect(
      canRefundTalent('carnage_3', ['carnage_1', 'carnage_2', 'carnage_3', 'carnage_key']),
    ).toBe(false);
    expect(
      canRefundTalent('carnage_3', [
        'carnage_1',
        'carnage_2',
        'carnage_2b',
        'carnage_3',
        'carnage_3b',
        'carnage_key',
      ]),
    ).toBe(true);
    expect(
      canRefundTalent('carnage_key', ['carnage_1', 'carnage_2', 'carnage_3', 'carnage_key']),
    ).toBe(true);

    // Branch mastery detection & real bonuses across Arcane, Tempest, Blood, Shadow
    const arcaneFull = TALENT_NODES.filter((n) => n.branch === 'arcane').map((n) => n.id);
    const tempestFull = TALENT_NODES.filter((n) => n.branch === 'tempest').map((n) => n.id);
    expect(isBranchMastered('arcane', arcaneFull)).toBe(true);
    expect(isBranchMastered('carnage', arcaneFull)).toBe(false);

    const player = new Player(CHARACTERS[0], {});
    const baseSpeed = player.baseSpeed;
    const baseArea = player.baseAreaMult;
    const baseGold = player.baseGoldMult;
    const { bonusRerolls, bonusBanishes, bonusStartGold } = applyConstellationTalents(player, [
      ...arcaneFull,
      ...tempestFull,
      'bastion_2b',
      'shadow_1',
      'shadow_2',
      'shadow_2b',
      'shadow_3',
      'blood_2',
      'blood_3b',
    ]);
    expect(bonusRerolls).toBe(1);
    expect(bonusBanishes).toBe(1);
    expect(bonusStartGold).toBe(80);
    expect(player.bonusProjCount).toBe(1); // Arcane Mastery
    expect(player.bonusPierce).toBe(2); // tempest_2 (+1) + Tempest Mastery (+1)
    expect(player.bonusRevivals).toBe(1); // blood_3b
    expect(player.baseSpeed).toBeCloseTo(baseSpeed * 1.1);
    expect(player.baseAreaMult).toBeGreaterThan(baseArea * 1.25);
    expect(player.baseGoldMult).toBeCloseTo(baseGold * 1.2);
    expect(player.baseParryChance).toBeGreaterThanOrEqual(0.1);

    // Blood Pact (+22% damage below 65% HP)
    const fullHpDmg = player.damageMult;
    player.hp = Math.floor(player.maxHp * 0.5);
    expect(player.damageMult).toBeCloseTo(fullHpDmg * 1.22);

    // Shadow 3b (Passo Espectral): Dash fires 3 homing shadow daggers
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.state = 'playing';
    eng.player = player;
    eng.unlockedTalents = ['shadow_3b'];
    expect(triggerDash(eng, 1, 0)).toBe(true);
    expect(eng.projectiles.filter((pr) => pr.weaponId === 'dagger' && pr.evolved).length).toBe(3);

    // Astral Ascension global milestones (2 / 4 / 6 / 8 mastered constellations)
    expect(ASCENSION_TIERS.map((t) => t.requiredMasteries)).toEqual([2, 4, 6, 8]);
    const allTalents = TALENT_NODES.map((n) => n.id);
    expect(countMasteredBranches(allTalents)).toBe(8);
    const ascendedPlayer = new Player(CHARACTERS[0], {});
    const ascRes = applyConstellationTalents(ascendedPlayer, allTalents);
    // Arcane Mastery (+1) + 6-Mastery Ascension (+1) = 2 bonus projectiles
    expect(ascendedPlayer.bonusProjCount).toBe(2);
    // shadow_2b (+1) + Shadow Mastery (+1) + vanguard_3b (+1) + 6-Mastery Ascension (+1) = 4 bonus rerolls
    expect(ascRes.bonusRerolls).toBe(4);
    // blood_3b (+1) + 8-Mastery Ascension (+1) = 2 bonus revivals
    expect(ascendedPlayer.bonusRevivals).toBe(2);
    // vanguard_key bumps starter weapon to level 2
    expect(ascendedPlayer.weapons[CHARACTERS[0].startWeapon]?.level).toBe(2);

    // New weapons and characters are present with valid definitions
    expect(WEAPONS.starfall).toBeDefined();
    expect(WEAPONS.frost_scythe).toBeDefined();
    expect(WEAPONS.thunder_bell).toBeDefined();
    expect(CHARACTERS.map((c) => c.id)).toEqual(expect.arrayContaining(['orion', 'freya', 'nyx']));
  });

  it('defines valid 16x16 multi-frame animation sprites (idle, idle2, walk1, walk2) for every character', () => {
    for (const c of CHARACTERS) {
      const set = CHARACTER_ANIM_SPRITES[c.id];
      expect(set, `missing anim set for ${c.id}`).toBeDefined();
      expect(CHARACTER_SPRITES[c.id], `missing base sprite for ${c.id}`).toBe(set.idle);
      for (const frameName of ['idle', 'idle2', 'walk1', 'walk2'] as const) {
        const sp = set[frameName];
        expect(sp.rows.length, `${c.id}:${frameName} row count`).toBe(sp.h);
        for (let r = 0; r < sp.rows.length; r++) {
          expect(sp.rows[r].length, `${c.id}:${frameName} row ${r} len`).toBe(sp.w);
          for (const ch of sp.rows[r]) {
            if (ch !== '.') {
              expect(sp.palette[ch], `${c.id}:${frameName} row ${r} unknown pixel '${ch}'`).toBeDefined();
            }
          }
        }
      }
      // Ensure walk stride frames actually differ from idle
      expect(set.walk1.rows.join('')).not.toBe(set.idle.rows.join(''));
      expect(set.walk2.rows.join('')).not.toBe(set.walk1.rows.join(''));
    }
  });

  it('defines valid pixel palettes for all enemy sprites with no unmapped pixels', () => {
    for (const def of Object.values(ENEMY_TYPES)) {
      const sp = ENEMY_SPRITES[def.id];
      expect(sp, `missing enemy sprite ${def.id}`).toBeDefined();
      expect(sp.rows.length, `${def.id} row count`).toBe(sp.h);
      for (let r = 0; r < sp.rows.length; r++) {
        expect(sp.rows[r].length, `${def.id} row ${r} len`).toBe(sp.w);
        for (const ch of sp.rows[r]) {
          if (ch !== '.') {
            expect(sp.palette[ch], `${def.id} row ${r} unknown pixel '${ch}'`).toBeDefined();
          }
        }
      }
    }
  });

  it('tracks multi-level XP jumps, preserves oversized shields, and scales hammer/dagger properly', () => {
    const p = new Player(CHARACTERS[0], {});
    const gained = p.gainXpLevels(120);
    expect(gained).toBeGreaterThanOrEqual(2);
    expect(p.level).toBe(1 + gained);

    // Oversized shield (e.g. Bastion + Glass Cannon) should not shrink on overflow heal
    p.maxHp = 60;
    p.hp = 60;
    p.shield = 35;
    p.healWithShield(20);
    expect(p.shield).toBe(35);

    // Hammer scales aoeRadius & Evolved Dagger never slows down in Infinite Mode
    const h1 = getWeaponStats('hammer', 1, false);
    const h6 = getWeaponStats('hammer', 6, false);
    const hEvo = getWeaponStats('hammer', 8, true);
    expect(h6.aoeRadius).toBeGreaterThan(h1.aoeRadius ?? 0);
    expect(hEvo.aoeRadius).toBeGreaterThan(h6.aoeRadius ?? 0);

    const d8 = getWeaponStats('dagger', 8, true);
    const d9 = getWeaponStats('dagger', 9, true);
    expect(d9.cooldown!).toBeLessThanOrEqual(d8.cooldown!);
  });

  it('respects banished fusions, scales owned fusions in infinite mode, and enforces 6-slot chest cap', () => {
    const eng = createInitialEngineState('normal', 'infinite', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    p.weapons = {
      fireball: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      frost: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      whip: { level: 8, timer: 0, damageDealt: 0, evolved: false },
      wand: { level: 8, timer: 0, damageDealt: 0, evolved: false },
      orbs: { level: 8, timer: 0, damageDealt: 0, evolved: false },
    };
    eng.player = p;

    // Banishing thermo_orb keeps it out of pool
    eng.banishedIds = ['weapon:thermo_orb'];
    expect(buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS).some((c) => c.id === 'thermo_orb')).toBe(false);

    // Unbanished fusion in a chest does not also award consumed ingredients or exceed 6 weapons
    eng.banishedIds = [];
    for (let t = 0; t < 15; t++) {
      const reward = buildChestReward(eng, DEFAULT_UNLOCKED_WEAPONS, 1);
      const hasFusion = reward.items.some((i) => i.itemId === 'thermo_orb');
      if (hasFusion) {
        expect(reward.items.some((i) => i.itemId === 'fireball' || i.itemId === 'frost')).toBe(false);
      }
      const newWeapons = reward.items.filter(
        (i) => i.kind === 'weapon' && i.itemId && !p.weapons[i.itemId as keyof typeof p.weapons] && !i.fusionConsume
      );
      expect(Object.keys(p.weapons).length - (hasFusion ? 1 : 0) + newWeapons.length).toBeLessThanOrEqual(6);
    }

    // Owned fusion weapon scales past Lv 8 in Infinite Mode
    p.weapons.thermo_orb = { level: 8, timer: 0, damageDealt: 0, evolved: true };
    const infPool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    expect(infPool.some((c) => c.id === 'thermo_orb' && c.nextLevel === 9)).toBe(true);
  });

  it('reflects the colliding enemy projectile on Perfect Parry and avoids double damageMult on projectile ultimates', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const lyra = CHARACTERS.find((c) => c.id === 'lyra')!;
    const p = new Player(lyra, {});
    p.baseDamageMult = 3.0;
    p.parryWindowTimer = 0.35;
    eng.player = p;
    eng.state = 'playing';
    eng.enemyProjectiles = [{ x: p.x, y: p.y, vx: 200, vy: 0, radius: 8, damage: 15, life: 2, color: '#f43f5e' }];

    const dead = updateBossHazards(eng, p, 0.016, () => {}, { onClearInputs: () => {}, onGameOver: () => {} });
    expect(dead).toBe(false);
    expect(eng.enemyProjectiles.length).toBe(0);
    // Triggering projectile itself was reflected with raw damage (95, not pre-multiplied by damageMult)
    expect(eng.projectiles.length).toBe(1);
    expect(eng.projectiles[0].damage).toBe(95);

    // Lyra projectile ultimate uses raw damage (95) rather than 95 * damageMult
    eng.projectiles = [];
    eng.ultCharge = 100;
    expect(triggerUltimate(eng)).toBe(true);
    expect(eng.projectiles.length).toBe(14);
    expect(eng.projectiles[0].damage).toBe(95);
  });

  it('survives malformed optional fields when importing save data without wiping gold', () => {
    const payload = JSON.stringify({
      meta: {
        totalGold: 999,
        permUpgrades: { might: 3 },
        unlockedChars: ['alaric', 'lyra', 'gideon'],
        unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
        settings: { musicVol: 99, sfxVol: 'invalid' },
        unlockedTalents: null,
      },
    });
    const imported = importSaveData(payload);
    expect(imported).not.toBeNull();
    expect(imported?.totalGold).toBe(999);
    expect(imported?.permUpgrades.might).toBe(3);
  });

  it('applies new passives, permanent upgrades, new weapons, and new secret fusions', () => {
    const p = new Player(CHARACTERS[0], {
      critDmgPerm: 2,
      projSpeedPerm: 2,
      lifestealPerm: 2,
      thornsPerm: 2,
      curseGreedPerm: 2,
    });
    expect(p.critDmgMult).toBeCloseTo(2.05, 2);
    expect(p.projSpeedMult).toBeCloseTo(1.16, 2);
    expect(p.baseLifestealChance).toBeCloseTo(0.04, 2);
    expect(p.baseThornsDmg).toBe(30);

    p.passives.crit_dmg = 2;
    p.passives.projectile_speed = 2;
    p.passives.greed_coin = 2;
    p.passives.duration = 2;
    expect(p.critDmgMult).toBeCloseTo(2.41, 2);
    expect(p.projSpeedMult).toBeCloseTo(1.16 * 1.3, 2);
    expect(p.durationMult).toBeCloseTo(1.3, 2);
    expect(p.goldBonusMult).toBeGreaterThan(1.4);

    // Fire new weapons
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    p.weapons = {
      holy_sword: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      void_orb: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      ember_fan: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      rune_turret: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      storm_javelin: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      lunar_disc: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      plague_flask: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      solar_eclipse: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      abyssal_storm: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    eng.player = p;
    eng.enemies.push(new Enemy(ENEMY_TYPES.bat, 120, 0, 1, 1, 1));
    updateWeapons(eng, 0.016, () => {}, () => {}, 1280, 720);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'holy_sword')).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'solar_eclipse')).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'abyssal_storm')).toBe(true);

    // Secret fusion appears when both evolved ingredients are owned
    p.weapons = {
      holy_sword: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      ember_fan: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    expect(pool.some((c) => c.kind === 'weapon' && c.id === 'solar_eclipse')).toBe(true);
  });

  it('persists and restores unlockedTalents and expeditionBuffs through saveMeta and loadMeta', () => {
    const store: Record<string, string> = {};
    const prevWindow = (globalThis as { window?: unknown }).window;
    const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;
    (globalThis as { window?: unknown }).window = {};
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => (k in store ? store[k] : null),
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
    };
    try {
      const meta = getDefaultMeta();
      meta.totalGold = 500;
      meta.unlockedTalents = ['carnage_1', 'carnage_2'];
      meta.expeditionBuffs = ['fury_elixir', 'arcane_seed'];
      expect(saveMeta(meta)).toBe(true);
      const diag = getStorageDiagnostics();
      expect(diag.localStorageOk).toBe(true);
      expect(diag.hasMetaKey).toBe(true);
      const restored = loadMeta();
      expect(restored.totalGold).toBe(500);
      expect(restored.unlockedTalents).toEqual(['carnage_1', 'carnage_2']);
      expect(restored.expeditionBuffs).toEqual(['fury_elixir', 'arcane_seed']);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
      (globalThis as { localStorage?: unknown }).localStorage = prevStorage;
    }
  });

  it('triggers Valerius and Pyra ultimates with dedicated projectiles', () => {
    const valerius = CHARACTERS.find((c) => c.id === 'valerius')!;
    const pyra = CHARACTERS.find((c) => c.id === 'pyra')!;
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');

    eng.player = new Player(valerius, {});
    eng.state = 'playing';
    eng.ultCharge = 100;
    expect(triggerUltimate(eng)).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'holy_sword' && pr.evolved)).toBe(true);

    eng.projectiles = [];
    eng.player = new Player(pyra, {});
    eng.ultCharge = 100;
    expect(triggerUltimate(eng)).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'ember_fan' && pr.evolved)).toBe(true);
  });

  it('allows evolved weapons to level up beyond maxLevel up to the evolved mastery cap', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    const whipCap = getEvolvedWeaponMaxLevel('whip');
    expect(whipCap).toBe(WEAPONS.whip.maxLevel + EVOLVED_WEAPON_MAX_EXTRA_LEVELS);
    p.weapons = {
      whip: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    eng.player = p;

    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    const overEvo = pool.find((c) => c.kind === 'weapon' && c.id === 'whip');
    expect(overEvo).toBeDefined();
    expect(overEvo?.nextLevel).toBe(9);

    // Upgrade all the way to the evolved cap (+5 -> Lv. 13)
    for (let i = 0; i < EVOLVED_WEAPON_MAX_EXTRA_LEVELS + 3; i++) {
      p.addWeapon('whip', true);
    }
    expect(p.weapons.whip?.level).toBe(whipCap);

    // Once at the evolved cap, it is no longer offered in the upgrade pool
    const cappedPool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    expect(cappedPool.find((c) => c.kind === 'weapon' && c.id === 'whip')).toBeUndefined();
  });

  it('prioritizes fusions, evolutions, and standard upgrades in pickBestAutoUpgradeIndex', () => {
    const idxFusion = pickBestAutoUpgradeIndex([
      { kind: 'weapon', id: 'whip', nextLevel: 9, isNew: false, name: 'Lâmina', icon: '⚔️', desc: '' },
      { kind: 'weapon', id: 'thermo_orb', nextLevel: 8, isNew: false, isEvolution: true, fusionConsume: ['fireball', 'frost'], name: 'Orbe', icon: '🔥', desc: '' },
      { kind: 'passive', id: 'boots', nextLevel: 2, isNew: false, name: 'Botas', icon: '🥾', desc: '' },
    ]);
    expect(idxFusion).toBe(1);

    const idxEvo = pickBestAutoUpgradeIndex([
      { kind: 'passive', id: 'boots', nextLevel: 2, isNew: false, name: 'Botas', icon: '🥾', desc: '' },
      { kind: 'weapon', id: 'wand', nextLevel: 8, isNew: false, isEvolution: true, name: 'Varinha', icon: '✨', desc: '' },
    ]);
    expect(idxEvo).toBe(1);

    const idxNormal = pickBestAutoUpgradeIndex([
      { kind: 'weapon', id: 'whip', nextLevel: 9, isNew: false, name: 'Maestria', icon: '⚔️', desc: '' },
      { kind: 'passive', id: 'boots', nextLevel: 3, isNew: false, name: 'Botas', icon: '🥾', desc: '' },
    ]);
    expect(idxNormal).toBe(1);
  });

  it('provides expanded customization catalogs and persists dash/kill cosmetics in save data', () => {
    expect(AURA_SKINS.length).toBeGreaterThanOrEqual(10);
    expect(TRAIL_SKINS.length).toBeGreaterThanOrEqual(9);
    expect(DAMAGE_STYLES.length).toBeGreaterThanOrEqual(7);
    expect(DASH_STYLES.length).toBeGreaterThanOrEqual(6);
    expect(KILL_EFFECTS.length).toBeGreaterThanOrEqual(6);
    expect(HERO_ACCESSORIES.length).toBeGreaterThanOrEqual(7);

    expect(new Set(AURA_SKINS.map((a) => a.id)).size).toBe(AURA_SKINS.length);
    expect(new Set(TRAIL_SKINS.map((t) => t.id)).size).toBe(TRAIL_SKINS.length);
    expect(new Set(DAMAGE_STYLES.map((d) => d.id)).size).toBe(DAMAGE_STYLES.length);
    expect(new Set(DASH_STYLES.map((d) => d.id)).size).toBe(DASH_STYLES.length);
    expect(new Set(KILL_EFFECTS.map((k) => k.id)).size).toBe(KILL_EFFECTS.length);
    expect(new Set(HERO_ACCESSORIES.map((a) => a.id)).size).toBe(HERO_ACCESSORIES.length);

    const payload = JSON.stringify({
      meta: {
        totalGold: 1200,
        unlockedAuras: ['default', 'eclipse'],
        unlockedTrails: ['none', 'sakura_petals'],
        unlockedDamageStyles: ['classic', 'eclipse_flame'],
        unlockedDashStyles: ['classic', 'thunder_step'],
        unlockedKillEffects: ['classic', 'soul_burst'],
        unlockedAccessories: ['none', 'eclipse_wings'],
        settings: {
          auraSkin: 'eclipse',
          trailSkin: 'sakura_petals',
          damageStyle: 'eclipse_flame',
          dashStyle: 'thunder_step',
          killEffect: 'soul_burst',
          accessorySkin: 'eclipse_wings',
        },
      },
    });
    const imported = importSaveData(payload);
    expect(imported).not.toBeNull();
    expect(imported?.unlockedDashStyles).toContain('thunder_step');
    expect(imported?.unlockedKillEffects).toContain('soul_burst');
    expect(imported?.unlockedAccessories).toContain('eclipse_wings');
    expect(imported?.settings?.auraSkin).toBe('eclipse');
    expect(imported?.settings?.trailSkin).toBe('sakura_petals');
    expect(imported?.settings?.damageStyle).toBe('eclipse_flame');
    expect(imported?.settings?.dashStyle).toBe('thunder_step');
    expect(imported?.settings?.killEffect).toBe('soul_burst');
    expect(imported?.settings?.accessorySkin).toBe('eclipse_wings');

    // Shaped trail & kill effect particles + styled damage text options
    const petals = createTrailParticles(100, 100, 'sakura_petals');
    expect(petals.length).toBeGreaterThan(0);
    expect(petals[0].shape).toBe('petal');
    const frostCrystals = createTrailParticles(100, 100, 'frost');
    expect(frostCrystals[0].shape).toBe('diamond');
    const killBurst = createKillEffectParticles(100, 100, 'golden_shatter', false);
    expect(killBurst.some((pt) => pt.shape === 'ring')).toBe(true);
    expect(killBurst.some((pt) => pt.shape === 'diamond')).toBe(true);
    const neonCrit = getDamageTextOptions('neon', true);
    expect(neonCrit.glowColor).toBe('#f0abfc');

    // Triggering dash with a custom dashStyle emits styled particles/effects cleanly
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.state = 'playing';
    eng.player = new Player(CHARACTERS[0], {});
    eng.settings = {
      ...DEFAULT_SETTINGS,
      dashStyle: 'thunder_step',
    };
    expect(triggerDash(eng, 1, 0)).toBe(true);
    expect(eng.particles.length).toBeGreaterThan(0);
  });

  it('defines all 7 multi-layer music tracks and runs SoundEngine methods safely in headless mode', () => {
    const trackIds = Object.keys(MUSIC_TRACKS);
    expect(trackIds).toEqual(
      expect.arrayContaining(['menu', 'graveyard', 'volcano', 'glacier', 'swamp', 'boss', 'eclipse_boss']),
    );
    for (const track of Object.values(MUSIC_TRACKS)) {
      expect(track.stepMs).toBeGreaterThan(100);
      expect(track.melody.length).toBe(32);
      expect(track.bass.length).toBe(32);
      expect(track.chords.length).toBe(4);
      expect(track.kickMask.length).toBe(16);
    }

    const audio = new SoundEngine();
    audio.setMusicVolume(1.5);
    expect(audio.musicVolume).toBe(1);
    audio.setSfxVolume(-0.3);
    expect(audio.sfxVolume).toBe(0);
    expect(audio.toggleMute()).toBe(true);
    expect(audio.toggleMute()).toBe(false);

    audio.startMenuMusic();
    expect(audio.getActiveTrack()).toBe('menu');
    expect(audio.isMusicPlaying()).toBe(true);

    audio.startMusic('volcano');
    expect(audio.getActiveTrack()).toBe('volcano');
    audio.setBossMusic(true, false);
    expect(audio.getActiveTrack()).toBe('boss');
    audio.setBossMusic(true, true);
    expect(audio.getActiveTrack()).toBe('eclipse_boss');
    audio.setBossMusic(false);
    expect(audio.getActiveTrack()).toBe('volcano');
    audio.setMusicDucked(true);
    audio.setMusicDucked(false);

    // Ensure all new SFX methods execute safely without AudioContext
    expect(() => {
      audio.playDash();
      audio.playCrit();
      audio.playEnemyDeath(false);
      audio.playEnemyDeath(true);
      audio.playBossDeath();
      audio.playReaction('thermal');
      audio.playReaction('overload');
      audio.playCoin();
      audio.playHeal();
      audio.playMagnet();
      audio.playFreeze();
      audio.playNuke();
      audio.playUltimate();
      audio.playRevive();
      audio.playBreakDestructible();
      audio.playEvolution();
      audio.playFusion();
      audio.playShrine();
      audio.playMerchantAppear();
      audio.playNightEvent();
      audio.playComboMilestone();
      audio.playVictory();
      audio.playUiClick();
      audio.playBuy();
      audio.playReroll();
      audio.playBanish();
      audio.playShoot('fire');
      audio.playShoot('frost');
      audio.playShoot('blade');
      audio.playShoot('holy');
      audio.playShoot('void');
      audio.playShoot('poison');
      audio.playShoot('bow');
    }).not.toThrow();

    audio.stopMusic();
    expect(audio.isMusicPlaying()).toBe(false);
  });

  it('drives player and enemy animation states (spawn pop-in, attack/hurt timers, freeze pause, cast wind-up)', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.state = 'playing';
    const p = new Player(CHARACTERS[0], {});
    eng.player = p;

    // Hurt & attack animation timers trigger cleanly
    expect(p.takeDamage(15)).toBe(true);
    expect(p.hurtAnimTimer).toBeGreaterThan(0);
    p.triggerAttackAnim(0.14);
    expect(p.attackAnimTimer).toBeCloseTo(0.14);

    // Enemy spawnAnim advances toward 1, castCharge ramps before attack, and animTime pauses when frozen
    const banshee = new Enemy(ENEMY_TYPES.banshee, 120, 0, 1, 1, 1);
    banshee.attackCooldown = 0.25;
    eng.enemies.push(banshee);
    const noopCb = { onClearInputs: () => {}, onGameOver: () => {} };

    updateEnemies(eng, p, 0.1, noopCb);
    expect(banshee.spawnAnim).toBeGreaterThan(0);
    expect(banshee.animTime).toBeCloseTo(0.1);
    expect(banshee.castCharge).toBeGreaterThan(0.4);

    // When frozen, animTime does not advance and castCharge resets
    eng.freezeTimer = 2.0;
    const prevAnimTime = banshee.animTime;
    updateEnemies(eng, p, 0.1, noopCb);
    expect(banshee.animTime).toBeCloseTo(prevAnimTime);
    expect(banshee.castCharge).toBe(0);
  });

  it('supports new authentic weapons, secret fusions, passives, and world power-up mechanics', () => {
    expect(Object.keys(WEAPONS).length).toBeGreaterThanOrEqual(44);
    expect(Object.keys(PASSIVES).length).toBeGreaterThanOrEqual(23);

    const p = new Player(CHARACTERS[0], {});
    const baseDmg = p.damageMult;
    p.passives.echo_crystal = 3;
    p.passives.berserk_totem = 2;
    p.passives.soul_lantern = 2;
    expect(p.echoChance).toBeCloseTo(0.3);
    expect(p.ultGainMult).toBeCloseTo(1.3);
    p.hp = Math.round(p.maxHp * 0.5);
    expect(p.damageMult).toBeGreaterThan(baseDmg * 1.25);

    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    p.weapons = {
      grimoire_beam: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      sawblade: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      gravity_bell: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      prism_turret: { level: 1, timer: 0, damageDealt: 0, evolved: false },
      apocalypse_beam: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      blood_saw: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      chrono_eclipse: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    eng.player = p;
    const dummy = new Enemy(ENEMY_TYPES.knight, 140, 0, 5, 1, 1);
    eng.enemies.push(dummy);

    updateWeapons(eng, 0.016, () => {}, () => {}, 1280, 720);
    expect(eng.visualEffects.some((fx) => fx.kind === 'beam')).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'sawblade' && pr.screenBounce)).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'blood_saw' && pr.gravityPull > 0)).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'prism_turret' && pr.splitOnHit)).toBe(true);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'chrono_eclipse')).toBe(true);

    // New secret fusion appears in upgrade pool when both evolved ingredients are owned
    p.weapons = {
      grimoire_beam: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      prism_turret: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    const pool = buildUpgradePool(eng, DEFAULT_UNLOCKED_WEAPONS);
    expect(pool.some((c) => c.kind === 'weapon' && c.id === 'apocalypse_beam')).toBe(true);
  });

  it('keeps chakram cooldown ready when no enemies are visible and bounces sawblade off screen walls', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    p.weapons = {
      chakram: { level: 1, timer: 0, damageDealt: 0, evolved: false },
    };
    eng.player = p;

    // No enemies present: chakram should NOT burn its cooldown
    updateWeapons(eng, 0.016, () => {}, () => {}, 1280, 720);
    expect(p.weapons.chakram?.timer).toBe(0);

    // Sawblade screenBounce reflects off viewport wall and restores pierce
    const saw = new Projectile({
      x: 700,
      y: 0,
      vx: 400,
      vy: 0,
      radius: 12,
      damage: 30,
      pierce: 4,
      life: 3.0,
      weaponId: 'sawblade',
      screenBounce: true,
    });
    eng.projectiles.push(saw);
    updateProjectiles(eng, 0.05, () => {}, 1280, 720);
    expect(saw.vx).toBeLessThan(0);
    expect(saw.pierce).toBeGreaterThanOrEqual(25);
  });

  it('preserves held movement keys when leveling up in updateEngine', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    eng.state = 'playing';
    const p = new Player(CHARACTERS[0], {});
    eng.player = p;
    eng.keys.KeyD = true;
    eng.pendingLevelUps = 1;

    let levelUpTriggered = false;
    let clearedInputs = false;
    updateEngine(eng, 0.016, 1280, 720, {
      unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
      onUnlock: () => {},
      onGameOver: () => {},
      onLevelUp: () => {
        levelUpTriggered = true;
      },
      onChestOpen: () => {},
      onSyncHud: () => {},
      onClearInputs: () => {
        clearedInputs = true;
        eng.keys = {};
      },
    });
    expect(levelUpTriggered).toBe(true);
    expect(clearedInputs).toBe(false);
    expect(eng.keys.KeyD).toBe(true);
  });

  it('generates rotating discounted Field Shop stock, supports reroll, and applies new field offers', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    p.gold = 500;
    eng.player = p;

    const m = spawnWanderingMerchantNow(eng);
    expect(m).not.toBeNull();
    expect(m!.offers.length).toBe(6);
    const discounted = m!.offers.filter((o) => o.discountPercent === 30 && o.originalCost && o.cost < o.originalCost);
    expect(discounted.length).toBe(1);

    // Reroll deducts gold and increases reroll cost
    const cost0 = getMerchantRerollCost(m);
    expect(cost0).toBe(15);
    expect(rerollMerchantOffers(eng)).toBe(true);
    expect(p.gold).toBe(485);
    expect(getMerchantRerollCost(eng.merchant)).toBe(25);
    expect(eng.merchant!.offers.length).toBe(6);

    // Test purchasing all 5 new field offers deterministically
    eng.merchant!.offers = [
      { id: 'weapon_forge', name: 'Forja', icon: '⚒️', cost: 50, description: '' },
      { id: 'ult_overcharge', name: 'Supernova', icon: '⚡', cost: 30, description: '' },
      { id: 'xp_tome', name: 'Tomo', icon: '📖', cost: 45, description: '' },
      { id: 'vampiric_edge', name: 'Sinete', icon: '🩸', cost: 70, description: '' },
      { id: 'haste_hourglass', name: 'Ampulheta', icon: '⏳', cost: 60, description: '' },
    ];
    const startWeaponId = CHARACTERS[0].startWeapon;
    const prevLvl = p.weapons[startWeaponId]!.level;
    const prevDmg = p.baseDamageMult;
    const prevCd = p.baseCooldownMult;
    const prevSpeed = p.baseSpeed;

    expect(purchaseMerchantOffer(eng, 'weapon_forge').bought).toBe(true);
    expect(p.weapons[startWeaponId]!.level).toBe(prevLvl + 1);

    eng.ultCharge = 10;
    p.dashCooldown = 3;
    expect(purchaseMerchantOffer(eng, 'ult_overcharge').bought).toBe(true);
    expect(eng.ultCharge).toBe(100);
    expect(p.dashCooldown).toBe(0);
    expect(p.furyBuffTimer).toBeGreaterThanOrEqual(8);

    expect(purchaseMerchantOffer(eng, 'xp_tome').bought).toBe(true);
    expect((eng.pendingLevelUps ?? 0)).toBeGreaterThanOrEqual(1);
    expect(p.baseXpMult).toBeGreaterThan(1.1);

    expect(purchaseMerchantOffer(eng, 'vampiric_edge').bought).toBe(true);
    expect(p.baseLifestealChance).toBeGreaterThanOrEqual(0.08);
    expect(p.baseDamageMult).toBeGreaterThan(prevDmg);

    expect(purchaseMerchantOffer(eng, 'haste_hourglass').bought).toBe(true);
    expect(p.baseCooldownMult).toBeLessThan(prevCd);
    expect(p.baseSpeed).toBeGreaterThan(prevSpeed);

    // Owned unique relics are excluded from subsequent stock builds
    const freshStock = buildMerchantOffers(eng);
    expect(freshStock.some((o) => o.id === 'vampiric_edge' || o.id === 'haste_hourglass')).toBe(false);
  });

  it('triggers and updates all new random map events (treasure_rush, eclipse_rift, meteor_rain, swarm)', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    eng.player = p;

    // 1) Treasure Rush spawns goblins and scattered gold coins
    triggerNightEvent(eng, p, 1280, 720, spawnParticles, spawnEnemy, 'treasure_rush');
    expect(eng.nightEvent?.kind).toBe('treasure_rush');
    expect(eng.enemies.filter((e) => e.type.id === 'treasure_goblin').length).toBeGreaterThanOrEqual(3);
    expect(eng.pickups.filter((pk) => pk.kind === 'gold').length).toBeGreaterThanOrEqual(10);

    // Mid-event bonus goblin triggers halfway through
    eng.nightEvent!.timeLeft = eng.nightEvent!.duration * 0.5;
    updateNightEvents(eng, p, 0.1, 1280, 720, spawnParticles, spawnEnemy, () => {});
    expect(eng.nightEvent?.midWaveTriggered).toBe(true);
    expect(eng.enemies.filter((e) => e.type.id === 'treasure_goblin').length).toBeGreaterThanOrEqual(4);

    // 2) Eclipse Rift spawns 2 mini-boss elites and a guaranteed power-up orb
    eng.enemies = [];
    eng.pickups = [];
    triggerNightEvent(eng, p, 1280, 720, spawnParticles, spawnEnemy, 'eclipse_rift');
    expect(eng.nightEvent?.kind).toBe('eclipse_rift');
    expect(eng.enemies.filter((e) => e.isMiniBoss).length).toBe(2);
    expect(
      eng.pickups.some((pk) => ['overdrive_orb', 'shield_orb', 'frenzy_orb'].includes(pk.kind)),
    ).toBe(true);

    // 3) Meteor Rain damages enemies and spawns fire explosions over time
    eng.enemies = [new Enemy(ENEMY_TYPES.bat, p.x + 60, p.y, 1, 1, 1)];
    eng.visualEffects = [];
    triggerNightEvent(eng, p, 1280, 720, spawnParticles, spawnEnemy, 'meteor_rain');
    let meteorHits = 0;
    for (let step = 0; step < 30; step++) {
      updateNightEvents(eng, p, 0.2, 1280, 720, spawnParticles, spawnEnemy, () => {
        meteorHits++;
      });
    }
    expect(meteorHits).toBeGreaterThan(0);
    expect(eng.visualEffects.some((fx) => fx.kind === 'explosion' && fx.style === 'fire')).toBe(true);
  });

  it('supports all 10 realms with valid pixel-art props, dedicated music tracks, and new biome zones', () => {
    expect(MAPS.length).toBe(10);
    for (const m of MAPS) {
      expect(MUSIC_TRACKS[m.id]).toBeDefined();
      expect(m.atmosphere).toBeTruthy();
      expect(m.hazardLabel).toBeTruthy();
    }

    // Validate every map prop sprite has exact dimensions and defined palette keys
    for (const [, def] of Object.entries(MAP_PROP_SPRITES)) {
      expect(def.rows.length).toBe(def.h);
      for (const row of def.rows) {
        expect(row.length).toBe(def.w);
        for (const ch of row) {
          if (ch !== '.') expect(def.palette[ch]).toBeDefined();
        }
      }
    }

    // Cathedral sanctified zone shields player and damages enemies
    const cathEng = createInitialEngineState('normal', 'timed', 'cathedral');
    const p1 = new Player(CHARACTERS[0], {});
    cathEng.player = p1;
    cathEng.biomeZones = [
      { id: 'bz_cath', kind: 'sanctified', x: p1.x, y: p1.y, radius: 80, life: 10, maxLife: 10 },
    ];
    updateBiomeZones(cathEng, p1, 0.5, () => {});
    expect(p1.shield).toBeGreaterThan(0);
    expect(p1.furyBuffTimer).toBeGreaterThan(0);

    // Abyss void_well pulls enemies toward zone center and slows them
    const abyssEng = createInitialEngineState('normal', 'timed', 'abyss');
    const p2 = new Player(CHARACTERS[0], {});
    abyssEng.player = p2;
    const foe = new Enemy(ENEMY_TYPES.bat, p2.x + 60, p2.y, 1, 1, 1);
    abyssEng.enemies = [foe];
    abyssEng.biomeZones = [
      { id: 'bz_abyss', kind: 'void_well', x: p2.x, y: p2.y, radius: 90, life: 10, maxLife: 10 },
    ];
    const distBefore = Math.hypot(foe.x - p2.x, foe.y - p2.y);
    updateBiomeZones(abyssEng, p2, 0.25, () => {});
    const distAfter = Math.hypot(foe.x - p2.x, foe.y - p2.y);
    expect(distAfter).toBeLessThan(distBefore);
    expect(foe.slowTimer).toBeGreaterThan(0);
  });

  it('queries dense hordes and extreme coordinates accurately via RBush EnemySpatialGrid', () => {
    const grid = new EnemySpatialGrid();
    const near = new Enemy(ENEMY_TYPES.bat, 120_000, -85_000, 1, 1, 1);
    const far = new Enemy(ENEMY_TYPES.skeleton, 121_500, -85_000, 1, 1, 1);
    const dead = new Enemy(ENEMY_TYPES.zombie, 120_010, -85_000, 1, 1, 1);
    dead.hp = 0;

    grid.build([near, far, dead]);
    const out: Enemy[] = [];
    grid.queryRadius(120_000, -85_000, 100, out);
    expect(out).toContain(near);
    expect(out).not.toContain(far);
    expect(out).not.toContain(dead);

    const neighbors: Enemy[] = [];
    grid.forEachNeighbor(120_020, -85_000, (e) => neighbors.push(e));
    expect(neighbors).toContain(near);
    expect(neighbors).not.toContain(far);
  });

  it('tracks Hero Mastery progression, 8 Arcanas, 6 Curses, and Combo Fever combat buffs', () => {
    expect(ARCANAS.length).toBeGreaterThanOrEqual(8);
    expect(CURSES.length).toBeGreaterThanOrEqual(6);

    const lvl1 = getHeroMasteryProgress(0);
    expect(lvl1.level).toBe(1);
    expect(lvl1.damageBonusPct).toBe(0);

    const lvlHigher = getHeroMasteryProgress(1200);
    expect(lvlHigher.level).toBeGreaterThan(2);
    expect(lvlHigher.damageBonusPct).toBe((lvlHigher.level - 1) * 2);
    expect(lvlHigher.maxHpBonus).toBe((lvlHigher.level - 1) * 4);

    // New Arcanas & Combo Fever apply real stat boosts on Player
    const p = new Player(CHARACTERS[0], {});
    const baseDmg = p.damageMult;
    const baseCd = p.cooldownMult;
    const baseSpd = p.speed;
    p.arcanas = ['chrono_echo', 'midas_touch', 'titan_aegis', 'vampiric_frenzy'];
    expect(p.cooldownMult).toBeLessThan(baseCd);
    expect(p.armor).toBeGreaterThanOrEqual(3);
    expect(p.goldBonusMult).toBeGreaterThan(1.3);

    p.comboFeverTier = 3;
    expect(p.damageMult).toBeCloseTo(baseDmg * 1.3);
    expect(p.speed).toBeCloseTo(baseSpd * 1.1);
  });

  it('moves player smoothly via touch joystick vector and dashes in the live joystick direction', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    eng.player = p;
    eng.state = 'playing';
    eng.isTouch = true;

    const noopCb = {
      unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
      onUnlock: () => {},
      onGameOver: () => {},
      onLevelUp: () => {},
      onChestOpen: () => {},
      onSyncHud: () => {},
      onClearInputs: () => {},
    };

    // Diagonal touch joystick movement (down-right)
    eng.joyVec = { x: 0.6, y: 0.8, active: true };
    updateEngine(eng, 0.1, 390, 844, noopCb);
    expect(p.x).toBeGreaterThan(0);
    expect(p.y).toBeGreaterThan(0);
    expect(p.isMoving).toBe(true);
    expect(p.facingX).toBeCloseTo(0.6, 2);
    expect(p.facingY).toBeCloseTo(0.8, 2);

    // Triggering mobile dash mid-change immediately follows active joyVec direction
    eng.joyVec = { x: -1, y: 0, active: true };
    expect(triggerDash(eng)).toBe(true);
    expect(p.dashDirX).toBeCloseTo(-1, 2);
    expect(p.dashDirY).toBeCloseTo(0, 2);

    // Releasing joystick stops movement after dash finishes
    p.dashTimer = 0;
    eng.joyVec = { x: 0, y: 0, active: false };
    const xBefore = p.x;
    const yBefore = p.y;
    updateEngine(eng, 0.05, 390, 844, noopCb);
    expect(p.x).toBe(xBefore);
    expect(p.y).toBe(yBefore);
    expect(p.isMoving).toBe(false);
  });

  it('adapts difficulty dynamically based on player build power, survival pressure, and revivals', () => {
    // 1) Dominating build with evolutions, high combo, no hits taken -> ramps intensity up
    const strongEng = createInitialEngineState('normal', 'timed', 'graveyard');
    const strongPlayer = new Player(CHARACTERS[0], { might: 5, haste: 5, vitality: 5 });
    strongPlayer.level = 16;
    strongPlayer.weapons.whip = { level: 8, timer: 0, damageDealt: 10000, evolved: true };
    strongPlayer.weapons.wand = { level: 8, timer: 0, damageDealt: 10000, evolved: true };
    strongPlayer.weapons.lightning = { level: 6, timer: 0, damageDealt: 5000, evolved: false };
    strongEng.player = strongPlayer;
    strongEng.elapsed = 120;
    strongEng.comboCount = 180;

    for (let step = 0; step < 30; step++) {
      recordAdaptiveKill(strongEng);
      recordAdaptiveKill(strongEng);
      updateAdaptiveDifficulty(strongEng, 1.0, 120);
    }
    const strongMult = getAdaptiveMultipliers(strongEng);
    expect(strongMult.intensity).toBeGreaterThan(1.15);
    expect(strongMult.hpMult).toBeGreaterThan(1.1);
    expect(strongMult.spawnMult).toBeGreaterThan(1.05);
    expect(strongMult.healDropBonus).toBe(0);

    // 2) Struggling player at low HP taking repeated damage -> eases pressure & grants heal relief
    const weakEng = createInitialEngineState('normal', 'timed', 'graveyard');
    const weakPlayer = new Player(CHARACTERS[0], {});
    weakPlayer.hp = Math.round(weakPlayer.maxHp * 0.25);
    weakEng.player = weakPlayer;
    weakEng.elapsed = 120;
    // Simulate crowded screen
    for (let i = 0; i < 95; i++) {
      weakEng.enemies.push(new Enemy(ENEMY_TYPES.bat, i * 10, 0, 1, 1, 1));
    }
    recordAdaptiveDamage(weakEng, 45, 0);
    recordAdaptiveDamage(weakEng, 30, 0);
    for (let step = 0; step < 15; step++) {
      updateAdaptiveDifficulty(weakEng, 1.0, 120);
    }
    const weakMult = getAdaptiveMultipliers(weakEng);
    expect(weakMult.intensity).toBeLessThan(strongMult.intensity);
    expect(weakMult.hpMult).toBeLessThan(1.0);
    expect(weakMult.dmgMult).toBeLessThan(1.0);
    expect(weakMult.healDropBonus).toBeGreaterThan(0);

    // 3) Spawned enemies actually reflect the adaptive scaling difference
    const strongFoe = spawnEnemy(strongEng, 1280, 720, 'skeleton');
    const weakFoe = spawnEnemy(weakEng, 1280, 720, 'skeleton');
    expect(strongFoe.maxHp).toBeGreaterThan(weakFoe.maxHp);
    expect(strongFoe.damage).toBeGreaterThan(weakFoe.damage);

    // 4) Revival grants immediate intensity relief
    const preReviveIntensity = strongEng.adaptive!.intensity;
    recordAdaptiveRevival(strongEng);
    expect(strongEng.adaptive!.intensity).toBeLessThan(preReviveIntensity);
  });

  it('supports 8 playable maps including Desert sandstorm dash boost and Citadel storm_spire ult charge', () => {
    expect(MAPS.length).toBeGreaterThanOrEqual(8);
    expect(MAPS.map((m) => m.id)).toEqual(expect.arrayContaining(['desert', 'citadel']));

    // Desert sandstorm accelerates player dash cooldown recovery
    const desertEng = createInitialEngineState('normal', 'timed', 'desert');
    const pDesert = new Player(CHARACTERS[0], {});
    pDesert.dashCooldown = 3.0;
    desertEng.player = pDesert;
    desertEng.biomeZones = [
      { id: 'bz_sand', kind: 'sandstorm', x: pDesert.x, y: pDesert.y, radius: 88, life: 10, maxLife: 10 },
    ];
    updateBiomeZones(desertEng, pDesert, 0.5, () => {});
    expect(pDesert.dashCooldown).toBeLessThan(3.0);

    // Citadel storm_spire charges Ultimate while player stands inside
    const citadelEng = createInitialEngineState('normal', 'timed', 'citadel');
    const pCitadel = new Player(CHARACTERS[0], {});
    citadelEng.player = pCitadel;
    citadelEng.ultCharge = 10;
    citadelEng.biomeZones = [
      { id: 'bz_storm', kind: 'storm_spire', x: pCitadel.x, y: pCitadel.y, radius: 78, life: 10, maxLife: 10 },
    ];
    updateBiomeZones(citadelEng, pCitadel, 1.0, () => {});
    expect(citadelEng.ultCharge).toBeGreaterThan(14);
  });

  it('differentiates mob ecosystems, wave formations (phalanx/pincer), and boss rosters per map', () => {
    // Every map has a complete spawn profile and distinct signature first boss across biomes
    for (const m of MAPS) {
      const prof = MAP_SPAWN_PROFILES[m.id];
      expect(prof).toBeDefined();
      expect(prof.early.length).toBeGreaterThan(0);
      expect(prof.mid.length).toBeGreaterThan(0);
      expect(prof.late.length).toBeGreaterThan(0);
      expect(prof.bossOrder.length).toBe(6);
      expect(prof.early).toContain(pickEnemyType(10, m.id));
    }

    expect(getBiomeBossType('graveyard', 1)).toBe('boss_vampire');
    expect(getBiomeBossType('volcano', 1)).toBe('boss_dragon');
    expect(getBiomeBossType('swamp', 1)).toBe('boss_hydra');
    expect(getBiomeBossType('desert', 1)).toBe('boss_golem');
    expect(getBiomeBossType('abyss', 1)).toBe('boss_necromancer');

    // Phalanx and Pincer formations spawn biome-native squads
    const eng = createInitialEngineState('normal', 'timed', 'citadel');
    eng.player = new Player(CHARACTERS[0], {});
    spawnWaveFormation(eng, 1280, 720, 'phalanx');
    expect(eng.bannerText).toBe('FALANGE DE GUERRA!');
    expect(eng.enemies.length).toBeGreaterThanOrEqual(8);

    eng.enemies = [];
    spawnWaveFormation(eng, 1280, 720, 'pincer');
    expect(eng.bannerText).toBe('PINÇA DUPLA!');
    expect(eng.enemies.length).toBeGreaterThanOrEqual(8);

    // Biome boss spawns with an escort squad
    eng.enemies = [];
    const boss = spawnBiomeBoss(eng, 1280, 720, 1);
    expect(boss.type.id).toBe('boss_dragon');
    expect(eng.enemies.length).toBeGreaterThanOrEqual(4); // boss + escort guards
  });

  it('triggers volatile elemental traps, domino chain reactions, and golden bounty jackpots', () => {
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    eng.player = p;
    eng.state = 'playing';

    // 1) Fire Keg + nearby Frost Crystal -> chain detonation ×2
    const keg = spawnVolatileTrap(eng, p, 'fire_keg', { x: 100, y: 0 });
    const crystal = spawnVolatileTrap(eng, p, 'frost_crystal', { x: 220, y: 0 });
    const foe1 = new Enemy(ENEMY_TYPES.skeleton, 130, 0, 10, 1, 1);
    const foe2 = new Enemy(ENEMY_TYPES.skeleton, 240, 0, 10, 1, 1);
    eng.enemies.push(foe1, foe2);

    let hits = 0;
    const mockDmg = (e: Enemy, dmg: number) => {
      e.hp -= dmg;
      hits++;
    };

    // Trigger keg via player dash
    p.x = 100;
    p.y = 0;
    p.dashTimer = 0.2;
    updateVolatileTraps(eng, p, 0.05, mockDmg);
    expect(hits).toBeGreaterThan(0);
    expect(foe1.burnTimer).toBeGreaterThan(0);
    expect(crystal.primedTimer).toBeDefined();
    expect(crystal.chainDepth).toBe(2);

    // Advance timer -> primed Frost Crystal detonates as Chain ×2
    p.dashTimer = 0;
    updateVolatileTraps(eng, p, 0.2, mockDmg);
    expect(eng.volatileTraps?.length).toBe(0);
    expect(foe2.slowTimer).toBeGreaterThan(0);
    expect(eng.projectiles.some((pr) => pr.weaponId === 'frost')).toBe(true);
    expect(eng.pickups.filter((pk) => pk.kind === 'gold').length).toBeGreaterThanOrEqual(4);
    expect(eng.bannerText).toContain('REAÇÃO EM CADEIA ×2');
    expect(keg.kind).toBe('fire_keg');

    // 2) Storm Coil resets dash cooldown & charges ult; Void Mine pulls enemies inward
    p.dashCooldown = 3.5;
    eng.ultCharge = 20;
    const coil = spawnVolatileTrap(eng, p, 'storm_coil', { x: 0, y: 0 });
    detonateVolatileTrap(eng, coil, mockDmg, 1);
    expect(p.dashCooldown).toBe(0);
    expect(eng.ultCharge).toBeGreaterThanOrEqual(35);

    const farFoe = new Enemy(ENEMY_TYPES.zombie, 180, 0, 2, 1, 1);
    eng.enemies = [farFoe];
    const mine = spawnVolatileTrap(eng, p, 'void_mine', { x: 0, y: 0 });
    detonateVolatileTrap(eng, mine, mockDmg, 1);
    expect(farFoe.x).toBeLessThan(100);

    // 3) Golden Bounty Contract: spawn -> defeat triggers jackpot fountain; expiration cleans up
    eng.enemies = [];
    eng.pickups = [];
    eng.ultCharge = 10;
    eng.comboCount = 5;
    const bountyFoe = spawnBountyTarget(eng, 1280, 720);
    expect(bountyFoe).not.toBeNull();
    expect(bountyFoe!.isBounty).toBe(true);
    expect(eng.bounty).not.toBeNull();

    handleBountyDefeated(eng, bountyFoe!);
    expect(eng.bounty).toBeNull();
    expect(eng.pickups.filter((pk) => pk.kind === 'gold').length).toBeGreaterThanOrEqual(10);
    expect(eng.pickups.filter((pk) => pk.kind === 'xp_purple').length).toBeGreaterThanOrEqual(5);
    expect(
      eng.pickups.some((pk) => ['overdrive_orb', 'frenzy_orb', 'shield_orb', 'nuke'].includes(pk.kind)),
    ).toBe(true);
    expect(eng.ultCharge).toBeGreaterThanOrEqual(32);
    expect(eng.comboCount).toBeGreaterThanOrEqual(20);

    // Bounty escape when timer expires
    eng.enemies = [];
    const escapedFoe = spawnBountyTarget(eng, 1280, 720)!;
    updateBountyContract(eng, 1280, 720, 30);
    expect(eng.bounty).toBeNull();
    expect(escapedFoe.dead).toBe(true);
  });

  it('supports automatic smart and random upgrade picking modes with save persistence', () => {
    expect(resolveAutoPickMode(undefined)).toBe('off');
    expect(resolveAutoPickMode({ autoPickFullSlots: true })).toBe('full_slots_smart');
    expect(resolveAutoPickMode({ autoPickMode: 'all_smart' })).toBe('all_smart');
    expect(resolveAutoPickMode({ autoPickMode: 'all_random' })).toBe('all_random');

    const choices = [
      { kind: 'weapon' as const, id: 'whip' as const, nextLevel: 2, isNew: false, name: 'Chicote', icon: '⚔️', desc: '' },
      { kind: 'passive' as const, id: 'boots' as const, nextLevel: 1, isNew: true, name: 'Botas', icon: '🥾', desc: '' },
      { kind: 'weapon' as const, id: 'wand' as const, nextLevel: 1, isNew: true, name: 'Varinha', icon: '✨', desc: '' },
    ];
    expect(pickRandomUpgradeIndex(choices, () => 0)).toBe(0);
    expect(pickRandomUpgradeIndex(choices, () => 0.5)).toBe(1);
    expect(pickRandomUpgradeIndex(choices, () => 0.99)).toBe(2);

    const payload = JSON.stringify({
      meta: {
        totalGold: 150,
        settings: {
          autoPickMode: 'all_random',
          autoPickFullSlots: true,
        },
      },
    });
    const imported = importSaveData(payload);
    expect(imported?.settings?.autoPickMode).toBe('all_random');
  });

  it('supports new characters Draven and Isolde with valid 4-frame sprites and distinct Ultimates', () => {
    const draven = CHARACTERS.find((c) => c.id === 'draven');
    const isolde = CHARACTERS.find((c) => c.id === 'isolde');
    expect(draven).toBeDefined();
    expect(isolde).toBeDefined();
    expect(draven!.startWeapon).toBe('void_orb');
    expect(isolde!.startWeapon).toBe('sawblade');

    for (const id of ['draven', 'isolde'] as const) {
      const set = CHARACTER_ANIM_SPRITES[id];
      expect(set).toBeDefined();
      for (const frame of ['idle', 'idle2', 'walk1', 'walk2'] as const) {
        const sp = set[frame];
        expect(sp.w).toBe(16);
        expect(sp.h).toBe(16);
        expect(sp.rows.length).toBe(16);
        for (const row of sp.rows) {
          expect(row.length).toBe(16);
          for (const ch of row) {
            if (ch !== '.') expect(sp.palette[ch]).toBeDefined();
          }
        }
      }
    }

    // Draven Ultimate: pulls nearby enemies inward, triggers arcane explosion, launches 6 evolved void_orbs
    const engD = createInitialEngineState('normal', 'timed', 'abyss');
    engD.state = 'playing';
    engD.player = new Player(draven!, {});
    engD.ultCharge = 100;
    const foe = new Enemy(ENEMY_TYPES.skeleton, 250, 0, 5, 1, 1);
    const startDist = Math.hypot(foe.x - engD.player.x, foe.y - engD.player.y);
    engD.enemies.push(foe);
    expect(triggerUltimate(engD)).toBe(true);
    expect(Math.hypot(foe.x - engD.player.x, foe.y - engD.player.y)).toBeLessThan(startDist);
    expect(foe.slowTimer).toBeGreaterThan(0);
    expect(engD.projectiles.filter((pr) => pr.weaponId === 'void_orb' && pr.evolved).length).toBe(6);

    // Isolde Ultimate: fires 12 screen-bouncing evolved sawblades, grants Fury + heal/shield
    const engI = createInitialEngineState('normal', 'timed', 'blood_forest');
    engI.state = 'playing';
    const pI = new Player(isolde!, {});
    pI.hp = Math.round(pI.maxHp * 0.6);
    const hpBefore = pI.hp;
    engI.player = pI;
    engI.ultCharge = 100;
    expect(triggerUltimate(engI)).toBe(true);
    expect(pI.hp).toBeGreaterThan(hpBefore);
    expect(pI.furyBuffTimer).toBeGreaterThanOrEqual(5);
    expect(
      engI.projectiles.filter((pr) => pr.weaponId === 'sawblade' && pr.evolved && pr.screenBounce).length,
    ).toBe(12);
    expect(engI.visualEffects.some((fx) => fx.kind === 'explosion' && fx.style === 'blood')).toBe(true);
  });

  it('fires new weapons phantom_cards and inferno_mortar cleanly with valid sprites and combat effects', () => {
    expect(WEAPONS.phantom_cards).toBeDefined();
    expect(WEAPONS.inferno_mortar).toBeDefined();
    expect(WEAPON_SPRITES.astral_tempest).toBeDefined();
    expect(WEAPON_SPRITES.glacial_reaper).toBeDefined();
    expect(EVOLVED_WEAPON_SPRITES.astral_tempest).toBeDefined();
    expect(EVOLVED_WEAPON_SPRITES.glacial_reaper).toBeDefined();
    expect(PROJECTILE_SPRITES.phantom_card_proj).toBeDefined();
    expect(PROJECTILE_SPRITES.inferno_shell_proj).toBeDefined();

    // Base + evolved firing for phantom_cards and inferno_mortar
    const eng = createInitialEngineState('normal', 'timed', 'graveyard');
    const p = new Player(CHARACTERS[0], {});
    p.weapons = {
      phantom_cards: { level: 8, timer: 0, damageDealt: 0, evolved: true },
      inferno_mortar: { level: 8, timer: 0, damageDealt: 0, evolved: true },
    };
    eng.player = p;
    const foeA = new Enemy(ENEMY_TYPES.knight, 140, 10, 8, 1, 1);
    const foeB = new Enemy(ENEMY_TYPES.knight, 180, -20, 8, 1, 1);
    eng.enemies.push(foeA, foeB);

    updateWeapons(eng, 0.016, () => {}, () => {}, 1280, 720);

    const cards = eng.projectiles.filter((pr) => pr.weaponId === 'phantom_cards');
    const shells = eng.projectiles.filter((pr) => pr.weaponId === 'inferno_mortar');
    expect(cards.length).toBeGreaterThanOrEqual(7);
    expect(shells.length).toBeGreaterThanOrEqual(5);
    for (const pr of [...cards, ...shells]) {
      expect(Number.isFinite(pr.vx)).toBe(true);
      expect(Number.isFinite(pr.vy)).toBe(true);
      expect(pr.life).toBeGreaterThan(0);
    }
    expect(cards.every((pr) => pr.bounce && pr.evolved)).toBe(true);
    expect(shells.every((pr) => pr.aoeRadius > 0 && pr.splitOnHit && pr.evolved)).toBe(true);

    // Evolved inferno_mortar shell landing detonates AoE, burns enemies, and splits into embers cleanly
    eng.projectiles = [shells[0]];
    shells[0].x = foeA.x;
    shells[0].y = foeA.y;
    shells[0].life = 0.01;
    let mortarDmgHits = 0;
    updateProjectiles(eng, 0.05, (target, dmg) => {
      target.hp -= dmg;
      mortarDmgHits++;
    });
    expect(mortarDmgHits).toBeGreaterThan(0);
    expect(foeA.burnTimer).toBeGreaterThan(0);
    expect(eng.projectiles.filter((pr) => pr.weaponId === 'inferno_mortar' && pr.splitDone).length).toBe(4);
  });

  it('validates all PICKUP_SPRITES and executes blood_chalice, chrono_orb, and golden_nova pickups cleanly', () => {
    const requiredOrbs = ['blood_chalice', 'chrono_orb', 'golden_nova'] as const;
    for (const [kind, sp] of Object.entries(PICKUP_SPRITES)) {
      expect(sp.rows.length, `pickup:${kind} rows`).toBe(sp.h);
      for (const row of sp.rows) {
        expect(row.length, `pickup:${kind} width`).toBe(sp.w);
        for (const ch of row) {
          if (ch !== '.') expect(sp.palette[ch], `pickup:${kind} unknown pixel '${ch}'`).toBeDefined();
        }
      }
    }
    for (const orb of requiredOrbs) {
      expect(PICKUP_SPRITES[orb]).toBeDefined();
      expect(PICKUP_SPRITES[orb].w).toBe(16);
      expect(PICKUP_SPRITES[orb].h).toBe(16);
    }

    const noopCb = {
      unlockedWeapons: DEFAULT_UNLOCKED_WEAPONS,
      onUnlock: () => {},
      onGameOver: () => {},
      onLevelUp: () => {},
      onChestOpen: () => {},
      onSyncHud: () => {},
      onClearInputs: () => {},
    };

    // 1) blood_chalice: heals HP + damages nearby enemies (and grants gold when no_heal curse is active)
    const eng1 = createInitialEngineState('normal', 'timed', 'blood_forest');
    eng1.state = 'playing';
    const p1 = new Player(CHARACTERS[0], {});
    p1.hp = 40;
    eng1.player = p1;
    const foe1 = new Enemy(ENEMY_TYPES.knight, p1.x + 80, p1.y, 10, 1, 1);
    const foe1StartHp = foe1.hp;
    eng1.enemies.push(foe1);
    eng1.pickups.push(new Pickup(p1.x, p1.y, 'blood_chalice', 45));
    updateEngine(eng1, 0.016, 1280, 720, noopCb);
    expect(p1.hp).toBeGreaterThan(40);
    expect(foe1.hp).toBeLessThan(foe1StartHp);

    const engNoHeal = createInitialEngineState('normal', 'timed', 'blood_forest', ['no_heal']);
    engNoHeal.state = 'playing';
    const pNoHeal = new Player(CHARACTERS[0], {});
    pNoHeal.hp = 40;
    engNoHeal.player = pNoHeal;
    engNoHeal.pickups.push(new Pickup(pNoHeal.x, pNoHeal.y, 'blood_chalice', 45));
    updateEngine(engNoHeal, 0.016, 1280, 720, noopCb);
    expect(pNoHeal.hp).toBe(40);
    expect(pNoHeal.gold).toBeGreaterThanOrEqual(40);

    // 2) chrono_orb: slows all enemies, clears enemy projectiles, resets dash cooldown, grants Fury
    const eng2 = createInitialEngineState('normal', 'timed', 'sunken_ruins');
    eng2.state = 'playing';
    const p2 = new Player(CHARACTERS[0], {});
    p2.dashCooldown = 3.5;
    eng2.player = p2;
    const foe2 = new Enemy(ENEMY_TYPES.skeleton, p2.x + 250, p2.y, 5, 1, 1);
    eng2.enemies.push(foe2);
    eng2.enemyProjectiles = [
      { x: p2.x + 120, y: p2.y, vx: -100, vy: 0, radius: 8, damage: 15, life: 2, color: '#f43f5e' },
    ];
    eng2.pickups.push(new Pickup(p2.x, p2.y, 'chrono_orb', 1));
    updateEngine(eng2, 0.016, 1280, 720, noopCb);
    expect(foe2.slowTimer).toBeGreaterThan(4);
    expect(eng2.enemyProjectiles.length).toBe(0);
    expect(p2.dashCooldown).toBe(0);
    expect(p2.furyBuffTimer).toBeGreaterThanOrEqual(4.5);

    // 3) golden_nova: grants +30 gold, magnetizes XP/gold, blasts nearby enemies, and drops magnetized coins
    const eng3 = createInitialEngineState('normal', 'timed', 'desert');
    eng3.state = 'playing';
    const p3 = new Player(CHARACTERS[0], {});
    eng3.player = p3;
    const foe3 = new Enemy(ENEMY_TYPES.knight, p3.x + 90, p3.y, 10, 1, 1);
    const foe3StartHp = foe3.hp;
    eng3.enemies.push(foe3);
    const farGem = new Pickup(p3.x + 400, p3.y, 'xp_blue', 2);
    eng3.pickups.push(farGem, new Pickup(p3.x, p3.y, 'golden_nova', 30));
    updateEngine(eng3, 0.016, 1280, 720, noopCb);
    expect(p3.gold).toBeGreaterThanOrEqual(30);
    expect(farGem.magnetized).toBe(true);
    expect(foe3.hp).toBeLessThan(foe3StartHp);
    expect(eng3.pickups.some((pk) => pk.kind === 'gold' && pk.magnetized)).toBe(true);
  });

  it('supports new realms blood_forest (blood_bloom) and sunken_ruins (tidal_surge) with music, profiles, and props', () => {
    expect(MAPS.map((m) => m.id)).toEqual(expect.arrayContaining(['blood_forest', 'sunken_ruins']));
    expect(MUSIC_TRACKS.blood_forest).toBeDefined();
    expect(MUSIC_TRACKS.sunken_ruins).toBeDefined();
    expect(MAP_SPAWN_PROFILES.blood_forest).toBeDefined();
    expect(MAP_SPAWN_PROFILES.sunken_ruins).toBeDefined();
    expect(MAP_PROP_SPRITES.blood_tree).toBeDefined();
    expect(MAP_PROP_SPRITES.bone_totem).toBeDefined();
    expect(MAP_PROP_SPRITES.coral_pillar).toBeDefined();
    expect(MAP_PROP_SPRITES.sunken_lantern).toBeDefined();

    // blood_forest: blood_bloom grants Fury + healing/shield to player and slows/burns enemies
    const bfEng = createInitialEngineState('normal', 'timed', 'blood_forest');
    const pBf = new Player(CHARACTERS[0], {});
    pBf.hp = pBf.maxHp - 10;
    bfEng.player = pBf;
    const bfFoe = new Enemy(ENEMY_TYPES.werewolf, pBf.x + 25, pBf.y, 5, 1, 1);
    bfEng.enemies.push(bfFoe);
    bfEng.biomeZones = [
      { id: 'bz_blood', kind: 'blood_bloom', x: pBf.x, y: pBf.y, radius: 82, life: 10, maxLife: 10 },
    ];
    updateBiomeZones(bfEng, pBf, 0.5, () => {});
    expect(pBf.furyBuffTimer).toBeGreaterThan(0);
    expect(pBf.hp).toBeGreaterThan(pBf.maxHp - 10);
    expect(bfFoe.slowTimer).toBeGreaterThan(0);
    expect(bfFoe.burnTimer).toBeGreaterThan(0);

    // sunken_ruins: tidal_surge accelerates dash recovery, charges Ultimate, and slows enemies
    const srEng = createInitialEngineState('normal', 'timed', 'sunken_ruins');
    const pSr = new Player(CHARACTERS[0], {});
    pSr.dashCooldown = 3.0;
    srEng.player = pSr;
    srEng.ultCharge = 10;
    const srFoe = new Enemy(ENEMY_TYPES.gargoyle, pSr.x + 30, pSr.y, 5, 1, 1);
    srEng.enemies.push(srFoe);
    srEng.biomeZones = [
      { id: 'bz_tidal', kind: 'tidal_surge', x: pSr.x, y: pSr.y, radius: 88, life: 10, maxLife: 10 },
    ];
    updateBiomeZones(srEng, pSr, 1.0, () => {});
    expect(pSr.dashCooldown).toBeLessThan(2.0);
    expect(srEng.ultCharge).toBeGreaterThan(13);
    expect(srFoe.slowTimer).toBeGreaterThan(0);
  });
});
