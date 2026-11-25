'use client';

import React, { useState } from 'react';
import { Check, Flame, RotateCcw, Sparkles, Swords, Zap } from 'lucide-react';
import {
  AURA_SKINS,
  CHARACTERS,
  DAMAGE_STYLES,
  PERM_UPGRADES,
  PermUpgradeId,
  TRAIL_SKINS,
  WEAPONS,
  WeaponId,
} from '@/game/data';
import {
  AuraSkinId,
  DamageStyleId,
  EXPEDITION_BUFFS,
  ExpeditionBuffId,
  getUpgradeCost,
  MetaProgress,
  TrailSkinId,
} from '@/game/types';
import { GameIcon } from '../GameIcon';
import { ExpeditionBuffIcon, TrailGlyph } from '../UiGlyph';

export type ShopSectionId = 'blessings' | 'unlocks' | 'expedition' | 'customization';

interface ShopTabProps {
  meta: MetaProgress;
  initialSection?: ShopSectionId;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyAuraSkin?: (id: AuraSkinId) => void;
  onBuyTrailSkin?: (id: TrailSkinId) => void;
  onBuyDamageStyle?: (id: DamageStyleId) => void;
  onBuyExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onRefundExpeditionBuff?: (id: ExpeditionBuffId) => void;
}

export function ShopTab({
  meta,
  initialSection = 'blessings',
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onBuyAuraSkin,
  onBuyTrailSkin,
  onBuyDamageStyle,
  onBuyExpeditionBuff,
  onRefundExpeditionBuff,
}: ShopTabProps) {
  const [shopSection, setShopSection] = useState<ShopSectionId>(initialSection);
  const equippedSkinId = meta.settings?.auraSkin ?? 'default';
  const equippedSkin = AURA_SKINS.find((s) => s.id === equippedSkinId) || AURA_SKINS[0];
  const equippedTrailId = meta.settings?.trailSkin ?? 'none';
  const equippedTrail = TRAIL_SKINS.find((t) => t.id === equippedTrailId) || TRAIL_SKINS[0];
  const equippedDmgId = meta.settings?.damageStyle ?? 'classic';
  const equippedDmg = DAMAGE_STYLES.find((d) => d.id === equippedDmgId) || DAMAGE_STYLES[0];
  const activeBuffs = meta.expeditionBuffs ?? [];

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Mercador da Madrugada</h2>
          <p>Bênçãos permanentes, novos caçadores, forja de expedição e estilo visual.</p>
        </div>
        <div className="mm-shop-actions">
          <div className="mm-subtabs">
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'blessings' ? 'active' : ''}`}
              onClick={() => setShopSection('blessings')}
            >
              <Zap size={13} /> Bênçãos ({PERM_UPGRADES.length})
            </button>
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'unlocks' ? 'active' : ''}`}
              onClick={() => setShopSection('unlocks')}
            >
              <Swords size={13} /> Arsenal
            </button>
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'expedition' ? 'active' : ''}`}
              onClick={() => setShopSection('expedition')}
            >
              <Flame size={13} /> Forja ({activeBuffs.length}/{EXPEDITION_BUFFS.length})
            </button>
            <button
              type="button"
              className={`mm-subtab ${shopSection === 'customization' ? 'active' : ''}`}
              onClick={() => setShopSection('customization')}
            >
              <Sparkles size={13} /> Estilo
            </button>
          </div>
          {shopSection === 'blessings' && (
            <button
              type="button"
              className="btn-refund"
              onClick={onRefundAll}
              disabled={Object.values(meta.permUpgrades).every((v) => !v)}
            >
              <RotateCcw size={13} /> Reembolsar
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
                    <GameIcon kind="upgrade" id={u.id} size={28} />
                  </div>
                  <div className="shop-pips">
                    {Array.from({ length: u.maxLevel }).map((_, i) => (
                      <span key={i} className={`shop-pip ${i < lvl ? 'filled' : ''}`} />
                    ))}
                  </div>
                </div>
                <div className="shop-name">
                  <span>{u.name}</span>
                  <span className="shop-lvl">Nv {lvl}/{u.maxLevel}</span>
                </div>
                <div className="shop-desc">{u.description}</div>
                <button
                  type="button"
                  className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                  disabled={!canBuy}
                  onClick={() => onBuyUpgrade(u.id)}
                >
                  {isMax ? (
                    'NÍVEL MÁXIMO'
                  ) : (
                    <>
                      MELHORAR · <GameIcon kind="pickup" id="gold" size={12} /> {cost}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {shopSection === 'unlocks' && (
        <>
          <div className="nf-shop-section-title">Caçadores</div>
          <div className="shop-grid">
            {CHARACTERS.filter((c) => (c.unlockCost ?? 0) > 0).map((c) => {
              const owned = meta.unlockedChars.includes(c.id);
              const cost = c.unlockCost ?? 0;
              const canBuy = !owned && meta.totalGold >= cost;
              return (
                <div key={c.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div className="mm-shop-icon-box">
                      <GameIcon kind="char" id={c.id} size={30} />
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
                    {owned ? (
                      <>
                        <Check size={12} /> DESBLOQUEADO
                      </>
                    ) : (
                      <>
                        RECRUTAR · <GameIcon kind="pickup" id="gold" size={12} /> {cost}
                      </>
                    )}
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
                        <GameIcon kind="weapon" id={w.id} size={28} />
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
                      {owned ? (
                        <>
                          <Check size={12} /> DESBLOQUEADA
                        </>
                      ) : (
                        <>
                          FORJAR · <GameIcon kind="pickup" id="gold" size={12} /> {cost}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {shopSection === 'expedition' && (
        <>
          <div className="nf-shop-section-title">Forja de Expedição (consumido na próxima partida)</div>
          <div className="shop-grid">
            {EXPEDITION_BUFFS.map((buff) => {
              const owned = activeBuffs.includes(buff.id);
              const canBuy = !owned && meta.totalGold >= buff.cost;
              return (
                <div key={buff.id} className={`shop-card ${owned ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div className="mm-shop-icon-box">
                      <ExpeditionBuffIcon id={buff.id} size={26} />
                    </div>
                    <span className="mm-role-tag">{owned ? 'Pronto' : 'Uso Único'}</span>
                  </div>
                  <div className="shop-name">{buff.name}</div>
                  <div className="shop-desc">{buff.description}</div>
                  <button
                    type="button"
                    className={`shop-buy-btn ${owned && onRefundExpeditionBuff ? 'toggle-off' : canBuy ? 'can-buy' : ''}`}
                    disabled={owned ? !onRefundExpeditionBuff : !canBuy}
                    onClick={() => (owned ? onRefundExpeditionBuff?.(buff.id) : onBuyExpeditionBuff?.(buff.id))}
                    title={owned && onRefundExpeditionBuff ? `Clique para reembolsar (+${buff.cost} ouro)` : undefined}
                  >
                    {owned ? (
                      <>
                        <Check size={12} /> {onRefundExpeditionBuff ? `ATIVO · REEMBOLSAR (+${buff.cost})` : 'ATIVO NA PRÓXIMA CAÇADA'}
                      </>
                    ) : (
                      <>
                        FORJAR · <GameIcon kind="pickup" id="gold" size={12} /> {buff.cost}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {shopSection === 'customization' && (
        <>
          <div className="shop-preview-banner" style={{ borderLeftColor: equippedSkin.color }}>
            <div className="shop-preview-avatar" style={{ borderColor: equippedSkin.color }}>
              <GameIcon kind="char" id="alaric" size={42} />
            </div>
            <div>
              <span className="mm-section-label">Equipado em Combate</span>
              <div className="shop-name" style={{ fontSize: 15, marginTop: 2 }}>
                <span style={{ color: equippedSkin.color }}>{equippedSkin.name}</span>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <span>{equippedTrail.name}</span>
              </div>
              <div className="shop-desc" style={{ marginTop: 2 }}>
                Dano:{' '}
                <strong style={{ color: equippedDmg.normalColor }}>124</strong>{' '}
                <strong style={{ color: equippedDmg.heavyColor }}>380</strong>{' '}
                <strong style={{ color: equippedDmg.critColor }}>940!</strong> ({equippedDmg.name})
              </div>
            </div>
          </div>

          <div className="nf-shop-section-title">Auras & Sigilos</div>
          <div className="shop-grid">
            {AURA_SKINS.map((skin) => {
              const unlocked = (meta.unlockedAuras ?? ['default']).includes(skin.id);
              const equipped = equippedSkinId === skin.id;
              const canBuy = !unlocked && meta.totalGold >= skin.cost;
              return (
                <div key={skin.id} className={`shop-card ${equipped ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div className="mm-shop-icon-box" style={{ borderColor: skin.color, color: skin.color }}>
                      <Sparkles size={18} />
                    </div>
                    <span className="mm-role-tag">
                      {equipped ? 'Equipada' : unlocked ? 'Desbloqueada' : `${skin.cost} ouro`}
                    </span>
                  </div>
                  <div className="shop-name" style={{ color: skin.color }}>{skin.name}</div>
                  <div className="shop-desc">
                    {skin.description || 'Aura ao redor do caçador durante a partida.'}
                  </div>
                  <button
                    type="button"
                    className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                    disabled={equipped || (!unlocked && !canBuy)}
                    onClick={() => onBuyAuraSkin?.(skin.id)}
                  >
                    {equipped ? (
                      <>
                        <Check size={12} /> EQUIPADA
                      </>
                    ) : unlocked ? (
                      'EQUIPAR'
                    ) : (
                      <>
                        DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {skin.cost}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="nf-shop-section-title">Rastros de Passos</div>
          <div className="shop-grid">
            {TRAIL_SKINS.map((trail) => {
              const unlocked = (meta.unlockedTrails ?? ['none']).includes(trail.id);
              const equipped = equippedTrailId === trail.id;
              const canBuy = !unlocked && meta.totalGold >= trail.cost;
              return (
                <div key={trail.id} className={`shop-card ${equipped ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div className="mm-shop-icon-box" style={{ borderColor: trail.color }}>
                      <TrailGlyph size={18} color={trail.color} />
                    </div>
                    <span className="mm-role-tag">
                      {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${trail.cost} ouro`}
                    </span>
                  </div>
                  <div className="shop-name" style={{ color: trail.color }}>{trail.name}</div>
                  <div className="shop-desc">{trail.description}</div>
                  <button
                    type="button"
                    className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                    disabled={equipped || (!unlocked && !canBuy)}
                    onClick={() => onBuyTrailSkin?.(trail.id)}
                  >
                    {equipped ? (
                      <>
                        <Check size={12} /> EQUIPADO
                      </>
                    ) : unlocked ? (
                      'EQUIPAR'
                    ) : (
                      <>
                        DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {trail.cost}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="nf-shop-section-title">Estilo de Números de Dano</div>
          <div className="shop-grid">
            {DAMAGE_STYLES.map((style) => {
              const unlocked = (meta.unlockedDamageStyles ?? ['classic']).includes(style.id);
              const equipped = equippedDmgId === style.id;
              const canBuy = !unlocked && meta.totalGold >= style.cost;
              return (
                <div key={style.id} className={`shop-card ${equipped ? 'maxed' : ''}`}>
                  <div className="shop-card-top">
                    <div
                      className="mm-shop-icon-box"
                      style={{ borderColor: style.critColor, fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}
                    >
                      <span style={{ color: style.critColor }}>999!</span>
                    </div>
                    <span className="mm-role-tag">
                      {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${style.cost} ouro`}
                    </span>
                  </div>
                  <div className="shop-name" style={{ color: style.heavyColor }}>{style.name}</div>
                  <div className="shop-desc">{style.description}</div>
                  <button
                    type="button"
                    className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                    disabled={equipped || (!unlocked && !canBuy)}
                    onClick={() => onBuyDamageStyle?.(style.id)}
                  >
                    {equipped ? (
                      <>
                        <Check size={12} /> EQUIPADO
                      </>
                    ) : unlocked ? (
                      'EQUIPAR'
                    ) : (
                      <>
                        DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {style.cost}
                      </>
                    )}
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
