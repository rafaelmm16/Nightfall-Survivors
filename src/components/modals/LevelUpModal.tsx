'use client';

import React from 'react';
import { PASSIVES, PassiveId, WEAPONS, WeaponId } from '@/game/data';
import { HudSnapshot, UpgradeChoice } from '@/game/types';
import { SECRET_FUSION_RECIPES } from '@/game/upgradePool';
import { GameIcon } from '../GameIcon';

export function LevelUpModal({
  choices,
  hud,
  rerollsLeft = 0,
  paidRerollCost = 30,
  banishesLeft = 0,
  onSelect,
  onReroll,
  onBanish,
  onBuyPotion,
}: {
  choices: UpgradeChoice[];
  hud?: HudSnapshot;
  rerollsLeft?: number;
  paidRerollCost?: number;
  banishesLeft?: number;
  onSelect: (index: number) => void;
  onReroll?: () => void;
  onBanish?: (index: number) => void;
  onBuyPotion?: () => void;
}) {
  const ownedWeapons = hud?.weapons ?? [];
  const ownedPassives = hud?.passives ?? [];
  const inRunGold = hud?.gold ?? 0;
  const canPaidReroll = rerollsLeft <= 0 && inRunGold >= paidRerollCost;
  const potionCost = 25;
  const canBuyPotion =
    Boolean(onBuyPotion) &&
    Boolean(hud) &&
    inRunGold >= potionCost &&
    (hud?.hp ?? 0) < (hud?.maxHp ?? 0) &&
    !(hud?.curses ?? []).includes('no_heal');

  return (
    <div className="overlay levelup-overlay">
      <div className="panel levelup-panel">
        <div className="levelup-header">
          <div className="levelup-badge-row">
            <span className="levelup-tag">
              ✦ SUBIU DE NÍVEL{hud ? ` • NV ${hud.level} • 🪙 ${inRunGold}` : ''} ✦
            </span>
          </div>
          <h2>Escolha sua Dádiva</h2>
          <p className="levelup-subtitle">Selecione uma carta para fortalecer seu caçador</p>
        </div>

        <div className="upgrade-grid">
          {choices.map((choice, idx) => {
            const isWeapon = choice.kind === 'weapon';
            const weaponDef = isWeapon ? WEAPONS[choice.id as WeaponId] : null;
            const passiveDef = !isWeapon ? PASSIVES[choice.id as PassiveId] : null;
            const maxLevel = weaponDef ? weaponDef.maxLevel : passiveDef ? passiveDef.maxLevel : 8;

            const badgeClass = choice.isEvolution
              ? 'badge-evo'
              : choice.isNew
                ? 'badge-new'
                : choice.kind === 'passive'
                  ? 'badge-passive'
                  : 'badge-lvl';

            const badgeText = choice.isEvolution
              ? choice.fusionConsume
                ? '🌌 FUSÃO SECRETA'
                : '★ EVOLUÇÃO'
              : choice.isNew
                ? '✨ NOVO!'
                : `NV ${choice.nextLevel - 1} → ${choice.nextLevel}`;

            // Synergy & Secret Fusion calculation
            let synergyNode: React.ReactNode = null;
            let fusionNode: React.ReactNode = null;

            if (choice.isEvolution && weaponDef) {
              synergyNode = (
                <div className="upgrade-synergy ready">
                  <span>
                    {choice.fusionConsume
                      ? `🌌 Fusão Mítica (Libera 1 Slot de Arma!)`
                      : `👑 Evolução Suprema de ${weaponDef.name}`}
                  </span>
                </div>
              );
            } else if (isWeapon && weaponDef) {
              const reqPassiveId = weaponDef.evolution.passive;
              const reqPassive = PASSIVES[reqPassiveId];
              const hasReqPassive = ownedPassives.some((p) => p.id === reqPassiveId);
              synergyNode = (
                <div className={`upgrade-synergy ${hasReqPassive ? 'ready' : ''}`}>
                  <GameIcon kind="passive" id={reqPassiveId} color={hasReqPassive ? '#fde047' : '#94a3b8'} size={14} />
                  <span>
                    Evo: <strong>{weaponDef.evolution.name}</strong> ({reqPassive.name}
                    {hasReqPassive ? ' ✓' : ''})
                  </span>
                </div>
              );

              // Check Secret Fusion recipe involving this weapon
              const recipe = SECRET_FUSION_RECIPES.find((r) => r.ingredients.includes(weaponDef.id));
              if (recipe) {
                const partnerId = recipe.ingredients[0] === weaponDef.id ? recipe.ingredients[1] : recipe.ingredients[0];
                const partnerDef = WEAPONS[partnerId];
                const fusionDef = WEAPONS[recipe.id];
                const ownedPartner = ownedWeapons.find((ow) => ow.id === partnerId);
                fusionNode = (
                  <div
                    className={`upgrade-synergy ${ownedPartner ? 'ready' : ''}`}
                    style={{
                      marginTop: 4,
                      borderColor: ownedPartner ? 'rgba(232, 121, 249, 0.55)' : 'rgba(148, 163, 184, 0.25)',
                      background: ownedPartner ? 'rgba(134, 25, 143, 0.28)' : undefined,
                      color: ownedPartner ? '#f0abfc' : '#cbd5e1',
                    }}
                  >
                    <GameIcon kind="weapon" id={recipe.id} color={ownedPartner ? '#f0abfc' : '#94a3b8'} size={14} />
                    <span>
                      Fusão: <strong>{fusionDef.name}</strong> (+ {partnerDef.name} ★
                      {ownedPartner ? (ownedPartner.evolved ? ' ★✓' : ' ✓') : ''})
                    </span>
                  </div>
                );
              }
            } else if (!isWeapon && passiveDef) {
              const matchingWeapons = Object.values(WEAPONS).filter(
                (w) => !w.fusionOnly && w.evolution.passive === passiveDef.id
              );
              const ownedMatch = matchingWeapons.find((w) => ownedWeapons.some((ow) => ow.id === w.id));
              if (matchingWeapons.length > 0) {
                synergyNode = (
                  <div className={`upgrade-synergy ${ownedMatch ? 'ready' : ''}`}>
                    <span>
                      {ownedMatch ? '⚡ Sinergia ativa: ' : 'Evolui: '}
                      <strong>{matchingWeapons.map((w) => w.name).join(' / ')}</strong>
                    </span>
                  </div>
                );
              }
            }

            const cardVariant = choice.isEvolution
              ? 'evolution'
              : choice.isNew
                ? 'is-new'
                : isWeapon
                  ? 'kind-weapon'
                  : 'kind-passive';

            const iconColor = choice.isEvolution
              ? '#fde047'
              : choice.isNew
                ? '#86efac'
                : choice.kind === 'passive'
                  ? '#7dd3fc'
                  : '#e9d5ff';

            const displayPips = Math.min(maxLevel, 8);

            return (
              <button
                key={`${choice.kind}-${choice.id}`}
                type="button"
                className={`upgrade-card ${cardVariant}`}
                style={{ animationDelay: `${idx * 65}ms` }}
                onClick={() => onSelect(idx)}
              >
                <div className="upgrade-card-glow" />

                <div className="upgrade-card-top">
                  <div className="upgrade-icon-medallion">
                    <GameIcon
                      kind={choice.kind === 'passive' ? 'passive' : 'weapon'}
                      id={choice.id}
                      color={iconColor}
                      size={32}
                    />
                  </div>
                  <div className="upgrade-meta-col">
                    <span className="upgrade-kind-label">
                      {choice.isEvolution
                        ? '⚡ Evolução Mítica'
                        : choice.kind === 'weapon'
                          ? '⚔️ Arma de Combate'
                          : '🔮 Relíquia Passiva'}
                    </span>
                    <span className={`upgrade-badge ${badgeClass}`}>{badgeText}</span>
                  </div>
                </div>

                <div className="upgrade-title-row">
                  <div className="upgrade-title">{choice.name}</div>
                  <div className="upgrade-pips" aria-label={`Nível ${choice.nextLevel} de ${maxLevel}`}>
                    {choice.isEvolution ? (
                      <span className="upgrade-evo-stars">★ NÍVEL MÁXIMO EVOLUÍDO ★</span>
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

                <div className="upgrade-desc-box">
                  <p className="upgrade-desc">{choice.desc}</p>
                </div>

                {synergyNode}
                {fusionNode}

                <div className="upgrade-card-footer">
                  <span className="upgrade-select-cta">Escolher</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {banishesLeft > 0 && onBanish && (
                      <span
                        role="button"
                        tabIndex={0}
                        title="Banir este item desta partida"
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
                        style={{
                          fontSize: 11,
                          padding: '2px 6px',
                          borderRadius: 4,
                          border: '1px solid rgba(244,63,94,0.55)',
                          background: 'rgba(136,19,55,0.45)',
                          color: '#fda4af',
                          cursor: 'pointer',
                        }}
                      >
                        🚫 Banir
                      </span>
                    )}
                    <span className="upgrade-key-hint">[{idx + 1}]</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 10 }}>
          {onReroll && (
            <button
              type="button"
              className="btn-secondary"
              disabled={rerollsLeft <= 0 && !canPaidReroll}
              onClick={onReroll}
              title={
                rerollsLeft > 0
                  ? 'Rerollar cartas gratuitamente'
                  : `Gastar ${paidRerollCost} de ouro da partida para rerollar`
              }
              style={{
                padding: '7px 14px',
                fontSize: 13,
                borderColor: rerollsLeft <= 0 && canPaidReroll ? 'rgba(251, 191, 36, 0.6)' : undefined,
                color: rerollsLeft <= 0 && canPaidReroll ? '#fde68a' : undefined,
              }}
            >
              {rerollsLeft > 0 ? `🎲 Rerollar (${rerollsLeft})` : `🎲 Rerollar • 🪙 ${paidRerollCost}`}
            </button>
          )}
          {onBuyPotion && (
            <button
              type="button"
              className="btn-secondary"
              disabled={!canBuyPotion}
              onClick={onBuyPotion}
              title="Comprar Poção de Cura (+35 HP) usando ouro da partida"
              style={{
                padding: '7px 14px',
                fontSize: 13,
                borderColor: canBuyPotion ? 'rgba(74, 222, 128, 0.55)' : undefined,
                color: canBuyPotion ? '#86efac' : undefined,
              }}
            >
              🧪 +35 HP • 🪙 {potionCost}
            </button>
          )}
          <p className="hint-text" style={{ margin: 0 }}>
            Toque em uma carta ou pressione <kbd>1</kbd>, <kbd>2</kbd> ou <kbd>3</kbd>
          </p>
        </div>
      </div>
    </div>
  );
}
