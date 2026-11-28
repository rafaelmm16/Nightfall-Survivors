'use client';

import React, { useMemo, useState } from 'react';
import { Check, Crown, Lock, RotateCcw, Undo2 } from 'lucide-react';
import {
  canRefundTalent,
  isBranchMastered,
  isTalentReqMet,
  TALENT_BRANCHES,
  TALENT_NODES,
  TalentBranchId,
  TalentNodeDef,
} from '@/game/constellation';
import { MetaProgress, TalentId } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { TalentBranchIcon, TalentNodeIcon } from '../UiGlyph';

interface ConstellationTabProps {
  meta: MetaProgress;
  onBuyTalent: (id: TalentId) => void;
  onRefundTalent?: (id: TalentId) => void;
  onRefundAllTalents: () => void;
}

const NODE_POS: Record<string, { x: number; y: number }> = {
  '1-center': { x: 140, y: 36 },
  '2-left': { x: 68, y: 118 },
  '2-right': { x: 212, y: 118 },
  '3-left': { x: 68, y: 204 },
  '3-right': { x: 212, y: 204 },
  '4-center': { x: 140, y: 292 },
};

function getNodePos(node: TalentNodeDef): { x: number; y: number } {
  return NODE_POS[`${node.tier}-${node.slot}`] ?? { x: 140, y: 160 };
}

export function ConstellationTab({
  meta,
  onBuyTalent,
  onRefundTalent,
  onRefundAllTalents,
}: ConstellationTabProps) {
  const unlocked = useMemo(() => meta.unlockedTalents ?? [], [meta.unlockedTalents]);
  const [selectedId, setSelectedId] = useState<TalentId>('carnage_1');
  const [branchFilter, setBranchFilter] = useState<'all' | TalentBranchId>('all');

  const selectedNode = useMemo(
    () => TALENT_NODES.find((n) => n.id === selectedId) ?? TALENT_NODES[0],
    [selectedId]
  );

  const selectedBranch = useMemo(
    () => TALENT_BRANCHES.find((b) => b.id === selectedNode.branch) ?? TALENT_BRANCHES[0],
    [selectedNode]
  );

  const visibleBranches = useMemo(
    () =>
      branchFilter === 'all'
        ? TALENT_BRANCHES
        : TALENT_BRANCHES.filter((b) => b.id === branchFilter),
    [branchFilter]
  );

  const totalGoldSpent = useMemo(
    () =>
      unlocked.reduce((sum, id) => {
        const node = TALENT_NODES.find((t) => t.id === id);
        return sum + (node?.cost ?? 0);
      }, 0),
    [unlocked]
  );

  const keystonesUnlocked = useMemo(
    () => TALENT_NODES.filter((n) => n.isKeystone && unlocked.includes(n.id)).length,
    [unlocked]
  );

  const totalKeystones = useMemo(
    () => TALENT_NODES.filter((n) => n.isKeystone).length,
    []
  );

  const masteredBranches = useMemo(
    () => TALENT_BRANCHES.filter((b) => isBranchMastered(b.id, unlocked)),
    [unlocked]
  );

  const activeSummaryChips = useMemo(
    () => TALENT_NODES.filter((n) => unlocked.includes(n.id)),
    [unlocked]
  );

  const selOwned = unlocked.includes(selectedNode.id);
  const selReqMet = isTalentReqMet(selectedNode, unlocked);
  const selCanBuy = !selOwned && selReqMet && meta.totalGold >= selectedNode.cost;
  const selCanRefund =
    selOwned && Boolean(onRefundTalent) && canRefundTalent(selectedNode.id, unlocked);

  const selBranchNodes = useMemo(
    () => TALENT_NODES.filter((n) => n.branch === selectedBranch.id),
    [selectedBranch]
  );
  const selBranchUnlocked = selBranchNodes.filter((n) => unlocked.includes(n.id)).length;
  const selBranchMastered = selBranchUnlocked === selBranchNodes.length;

  const reqNodes = useMemo(
    () =>
      (selectedNode.requires ?? [])
        .map((reqId) => TALENT_NODES.find((t) => t.id === reqId))
        .filter((n): n is TalentNodeDef => Boolean(n)),
    [selectedNode]
  );

  const handleNodeClick = (node: TalentNodeDef) => {
    const isAlreadySelected = node.id === selectedId;
    setSelectedId(node.id);
    if (isAlreadySelected) {
      const isOwned = unlocked.includes(node.id);
      const reqMet = isTalentReqMet(node, unlocked);
      if (!isOwned && reqMet && meta.totalGold >= node.cost) {
        onBuyTalent(node.id);
      }
    }
  };

  return (
    <div className="mm-panel-scroll">
      <div className="mm-panel-header">
        <div>
          <h2>Árvore de Talentos</h2>
          <p>
            Trilhe especializações em <strong>6 Constelações</strong>, desperte{' '}
            <strong>Pedras Angulares</strong> e complete os 6 nós de uma constelação para ativar seu{' '}
            <strong>Bônus de Domínio</strong>.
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
            Reembolsar Tudo ({unlocked.length}/{TALENT_NODES.length})
          </button>
        </div>
      </div>

      {/* Live Constellation Stats */}
      <div className="talent-overview-bar five-cols">
        <div className="talent-stat-pill">
          <span>Talentos Ativos</span>
          <strong>
            {unlocked.length} / {TALENT_NODES.length}
          </strong>
        </div>
        <div className="talent-stat-pill">
          <span>Pedras Angulares</span>
          <strong>
            {keystonesUnlocked} / {totalKeystones}
          </strong>
        </div>
        <div className="talent-stat-pill">
          <span>Domínios</span>
          <strong className={masteredBranches.length > 0 ? 'gold-highlight' : ''}>
            <Crown size={12} /> {masteredBranches.length} / {TALENT_BRANCHES.length}
          </strong>
        </div>
        <div className="talent-stat-pill">
          <span>Ouro Investido</span>
          <strong>
            <GameIcon kind="pickup" id="gold" size={12} /> {totalGoldSpent}
          </strong>
        </div>
        <div className="talent-stat-pill">
          <span>Ouro Disponível</span>
          <strong className="gold-highlight">
            <GameIcon kind="pickup" id="gold" size={12} /> {meta.totalGold}
          </strong>
        </div>
      </div>

      {/* Branch Filter Bar */}
      <div className="mm-filter-bar talent-filter-bar">
        <button
          type="button"
          className={`mm-filter-pill ${branchFilter === 'all' ? 'active' : ''}`}
          onClick={() => setBranchFilter('all')}
        >
          Todas ({TALENT_BRANCHES.length})
        </button>
        {TALENT_BRANCHES.map((branch) => {
          const bNodes = TALENT_NODES.filter((n) => n.branch === branch.id);
          const count = bNodes.filter((n) => unlocked.includes(n.id)).length;
          const mastered = count === bNodes.length;
          return (
            <button
              key={branch.id}
              type="button"
              className={`mm-filter-pill talent-branch-filter ${branchFilter === branch.id ? 'active' : ''}`}
              style={{ '--branch-color': branch.color } as React.CSSProperties}
              onClick={() => {
                setBranchFilter(branch.id);
                const firstNode = bNodes[0];
                if (firstNode) setSelectedId(firstNode.id);
              }}
            >
              <TalentBranchIcon id={branch.id} size={12} />
              <span>{branch.name}</span>
              <small className={mastered ? 'mastered' : ''}>
                {count}/{bNodes.length}
              </small>
            </button>
          );
        })}
      </div>

      {(activeSummaryChips.length > 0 || masteredBranches.length > 0) && (
        <div className="talent-active-chips">
          <span className="talent-active-label">Bônus Ativos:</span>
          {masteredBranches.map((br) => (
            <button
              key={`mastery-${br.id}`}
              type="button"
              className="talent-bonus-chip mastery"
              style={{ '--branch-color': br.color } as React.CSSProperties}
              onClick={() => {
                setBranchFilter(br.id);
                const keyNode = TALENT_NODES.find((n) => n.branch === br.id && n.isKeystone);
                if (keyNode) setSelectedId(keyNode.id);
              }}
            >
              <Crown size={10} />
              <span>
                {br.name}: {br.masteryBonus}
              </span>
            </button>
          ))}
          {activeSummaryChips.map((n) => {
            const br = TALENT_BRANCHES.find((b) => b.id === n.branch);
            return (
              <button
                key={n.id}
                type="button"
                className={`talent-bonus-chip ${n.isKeystone ? 'keystone' : ''}`}
                style={{ '--branch-color': br?.color ?? '#cfa34e' } as React.CSSProperties}
                onClick={() => setSelectedId(n.id)}
              >
                {n.isKeystone && <Crown size={10} />}
                <span>{n.shortBonus}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="talent-workspace">
        {/* Visual 4-Tier Diamond Constellation Trees */}
        <div className={`constellation-grid ${branchFilter !== 'all' ? 'single-focus' : ''}`}>
          {visibleBranches.map((branch) => {
            const nodes = TALENT_NODES.filter((n) => n.branch === branch.id);
            const branchUnlockedCount = nodes.filter((n) => unlocked.includes(n.id)).length;
            const branchMastered = branchUnlockedCount === nodes.length;

            const edges: Array<{
              key: string;
              x1: number;
              y1: number;
              x2: number;
              y2: number;
              state: 'owned' | 'available' | 'locked';
            }> = [];

            for (const target of nodes) {
              if (!target.requires) continue;
              const to = getNodePos(target);
              const targetOwned = unlocked.includes(target.id);
              for (const reqId of target.requires) {
                const source = nodes.find((n) => n.id === reqId);
                if (!source) continue;
                const from = getNodePos(source);
                const sourceOwned = unlocked.includes(source.id);
                const state =
                  sourceOwned && targetOwned
                    ? 'owned'
                    : sourceOwned
                      ? 'available'
                      : 'locked';
                edges.push({
                  key: `${source.id}-${target.id}`,
                  x1: from.x,
                  y1: from.y,
                  x2: to.x,
                  y2: to.y,
                  state,
                });
              }
            }

            return (
              <div
                key={branch.id}
                className={`constellation-branch ${branchMastered ? 'mastered' : ''}`}
                style={{ '--branch-color': branch.color } as React.CSSProperties}
              >
                <div className="constellation-branch-head">
                  <div className="constellation-branch-top">
                    <div className="constellation-branch-title">
                      <TalentBranchIcon id={branch.id} size={15} />
                      <span>{branch.name}</span>
                    </div>
                    <span className={`branch-progress-tag ${branchMastered ? 'mastered' : ''}`}>
                      {branchMastered ? (
                        <>
                          <Crown size={11} /> DOMÍNIO
                        </>
                      ) : (
                        `${branchUnlockedCount}/${nodes.length}`
                      )}
                    </span>
                  </div>
                  <div className="constellation-branch-sub">{branch.subtitle}</div>
                </div>

                {/* 4-Tier Constellation Graph */}
                <div className="constellation-canvas">
                  <svg
                    className="constellation-svg"
                    viewBox="0 0 280 340"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {edges.map((e) => (
                      <line
                        key={e.key}
                        x1={e.x1}
                        y1={e.y1}
                        x2={e.x2}
                        y2={e.y2}
                        className={`constellation-edge ${e.state}`}
                      />
                    ))}
                  </svg>

                  {nodes.map((node) => {
                    const pos = getNodePos(node);
                    const isOwned = unlocked.includes(node.id);
                    const reqMet = isTalentReqMet(node, unlocked);
                    const canBuy = !isOwned && reqMet && meta.totalGold >= node.cost;
                    const isSelected = node.id === selectedId;
                    const stateClass = isOwned
                      ? 'owned'
                      : canBuy
                        ? 'can-buy'
                        : reqMet
                          ? 'reachable'
                          : 'locked';

                    return (
                      <button
                        key={node.id}
                        type="button"
                        className={`talent-node-btn ${stateClass} ${node.isKeystone ? 'keystone' : ''} ${
                          isSelected ? 'selected' : ''
                        }`}
                        style={{
                          left: `${(pos.x / 280) * 100}%`,
                          top: `${(pos.y / 340) * 100}%`,
                        }}
                        onClick={() => handleNodeClick(node)}
                        title={`${node.name} — ${node.description}`}
                      >
                        <span className="talent-node-medallion">
                          <TalentNodeIcon id={node.id} size={node.isKeystone ? 21 : 17} />
                          {isOwned && (
                            <span className="talent-node-check" aria-hidden="true">
                              <Check size={9} strokeWidth={3} />
                            </span>
                          )}
                          {!isOwned && !reqMet && (
                            <span className="talent-node-lock" aria-hidden="true">
                              <Lock size={9} strokeWidth={2.5} />
                            </span>
                          )}
                        </span>
                        <span className="talent-node-label">{node.name}</span>
                        <span className="talent-node-sub">
                          {isOwned ? node.shortBonus : `${node.cost}g`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Real Branch Mastery Plaque */}
                <div className={`constellation-mastery-box ${branchMastered ? 'unlocked' : ''}`}>
                  <div className="constellation-mastery-head">
                    <Crown size={11} />
                    <span>
                      {branchMastered ? `${branch.masteryLabel} Ativo` : `Domínio (${branchUnlockedCount}/${nodes.length})`}
                    </span>
                  </div>
                  <div className="constellation-mastery-text">{branch.masteryBonus}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dedicated Gothic Inspector Panel */}
        <aside
          className={`talent-inspector ${selOwned ? 'owned' : ''} ${selectedNode.isKeystone ? 'keystone' : ''}`}
          style={{ '--branch-color': selectedBranch.color } as React.CSSProperties}
        >
          <div className="talent-inspector-head">
            <div className="talent-inspector-icon">
              <TalentNodeIcon id={selectedNode.id} size={26} />
            </div>
            <div className="talent-inspector-titles">
              <div className="talent-inspector-badges">
                <span className="talent-branch-badge">
                  <TalentBranchIcon id={selectedBranch.id} size={11} />
                  {selectedBranch.name}
                </span>
                <span className={`talent-tier-badge ${selectedNode.isKeystone ? 'keystone' : ''}`}>
                  {selectedNode.isKeystone ? 'PEDRA ANGULAR' : `GRAU ${selectedNode.tier}`}
                </span>
              </div>
              <h3>{selectedNode.name}</h3>
            </div>
          </div>

          <div className="talent-inspector-bonus">{selectedNode.shortBonus}</div>
          <p className="talent-inspector-desc">{selectedNode.description}</p>

          {reqNodes.length > 0 && (
            <div className="talent-inspector-reqs">
              <span className="talent-reqs-label">
                {reqNodes.length > 1 ? 'Requer um dos anteriores:' : 'Requer:'}
              </span>
              <div className="talent-reqs-list">
                {reqNodes.map((rn) => {
                  const has = unlocked.includes(rn.id);
                  return (
                    <button
                      key={rn.id}
                      type="button"
                      className={`talent-req-pill ${has ? 'met' : ''}`}
                      onClick={() => setSelectedId(rn.id)}
                    >
                      {has ? <Check size={11} /> : <Lock size={11} />}
                      <span>{rn.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="talent-inspector-actions">
            {selOwned ? (
              <>
                <div className="talent-owned-banner">
                  <Check size={14} /> TALENTO DESBLOQUEADO
                </div>
                {onRefundTalent && (
                  <button
                    type="button"
                    className="btn-secondary talent-refund-single"
                    disabled={!selCanRefund}
                    onClick={() => onRefundTalent(selectedNode.id)}
                    title={
                      selCanRefund
                        ? `Reembolsar este talento por +${selectedNode.cost} ouro`
                        : 'Reembolse primeiro os talentos dependentes acima deste nó'
                    }
                  >
                    <Undo2 size={13} />
                    {selCanRefund ? (
                      <>
                        Reembolsar Nó (+
                        <GameIcon kind="pickup" id="gold" size={12} /> {selectedNode.cost})
                      </>
                    ) : (
                      'Dependente Ativo'
                    )}
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className={`shop-buy-btn talent-inspector-buy ${selCanBuy ? 'can-buy' : ''}`}
                disabled={!selCanBuy}
                onClick={() => onBuyTalent(selectedNode.id)}
              >
                {!selReqMet ? (
                  <>
                    <Lock size={13} /> REQUER NÓ ANTERIOR
                  </>
                ) : meta.totalGold < selectedNode.cost ? (
                  <>
                    OURO INSUFICIENTE · <GameIcon kind="pickup" id="gold" size={12} /> {selectedNode.cost}
                  </>
                ) : (
                  <>
                    DESBLOQUEAR TALENTO · <GameIcon kind="pickup" id="gold" size={12} /> {selectedNode.cost}
                  </>
                )}
              </button>
            )}
          </div>

          <div className={`constellation-mastery-box inspector ${selBranchMastered ? 'unlocked' : ''}`}>
            <div className="constellation-mastery-head">
              <Crown size={11} />
              <span>
                {selectedBranch.masteryLabel} ({selBranchUnlocked}/{selBranchNodes.length})
              </span>
            </div>
            <div className="constellation-mastery-text">{selectedBranch.masteryBonus}</div>
          </div>

          <p className="talent-inspector-hint">
            Dica: clique em um nó para inspecionar; clique novamente nele para desbloquear direto.
          </p>
        </aside>
      </div>
    </div>
  );
}
