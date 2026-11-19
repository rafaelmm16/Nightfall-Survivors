'use client';

import React from 'react';
import { TALENT_BRANCHES, TALENT_NODES } from '@/game/constellation';
import { MetaProgress, TalentId } from '@/game/types';

interface ConstellationTabProps {
  meta: MetaProgress;
  onBuyTalent: (id: TalentId) => void;
  onRefundAllTalents: () => void;
}

export function ConstellationTab({
  meta,
  onBuyTalent,
  onRefundAllTalents,
}: ConstellationTabProps) {
  const unlocked = meta.unlockedTalents ?? [];

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <span className="mm-section-tag">CONSTELAÇÃO DE TALENTOS</span>
          <h2>Árvore Estelar & Keystones</h2>
          <p>
            Desbloqueie nós conectados em cada caminho para despertar <strong>Keystones</strong> que transformam seu estilo de combate.
          </p>
        </div>
        <div className="mm-shop-actions">
          <button
            type="button"
            className="btn-refund"
            onClick={onRefundAllTalents}
            disabled={unlocked.length === 0}
          >
            ♻️ Reembolsar Talentos ({unlocked.length}/{TALENT_NODES.length})
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 16,
        }}
      >
        {TALENT_BRANCHES.map((branch) => {
          const nodes = TALENT_NODES.filter((n) => n.branch === branch.id).sort((a, b) => a.tier - b.tier);
          return (
            <div
              key={branch.id}
              style={{
                padding: 16,
                borderRadius: 14,
                background: 'rgba(15, 13, 28, 0.82)',
                border: `1.5px solid ${branch.color}44`,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: 4 }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: branch.color }}>{branch.name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{branch.subtitle}</div>
              </div>

              {nodes.map((node, idx) => {
                const isOwned = unlocked.includes(node.id);
                const reqMet = !node.requires || unlocked.includes(node.requires);
                const canBuy = !isOwned && reqMet && meta.totalGold >= node.cost;
                return (
                  <React.Fragment key={node.id}>
                    {idx > 0 && (
                      <div
                        style={{
                          width: 3,
                          height: 18,
                          margin: '-4px auto',
                          borderRadius: 99,
                          background: reqMet ? branch.color : 'rgba(148, 163, 184, 0.25)',
                          boxShadow: reqMet ? `0 0 10px ${branch.color}` : undefined,
                        }}
                      />
                    )}
                    <div
                      className={`shop-card ${isOwned ? 'maxed' : ''}`}
                      style={{
                        borderColor: isOwned
                          ? branch.color
                          : node.isKeystone
                            ? `${branch.color}66`
                            : undefined,
                        boxShadow:
                          isOwned && node.isKeystone
                            ? `0 0 20px ${branch.color}44`
                            : undefined,
                        opacity: !reqMet && !isOwned ? 0.6 : 1,
                      }}
                    >
                      <div className="shop-card-top">
                        <div
                          className="mm-shop-icon-box"
                          style={{
                            fontSize: 22,
                            borderColor: isOwned ? branch.color : undefined,
                          }}
                        >
                          {node.icon}
                        </div>
                        <span className="mm-role-tag" style={{ color: node.isKeystone ? '#fde047' : undefined }}>
                          {node.isKeystone ? '★ KEYSTONE' : `Nível ${node.tier}`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: isOwned ? branch.color : undefined }}>
                        {node.name}
                      </div>
                      <div className="shop-desc">{node.description}</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                        disabled={isOwned || !canBuy}
                        onClick={() => onBuyTalent(node.id)}
                      >
                        {isOwned
                          ? '✓ DESBLOQUEADO'
                          : !reqMet
                            ? '🔒 REQUER NÓ ANTERIOR'
                            : `DESBLOQUEAR • 🪙 ${node.cost}`}
                      </button>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
