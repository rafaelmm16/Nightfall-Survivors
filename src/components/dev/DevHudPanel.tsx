'use client';

import React, { useState } from 'react';
import { gameAudio } from '@/game/audio';
import { PASSIVES, PassiveId, WEAPONS, WeaponId } from '@/game/data';
import {
  buildUpgradePool,
  spawnEnemy,
  spawnParticles,
  spawnWanderingMerchantNow,
  triggerNightEvent,
} from '@/game/engine';
import { Enemy, Pickup } from '@/game/entities';
import { EngineState, UpgradeChoice } from '@/game/types';
import { DevItemPicker } from './DevItemPicker';

interface DevHudPanelProps {
  engRef: React.MutableRefObject<EngineState>;
  unlockedWeapons: WeaponId[];
  timeScale: 1 | 2 | 3;
  godMode: boolean;
  onSetTimeScale: React.Dispatch<React.SetStateAction<1 | 2 | 3>>;
  onSetGodMode: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenLevelUp: (choices: UpgradeChoice[]) => void;
  onSyncHud: (activeBoss: Enemy | null) => void;
  onClearInputs: () => void;
  onClose: () => void;
}

export function DevHudPanel({
  engRef,
  unlockedWeapons,
  timeScale,
  godMode,
  onSetTimeScale,
  onSetGodMode,
  onOpenLevelUp,
  onSyncHud,
  onClearInputs,
  onClose,
}: DevHudPanelProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const devPickWeapon = (id: WeaponId, evolved: boolean) => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    if (evolved) {
      if (!p.weapons[id]) {
        p.addWeapon(id, true);
      }
      p.evolveWeapon(id);
      gameAudio.playEvolution();
    } else {
      p.addWeapon(id, true);
      gameAudio.playLevelUp();
    }
    onSyncHud(null);
  };

  const devRemoveWeapon = (id: WeaponId) => {
    const p = engRef.current.player;
    if (!p || !p.weapons[id]) return;
    delete p.weapons[id];
    onSyncHud(null);
  };

  const devPickPassive = (id: PassiveId, maxOut = false) => {
    const p = engRef.current.player;
    if (!p) return;
    if (maxOut) {
      p.passives[id] = Math.max(p.passives[id] || 0, PASSIVES[id].maxLevel);
      p.recalcMaxHp(true);
      p.hp = p.maxHp;
    } else {
      p.addPassive(id, true);
    }
    gameAudio.playLevelUp();
    onSyncHud(null);
  };

  const devRemovePassive = (id: PassiveId) => {
    const p = engRef.current.player;
    if (!p || !p.passives[id]) return;
    delete p.passives[id];
    p.recalcMaxHp(false);
    onSyncHud(null);
  };
  const devLevelUp = () => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p || eng.state !== 'playing') return;
    const pool = buildUpgradePool(eng, unlockedWeapons);
    if (pool.length === 0) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    eng.upgradeChoices = shuffled;
    eng.state = 'levelup';
    onClearInputs();
    onOpenLevelUp(shuffled);
  };

  const devEvolveAll = () => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    for (const id of Object.keys(p.weapons) as WeaponId[]) {
      p.evolveWeapon(id);
    }
    gameAudio.playChest();
    onSyncHud(null);
  };

  const devGrantAllWeapons = () => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    for (const id of Object.keys(WEAPONS) as WeaponId[]) {
      if (!p.weapons[id]) {
        p.addWeapon(id, true);
      }
      p.evolveWeapon(id);
    }
    gameAudio.playChest();
    onSyncHud(null);
  };

  const devGrantAllPassives = () => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    for (const [id, def] of Object.entries(PASSIVES) as Array<[PassiveId, (typeof PASSIVES)[PassiveId]]>) {
      p.passives[id] = Math.max(p.passives[id] || 0, def.maxLevel);
    }
    p.recalcMaxHp(true);
    p.hp = p.maxHp;
    gameAudio.playLevelUp();
    onSyncHud(null);
  };

  const devSpawnBoss = () => {
    const eng = engRef.current;
    if (!eng.player) return;
    eng.bossCount++;
    const bossOrder = [
      'boss_vampire',
      'boss_necromancer',
      'boss_golem',
      'boss_dragon',
      'boss_reaper',
      'boss_hydra',
    ] as const;
    const bossType = bossOrder[(eng.bossCount - 1) % bossOrder.length];
    const boss = spawnEnemy(eng, window.innerWidth, window.innerHeight, bossType);
    eng.bannerText = `🛠️ DEV: ${boss.type.name}`;
    eng.bannerTimer = 2.0;
    onSyncHud(boss);
  };

  const devSpawnMiniBoss = () => {
    const eng = engRef.current;
    if (!eng.player) return;
    const mb = spawnEnemy(eng, window.innerWidth, window.innerHeight, 'werewolf');
    mb.isMiniBoss = true;
    mb.maxHp = Math.round(mb.maxHp * 4.5);
    mb.hp = mb.maxHp;
    mb.damage = Math.round(mb.damage * 1.35);
    mb.radius = Math.round(mb.radius * 1.32);
    mb.xp *= 4;
    eng.bannerText = `🛠️ DEV MINICHEFE: ${mb.type.name}`;
    eng.bannerTimer = 2.0;
    onSyncHud(null);
  };

  const devSpawnChest = () => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    eng.pickups.push(new Pickup(p.x + 70, p.y, 'chest', 1));
  };

  const devTriggerChallenge = () => {
    const eng = engRef.current;
    eng.activeChallenge = null;
    eng.challengeCooldown = 0;
  };

  const devSpawnShrine = () => {
    const eng = engRef.current;
    const p = eng.player;
    if (!p) return;
    const kinds: Array<'fury' | 'heal' | 'gold' | 'chaos' | 'magnet' | 'overdrive'> = [
      'fury',
      'heal',
      'gold',
      'chaos',
      'magnet',
      'overdrive',
    ];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    eng.shrines = eng.shrines || [];
    eng.shrines.push({
      id: `dev_shrine_${Date.now()}`,
      kind,
      x: p.x - 85,
      y: p.y,
      radius: 52,
      progress: 0,
      duration: 2.5,
    });
  };

  const devSpawnMerchant = () => {
    const eng = engRef.current;
    if (!eng.player) return;
    spawnWanderingMerchantNow(eng, 120);
    onSyncHud(null);
  };

  const devTriggerNightEvent = () => {
    const eng = engRef.current;
    if (!eng.player) return;
    triggerNightEvent(eng, eng.player, window.innerWidth, window.innerHeight, spawnParticles, spawnEnemy);
    onSyncHud(null);
  };

  const devAdvanceWave = () => {
    const eng = engRef.current;
    eng.elapsed += 30;
    onSyncHud(null);
  };

  const devHealFull = () => {
    const eng = engRef.current;
    if (!eng.player) return;
    eng.player.hp = eng.player.maxHp;
    onSyncHud(null);
  };

  const devKillAllEnemies = () => {
    const eng = engRef.current;
    const hadBoss = eng.enemies.some((e) => e.isBoss && e.hp > 0);
    for (const e of eng.enemies) {
      e.hp = 0;
    }
    eng.enemies = [];
    if (hadBoss && !eng.eclipseArena) {
      eng.nextBossTime = eng.elapsed + (eng.mode === 'boss_rush' ? 25 : 45);
    }
    onSyncHud(null);
  };

  const devCycleSpeed = () => {
    onSetTimeScale((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
  };

  const devToggleGodMode = () => {
    onSetGodMode((prev) => {
      const next = !prev;
      engRef.current.godMode = next;
      return next;
    });
  };

  return (
    <div className="dev-hud-panel">
      <span className="dev-tag">
        DEV · E:{engRef.current.enemies.length} P:{engRef.current.projectiles.length}
      </span>
      <button
        type="button"
        className={`dev-btn ${pickerOpen ? 'active' : ''}`}
        onClick={() => setPickerOpen((prev) => !prev)}
      >
        Escolher
      </button>
      <button type="button" className="dev-btn" onClick={devLevelUp}>
        +1 Nível
      </button>
      <button type="button" className="dev-btn" onClick={devEvolveAll}>
        Evoluir
      </button>
      <button type="button" className="dev-btn" onClick={devGrantAllWeapons}>
        Armas
      </button>
      <button type="button" className="dev-btn" onClick={devGrantAllPassives}>
        Passivos
      </button>
      <button type="button" className="dev-btn" onClick={devSpawnBoss}>
        Chefe
      </button>
      <button type="button" className="dev-btn" onClick={devSpawnMiniBoss}>
        Minichefe
      </button>
      <button type="button" className="dev-btn" onClick={devSpawnChest}>
        Baú
      </button>
      <button type="button" className="dev-btn" onClick={devTriggerChallenge}>
        Missão
      </button>
      <button type="button" className="dev-btn" onClick={devSpawnShrine}>
        Altar
      </button>
      <button type="button" className="dev-btn" onClick={devSpawnMerchant}>
        Mercador
      </button>
      <button type="button" className="dev-btn" onClick={devTriggerNightEvent}>
        Evento
      </button>
      <button type="button" className="dev-btn" onClick={devAdvanceWave}>
        +30s
      </button>
      <button type="button" className="dev-btn" onClick={devHealFull}>
        Curar
      </button>
      <button type="button" className="dev-btn" onClick={devKillAllEnemies}>
        Limpar
      </button>
      <button type="button" className={`dev-btn ${timeScale > 1 ? 'active' : ''}`} onClick={devCycleSpeed}>
        {timeScale}x
      </button>
      <button type="button" className={`dev-btn ${godMode ? 'active' : ''}`} onClick={devToggleGodMode}>
        God: {godMode ? 'ON' : 'OFF'}
      </button>
      <button type="button" className="dev-btn danger" onClick={onClose}>
        Fechar
      </button>

      {pickerOpen && (
        <DevItemPicker
          player={engRef.current.player}
          onPickWeapon={devPickWeapon}
          onRemoveWeapon={devRemoveWeapon}
          onPickPassive={devPickPassive}
          onRemovePassive={devRemovePassive}
        />
      )}
    </div>
  );
}
