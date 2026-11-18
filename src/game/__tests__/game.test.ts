import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENTS,
  CHARACTERS,
  CURSES,
  DEFAULT_UNLOCKED_WEAPONS,
  getDailyChallengesForDate,
  getWeaponStats,
  WEAPONS,
} from '../data';
import { buildChestReward, buildUpgradePool, createInitialEngineState } from '../engine';
import { applyPlayerHazardDamage } from '../engineHelpers';
import { Player } from '../entities';
import { getDefaultMeta, importSaveData } from '../storage';
import { getAchievementValue } from '../types';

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

  it('generates deterministic daily challenges for a given date', () => {
    const a = getDailyChallengesForDate('2026-11-16');
    const b = getDailyChallengesForDate('2026-11-16');
    expect(a).toHaveLength(3);
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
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
  });

  it('computes achievement progress via getAchievementValue', () => {
    const meta = getDefaultMeta();
    meta.totalGold = 500;
    meta.achievements = {
      claimed: [],
      stats: { totalKills: 300, totalBosses: 2, totalEvos: 1, maxElapsed: 120, maxCombo: 210 },
    };
    const comboAch = ACHIEVEMENTS.find((a) => a.id === 'ach_combo_200')!;
    const goldAch = ACHIEVEMENTS.find((a) => a.id === 'ach_gold_1000')!;
    expect(getAchievementValue(comboAch, meta)).toBe(210);
    expect(getAchievementValue(goldAch, meta)).toBe(500);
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
});
