'use client';

import React from 'react';
import { Ban, Dices, FlaskConical, Sparkles } from 'lucide-react';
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
  autoPickFullSlots = false,
  onSelect,
  onReroll,
  onBanish,
  onBuyPotion,
  onEnableAutoPick,
}: {
  choices: UpgradeChoice[];
  hud?: HudSnapshot;
  rerollsLeft?: number;
  paidRerollCost?: number;
  banishesLeft?: number;
  autoPickFullSlots?: boolean;
  onSelect: (index: number) => void;
  onReroll?: () => void;
  onBanish?: (index: number) => void;
  onBuyPotion?: () => void;
  onEnableAutoPick?: () => void;
}) {
  const ownedWeapons = hud?.weapons ?? [];
  const ownedPassives = hud?.passives ?? [];
  const allSlotsFilled = ownedWeapons.length >= 6 && ownedPassives.length >= 6;
  const inRunGold = hud?.gold ?? 0;
  const canPaidReroll = rerollsLeft <= 0 && inRunGold >= paidRerollCost;
  const potionCost = 25;
  const canBuyPotion =
    Boolean(onBuyPotion) &&
    Boolean(hud) &&
    inRunGold >= potionCost &&
    (hud?.hp ?? 0) < (hud?.maxHp ?? 0) &&
    !(hud?.curses ?? []).includes('no_heal');

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'r' && onReroll && (rerollsLeft > 0 || canPaidReroll)) {
        e.preventDefault();
        onReroll();
      } else if (k === 'h' && onBuyPotion && canBuyPotion) {
        e.preventDefault();
        onBuyPotion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canBuyPotion, canPaidReroll, onBuyPotion, onReroll, rerollsLeft]);

  return (
    <div className="overlay levelup-overlay">
      <div className="panel levelup-panel">
        <div className="levelup-header">
          <div className="levelup-badge-row">
            <span className="levelup-tag">
              SUBIU DE NÍVEL
              {hud && (
                <>
                  <span>· NV {hud.level} ·</span>
                  <GameIcon kind="pickup" id="gold" size={12} />
                  <span>{inRunGold}</span>
                </>
              )}
            </span>
          </div>
          <h2>Escolha sua Dádiva</h2>
          <p className="levelup-subtitle">Selecione uma melhoria para fortalecer o caçador</p>
        </div>

        <div className="upgrade-grid">
          {choices.map((choice, idx) => {
            const isWeapon = choice.kind === 'weapon';
            const weaponDef = isWeapon ? WEAPONS[choice.id as WeaponId] : null;
            const passiveDef = !isWeapon ? PASSIVES[choice.id as PassiveId] : null;
            const maxLevel = weaponDef ? weaponDef.maxLevel : passiveDef ? passiveDef.maxLevel : 8;

            const ownedWeapon = isWeapon ? ownedWeapons.find((ow) => ow.id === choice.id) : null;
            const isEvolvedMastery = Boolean(!choice.isEvolution && ownedWeapon?.evolved);

            const badgeClass = choice.isEvolution || isEvolvedMastery
              ? 'badge-evo'
              : choice.isNew
                ? 'badge-new'
                : choice.kind === 'passive'
                  ? 'badge-passive'
                  : 'badge-lvl';

            const badgeText = choice.isEvolution
              ? choice.fusionConsume
                ? 'FUSÃO SECRETA'
                : 'EVOLUÇÃO'
              : isEvolvedMastery
                ? `★ +${choice.nextLevel - maxLevel}`
                : choice.isNew
                  ? 'NOVO'
                  : `NV ${choice.nextLevel - 1} → ${choice.nextLevel}`;

            let synergyNode: React.ReactNode = null;
            let fusionNode: React.ReactNode = null;

            if ((choice.isEvolution || isEvolvedMastery) && weaponDef) {
              synergyNode = (
                <div className="upgrade-synergy ready">
                  <span>
                    {choice.fusionConsume
                      ? 'Fusão Mítica (libera 1 slot de arma)'
                      : isEvolvedMastery
                        ? `Maestria Evoluída (${weaponDef.evolution.name})`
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
                  <GameIcon kind="passive" id={reqPassiveId} size={14} />
                  <span>
                    Evo: <strong>{weaponDef.evolution.name}</strong> ({reqPassive.name}
                    {hasReqPassive ? ' ✓' : ''})
                  </span>
                </div>
              );

              const recipe = SECRET_FUSION_RECIPES.find((r) => r.ingredients.includes(weaponDef.id));
              if (recipe) {
                const partnerId = recipe.ingredients[0] === weaponDef.id ? recipe.ingredients[1] : recipe.ingredients[0];
                const partnerDef = WEAPONS[partnerId];
                const fusionDef = WEAPONS[recipe.id];
                const ownedPartner = ownedWeapons.find((ow) => ow.id === partnerId);
                fusionNode = (
                  <div className={`upgrade-synergy fusion ${ownedPartner ? 'ready' : ''}`}>
                    <GameIcon kind="weapon" id={recipe.id} size={14} />
                    <span>
                      Fusão: <strong>{fusionDef.name}</strong> (+ {partnerDef.name}
                      {ownedPartner ? (ownedPartner.evolved ? ' ★' : ' ✓') : ''})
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
                      {ownedMatch ? 'Sinergia ativa: ' : 'Evolui: '}
                      <strong>{matchingWeapons.map((w) => w.name).join(' / ')}</strong>
                    </span>
                  </div>
                );
              }
            }

            const cardVariant =
              choice.isEvolution || isEvolvedMastery
                ? 'evolution'
                : choice.isNew
                  ? 'is-new'
                  : isWeapon
                    ? 'kind-weapon'
                    : 'kind-passive';

            const displayPips = Math.min(maxLevel, 8);

            return (
              <button
                key={`${choice.kind}-${choice.id}`}
                type="button"
                className={`upgrade-card ${cardVariant}`}
                onClick={() => onSelect(idx)}
              >
                <div className="upgrade-card-top">
                  <div className="upgrade-icon-medallion">
                    <GameIcon
                      kind={choice.kind === 'passive' ? 'passive' : 'weapon'}
                      id={choice.id}
                      evolved={Boolean(choice.isEvolution || isEvolvedMastery)}
                      size={32}
                    />
                  </div>
                  <div className="upgrade-meta-col">
                    <span className="upgrade-kind-label">
                      {choice.isEvolution
                        ? 'Evolução'
                        : isEvolvedMastery
                          ? 'Maestria ★'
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
                    {choice.isEvolution ? (
                      <span className="upgrade-evo-stars">NÍVEL MÁXIMO EVOLUÍDO</span>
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
                  <div className="upgrade-footer-right">
                    {banishesLeft > 0 && onBanish && (
                      <span
                        role="button"
                        tabIndex={0}
                        title="Banir este item desta partida"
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
                        <Ban size={11} /> Banir
                      </span>
                    )}
                    <span className="upgrade-key-hint">[{idx + 1}]</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="levelup-footer-bar">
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
          {onBuyPotion && (
            <button
              type="button"
              className={`btn-secondary levelup-action-btn ${canBuyPotion ? 'heal-ready' : ''}`}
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
          {allSlotsFilled && onEnableAutoPick && !autoPickFullSlots && (
            <button
              type="button"
              className="btn-secondary levelup-action-btn gold-ready"
              onClick={onEnableAutoPick}
              title="Ativar seleção automática nos próximos Level-Ups enquanto os 6/6 slots estiverem cheios (desative na Pausa ou Configurações)"
            >
              <Sparkles size={14} />
              <span>Auto-Escolher (6/6)</span>
            </button>
          )}
          <p className="hint-text">
            Clique em uma carta ou pressione <kbd>1</kbd>, <kbd>2</kbd>, <kbd>3</kbd> · <kbd>R</kbd> Rerollar · <kbd>H</kbd> Poção
          </p>
        </div>
      </div>
    </div>
  );
}
