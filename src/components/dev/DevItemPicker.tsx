'use client';

import React, { useState } from 'react';
import { PASSIVES, PassiveId, WEAPONS, WeaponId } from '@/game/data';
import { Player } from '@/game/entities';
import { GameIcon } from '../GameIcon';

interface DevItemPickerProps {
  player: Player | null;
  onPickWeapon: (id: WeaponId, evolved: boolean) => void;
  onRemoveWeapon: (id: WeaponId) => void;
  onPickPassive: (id: PassiveId, maxOut?: boolean) => void;
  onRemovePassive: (id: PassiveId) => void;
}

export function DevItemPicker({
  player,
  onPickWeapon,
  onRemoveWeapon,
  onPickPassive,
  onRemovePassive,
}: DevItemPickerProps) {
  const [pickerTab, setPickerTab] = useState<'weapons' | 'evolved' | 'secret' | 'passives'>('weapons');
  const [pickerSearch, setPickerSearch] = useState('');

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
  const filteredWeapons = weaponItems.filter((w) =>
    !q ? true : `${w.name} ${w.evolution.name} ${w.id}`.toLowerCase().includes(q)
  );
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
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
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
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
            gap: 6,
          }}
        >
          {filteredWeapons.map((w) => {
            const isEvoTab = pickerTab === 'evolved' || pickerTab === 'secret';
            const owned = player?.weapons[w.id];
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
                  border: owned
                    ? '1px solid rgba(250, 204, 21, 0.5)'
                    : '1px solid rgba(255,255,255,0.1)',
                  background: owned ? 'rgba(250, 204, 21, 0.08)' : 'rgba(255,255,255,0.03)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onPickWeapon(w.id, isEvoTab)}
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
                  <span
                    style={{
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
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
                    onClick={() => onRemoveWeapon(w.id)}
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
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
            gap: 6,
          }}
        >
          {filteredPassives.map((ps) => {
            const lvl = player?.passives[ps.id] || 0;
            return (
              <div
                key={ps.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 8px',
                  borderRadius: 8,
                  border:
                    lvl > 0
                      ? '1px solid rgba(56, 189, 248, 0.5)'
                      : '1px solid rgba(255,255,255,0.1)',
                  background: lvl > 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255,255,255,0.03)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onPickPassive(ps.id, false)}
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
                  <span
                    style={{
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {ps.name}
                  </span>
                  {lvl > 0 && <small style={{ color: '#38bdf8', fontWeight: 700 }}>Nv{lvl}</small>}
                </button>
                <button
                  type="button"
                  className="dev-btn"
                  onClick={() => onPickPassive(ps.id, true)}
                  style={{ padding: '2px 6px', fontSize: 10 }}
                  title="Maximizar"
                >
                  MAX
                </button>
                {lvl > 0 && (
                  <button
                    type="button"
                    className="dev-btn danger"
                    onClick={() => onRemovePassive(ps.id)}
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
}
