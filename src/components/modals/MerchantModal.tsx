'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { MerchantOffer, MerchantOfferId } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { MerchantOfferIcon } from '../UiGlyph';

interface MerchantModalProps {
  gold: number;
  offers: MerchantOffer[];
  onBuyOffer: (id: MerchantOfferId) => void;
  onClose: () => void;
}

export function MerchantModal({ gold, offers, onBuyOffer, onClose }: MerchantModalProps) {
  return (
    <div className="overlay">
      <div className="panel merchant-panel">
        <div className="levelup-tag">
          <span>MERCADOR ERRANTE</span>
          <span>·</span>
          <GameIcon kind="pickup" id="gold" size={12} />
          <span>{gold} OURO</span>
        </div>

        <h2>LOJA DE CAMPO</h2>
        <p className="merchant-subtitle">
          Gaste o ouro coletado nesta partida em relíquias e pactos temporários.
        </p>

        <div className="merchant-grid">
          {offers.map((offer) => {
            const canBuy = !offer.bought && gold >= offer.cost;
            return (
              <div key={offer.id} className={`merchant-offer-card ${offer.bought ? 'bought' : ''}`}>
                <div>
                  <div className="merchant-offer-title">
                    <MerchantOfferIcon id={offer.id} size={16} />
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
                      <Check size={12} /> Comprado
                    </>
                  ) : (
                    <>
                      Comprar · <GameIcon kind="pickup" id="gold" size={12} /> {offer.cost}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onClose}>
            Voltar à Caçada
          </button>
        </div>
      </div>
    </div>
  );
}
