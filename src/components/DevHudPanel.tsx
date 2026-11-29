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
import { GameIcon } from './GameIcon';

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
  const [pickerTab, setPickerTab] = useState<'weapons' | 'evolved' | 'secret' | 'passives'>('weapons');
  const [pickerSearch, setPickerSearch] = useState('');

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

      {pickerOpen && (() => {
        const p = engRef.current.player;
        const q = pickerSearch.trim().toLowerCase();
        const allWeapons = Object.values(WEAPONS);
        const weaponItems =
          pickerTab === 'weapons'
            ? allWeapons.filter((w) => !w.fusionOnly)
            : pickerTab === 'evolved'
              ? allWeapons.filter((w) => !w.fusionOnly)
              : pickerTab === 'secret'
                ? allWeapons.filter((w) => w.fusionOnly)
                : [];
        const filteredWeapons = weaponItems.filter((w) => {
          if (!q) return true;
          return `${w.name} ${w.evolution.name} ${w.id}`.toLowerCase().includes(q);
        });
        const filteredPassives =
          pickerTab === 'passives'
            ? Object.values(PASSIVES).filter((ps) =>
                !q ? true : `${ps.name} ${ps.id}`.toLowerCase().includes(q)
              )
            : [];

        return (
          <div
            style={{
              position: 'fixed',
              bottom: 58,
              left: 12,
              right: 12,
              maxWidth: 760,
              maxHeight: '55vh',
              overflowY: 'auto',
              padding: 12,
              borderRadius: 12,
              border: '1px solid rgba(207, 163, 78, 0.45)',
              background: 'rgba(13, 11, 22, 0.96)',
              boxShadow: '0 12px 32px rgba(0,0,0,0.65)',
              zIndex: 60,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(
                  [
                    ['weapons', 'Armas Base'],
                    ['evolved', 'Evoluídas ★'],
                    ['secret', 'Secretas'],
                    ['passives', 'Power-Ups'],
                  ] as const
                ).map(([tabId, label]) => (
                  <button
                    key={tabId}
                    type="button"
                    className={`dev-btn ${pickerTab === tabId ? 'active' : ''}`}
                    onClick={() => setPickerTab(tabId)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Buscar..."
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#f8fafc',
                  fontSize: 12,
                  width: 150,
                }}
              />
            </div>

            {pickerTab !== 'passives' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 6 }}>
                {filteredWeapons.map((w) => {
                  const isEvoTab = pickerTab === 'evolved' || pickerTab === 'secret';
                  const owned = p?.weapons[w.id];
                  const label = pickerTab === 'evolved' ? w.evolution.name : w.name;
                  return (
                    <div
                      key={`${pickerTab}-${w.id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 8px',
                        borderRadius: 8,
                        border: owned ? '1px solid rgba(250, 204, 21, 0.5)' : '1px solid rgba(255,255,255,0.1)',
                        background: owned ? 'rgba(250, 204, 21, 0.08)' : 'rgba(255,255,255,0.03)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => devPickWeapon(w.id, isEvoTab)}
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          background: 'transparent',
                          border: 'none',
                          color: '#f8fafc',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: 12,
                          padding: 0,
                        }}
                      >
                        <GameIcon kind="weapon" id={w.id} evolved={isEvoTab} size={20} />
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {label}
                        </span>
                        {owned && (
                          <small style={{ color: '#fde047', fontWeight: 700 }}>
                            {owned.evolved ? '★' : `Nv${owned.level}`}
                          </small>
                        )}
                      </button>
                      {owned && (
                        <button
                          type="button"
                          className="dev-btn danger"
                          onClick={() => devRemoveWeapon(w.id)}
                          style={{ padding: '2px 6px', fontSize: 11 }}
                          title="Remover arma"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: 6 }}>
                {filteredPassives.map((ps) => {
                  const lvl = p?.passives[ps.id] || 0;
                  return (
                    <div
                      key={ps.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 8px',
                        borderRadius: 8,
                        border: lvl > 0 ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255,255,255,0.1)',
                        background: lvl > 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255,255,255,0.03)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => devPickPassive(ps.id, false)}
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          background: 'transparent',
                          border: 'none',
                          color: '#f8fafc',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: 12,
                          padding: 0,
                        }}
                      >
                        <GameIcon kind="passive" id={ps.id} size={18} />
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ps.name}
                        </span>
                        {lvl > 0 && <small style={{ color: '#38bdf8', fontWeight: 700 }}>Nv{lvl}</small>}
                      </button>
                      <button
                        type="button"
                        className="dev-btn"
                        onClick={() => devPickPassive(ps.id, true)}
                        style={{ padding: '2px 6px', fontSize: 10 }}
                        title="Maximizar"
                      >
                        MAX
                      </button>
                      {lvl > 0 && (
                        <button
                          type="button"
                          className="dev-btn danger"
                          onClick={() => devRemovePassive(ps.id)}
                          style={{ padding: '2px 6px', fontSize: 11 }}
                          title="Remover passivo"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
