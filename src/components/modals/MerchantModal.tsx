'use client';

import { useEffect } from 'react';
import { Check, Heart, RefreshCw, Shield, Sparkles, Tag } from 'lucide-react';
import { MerchantOffer, MerchantOfferId } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { MerchantOfferIcon } from '../UiGlyph';

interface MerchantModalProps {
  gold: number;
  hp: number;
  maxHp: number;
  shield: number;
  offers: MerchantOffer[];
  rerollCost: number;
  onBuyOffer: (id: MerchantOfferId) => void;
  onReroll: () => void;
  onClose: () => void;
}

const RARITY_LABEL: Record<string, string> = {
  common: 'COMUM',
  rare: 'RARA',
  mythic: 'MÍTICA',
  pact: 'PACTO',
};

export function MerchantModal({
  gold,
  hp,
  maxHp,
  shield,
  offers,
  rerollCost,
  onBuyOffer,
  onReroll,
  onClose,
}: MerchantModalProps) {
  const canReroll = gold >= rerollCost;
  const hpPct = maxHp > 0 ? Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100))) : 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyR') {
        e.preventDefault();
        if (gold >= rerollCost) onReroll();
        return;
      }
      const match = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
      if (match) {
        const idx = Number(match[1]) - 1;
        const target = offers[idx];
        if (target && !target.bought && gold >= target.cost) {
          e.preventDefault();
          onBuyOffer(target.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gold, offers, onBuyOffer, onReroll, rerollCost]);

  return (
    <div className="overlay">
      <div className="panel merchant-panel">
        <div className="merchant-header">
          <div className="levelup-tag">
            <Sparkles size={12} />
            <span>MERCADOR ERRANTE</span>
            <span>·</span>
            <span>ESTOQUE ROTATIVO</span>
          </div>

          <h2>LOJA DE CAMPO</h2>
          <p className="merchant-subtitle">
            Troque ouro da caçada por relíquias exclusivas, forjas instantâneas e pactos de sangue.
          </p>
        </div>

        <div className="merchant-vitals-strip">
          <div className="merchant-vital gold">
            <GameIcon kind="pickup" id="gold" size={14} />
            <span className="merchant-vital-label">OURO</span>
            <strong>{gold}</strong>
          </div>
          <div className={`merchant-vital hp ${hpPct <= 30 ? 'low-hp' : ''}`}>
            <Heart size={13} />
            <span className="merchant-vital-label">VIDA</span>
            <strong>
              {Math.ceil(hp)} / {Math.ceil(maxHp)}
            </strong>
            <span className="merchant-vital-pct">({hpPct}%)</span>
          </div>
          {shield > 0 && (
            <div className="merchant-vital shield">
              <Shield size={13} />
              <span className="merchant-vital-label">ESCUDO</span>
              <strong>+{Math.ceil(shield)}</strong>
            </div>
          )}
        </div>

        <div className="merchant-grid">
          {offers.map((offer, idx) => {
            const canBuy = !offer.bought && gold >= offer.cost;
            const cantAfford = !offer.bought && gold < offer.cost;
            const rarity = offer.rarity ?? 'common';
            const hasDiscount = Boolean(offer.discountPercent && offer.originalCost && !offer.bought);
            return (
              <div
                key={offer.id}
                className={`merchant-offer-card rarity-${rarity} ${offer.bought ? 'bought' : ''} ${hasDiscount ? 'discounted' : ''} ${cantAfford ? 'cant-afford' : ''}`}
              >
                <div className="merchant-card-body">
                  <div className="merchant-offer-meta">
                    <span className={`merchant-cat-badge rarity-${rarity}`}>
                      {offer.category ?? RARITY_LABEL[rarity] ?? 'ITEM'}
                    </span>
                    <div className="merchant-offer-meta-right">
                      {hasDiscount && (
                        <span className="merchant-discount-badge">
                          <Tag size={10} /> -{offer.discountPercent}%
                        </span>
                      )}
                      <span className="merchant-hotkey-badge">[{idx + 1}]</span>
                    </div>
                  </div>
                  <div className="merchant-offer-title">
                    <span className={`merchant-icon-socket rarity-${rarity}`}>
                      <MerchantOfferIcon id={offer.id} size={16} />
                    </span>
                    <span>{offer.name}</span>
                  </div>
                  <div className="merchant-offer-desc">{offer.description}</div>
                </div>
                <button
                  type="button"
                  className={`${canBuy ? 'btn-primary' : 'btn-secondary'} merchant-offer-btn`}
                  disabled={!canBuy}
                  onClick={() => onBuyOffer(offer.id)}
                >
                  {offer.bought ? (
                    <>
                      <Check size={12} /> Adquirido
                    </>
                  ) : (
                    <>
                      <span>{cantAfford ? 'Ouro Insuficiente' : 'Comprar'}</span>
                      <span className="merchant-btn-sep">·</span>
                      <span className="merchant-btn-price">
                        <GameIcon kind="pickup" id="gold" size={12} />
                        {hasDiscount && (
                          <span className="merchant-price-strike">{offer.originalCost}</span>
                        )}
                        <strong>{offer.cost}</strong>
                      </span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="modal-actions merchant-footer-actions">
          <button
            type="button"
            className="btn-secondary merchant-reroll-btn"
            disabled={!canReroll}
            onClick={onReroll}
            title="Substitui as mercadorias por um novo estoque com uma nova oferta -30%"
          >
            <RefreshCw size={13} />
            <span>Renovar Estoque</span>
            <span className="merchant-reroll-cost">
              <GameIcon kind="pickup" id="gold" size={12} /> {rerollCost}
            </span>
            <span className="merchant-hotkey-inline">[R]</span>
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            Voltar à Caçada [ESC]
          </button>
        </div>
      </div>
    </div>
  );
}
