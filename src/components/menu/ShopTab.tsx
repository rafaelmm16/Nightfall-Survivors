'use client';

import React, { useState } from 'react';
import { AURA_SKINS, CHARACTERS, PERM_UPGRADES, PermUpgradeId, WEAPONS, WeaponId } from '@/game/data';
import { AuraSkinId, getUpgradeCost, MetaProgress } from '@/game/types';
import { GameIcon } from '../GameIcon';

interface ShopTabProps {
  meta: MetaProgress;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyAuraSkin?: (id: AuraSkinId) => void;
}

export function ShopTab({
  meta,
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onBuyAuraSkin,
}: ShopTabProps) {
  const [shopSection, setShopSection] = useState<'blessings' | 'unlocks' | 'customization'>('blessings');
  const equippedSkinId = meta.settings?.auraSkin ?? 'default';
  const equippedSkin = AURA_SKINS.find((s) => s.id === equippedSkinId) || AURA_SKINS[0];

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <span className="mm-section-tag">MERCADOR DA MADRUGADA</span>
          <h2>Altar de Bênçãos, Arsenal & Personalização</h2>
          <p>Fortaleça seus caçadores, recrute novos campeões ou personalize sua aura em combate.</p>
        </div>
        <div className="mm-shop-actions">
          <div className="mm-subtabs">
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'blessings' ? 'active' : ''}`}
              onClick={() => setShopSection('blessings')}
            >
              ⚡ Bênçãos ({PERM_UPGRADES.length})
            </button>
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'unlocks' ? 'active' : ''}`}
              onClick={() => setShopSection('unlocks')}
            >
              🗡️ Caçadores & Armas
            </button>
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'customization' ? 'active' : ''}`}
              onClick={() => setShopSection('customization')}
            >
              ✨ Personalização ({AURA_SKINS.length})
            </button>
          </div>
          {shopSection === 'blessings' && (
            <button
              type="button"
              className="btn-refund"
              onClick={onRefundAll}
              disabled={Object.values(meta.permUpgrades).every((v) => !v)}
            >
              ♻️ Reembolsar Ouro
            </button>
          )}
        </div>
      </div>

      {shopSection === 'blessings' && (
        <div className="shop-grid">
          {PERM_UPGRADES.map((u) => {
            const lvl = meta.permUpgrades[u.id] || 0;
            const isMax = lvl >= u.maxLevel;
            const cost = getUpgradeCost(u.baseCost, u.costStep, lvl);
            const canBuy = !isMax && meta.totalGold >= cost;
            return (
              <div key={u.id} className={`shop-card ${isMax ? 'maxed' : ''}`}>
                <div className="shop-card-top">
                  <div className="mm-shop-icon-box">
                    <GameIcon kind="upgrade" id={u.id} size={30} />
                  </div>
                  <div className="shop-pips">
                    {Array.from({ length: u.maxLevel }).map((_, i) => (
                      <span key={i} className={`shop-pip ${i < lvl ? 'filled' : ''}`} />
                    ))}
                  </div>
                </div>
                <div className="shop-name">
                  {u.name} <span className="shop-lvl">Nv {lvl}/{u.maxLevel}</span>
                </div>
                <div className="shop-desc">{u.description}</div>
                <button
                  type="button"
                  className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                  disabled={!canBuy}
                  onClick={() => onBuyUpgrade(u.id)}
                >
                  {isMax ? '★ NÍVEL MÁXIMO' : `MELHORAR • 🪙 ${cost}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {shopSection === 'unlocks' && (
        <>
          <div className="nf-shop-section-title">Caçadores Disponíveis</div>
          <div className="shop-grid">
            {CHARACTERS.filter((c) => (c.unlockCost ?? 0) > 0).map((c) => {
              const owned = meta.unlockedChars.includes(c.id);
              const cost = c.unlockCost ?? 0;
              const canBuy = !owned && meta.totalGold >= cost;
              return (
                <div key={c.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div className="mm-shop-icon-box">
                      <GameIcon kind="char" id={c.id} size={32} />
                    </div>
                    <span className="mm-role-tag">{c.title}</span>
                  </div>
                  <div className="shop-name">{c.name}</div>
                  <div className="shop-desc">{c.bonusText}</div>
                  <button
                    type="button"
                    className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                    disabled={!canBuy}
                    onClick={() => onBuyCharacter(c.id)}
                  >
                    {owned ? '✓ DESBLOQUEADO' : `RECRUTAR • 🪙 ${cost}`}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="nf-shop-section-title">Armas Ancestrais</div>
          <div className="shop-grid">
            {Object.values(WEAPONS)
              .filter((w) => (w.unlockCost ?? 0) > 0)
              .map((w) => {
                const owned = meta.unlockedWeapons.includes(w.id);
                const cost = w.unlockCost ?? 0;
                const canBuy = !owned && meta.totalGold >= cost;
                return (
                  <div key={w.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                    <div className="shop-card-top">
                      <div className="mm-shop-icon-box">
                        <GameIcon kind="weapon" id={w.id} size={30} />
                      </div>
                      <span className="mm-role-tag">Evo: {w.evolution.name}</span>
                    </div>
                    <div className="shop-name">{w.name}</div>
                    <div className="shop-desc">{w.description}</div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                      disabled={!canBuy}
                      onClick={() => onBuyWeapon(w.id)}
                    >
                      {owned ? '✓ DESBLOQUEADA' : `FORJAR • 🪙 ${cost}`}
                    </button>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {shopSection === 'customization' && (
        <>
          <div
            className="shop-card"
            style={{
              marginBottom: 14,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
              borderColor: equippedSkin.color,
              boxShadow: `0 0 22px ${equippedSkin.color}28`,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                border: `2.5px dashed ${equippedSkin.color}`,
                boxShadow: `0 0 18px ${equippedSkin.color}55`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                background: 'rgba(12, 10, 20, 0.9)',
              }}
            >
              <GameIcon kind="char" id="alaric" size={44} />
            </div>
            <div>
              <span className="mm-section-tag">VISUAL EQUIPADO EM COMBATE</span>
              <div className="shop-name" style={{ fontSize: 16, color: equippedSkin.color }}>
                ✦ {equippedSkin.name}
              </div>
              <div className="shop-desc">
                {equippedSkin.description || 'Aura luminosa exibida ao redor do caçador e no pedestal central.'}
              </div>
            </div>
          </div>

          <div className="nf-shop-section-title">Auras & Cosméticos de Caçador</div>
          <div className="shop-grid">
            {AURA_SKINS.map((skin) => {
              const unlocked = (meta.unlockedAuras ?? ['default']).includes(skin.id);
              const equipped = equippedSkinId === skin.id;
              const canBuy = !unlocked && meta.totalGold >= skin.cost;
              return (
                <div key={skin.id} className={`shop-card ${equipped ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div
                      className="mm-shop-icon-box"
                      style={{ borderColor: skin.color, boxShadow: `0 0 12px ${skin.color}44` }}
                    >
                      <span style={{ color: skin.color, fontSize: 20 }}>✦</span>
                    </div>
                    <span className="mm-role-tag">
                      {equipped ? 'Equipada' : unlocked ? 'Desbloqueada' : `🪙 ${skin.cost}`}
                    </span>
                  </div>
                  <div className="shop-name" style={{ color: skin.color }}>{skin.name}</div>
                  <div className="shop-desc">
                    {skin.description || 'Aura luminosa ao redor do seu caçador durante a partida.'}
                  </div>
                  <button
                    type="button"
                    className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                    disabled={equipped || (!unlocked && !canBuy)}
                    onClick={() => onBuyAuraSkin?.(skin.id)}
                  >
                    {equipped ? '✓ EQUIPADA' : unlocked ? 'EQUIPAR' : `DESBLOQUEAR • 🪙 ${skin.cost}`}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
