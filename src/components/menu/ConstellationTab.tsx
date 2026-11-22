'use client';

import React from 'react';
import { Check, Lock, RotateCcw } from 'lucide-react';
import { TALENT_BRANCHES, TALENT_NODES } from '@/game/constellation';
import { MetaProgress, TalentId } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { TalentBranchIcon, TalentNodeIcon } from '../UiGlyph';

interface ConstellationTabProps {
  meta: MetaProgress;
  onBuyTalent: (id: TalentId) => void;
  onRefundAllTalents: () => void;
}

const BRANCH_META: Record<string, { label: string; color: string }> = {
  carnage: { label: 'Carnificina', color: '#c44652' },
  bastion: { label: 'Bastião', color: '#6e99ab' },
  arcane: { label: 'Arcano', color: '#9c78b8' },
};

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
          <h2>Árvore de Talentos</h2>
          <p>
            Desbloqueie nós em cada caminho para despertar <strong>Keystones</strong> que alteram seu combate.
          </p>
        </div>
        <div className="mm-shop-actions">
          <button
            type="button"
            className="btn-refund"
            onClick={onRefundAllTalents}
            disabled={unlocked.length === 0}
          >
            <RotateCcw size={13} />
            Reembolsar ({unlocked.length}/{TALENT_NODES.length})
          </button>
        </div>
      </div>

      <div className="constellation-grid">
        {TALENT_BRANCHES.map((branch) => {
          const metaStyle = BRANCH_META[branch.id] ?? { label: branch.name, color: branch.color };
          const nodes = TALENT_NODES.filter((n) => n.branch === branch.id).sort((a, b) => a.tier - b.tier);
          return (
            <div
              key={branch.id}
              className="constellation-branch"
              style={{ '--branch-color': metaStyle.color } as React.CSSProperties}
            >
              <div className="constellation-branch-head">
                <div className="constellation-branch-title">
                  <TalentBranchIcon id={branch.id} size={15} />
                  <span>{metaStyle.label}</span>
                </div>
                <div className="constellation-branch-sub">{branch.subtitle}</div>
              </div>

              {nodes.map((node, idx) => {
                const isOwned = unlocked.includes(node.id);
                const reqMet = !node.requires || unlocked.includes(node.requires);
                const canBuy = !isOwned && reqMet && meta.totalGold >= node.cost;
                const cleanName = node.name.replace(/^★\s*/, '');

                return (
                  <React.Fragment key={node.id}>
                    {idx > 0 && <div className={`constellation-link ${reqMet ? 'active' : ''}`} />}
                    <div
                      className={`shop-card ${isOwned ? 'maxed' : ''}`}
                      style={{
                        borderColor: isOwned ? metaStyle.color : undefined,
                        opacity: !reqMet && !isOwned ? 0.56 : 1,
                      }}
                    >
                      <div className="shop-card-top">
                        <div
                          className="mm-shop-icon-box"
                          style={{
                            borderColor: isOwned ? metaStyle.color : undefined,
                            color: isOwned ? metaStyle.color : undefined,
                          }}
                        >
                          <TalentNodeIcon id={node.id} size={20} />
                        </div>
                        <span className="mm-role-tag">
                          {node.isKeystone ? 'KEYSTONE' : `Grau ${node.tier}`}
                        </span>
                      </div>
                      <div className="shop-name" style={{ color: isOwned ? metaStyle.color : undefined }}>
                        {cleanName}
                      </div>
                      <div className="shop-desc">{node.description}</div>
                      <button
                        type="button"
                        className={`shop-buy-btn ${canBuy ? 'can-buy' : ''}`}
                        disabled={isOwned || !canBuy}
                        onClick={() => onBuyTalent(node.id)}
                      >
                        {isOwned ? (
                          <>
                            <Check size={12} /> DESBLOQUEADO
                          </>
                        ) : !reqMet ? (
                          <>
                            <Lock size={12} /> REQUER NÓ ANTERIOR
                          </>
                        ) : (
                          <>
                            DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} /> {node.cost}
                          </>
                        )}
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
