'use client';

import React from 'react';
import { MerchantOffer, MerchantOfferId } from '@/game/types';

interface MerchantModalProps {
  gold: number;
  offers: MerchantOffer[];
  onBuyOffer: (id: MerchantOfferId) => void;
  onClose: () => void;
}

export function MerchantModal({ gold, offers, onBuyOffer, onClose }: MerchantModalProps) {
  return (
    <div className="overlay">
      <div className="panel pause-panel" style={{ maxWidth: 620 }}>
        <div className="levelup-tag">🛒 MERCADOR ERRANTE • 🪙 {gold} OURO NA PARTIDA</div>
        <h2>LOJA DE CAMPO</h2>
        <p style={{ fontSize: 12.5, color: '#cbd5e1', marginBottom: 14 }}>
          Gaste o ouro coletado nesta partida em relíquias exclusivas e pactos de poder!
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 10,
            marginBottom: 14,
            textAlign: 'left',
          }}
        >
          {offers.map((offer) => {
            const canBuy = !offer.bought && gold >= offer.cost;
            return (
              <div
                key={offer.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: offer.bought ? 'rgba(20, 83, 45, 0.25)' : 'rgba(15, 23, 42, 0.78)',
                  border: offer.bought
                    ? '1px solid rgba(74, 222, 128, 0.5)'
                    : '1px solid rgba(251, 191, 36, 0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: '#fde68a', marginBottom: 4 }}>
                    {offer.icon} {offer.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#cbd5e1', lineHeight: 1.35 }}>
                    {offer.description}
                  </div>
                </div>
                <button
                  type="button"
                  className={canBuy ? 'btn-primary' : 'btn-secondary'}
                  disabled={!canBuy}
                  onClick={() => onBuyOffer(offer.id)}
                  style={{ padding: '6px 10px', fontSize: 12, width: '100%' }}
                >
                  {offer.bought ? '✓ COMPRADO' : `COMPRAR • 🪙 ${offer.cost}`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onClose}>
            VOLTAR À CAÇADA
          </button>
        </div>
      </div>
    </div>
  );
}
