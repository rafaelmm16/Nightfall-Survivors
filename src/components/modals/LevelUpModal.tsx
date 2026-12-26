'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Ban, ChevronDown, ChevronRight, ChevronUp, Dices, FlaskConical, Heart, PlayCircle, Sparkles } from 'lucide-react';
import { getWeaponStats, PASSIVES, PassiveId, WEAPONS, WeaponId, WeaponStats } from '@/game/data';
import { AutoPickMode, HudSnapshot, UpgradeChoice } from '@/game/types';
import { SECRET_FUSION_RECIPES } from '@/game/upgradePool';
import { GameIcon } from '../GameIcon';

interface StatPill {
  label: string;
  value: string;
  highlight?: 'up' | 'gold' | 'neutral';
}

function fmtSec(v: number): string {
  return `${Number(v.toFixed(2))}s`;
}

function computeWeaponStatPills(
  weaponId: WeaponId,
  choice: UpgradeChoice,
  alreadyEvolved: boolean,
): StatPill[] {
  const pills: StatPill[] = [];
  const nextEvolved = Boolean(choice.isEvolution || alreadyEvolved);
  const nextStats: WeaponStats = getWeaponStats(weaponId, choice.nextLevel, nextEvolved);

  // New weapon or Secret Fusion: show signature base stats
  if (choice.isNew || choice.fusionConsume) {
    pills.push({
      label: 'Dano',
      value: String(Math.round(nextStats.damage)),
      highlight: choice.fusionConsume ? 'gold' : 'neutral',
    });
    if (nextStats.cooldown !== undefined) {
      pills.push({ label: 'Recarga', value: fmtSec(nextStats.cooldown), highlight: 'neutral' });
    } else if (nextStats.interval !== undefined) {
      pills.push({ label: 'Pulso', value: fmtSec(nextStats.interval), highlight: 'neutral' });
    }
    if (nextStats.count !== undefined && nextStats.count > 1) {
      pills.push({ label: 'Qtd', value: `×${nextStats.count}`, highlight: choice.fusionConsume ? 'gold' : 'up' });
    } else if (nextStats.aoeRadius !== undefined) {
      pills.push({ label: 'Área', value: `${Math.round(nextStats.aoeRadius)}px`, highlight: 'neutral' });
    } else if (nextStats.pierce !== undefined && nextStats.pierce > 1) {
      pills.push({
        label: 'Perf.',
        value: nextStats.pierce >= 99 ? '∞' : String(nextStats.pierce),
        highlight: 'neutral',
      });
    } else if (nextStats.radius !== undefined) {
      pills.push({ label: 'Raio', value: `${Math.round(nextStats.radius)}px`, highlight: 'neutral' });
    }
    return pills.slice(0, 3);
  }

  // Upgrade, Evolution, or Evolved Mastery: show concrete prev → next deltas
  const prevLevel = choice.isEvolution ? choice.nextLevel : Math.max(1, choice.nextLevel - 1);
  const prevEvolved = choice.isEvolution ? false : alreadyEvolved;
  const prevStats: WeaponStats = getWeaponStats(weaponId, prevLevel, prevEvolved);

  if (Math.round(nextStats.damage) !== Math.round(prevStats.damage)) {
    pills.push({
      label: 'Dano',
      value: `${Math.round(prevStats.damage)} → ${Math.round(nextStats.damage)}`,
      highlight: choice.isEvolution ? 'gold' : 'up',
    });
  }
  if (
    nextStats.count !== undefined &&
    prevStats.count !== undefined &&
    nextStats.count !== prevStats.count
  ) {
    pills.push({
      label: 'Qtd',
      value: `${prevStats.count} → ${nextStats.count}`,
      highlight: choice.isEvolution ? 'gold' : 'up',
    });
  }
  if (
    nextStats.cooldown !== undefined &&
    prevStats.cooldown !== undefined &&
    Math.abs(nextStats.cooldown - prevStats.cooldown) >= 0.015
  ) {
    pills.push({
      label: 'Recarga',
      value: `${fmtSec(prevStats.cooldown)} → ${fmtSec(nextStats.cooldown)}`,
      highlight: choice.isEvolution ? 'gold' : 'up',
    });
  } else if (
    nextStats.interval !== undefined &&
    prevStats.interval !== undefined &&
    Math.abs(nextStats.interval - prevStats.interval) >= 0.015
  ) {
    pills.push({
      label: 'Pulso',
      value: `${fmtSec(prevStats.interval)} → ${fmtSec(nextStats.interval)}`,
      highlight: choice.isEvolution ? 'gold' : 'up',
    });
  }
  if (nextStats.bothSides && !prevStats.bothSides) {
    pills.push({ label: 'Arco', value: 'Frente + Trás', highlight: 'gold' });
  }
  if (
    nextStats.pierce !== undefined &&
    prevStats.pierce !== undefined &&
    nextStats.pierce !== prevStats.pierce
  ) {
    pills.push({
      label: 'Perf.',
      value: `${prevStats.pierce} → ${nextStats.pierce >= 99 ? '∞' : nextStats.pierce}`,
      highlight: 'up',
    });
  }
  if (
    nextStats.aoeRadius !== undefined &&
    prevStats.aoeRadius !== undefined &&
    Math.round(nextStats.aoeRadius) !== Math.round(prevStats.aoeRadius)
  ) {
    pills.push({
      label: 'Área',
      value: `${Math.round(prevStats.aoeRadius)} → ${Math.round(nextStats.aoeRadius)}`,
      highlight: 'up',
    });
  }
  if (
    nextStats.range !== undefined &&
    prevStats.range !== undefined &&
    Math.round(nextStats.range) !== Math.round(prevStats.range)
  ) {
    pills.push({
      label: 'Alcance',
      value: `${Math.round(prevStats.range)} → ${Math.round(nextStats.range)}`,
      highlight: 'up',
    });
  }
  if (
    nextStats.radius !== undefined &&
    prevStats.radius !== undefined &&
    Math.round(nextStats.radius) !== Math.round(prevStats.radius)
  ) {
    pills.push({
      label: 'Raio',
      value: `${Math.round(prevStats.radius)} → ${Math.round(nextStats.radius)}`,
      highlight: 'up',
    });
  }

  return pills.slice(0, 3);
}

export function LevelUpModal({
  choices,
  hud,
  rerollsLeft = 0,
  paidRerollCost = 30,
  adRerollsLeft = 0,
  adBusy = false,
  banishesLeft = 0,
  autoPickMode = 'off',
  onSelect,
  onReroll,
  onAdReroll,
  onBanish,
  onBuyPotion,
  onSetAutoPickMode,
}: {
  choices: UpgradeChoice[];
  hud?: HudSnapshot;
  rerollsLeft?: number;
  paidRerollCost?: number;
  adRerollsLeft?: number;
  adBusy?: boolean;
  banishesLeft?: number;
  autoPickMode?: AutoPickMode;
  onSelect: (index: number) => void;
  onReroll?: () => void;
  onAdReroll?: () => void;
  onBanish?: (index: number) => void;
  onBuyPotion?: () => void;
  onSetAutoPickMode?: (mode: AutoPickMode) => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [showMobileLoadout, setShowMobileLoadout] = useState(false);
  const mountTimeRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : 0);

  useEffect(() => {
    mountTimeRef.current = typeof performance !== 'undefined' ? performance.now() : 0;
  }, [choices]);

  const handleCardSelect = (index: number) => {
    // Brief 240ms accidental-tap guard so an active movement thumb never picks a card by mistake
    const now = typeof performance !== 'undefined' ? performance.now() : 9999;
    if (now - mountTimeRef.current < 240) return;
    onSelect(index);
  };

  const ownedWeapons = hud?.weapons ?? [];
  const ownedPassives = hud?.passives ?? [];
  const allSlotsFilled = ownedWeapons.length >= 6 && ownedPassives.length >= 6;
  const inRunGold = hud?.gold ?? 0;
  const canPaidReroll = rerollsLeft <= 0 && inRunGold >= paidRerollCost;
  const potionCost = 25;
  const hpPct = hud && hud.maxHp > 0 ? Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100)) : 100;
  const lowHp = hpPct <= 50;
  const canBuyPotion =
    Boolean(onBuyPotion) &&
    Boolean(hud) &&
    inRunGold >= potionCost &&
    (hud?.hp ?? 0) < (hud?.maxHp ?? 0) &&
    !(hud?.curses ?? []).includes('no_heal');

  const hasFusionChoice = choices.some((c) => Boolean(c.fusionConsume));
  const hasEvoChoice = choices.some((c) => Boolean(c.isEvolution && !c.fusionConsume));

  // Cross-highlight arsenal slots related to the currently hovered or focused card
  const activeIdx = hoveredIdx ?? focusedIdx;
  const highlightedSlots = useMemo(() => {
    const weaponIds = new Set<WeaponId>();
    const fusionIds = new Set<WeaponId>();
    const passiveIds = new Set<PassiveId>();
    if (activeIdx === null || !choices[activeIdx]) {
      return { weaponIds, fusionIds, passiveIds };
    }
    const c = choices[activeIdx];
    if (c.kind === 'weapon') {
      const wId = c.id as WeaponId;
      weaponIds.add(wId);
      if (c.fusionConsume) {
        for (const ing of c.fusionConsume) fusionIds.add(ing);
      } else {
        const wDef = WEAPONS[wId];
        if (wDef) {
          passiveIds.add(wDef.evolution.passive);
          const recipe = SECRET_FUSION_RECIPES.find((r) => r.ingredients.includes(wId));
          if (recipe) {
            const partner = recipe.ingredients[0] === wId ? recipe.ingredients[1] : recipe.ingredients[0];
            fusionIds.add(partner);
          }
        }
      }
    } else {
      const pId = c.id as PassiveId;
      passiveIds.add(pId);
      for (const w of Object.values(WEAPONS)) {
        if (!w.fusionOnly && w.evolution.passive === pId) {
          weaponIds.add(w.id);
        }
      }
    }
    return { weaponIds, fusionIds, passiveIds };
  }, [activeIdx, choices]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'r' && onReroll && (rerollsLeft > 0 || canPaidReroll)) {
        e.preventDefault();
        onReroll();
      } else if (k === 'h' && onBuyPotion && canBuyPotion) {
        e.preventDefault();
        onBuyPotion();
      } else if (k === 'a' && choices.length > 0) {
        e.preventDefault();
        onSelect(Math.floor(Math.random() * choices.length));
      } else if (e.key === 'ArrowRight' && choices.length > 0) {
        e.preventDefault();
        setFocusedIdx((prev) => (prev === null ? 0 : (prev + 1) % choices.length));
      } else if (e.key === 'ArrowLeft' && choices.length > 0) {
        e.preventDefault();
        setFocusedIdx((prev) => (prev === null ? choices.length - 1 : (prev - 1 + choices.length) % choices.length));
      } else if (e.key === 'Enter' && focusedIdx !== null && choices[focusedIdx]) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'BUTTON') {
          e.preventDefault();
          onSelect(focusedIdx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canBuyPotion, canPaidReroll, choices, focusedIdx, onBuyPotion, onReroll, onSelect, rerollsLeft]);

  return (
    <div className="overlay levelup-overlay">
      <div className={`panel levelup-panel ${hasFusionChoice ? 'has-fusion' : hasEvoChoice ? 'has-evo' : ''}`}>
        <div className="levelup-header">
          <div className="levelup-badge-row">
            <span className="levelup-ornament" aria-hidden="true" />
            <span className="levelup-tag">
              SUBIU DE NÍVEL
              {hud && (
                <>
                  <span className="levelup-tag-sep">·</span>
                  <span className="levelup-tag-lvl">NV {hud.level}</span>
                  <span className="levelup-tag-sep">·</span>
                  <GameIcon kind="pickup" id="gold" size={12} />
                  <span>{inRunGold}</span>
                </>
              )}
            </span>
            <span className="levelup-ornament" aria-hidden="true" />
          </div>
          <h2>Escolha sua Dádiva</h2>
          <p className={`levelup-subtitle ${hasFusionChoice ? 'is-fusion' : hasEvoChoice ? 'is-evo' : ''}`}>
            {hasFusionChoice
              ? 'Uma Fusão Secreta Mítica foi despertada no seu arsenal!'
              : hasEvoChoice
                ? 'Uma Evolução Suprema está pronta para ser forjada!'
                : 'Selecione uma bênção para fortalecer o caçador na noite'}
          </p>
        </div>

        {hud && (
          <div className="levelup-mobile-summary">
            <div className={`levelup-mobile-hp ${lowHp ? 'low-hp' : ''}`}>
              <Heart size={11} />
              <span>
                {Math.ceil(hud.hp)}/{Math.ceil(hud.maxHp)}
                {hud.shield && hud.shield > 0 ? ` +${Math.ceil(hud.shield)}` : ''}
              </span>
              <span className="levelup-mobile-hp-bar">
                <i style={{ width: `${hpPct}%` }} />
              </span>
            </div>
            <button
              type="button"
              className="levelup-arsenal-toggle"
              onClick={() => setShowMobileLoadout((v) => !v)}
              aria-expanded={showMobileLoadout}
            >
              <span>
                Armas {ownedWeapons.length}/6 · Rel. {ownedPassives.length}/6
              </span>
              {showMobileLoadout ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        )}

        {hud && (
          <div
            className={`levelup-loadout-strip ${showMobileLoadout ? 'mobile-open' : ''}`}
            aria-label="Arsenal atual"
          >
            <div className={`levelup-vitals-box ${lowHp ? 'low-hp' : ''}`}>
              <div className="levelup-vitals-top">
                <span className="levelup-vitals-label">
                  <Heart size={12} /> HP
                </span>
                <strong className="levelup-vitals-val">
                  {Math.ceil(hud.hp)}/{Math.ceil(hud.maxHp)}
                  {hud.shield && hud.shield > 0 ? <em className="levelup-shield-val"> +{Math.ceil(hud.shield)}</em> : null}
                </strong>
              </div>
              <div className="levelup-hp-track">
                <div className="levelup-hp-fill" style={{ width: `${hpPct}%` }} />
              </div>
            </div>

            <div className="levelup-slots-group">
              <span className="levelup-slots-label">Armas {ownedWeapons.length}/6</span>
              <div className="levelup-slots-row">
                {Array.from({ length: 6 }).map((_, slotIdx) => {
                  const w = ownedWeapons[slotIdx];
                  if (!w) {
                    return <span key={`w-empty-${slotIdx}`} className="levelup-slot empty" />;
                  }
                  const isSynergy = highlightedSlots.weaponIds.has(w.id);
                  const isFusion = highlightedSlots.fusionIds.has(w.id);
                  return (
                    <span
                      key={w.id}
                      className={`levelup-slot filled ${w.evolved ? 'evolved' : ''} ${isSynergy ? 'hl-gold' : ''} ${isFusion ? 'hl-fusion' : ''}`}
                      title={`${w.evolved ? WEAPONS[w.id].evolution.name : WEAPONS[w.id].name} (Nv ${w.level})`}
                    >
                      <GameIcon kind="weapon" id={w.id} evolved={w.evolved} size={20} />
                      <em className="levelup-slot-lvl">{w.evolved ? '★' : w.level}</em>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="levelup-slots-group">
              <span className="levelup-slots-label">Relíquias {ownedPassives.length}/6</span>
              <div className="levelup-slots-row">
                {Array.from({ length: 6 }).map((_, slotIdx) => {
                  const p = ownedPassives[slotIdx];
                  if (!p) {
                    return <span key={`p-empty-${slotIdx}`} className="levelup-slot empty" />;
                  }
                  const isSynergy = highlightedSlots.passiveIds.has(p.id);
                  return (
                    <span
                      key={p.id}
                      className={`levelup-slot filled passive ${isSynergy ? 'hl-gold' : ''}`}
                      title={`${PASSIVES[p.id].name} (Nv ${p.level})`}
                    >
                      <GameIcon kind="passive" id={p.id} size={18} />
                      <em className="levelup-slot-lvl">{p.level}</em>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="upgrade-grid">
          {choices.map((choice, idx) => {
            const isWeapon = choice.kind === 'weapon';
            const weaponDef = isWeapon ? WEAPONS[choice.id as WeaponId] : null;
            const passiveDef = !isWeapon ? PASSIVES[choice.id as PassiveId] : null;
            const maxLevel = weaponDef ? weaponDef.maxLevel : passiveDef ? passiveDef.maxLevel : 8;

            const ownedWeapon = isWeapon ? ownedWeapons.find((ow) => ow.id === choice.id) : null;
            const isFusion = Boolean(choice.fusionConsume);
            const isEvolvedMastery = Boolean(!choice.isEvolution && ownedWeapon?.evolved);

            const badgeClass = isFusion
              ? 'badge-fusion'
              : choice.isEvolution || isEvolvedMastery
                ? 'badge-evo'
                : choice.isNew
                  ? 'badge-new'
                  : choice.kind === 'passive'
                    ? 'badge-passive'
                    : 'badge-lvl';

            const badgeText = isFusion
              ? 'FUSÃO MÍTICA'
              : choice.isEvolution
                ? 'EVOLUÇÃO'
                : isEvolvedMastery
                  ? `MAESTRIA ★+${choice.nextLevel - maxLevel}`
                  : choice.isNew
                    ? 'NOVO · NV 1'
                    : `NV ${choice.nextLevel - 1} → ${choice.nextLevel}`;

            const statPills: StatPill[] =
              isWeapon && weaponDef
                ? computeWeaponStatPills(weaponDef.id, choice, Boolean(ownedWeapon?.evolved))
                : [];

            // Synergy & recipe UI blocks
            let synergyNode: React.ReactNode = null;
            let fusionNode: React.ReactNode = null;

            if (isFusion && choice.fusionConsume && weaponDef) {
              synergyNode = (
                <div className="upgrade-synergy fusion ready">
                  <div className="upgrade-fusion-recipe">
                    {choice.fusionConsume.map((ingId, i) => (
                      <React.Fragment key={ingId}>
                        <span className="upgrade-mini-icon">
                          <GameIcon kind="weapon" id={ingId} evolved size={15} />
                        </span>
                        {i === 0 && <span className="upgrade-recipe-op">+</span>}
                      </React.Fragment>
                    ))}
                    <span className="upgrade-recipe-op">→</span>
                    <span className="upgrade-mini-icon result">
                      <GameIcon kind="weapon" id={weaponDef.id} evolved size={16} />
                    </span>
                  </div>
                  <span>Libera 1 slot de arma</span>
                </div>
              );
            } else if ((choice.isEvolution || isEvolvedMastery) && weaponDef) {
              synergyNode = (
                <div className="upgrade-synergy ready">
                  <GameIcon kind="passive" id={weaponDef.evolution.passive} size={15} />
                  <span>
                    {isEvolvedMastery
                      ? `Maestria Suprema · ${weaponDef.evolution.name}`
                      : `Evolução de ${weaponDef.name}`}
                  </span>
                </div>
              );
            } else if (isWeapon && weaponDef) {
              const reqPassiveId = weaponDef.evolution.passive;
              const reqPassive = PASSIVES[reqPassiveId];
              const hasReqPassive = ownedPassives.some((p) => p.id === reqPassiveId);
              synergyNode = (
                <div className={`upgrade-synergy ${hasReqPassive ? 'ready' : ''}`}>
                  <span className="upgrade-mini-icon">
                    <GameIcon kind="passive" id={reqPassiveId} size={15} />
                  </span>
                  <span className="upgrade-synergy-text">
                    Evo: <strong>{weaponDef.evolution.name}</strong>
                    <small>
                      {reqPassive.name}
                      {hasReqPassive ? ' ✓' : ''}
                    </small>
                  </span>
                </div>
              );

              const recipe = SECRET_FUSION_RECIPES.find((r) => r.ingredients.includes(weaponDef.id));
              if (recipe) {
                const partnerId =
                  recipe.ingredients[0] === weaponDef.id ? recipe.ingredients[1] : recipe.ingredients[0];
                const partnerDef = WEAPONS[partnerId];
                const fusionDef = WEAPONS[recipe.id];
                const ownedPartner = ownedWeapons.find((ow) => ow.id === partnerId);
                fusionNode = (
                  <div className={`upgrade-synergy fusion ${ownedPartner ? 'ready' : ''}`}>
                    <span className="upgrade-mini-icon">
                      <GameIcon kind="weapon" id={recipe.id} evolved size={15} />
                    </span>
                    <span className="upgrade-synergy-text">
                      Fusão: <strong>{fusionDef.name}</strong>
                      <small>
                        + {partnerDef.name}
                        {ownedPartner ? (ownedPartner.evolved ? ' ★' : ' ✓') : ''}
                      </small>
                    </span>
                  </div>
                );
              }
            } else if (!isWeapon && passiveDef) {
              const matchingWeapons = Object.values(WEAPONS).filter(
                (w) => !w.fusionOnly && w.evolution.passive === passiveDef.id,
              );
              const ownedMatches = matchingWeapons.filter((w) => ownedWeapons.some((ow) => ow.id === w.id));
              if (matchingWeapons.length > 0) {
                const orderedMatches = [
                  ...ownedMatches,
                  ...matchingWeapons.filter((w) => !ownedMatches.some((om) => om.id === w.id)),
                ].slice(0, 3);
                synergyNode = (
                  <div className={`upgrade-synergy passive-syn ${ownedMatches.length > 0 ? 'ready' : ''}`}>
                    <div className="upgrade-syn-icons">
                      {orderedMatches.map((mw) => {
                        const isOwned = ownedMatches.some((om) => om.id === mw.id);
                        return (
                          <span
                            key={mw.id}
                            className={`upgrade-mini-icon ${isOwned ? 'owned' : ''}`}
                            title={mw.name}
                          >
                            <GameIcon kind="weapon" id={mw.id} size={15} />
                          </span>
                        );
                      })}
                    </div>
                    <span className="upgrade-synergy-text">
                      {ownedMatches.length > 0 ? 'Sinergia ativa!' : 'Evolui:'}
                      <small>
                        {ownedMatches.length > 0
                          ? ownedMatches.map((w) => w.name).join(' · ')
                          : matchingWeapons.slice(0, 2).map((w) => w.name).join(' · ')}
                      </small>
                    </span>
                  </div>
                );
              }
            }

            const cardVariant = isFusion
              ? 'fusion'
              : choice.isEvolution
                ? 'evolution'
                : isEvolvedMastery
                  ? 'mastery'
                  : choice.isNew
                    ? 'is-new'
                    : isWeapon
                      ? 'kind-weapon'
                      : 'kind-passive';

            const displayPips = Math.min(maxLevel, 8);
            const isFocused = focusedIdx === idx;

            return (
              <motion.button
                key={`${choice.kind}-${choice.id}`}
                type="button"
                className={`upgrade-card ${cardVariant} ${isFocused ? 'is-focused' : ''}`}
                style={{ '--card-idx': idx } as React.CSSProperties}
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -5, scale: 1.024 }}
                whileTap={{ y: 1, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28, delay: idx * 0.055 }}
                onClick={() => handleCardSelect(idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                onFocus={() => setFocusedIdx(idx)}
                onBlur={() => setFocusedIdx((prev) => (prev === idx ? null : prev))}
              >
                {(isFusion || choice.isEvolution) && <span className="upgrade-card-sheen" aria-hidden="true" />}

                <div className="upgrade-card-top">
                  <div className="upgrade-icon-medallion">
                    <span className="upgrade-medallion-halo" aria-hidden="true" />
                    <GameIcon
                      kind={choice.kind === 'passive' ? 'passive' : 'weapon'}
                      id={choice.id}
                      evolved={Boolean(choice.isEvolution || isEvolvedMastery || isFusion)}
                      size={36}
                    />
                  </div>
                  <div className="upgrade-mobile-title-block">
                    <div className="upgrade-title">{choice.name}</div>
                    <div className="upgrade-pips" aria-label={`Nível ${choice.nextLevel} de ${maxLevel}`}>
                      {isFusion ? (
                        <span className="upgrade-evo-stars fusion">✦ FUSÃO SUPREMA ✦</span>
                      ) : choice.isEvolution ? (
                        <span className="upgrade-evo-stars">★ EVOLUÇÃO ★</span>
                      ) : (
                        Array.from({ length: displayPips }).map((_, pipIdx) => {
                          const lvlNum = pipIdx + 1;
                          const stateClass =
                            lvlNum < choice.nextLevel
                              ? 'filled'
                              : lvlNum === choice.nextLevel
                                ? 'next'
                                : '';
                          return <span key={pipIdx} className={`upgrade-pip ${stateClass}`} />;
                        })
                      )}
                    </div>
                  </div>
                  <div className="upgrade-meta-col">
                    <span className="upgrade-kind-label">
                      {isFusion
                        ? 'Fusão Secreta'
                        : choice.isEvolution
                          ? 'Evolução Suprema'
                          : isEvolvedMastery
                            ? 'Maestria ★'
                            : choice.isNew
                              ? choice.kind === 'weapon'
                                ? 'Nova Arma'
                                : 'Nova Relíquia'
                              : choice.kind === 'weapon'
                                ? 'Arma'
                                : 'Relíquia'}
                    </span>
                    <span className={`upgrade-badge ${badgeClass}`}>{badgeText}</span>
                  </div>
                </div>

                <div className="upgrade-title-row">
                  <div className="upgrade-title">{choice.name}</div>
                  <div className="upgrade-pips" aria-label={`Nível ${choice.nextLevel} de ${maxLevel}`}>
                    {isFusion ? (
                      <span className="upgrade-evo-stars fusion">✦ RELÍQUIA DE FUSÃO SUPREMA ✦</span>
                    ) : choice.isEvolution ? (
                      <span className="upgrade-evo-stars">★ FORMA EVOLUÍDA DESBLOQUEADA ★</span>
                    ) : (
                      Array.from({ length: displayPips }).map((_, pipIdx) => {
                        const lvlNum = pipIdx + 1;
                        const stateClass =
                          lvlNum < choice.nextLevel
                            ? 'filled'
                            : lvlNum === choice.nextLevel
                              ? 'next'
                              : '';
                        return <span key={pipIdx} className={`upgrade-pip ${stateClass}`} />;
                      })
                    )}
                  </div>
                </div>

                {statPills.length > 0 && (
                  <div className="upgrade-stats-row">
                    {statPills.map((sp) => (
                      <span key={sp.label} className={`upgrade-stat-pill ${sp.highlight ?? 'neutral'}`}>
                        <em>{sp.label}</em>
                        <strong>{sp.value}</strong>
                      </span>
                    ))}
                  </div>
                )}

                <div className="upgrade-desc-box">
                  <p className="upgrade-desc">{choice.desc}</p>
                </div>

                <div className="upgrade-synergies-stack">
                  {synergyNode}
                  {fusionNode}
                </div>

                <div className="upgrade-card-footer">
                  <span className="upgrade-select-cta">
                    <span>{isFusion ? 'Forjar Fusão' : choice.isEvolution ? 'Evoluir' : 'Escolher'}</span>
                    <ChevronRight size={13} />
                  </span>
                  <div className="upgrade-footer-right">
                    {banishesLeft > 0 && onBanish && (
                      <span
                        role="button"
                        tabIndex={0}
                        title={`Banir este item desta partida (${banishesLeft} restantes)`}
                        className="upgrade-banish-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBanish(idx);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            onBanish(idx);
                          }
                        }}
                      >
                        <Ban size={11} /> Banir ({banishesLeft})
                      </span>
                    )}
                    <span className="upgrade-key-hint">[{idx + 1}]</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="levelup-footer-bar">
          <div className="levelup-actions-row">
            {onReroll && (
              <button
                type="button"
                className={`btn-secondary levelup-action-btn ${rerollsLeft <= 0 && canPaidReroll ? 'gold-ready' : ''}`}
                disabled={rerollsLeft <= 0 && !canPaidReroll}
                onClick={onReroll}
                title={
                  rerollsLeft > 0
                    ? 'Rerollar cartas gratuitamente'
                    : `Gastar ${paidRerollCost} de ouro da partida para rerollar`
                }
              >
                <Dices size={14} />
                {rerollsLeft > 0 ? (
                  <span>Rerollar ({rerollsLeft})</span>
                ) : (
                  <>
                    <span>Rerollar ·</span>
                    <GameIcon kind="pickup" id="gold" size={12} />
                    <span>{paidRerollCost}</span>
                  </>
                )}
              </button>
            )}
            {rerollsLeft <= 0 && adRerollsLeft > 0 && onAdReroll && (
              <button
                type="button"
                className="btn-secondary levelup-action-btn ad-reroll-btn"
                disabled={adBusy}
                onClick={onAdReroll}
                title="Assistir um vídeo curto para ganhar +1 Reroll grátis"
              >
                <PlayCircle size={14} />
                <span>{adBusy ? 'Carregando...' : `Reroll Grátis (${adRerollsLeft})`}</span>
              </button>
            )}
            {onBuyPotion && (
              <button
                type="button"
                className={`btn-secondary levelup-action-btn ${canBuyPotion ? (lowHp ? 'heal-urgent' : 'heal-ready') : ''}`}
                disabled={!canBuyPotion}
                onClick={onBuyPotion}
                title="Comprar Poção de Cura (+35 HP) usando ouro da partida"
              >
                <FlaskConical size={14} />
                <span>+35 HP ·</span>
                <GameIcon kind="pickup" id="gold" size={12} />
                <span>{potionCost}</span>
              </button>
            )}
            {choices.length > 1 && (
              <button
                type="button"
                className="btn-secondary levelup-action-btn"
                onClick={() => handleCardSelect(Math.floor(Math.random() * choices.length))}
                title="Escolher uma das dádivas aleatoriamente agora (tecla A)"
              >
                <Dices size={14} />
                <span>Aleatório</span>
              </button>
            )}
            {onSetAutoPickMode && autoPickMode !== 'all_random' && (
              <button
                type="button"
                className="btn-secondary levelup-action-btn gold-ready"
                onClick={() => onSetAutoPickMode('all_random')}
                title="Ativa escolha automática e aleatória para todos os próximos Level-Ups e Baús (desative na Pausa ou Configurações)"
              >
                <Sparkles size={14} />
                <span>Auto Tudo Aleatório</span>
              </button>
            )}
            {allSlotsFilled && onSetAutoPickMode && autoPickMode === 'off' && (
              <button
                type="button"
                className="btn-secondary levelup-action-btn gold-ready"
                onClick={() => onSetAutoPickMode('full_slots_smart')}
                title="Ativar seleção automática inteligente nos próximos Level-Ups enquanto os 6/6 slots estiverem cheios"
              >
                <Sparkles size={14} />
                <span>Auto (6/6)</span>
              </button>
            )}
          </div>
          <p className="hint-text">
            <kbd>1</kbd>–<kbd>3</kbd> ou <kbd>←</kbd>/<kbd>→</kbd> + <kbd>Enter</kbd> Escolher · <kbd>A</kbd> Aleatório · <kbd>R</kbd> Rerollar · <kbd>H</kbd> Poção
          </p>
        </div>
      </div>
    </div>
  );
}
