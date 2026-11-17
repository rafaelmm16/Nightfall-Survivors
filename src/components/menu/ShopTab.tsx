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
  const [shopSection, setShopSection] = useState<'blessings' | 'unlocks'>('blessings');

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <span className="mm-section-tag">MERCADOR DA MADRUGADA</span>
          <h2>Altar de Bênçãos & Arsenal</h2>
          <p>Fortaleça todos os seus caçadores permanentemente ou desbloqueie novos campeões e armas.</p>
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

      {shopSection === 'blessings' ? (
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
      ) : (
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

          {onBuyAuraSkin && (
            <>
              <div className="nf-shop-section-title">Auras & Personalização</div>
              <div className="shop-grid">
                {AURA_SKINS.map((skin) => {
                  const unlocked = (meta.unlockedAuras ?? ['default']).includes(skin.id);
                  const equipped = (meta.settings?.auraSkin ?? 'default') === skin.id;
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
                        <span className="mm-role-tag">{equipped ? 'Equipada' : unlocked ? 'Desbloqueada' : 'Visual'}</span>
                      </div>
                      <div className="shop-name">{skin.name}</div>
                      <div className="shop-desc">Aura luminosa ao redor do seu caçador durante a partida.</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                        disabled={equipped || (!unlocked && !canBuy)}
                        onClick={() => onBuyAuraSkin(skin.id)}
                      >
                        {equipped ? '✓ EQUIPADA' : unlocked ? 'EQUIPAR' : `DESBLOQUEAR • 🪙 ${skin.cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
