import { describe, expect, it } from 'vitest';
import {
  CHARACTERS,
  DEFAULT_UNLOCKED_WEAPONS,
  getDailyChallengesForDate,
  getWeaponStats,
  WEAPONS,
} from '../data';
import { buildUpgradePool, createInitialEngineState } from '../engine';
import { applyPlayerHazardDamage } from '../engineHelpers';
import { Player } from '../entities';
import { importSaveData } from '../storage';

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
});
