'use client';

import React, { useState } from 'react';
import { Check, Crown, Flame, RotateCcw, Shuffle, Skull, Sparkles, Swords, Wind, Zap } from 'lucide-react';
import {
  AURA_SKINS,
  CHARACTERS,
  DAMAGE_STYLES,
  DASH_STYLES,
  HERO_ACCESSORIES,
  KILL_EFFECTS,
  PERM_UPGRADES,
  PermUpgradeId,
  TRAIL_SKINS,
  WEAPONS,
  WeaponId,
} from '@/game/data';
import {
  AccessorySkinId,
  AuraSkinId,
  DamageStyleId,
  DashStyleId,
  EXPEDITION_BUFFS,
  ExpeditionBuffId,
  getUpgradeCost,
  KillEffectId,
  MetaProgress,
  TrailSkinId,
} from '@/game/types';
import { GameIcon } from '../GameIcon';
import { ExpeditionBuffIcon, TrailGlyph } from '../UiGlyph';
import { CosmeticPreviewCanvas } from './CosmeticPreviewCanvas';

export type ShopSectionId = 'blessings' | 'unlocks' | 'expedition' | 'customization';
type CustomFilterId = 'all' | 'accessory' | 'aura' | 'trail' | 'dash' | 'kill' | 'damage';

interface ShopTabProps {
  meta: MetaProgress;
  selectedCharId?: string;
  initialSection?: ShopSectionId;
  onBuyUpgrade: (id: PermUpgradeId) => void;
  onRefundAll: () => void;
  onBuyCharacter: (id: string) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyAuraSkin?: (id: AuraSkinId) => void;
  onBuyTrailSkin?: (id: TrailSkinId) => void;
  onBuyDamageStyle?: (id: DamageStyleId) => void;
  onBuyDashStyle?: (id: DashStyleId) => void;
  onBuyKillEffect?: (id: KillEffectId) => void;
  onBuyAccessorySkin?: (id: AccessorySkinId) => void;
  onRandomizeCustomization?: () => void;
  onResetCustomization?: () => void;
  onBuyExpeditionBuff?: (id: ExpeditionBuffId) => void;
  onRefundExpeditionBuff?: (id: ExpeditionBuffId) => void;
}

export function ShopTab({
  meta,
  selectedCharId = 'alaric',
  initialSection = 'blessings',
  onBuyUpgrade,
  onRefundAll,
  onBuyCharacter,
  onBuyWeapon,
  onBuyAuraSkin,
  onBuyTrailSkin,
  onBuyDamageStyle,
  onBuyDashStyle,
  onBuyKillEffect,
  onBuyAccessorySkin,
  onRandomizeCustomization,
  onResetCustomization,
  onBuyExpeditionBuff,
  onRefundExpeditionBuff,
}: ShopTabProps) {
  const [shopSection, setShopSection] = useState<ShopSectionId>(initialSection);
  const [customFilter, setCustomFilter] = useState<CustomFilterId>('all');
  const [dashTrigger, setDashTrigger] = useState(0);
  const [killTrigger, setKillTrigger] = useState(0);
  const [damageTrigger, setDamageTrigger] = useState(0);
  const [hoverPreview, setHoverPreview] = useState<{
    auraSkin?: AuraSkinId;
    trailSkin?: TrailSkinId;
    dashStyle?: DashStyleId;
    killEffect?: KillEffectId;
    damageStyle?: DamageStyleId;
    accessorySkin?: AccessorySkinId;
    label?: string;
  } | null>(null);

  const equippedSkinId = meta.settings?.auraSkin ?? 'default';
  const equippedSkin = AURA_SKINS.find((s) => s.id === equippedSkinId) || AURA_SKINS[0];
  const equippedTrailId = meta.settings?.trailSkin ?? 'none';
  const equippedTrail = TRAIL_SKINS.find((t) => t.id === equippedTrailId) || TRAIL_SKINS[0];
  const equippedDmgId = meta.settings?.damageStyle ?? 'classic';
  const equippedDmg = DAMAGE_STYLES.find((d) => d.id === equippedDmgId) || DAMAGE_STYLES[0];
  const equippedDashId = meta.settings?.dashStyle ?? 'classic';
  const equippedDash = DASH_STYLES.find((d) => d.id === equippedDashId) || DASH_STYLES[0];
  const equippedKillId = meta.settings?.killEffect ?? 'classic';
  const equippedKill = KILL_EFFECTS.find((k) => k.id === equippedKillId) || KILL_EFFECTS[0];
  const equippedAccId = meta.settings?.accessorySkin ?? 'none';
  const equippedAcc = HERO_ACCESSORIES.find((a) => a.id === equippedAccId) || HERO_ACCESSORIES[0];
  const activeBuffs = meta.expeditionBuffs ?? [];

  const previewAuraId = hoverPreview?.auraSkin ?? equippedSkinId;
  const previewTrailId = hoverPreview?.trailSkin ?? equippedTrailId;
  const previewDashId = hoverPreview?.dashStyle ?? equippedDashId;
  const previewKillId = hoverPreview?.killEffect ?? equippedKillId;
  const previewDmgId = hoverPreview?.damageStyle ?? equippedDmgId;
  const previewAccId = hoverPreview?.accessorySkin ?? equippedAccId;
  const previewAura = AURA_SKINS.find((s) => s.id === previewAuraId) || equippedSkin;
  const previewDmg = DAMAGE_STYLES.find((d) => d.id === previewDmgId) || equippedDmg;

  const totalCosmetics =
    HERO_ACCESSORIES.length +
    AURA_SKINS.length +
    TRAIL_SKINS.length +
    DASH_STYLES.length +
    KILL_EFFECTS.length +
    DAMAGE_STYLES.length;
  const ownedCosmetics =
    (meta.unlockedAccessories ?? ['none']).length +
    (meta.unlockedAuras ?? ['default']).length +
    (meta.unlockedTrails ?? ['none']).length +
    (meta.unlockedDashStyles ?? ['classic']).length +
    (meta.unlockedKillEffects ?? ['classic']).length +
    (meta.unlockedDamageStyles ?? ['classic']).length;

  const isDefaultLook =
    equippedSkinId === 'default' &&
    equippedTrailId === 'none' &&
    equippedDmgId === 'classic' &&
    equippedDashId === 'classic' &&
    equippedKillId === 'classic' &&
    equippedAccId === 'none';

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
              <Sparkles size={13} /> Estilo ({ownedCosmetics}/{totalCosmetics})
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
          {shopSection === 'customization' && onRandomizeCustomization && (
            <button
              type="button"
              className="btn-refund"
              onClick={onRandomizeCustomization}
              title="Combina aleatoriamente seus cosméticos desbloqueados"
            >
              <Shuffle size={13} /> Aleatorizar
            </button>
          )}
          {shopSection === 'customization' && onResetCustomization && (
            <button
              type="button"
              className="btn-refund"
              onClick={onResetCustomization}
              disabled={isDefaultLook}
            >
              <RotateCcw size={13} /> Estilo Padrão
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
                  <span className="shop-lvl">
                    Nv {lvl}/{u.maxLevel}
                  </span>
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
                    onClick={() =>
                      owned ? onRefundExpeditionBuff?.(buff.id) : onBuyExpeditionBuff?.(buff.id)
                    }
                    title={
                      owned && onRefundExpeditionBuff
                        ? `Clique para reembolsar (+${buff.cost} ouro)`
                        : undefined
                    }
                  >
                    {owned ? (
                      <>
                        <Check size={12} />{' '}
                        {onRefundExpeditionBuff
                          ? `ATIVO · REEMBOLSAR (+${buff.cost})`
                          : 'ATIVO NA PRÓXIMA CAÇADA'}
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
          {/* LIVE INTERACTIVE COSMETIC STUDIO STAGE */}
          <div
            className="custom-preview-stage"
            style={
              {
                '--preview-aura': previewAura.color,
                '--preview-trail': equippedTrail.color,
                '--preview-dash': equippedDash.color,
              } as React.CSSProperties
            }
          >
            <CosmeticPreviewCanvas
              charId={selectedCharId}
              auraSkin={previewAuraId}
              trailSkin={previewTrailId}
              dashStyle={previewDashId}
              killEffect={previewKillId}
              damageStyle={previewDmgId}
              accessorySkin={previewAccId}
              dashTrigger={dashTrigger}
              killTrigger={killTrigger}
              damageTrigger={damageTrigger}
              previewLabel={hoverPreview?.label ?? null}
            />

            <div className="custom-preview-loadout">
              <div className="custom-preview-head-row">
                <span className="mm-section-label">Estúdio Ao Vivo (Passe o mouse nos cards para testar)</span>
                <div className="custom-demo-actions">
                  <button
                    type="button"
                    className="custom-demo-btn"
                    onClick={() => setDashTrigger((n) => n + 1)}
                  >
                    <Wind size={11} /> Testar Dash
                  </button>
                  <button
                    type="button"
                    className="custom-demo-btn"
                    onClick={() => setKillTrigger((n) => n + 1)}
                  >
                    <Skull size={11} /> Testar Abate
                  </button>
                  <button
                    type="button"
                    className="custom-demo-btn"
                    onClick={() => setDamageTrigger((n) => n + 1)}
                  >
                    <Zap size={11} /> Testar Dano
                  </button>
                </div>
              </div>
              <div className="custom-loadout-chips">
                <span className="custom-chip" style={{ borderColor: equippedAcc.color }}>
                  <Crown size={11} style={{ color: equippedAcc.color }} />
                  <small>Adorno:</small>
                  <strong style={{ color: equippedAcc.color }}>{equippedAcc.name}</strong>
                </span>
                <span className="custom-chip" style={{ borderColor: equippedSkin.color }}>
                  <Sparkles size={11} style={{ color: equippedSkin.color }} />
                  <small>Aura:</small>
                  <strong style={{ color: equippedSkin.color }}>{equippedSkin.name}</strong>
                </span>
                <span className="custom-chip" style={{ borderColor: equippedTrail.color }}>
                  <TrailGlyph size={11} color={equippedTrail.color} />
                  <small>Rastro:</small>
                  <strong style={{ color: equippedTrail.color }}>{equippedTrail.name}</strong>
                </span>
                <span className="custom-chip" style={{ borderColor: equippedDash.color }}>
                  <Wind size={11} style={{ color: equippedDash.color }} />
                  <small>Dash:</small>
                  <strong style={{ color: equippedDash.color }}>{equippedDash.name}</strong>
                </span>
                <span className="custom-chip" style={{ borderColor: equippedKill.color }}>
                  <Skull size={11} style={{ color: equippedKill.color }} />
                  <small>Abate:</small>
                  <strong style={{ color: equippedKill.color }}>{equippedKill.name}</strong>
                </span>
              </div>
              <div className="custom-dmg-sample">
                <span>Números ({previewDmg.name}):</span>
                <strong style={{ color: previewDmg.normalColor }}>124</strong>
                <strong style={{ color: previewDmg.heavyColor }}>380</strong>
                <strong style={{ color: previewDmg.critColor, fontSize: 15 }}>940!</strong>
              </div>
            </div>
          </div>

          {/* CATEGORY FILTER BAR */}
          <div className="mm-filter-bar custom-filter-bar" role="tablist" aria-label="Filtrar personalizações">
            {(
              [
                { id: 'all', label: `Todas (${totalCosmetics})` },
                { id: 'accessory', label: `Adornos (${HERO_ACCESSORIES.length})` },
                { id: 'aura', label: `Auras (${AURA_SKINS.length})` },
                { id: 'trail', label: `Rastros (${TRAIL_SKINS.length})` },
                { id: 'dash', label: `Dash (${DASH_STYLES.length})` },
                { id: 'kill', label: `Abates (${KILL_EFFECTS.length})` },
                { id: 'damage', label: `Dano (${DAMAGE_STYLES.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={customFilter === f.id}
                className={`mm-filter-pill ${customFilter === f.id ? 'active' : ''}`}
                onClick={() => setCustomFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {(customFilter === 'all' || customFilter === 'accessory') && (
            <>
              <div className="nf-shop-section-title">Adornos & Coroas do Herói ({HERO_ACCESSORIES.length})</div>
              <div className="shop-grid">
                {HERO_ACCESSORIES.map((acc) => {
                  const unlocked = (meta.unlockedAccessories ?? ['none']).includes(acc.id);
                  const equipped = equippedAccId === acc.id;
                  const canBuy = !unlocked && meta.totalGold >= acc.cost;
                  return (
                    <div
                      key={acc.id}
                      className={`shop-card ${equipped ? 'maxed' : ''}`}
                      onMouseEnter={() => setHoverPreview({ accessorySkin: acc.id, label: acc.name })}
                      onMouseLeave={() => setHoverPreview(null)}
                    >
                      <div className="shop-card-top">
                        <div className="mm-shop-icon-box" style={{ borderColor: acc.color, color: acc.color }}>
                          <Crown size={18} />
                        </div>
                        <span className="mm-role-tag">
                          {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${acc.cost} ouro`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: acc.color }}>
                        {acc.name}
                      </div>
                      <div className="shop-desc">{acc.description}</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                        disabled={equipped || (!unlocked && !canBuy)}
                        onClick={() => onBuyAccessorySkin?.(acc.id)}
                      >
                        {equipped ? (
                          <>
                            <Check size={12} /> EQUIPADO
                          </>
                        ) : unlocked ? (
                          'EQUIPAR'
                        ) : (
                          <>
                            DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {acc.cost}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {(customFilter === 'all' || customFilter === 'aura') && (
            <>
              <div className="nf-shop-section-title">Auras & Sigilos ({AURA_SKINS.length})</div>
              <div className="shop-grid">
                {AURA_SKINS.map((skin) => {
                  const unlocked = (meta.unlockedAuras ?? ['default']).includes(skin.id);
                  const equipped = equippedSkinId === skin.id;
                  const canBuy = !unlocked && meta.totalGold >= skin.cost;
                  return (
                    <div
                      key={skin.id}
                      className={`shop-card ${equipped ? 'maxed' : ''}`}
                      onMouseEnter={() => setHoverPreview({ auraSkin: skin.id, label: skin.name })}
                      onMouseLeave={() => setHoverPreview(null)}
                    >
                      <div className="shop-card-top">
                        <div className="mm-shop-icon-box" style={{ borderColor: skin.color, color: skin.color }}>
                          <Sparkles size={18} />
                        </div>
                        <span className="mm-role-tag">
                          {equipped ? 'Equipada' : unlocked ? 'Desbloqueada' : `${skin.cost} ouro`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: skin.color }}>
                        {skin.name}
                      </div>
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
            </>
          )}

          {(customFilter === 'all' || customFilter === 'trail') && (
            <>
              <div className="nf-shop-section-title">Rastros de Passos ({TRAIL_SKINS.length})</div>
              <div className="shop-grid">
                {TRAIL_SKINS.map((trail) => {
                  const unlocked = (meta.unlockedTrails ?? ['none']).includes(trail.id);
                  const equipped = equippedTrailId === trail.id;
                  const canBuy = !unlocked && meta.totalGold >= trail.cost;
                  return (
                    <div
                      key={trail.id}
                      className={`shop-card ${equipped ? 'maxed' : ''}`}
                      onMouseEnter={() => setHoverPreview({ trailSkin: trail.id, label: trail.name })}
                      onMouseLeave={() => setHoverPreview(null)}
                    >
                      <div className="shop-card-top">
                        <div className="mm-shop-icon-box" style={{ borderColor: trail.color }}>
                          <TrailGlyph size={18} color={trail.color} />
                        </div>
                        <span className="mm-role-tag">
                          {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${trail.cost} ouro`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: trail.color }}>
                        {trail.name}
                      </div>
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
            </>
          )}

          {(customFilter === 'all' || customFilter === 'dash') && (
            <>
              <div className="nf-shop-section-title">Efeitos de Dash ({DASH_STYLES.length})</div>
              <div className="shop-grid">
                {DASH_STYLES.map((dash) => {
                  const unlocked = (meta.unlockedDashStyles ?? ['classic']).includes(dash.id);
                  const equipped = equippedDashId === dash.id;
                  const canBuy = !unlocked && meta.totalGold >= dash.cost;
                  return (
                    <div
                      key={dash.id}
                      className={`shop-card ${equipped ? 'maxed' : ''}`}
                      onMouseEnter={() => {
                        setHoverPreview({ dashStyle: dash.id, label: dash.name });
                        setDashTrigger((n) => n + 1);
                      }}
                      onMouseLeave={() => setHoverPreview(null)}
                    >
                      <div className="shop-card-top">
                        <div className="mm-shop-icon-box" style={{ borderColor: dash.color, color: dash.color }}>
                          <Wind size={18} />
                        </div>
                        <span className="mm-role-tag">
                          {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${dash.cost} ouro`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: dash.color }}>
                        {dash.name}
                      </div>
                      <div className="shop-desc">{dash.description}</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                        disabled={equipped || (!unlocked && !canBuy)}
                        onClick={() => onBuyDashStyle?.(dash.id)}
                      >
                        {equipped ? (
                          <>
                            <Check size={12} /> EQUIPADO
                          </>
                        ) : unlocked ? (
                          'EQUIPAR'
                        ) : (
                          <>
                            DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {dash.cost}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {(customFilter === 'all' || customFilter === 'kill') && (
            <>
              <div className="nf-shop-section-title">Efeitos de Abate ({KILL_EFFECTS.length})</div>
              <div className="shop-grid">
                {KILL_EFFECTS.map((fx) => {
                  const unlocked = (meta.unlockedKillEffects ?? ['classic']).includes(fx.id);
                  const equipped = equippedKillId === fx.id;
                  const canBuy = !unlocked && meta.totalGold >= fx.cost;
                  return (
                    <div
                      key={fx.id}
                      className={`shop-card ${equipped ? 'maxed' : ''}`}
                      onMouseEnter={() => {
                        setHoverPreview({ killEffect: fx.id, label: fx.name });
                        setKillTrigger((n) => n + 1);
                      }}
                      onMouseLeave={() => setHoverPreview(null)}
                    >
                      <div className="shop-card-top">
                        <div className="mm-shop-icon-box" style={{ borderColor: fx.color, color: fx.color }}>
                          <Skull size={18} />
                        </div>
                        <span className="mm-role-tag">
                          {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${fx.cost} ouro`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: fx.color }}>
                        {fx.name}
                      </div>
                      <div className="shop-desc">{fx.description}</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy || (unlocked && !equipped) ? 'can-buy' : ''}`}
                        disabled={equipped || (!unlocked && !canBuy)}
                        onClick={() => onBuyKillEffect?.(fx.id)}
                      >
                        {equipped ? (
                          <>
                            <Check size={12} /> EQUIPADO
                          </>
                        ) : unlocked ? (
                          'EQUIPAR'
                        ) : (
                          <>
                            DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {fx.cost}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {(customFilter === 'all' || customFilter === 'damage') && (
            <>
              <div className="nf-shop-section-title">Estilos de Números de Dano ({DAMAGE_STYLES.length})</div>
              <div className="shop-grid">
                {DAMAGE_STYLES.map((style) => {
                  const unlocked = (meta.unlockedDamageStyles ?? ['classic']).includes(style.id);
                  const equipped = equippedDmgId === style.id;
                  const canBuy = !unlocked && meta.totalGold >= style.cost;
                  return (
                    <div
                      key={style.id}
                      className={`shop-card ${equipped ? 'maxed' : ''}`}
                      onMouseEnter={() => {
                        setHoverPreview({ damageStyle: style.id, label: style.name });
                        setDamageTrigger((n) => n + 1);
                      }}
                      onMouseLeave={() => setHoverPreview(null)}
                    >
                      <div className="shop-card-top">
                        <div
                          className="mm-shop-icon-box"
                          style={{
                            borderColor: style.critColor,
                            fontFamily: 'var(--font-mono)',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <span style={{ color: style.critColor }}>999!</span>
                        </div>
                        <span className="mm-role-tag">
                          {equipped ? 'Equipado' : unlocked ? 'Desbloqueado' : `${style.cost} ouro`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: style.heavyColor }}>
                        {style.name}
                      </div>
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
        </>
      )}
    </div>
  );
}
