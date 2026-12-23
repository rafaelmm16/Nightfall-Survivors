'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Crown,
  Focus,
  Lock,
  Maximize2,
  RotateCcw,
  Sparkles,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ASCENSION_TIERS,
  canRefundTalent,
  canUnlockTalent,
  isBranchMastered,
  isTalentReqMet,
  TALENT_BRANCHES,
  TALENT_NODES,
  TalentBranchId,
  TalentNodeDef,
} from '@/game/constellation';
import { MetaProgress, TalentId } from '@/game/types';
import { GameIcon } from '../GameIcon';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { FloatingTooltip } from '../ui/FloatingTooltip';
import { TalentBranchIcon, TalentNodeIcon } from '../UiGlyph';

interface ConstellationTabProps {
  meta: MetaProgress;
  onBuyTalent: (id: TalentId) => void;
  onRefundTalent?: (id: TalentId) => void;
  onBuyBranchTalents?: (branchId: TalentBranchId) => void;
  onRefundBranchTalents?: (branchId: TalentBranchId) => void;
  onRefundAllTalents: () => void;
}

const CANVAS_SIZE = 1280;
const CENTER = CANVAS_SIZE / 2;
const TIER_RADII: Record<1 | 2 | 3 | 4, number> = {
  1: 148,
  2: 262,
  3: 380,
  4: 492,
};
const BRANCH_LABEL_RADIUS = 574;
const SPLIT_ANGLE_DEG = 11.5;
const MIN_ZOOM = 0.42;
const MAX_ZOOM = 1.55;

interface StarDot {
  x: number;
  y: number;
  r: number;
  o: number;
}

// Deterministic background starfield so SSR & client match identically
const BACKGROUND_STARS: StarDot[] = Array.from({ length: 84 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  const s3 = Math.sin(i * 419.2 + 74.1) * 43758.5453;
  const frac = (v: number) => v - Math.floor(v);
  return {
    x: Math.round(frac(s1) * CANVAS_SIZE),
    y: Math.round(frac(s2) * CANVAS_SIZE),
    r: 0.7 + frac(s3) * 1.4,
    o: 0.14 + frac(s1 * 1.7) * 0.34,
  };
});

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function getBranchBaseAngle(branchIndex: number): number {
  return -90 + (branchIndex * 360) / TALENT_BRANCHES.length;
}

function getNodeRadialPos(node: TalentNodeDef, branchIndex: number): { x: number; y: number } {
  const baseDeg = getBranchBaseAngle(branchIndex);
  const offsetDeg =
    node.slot === 'left' ? -SPLIT_ANGLE_DEG : node.slot === 'right' ? SPLIT_ANGLE_DEG : 0;
  const rad = degToRad(baseDeg + offsetDeg);
  const r = TIER_RADII[node.tier];
  return {
    x: CENTER + Math.cos(rad) * r,
    y: CENTER + Math.sin(rad) * r,
  };
}

export function ConstellationTab({
  meta,
  onBuyTalent,
  onRefundTalent,
  onBuyBranchTalents,
  onRefundBranchTalents,
  onRefundAllTalents,
}: ConstellationTabProps) {
  const unlocked = useMemo(() => meta.unlockedTalents ?? [], [meta.unlockedTalents]);
  const [selectedId, setSelectedId] = useState<TalentId | 'core'>('carnage_1');
  const [hoveredId, setHoveredId] = useState<TalentId | null>(null);
  const [focusedBranch, setFocusedBranch] = useState<'all' | TalentBranchId>('all');
  const [highlightAffordable, setHighlightAffordable] = useState(false);

  // Pan & Zoom camera state
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 720, h: 560 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.54);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimatingCamera, setIsAnimatingCamera] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
    moved: false,
  });

  const branchIndexMap = useMemo(() => {
    const map = new Map<TalentBranchId, number>();
    TALENT_BRANCHES.forEach((b, idx) => map.set(b.id, idx));
    return map;
  }, []);

  const nodePositions = useMemo(() => {
    const map = new Map<TalentId, { x: number; y: number }>();
    for (const node of TALENT_NODES) {
      const idx = branchIndexMap.get(node.branch) ?? 0;
      map.set(node.id, getNodeRadialPos(node, idx));
    }
    return map;
  }, [branchIndexMap]);

  const branchCrests = useMemo(
    () =>
      TALENT_BRANCHES.map((branch, idx) => {
        const rad = degToRad(getBranchBaseAngle(idx));
        return {
          branch,
          idx,
          x: CENTER + Math.cos(rad) * BRANCH_LABEL_RADIUS,
          y: CENTER + Math.sin(rad) * BRANCH_LABEL_RADIUS,
          sectorX: CENTER + Math.cos(rad) * 320,
          sectorY: CENTER + Math.sin(rad) * 320,
        };
      }),
    []
  );

  // Compute ideal fit zoom for current viewport
  const getFitZoom = useCallback((w: number, h: number) => {
    const minSide = Math.min(w, h);
    const ideal = (minSide - 24) / CANVAS_SIZE;
    return Math.max(MIN_ZOOM, Math.min(0.82, ideal));
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let first = true;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      setViewportSize({ w: rect.width, h: rect.height });
      if (first) {
        first = false;
        setZoom(getFitZoom(rect.width, rect.height));
        setPan({ x: 0, y: 0 });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [getFitZoom]);

  const animateCameraTo = useCallback((targetPan: { x: number; y: number }, targetZoom: number) => {
    setIsAnimatingCamera(true);
    setPan(targetPan);
    setZoom(targetZoom);
  }, []);

  useEffect(() => {
    if (!isAnimatingCamera) return;
    const t = window.setTimeout(() => setIsAnimatingCamera(false), 320);
    return () => window.clearTimeout(t);
  }, [isAnimatingCamera]);

  const centerOnPoint = useCallback(
    (canvasX: number, canvasY: number, targetZoom: number) => {
      const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
      const dx = (CENTER - canvasX) * clampedZoom;
      const dy = (CENTER - canvasY) * clampedZoom;
      animateCameraTo({ x: dx, y: dy }, clampedZoom);
    },
    [animateCameraTo]
  );

  const resetView = useCallback(() => {
    setFocusedBranch('all');
    const fit = getFitZoom(viewportSize.w, viewportSize.h);
    animateCameraTo({ x: 0, y: 0 }, fit);
  }, [animateCameraTo, getFitZoom, viewportSize.h, viewportSize.w]);

  const focusOnBranch = useCallback(
    (branchId: TalentBranchId) => {
      setFocusedBranch(branchId);
      const idx = branchIndexMap.get(branchId) ?? 0;
      const rad = degToRad(getBranchBaseAngle(idx));
      // Frame nicely between Tier 1 and Tier 4 of this branch
      const midX = CENTER + Math.cos(rad) * 320;
      const midY = CENTER + Math.sin(rad) * 320;
      const targetZoom = Math.max(0.84, Math.min(1.08, Math.min(viewportSize.w, viewportSize.h) / 620));
      centerOnPoint(midX, midY, targetZoom);

      const branchNodes = TALENT_NODES.filter((n) => n.branch === branchId);
      const nextBuyable =
        branchNodes.find((n) => !unlocked.includes(n.id) && isTalentReqMet(n, unlocked)) ??
        branchNodes[0];
      if (nextBuyable) setSelectedId(nextBuyable.id);
    },
    [branchIndexMap, centerOnPoint, unlocked, viewportSize.h, viewportSize.w]
  );

  const stepZoom = useCallback(
    (delta: number) => {
      setZoom((prev) => {
        const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prev + delta).toFixed(2))));
        const ratio = next / prev;
        setPan((p) => ({ x: p.x * ratio, y: p.y * ratio }));
        return next;
      });
    },
    []
  );

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cursorX = e.clientX - rect.left - rect.width / 2;
    const cursorY = e.clientY - rect.top - rect.height / 2;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;

    setIsAnimatingCamera(false);
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev * factor));
      const scaleChange = next / prev;
      setPan((p) => ({
        x: cursorX - (cursorX - p.x) * scaleChange,
        y: cursorY - (cursorY - p.y) * scaleChange,
      }));
      return next;
    });
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    // Allow clicks on buttons inside the floating toolbar to pass through normally
    if ((e.target as HTMLElement).closest('.ctree-floating-controls')) return;
    setIsAnimatingCamera(false);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
      moved: false,
    };
  }, [pan.x, pan.y]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      setIsDragging(true);
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is not supported
      }
    }
    if (d.moved) {
      setPan({ x: d.originPanX + dx, y: d.originPanY + dy });
    }
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    setIsDragging(false);
    try {
      viewportRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  }, []);

  // Derived stats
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
  const totalKeystones = useMemo(() => TALENT_NODES.filter((n) => n.isKeystone).length, []);

  const masteredBranches = useMemo(
    () => TALENT_BRANCHES.filter((b) => isBranchMastered(b.id, unlocked)),
    [unlocked]
  );

  const affordableCount = useMemo(
    () =>
      TALENT_NODES.filter(
        (n) => !unlocked.includes(n.id) && isTalentReqMet(n, unlocked) && meta.totalGold >= n.cost
      ).length,
    [meta.totalGold, unlocked]
  );

  const selectedNode = useMemo(
    () =>
      selectedId === 'core'
        ? null
        : TALENT_NODES.find((n) => n.id === selectedId) ?? TALENT_NODES[0],
    [selectedId]
  );

  const hoveredNode = useMemo(
    () => (hoveredId ? TALENT_NODES.find((n) => n.id === hoveredId) ?? null : null),
    [hoveredId]
  );

  const selectedBranch = useMemo(
    () =>
      selectedNode
        ? TALENT_BRANCHES.find((b) => b.id === selectedNode.branch) ?? TALENT_BRANCHES[0]
        : TALENT_BRANCHES[0],
    [selectedNode]
  );

  const activeFocusNodeId = hoveredId ?? (selectedId !== 'core' ? selectedId : null);

  // Build all unified graph edges (Core -> Tier 1, plus all node prerequisites)
  const edges = useMemo(() => {
    const list: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      branch: TalentBranchId;
      color: string;
      state: 'owned' | 'available' | 'locked';
      highlighted: boolean;
    }> = [];

    for (const node of TALENT_NODES) {
      const to = nodePositions.get(node.id);
      if (!to) continue;
      const branchDef = TALENT_BRANCHES.find((b) => b.id === node.branch);
      const color = branchDef?.color ?? '#cfa34e';
      const targetOwned = unlocked.includes(node.id);

      if (!node.requires || node.requires.length === 0) {
        // Connect Tier 1 directly to Central Astral Core
        list.push({
          key: `core-${node.id}`,
          x1: CENTER,
          y1: CENTER,
          x2: to.x,
          y2: to.y,
          branch: node.branch,
          color,
          state: targetOwned ? 'owned' : 'available',
          highlighted: activeFocusNodeId === node.id || selectedId === 'core',
        });
      } else {
        for (const reqId of node.requires) {
          const from = nodePositions.get(reqId);
          if (!from) continue;
          const sourceOwned = unlocked.includes(reqId);
          const state =
            sourceOwned && targetOwned ? 'owned' : sourceOwned ? 'available' : 'locked';
          list.push({
            key: `${reqId}-${node.id}`,
            x1: from.x,
            y1: from.y,
            x2: to.x,
            y2: to.y,
            branch: node.branch,
            color,
            state,
            highlighted: activeFocusNodeId === node.id || activeFocusNodeId === reqId,
          });
        }
      }
    }
    return list;
  }, [activeFocusNodeId, nodePositions, selectedId, unlocked]);

  // Inspector derived data
  const selOwned = selectedNode ? unlocked.includes(selectedNode.id) : false;
  const selReqMet = selectedNode ? isTalentReqMet(selectedNode, unlocked) : false;
  const selCanBuy = selectedNode
    ? !selOwned && selReqMet && meta.totalGold >= selectedNode.cost
    : false;
  const selCanRefund = selectedNode
    ? selOwned && Boolean(onRefundTalent) && canRefundTalent(selectedNode.id, unlocked)
    : false;

  const selBranchNodes = useMemo(
    () => TALENT_NODES.filter((n) => n.branch === selectedBranch.id),
    [selectedBranch]
  );
  const selBranchUnlocked = selBranchNodes.filter((n) => unlocked.includes(n.id)).length;
  const selBranchMastered = selBranchUnlocked === selBranchNodes.length;

  const selBranchBuyInfo = useMemo(() => {
    const sorted = [...selBranchNodes].sort((a, b) => a.tier - b.tier);
    let gold = meta.totalGold;
    const simUnlocked = [...unlocked];
    let count = 0;
    let totalCost = 0;
    let progress = true;
    while (progress) {
      progress = false;
      for (const n of sorted) {
        if (simUnlocked.includes(n.id)) continue;
        if (!canUnlockTalent(n.id, simUnlocked)) continue;
        if (gold < n.cost) continue;
        gold -= n.cost;
        totalCost += n.cost;
        simUnlocked.push(n.id);
        count++;
        progress = true;
      }
    }
    return { count, totalCost };
  }, [meta.totalGold, selBranchNodes, unlocked]);

  const selBranchSpent = useMemo(
    () =>
      selBranchNodes
        .filter((n) => unlocked.includes(n.id))
        .reduce((sum, n) => sum + n.cost, 0),
    [selBranchNodes, unlocked]
  );

  const reqNodes = useMemo(
    () =>
      selectedNode
        ? (selectedNode.requires ?? [])
            .map((reqId) => TALENT_NODES.find((t) => t.id === reqId))
            .filter((n): n is TalentNodeDef => Boolean(n))
        : [],
    [selectedNode]
  );

  const nextNodes = useMemo(
    () =>
      selectedNode ? TALENT_NODES.filter((n) => n.requires?.includes(selectedNode.id)) : [],
    [selectedNode]
  );

  const selectAndFocusNode = useCallback(
    (nodeId: TalentId) => {
      setSelectedId(nodeId);
      const pos = nodePositions.get(nodeId);
      if (pos) {
        centerOnPoint(pos.x, pos.y, Math.max(zoom, 0.88));
      }
    },
    [centerOnPoint, nodePositions, zoom]
  );

  const handleNodeClick = (node: TalentNodeDef) => {
    if (dragRef.current.moved) return;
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

  const handleNodeDoubleClick = (node: TalentNodeDef) => {
    if (dragRef.current.moved) return;
    setSelectedId(node.id);
    const isOwned = unlocked.includes(node.id);
    const reqMet = isTalentReqMet(node, unlocked);
    if (!isOwned && reqMet && meta.totalGold >= node.cost) {
      onBuyTalent(node.id);
    }
  };

  const showDetailedLabels = zoom >= 0.72 || focusedBranch !== 'all';

  return (
    <div className="ctree-root">
      {/* Compact Top Bar */}
      <div className="ctree-topbar">
        <div className="ctree-title-group">
          <h2>Constelação de Talentos</h2>
          <div className="ctree-inline-stats">
            <span className="ctree-stat-chip">
              <Sparkles size={11} />
              <strong>
                {unlocked.length}/{TALENT_NODES.length}
              </strong>{' '}
              Talentos
            </span>
            <span className={`ctree-stat-chip ${masteredBranches.length > 0 ? 'gold' : ''}`}>
              <Crown size={11} />
              <strong>
                {masteredBranches.length}/{TALENT_BRANCHES.length}
              </strong>{' '}
              Domínios
            </span>
            <span className="ctree-stat-chip">
              Pedras{' '}
              <strong>
                {keystonesUnlocked}/{totalKeystones}
              </strong>
            </span>
            <span className="ctree-stat-chip gold">
              <GameIcon kind="pickup" id="gold" size={11} />
              <strong>
                <AnimatedNumber value={meta.totalGold} />
              </strong>
            </span>
          </div>
        </div>

        <div className="ctree-top-actions">
          <FloatingTooltip
            placement="bottom"
            content={
              <div>
                <strong>Ascensão Astral</strong>: Complete 2, 4, 6 ou 8 ramos inteiros para
                desbloquear bônus permanentes extras.
              </div>
            }
          >
            <button
              type="button"
              className={`ctree-pill-btn ${selectedId === 'core' ? 'active' : ''}`}
              onClick={() => {
                setSelectedId('core');
                setFocusedBranch('all');
                const fit = getFitZoom(viewportSize.w, viewportSize.h);
                animateCameraTo({ x: 0, y: 0 }, fit);
              }}
            >
              <Crown size={12} />
              Ascensão ({masteredBranches.length}/8)
            </button>
          </FloatingTooltip>
          <FloatingTooltip
            placement="bottom-end"
            disabled={unlocked.length === 0}
            content={
              <div>
                Devolve <strong>100% do ouro</strong> investido (+{totalGoldSpent.toLocaleString('pt-BR')}g)
              </div>
            }
          >
            <button
              type="button"
              className="btn-refund"
              onClick={onRefundAllTalents}
              disabled={unlocked.length === 0}
            >
              <RotateCcw size={12} />
              Reembolsar Tudo
            </button>
          </FloatingTooltip>
        </div>
      </div>

      {/* Single-Row Branch Navigation Strip */}
      <div className="ctree-branch-strip">
        <button
          type="button"
          className={`ctree-branch-pill ${focusedBranch === 'all' ? 'active' : ''}`}
          onClick={resetView}
        >
          <Compass size={12} />
          <span>Mapa Completo</span>
        </button>

        {TALENT_BRANCHES.map((branch) => {
          const bNodes = TALENT_NODES.filter((n) => n.branch === branch.id);
          const count = bNodes.filter((n) => unlocked.includes(n.id)).length;
          const mastered = count === bNodes.length;
          const hasBuyable = bNodes.some(
            (n) => !unlocked.includes(n.id) && isTalentReqMet(n, unlocked) && meta.totalGold >= n.cost
          );
          const isActive = focusedBranch === branch.id;

          return (
            <button
              key={branch.id}
              type="button"
              className={`ctree-branch-pill ${isActive ? 'active' : ''} ${mastered ? 'mastered' : ''}`}
              style={{ '--branch-color': branch.color } as React.CSSProperties}
              onClick={() => (isActive ? resetView() : focusOnBranch(branch.id))}
            >
              <span className="ctree-branch-dot" aria-hidden="true" />
              <TalentBranchIcon id={branch.id} size={12} />
              <span>{branch.name}</span>
              <small>
                {count}/{bNodes.length}
              </small>
              {hasBuyable && <em className="ctree-buy-dot" title="Talento disponível para compra" />}
            </button>
          );
        })}
      </div>

      {/* Unified Constellation Workspace: Single Interactive Star-Map + Inspector */}
      <div className="ctree-workspace">
        <div
          ref={viewportRef}
          className={`ctree-viewport ${isDragging ? 'dragging' : ''}`}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Floating Hover Quick-Preview Banner */}
          {hoveredNode && (
            <div
              className="ctree-hover-card"
              style={
                {
                  '--branch-color':
                    TALENT_BRANCHES.find((b) => b.id === hoveredNode.branch)?.color ?? '#cfa34e',
                } as React.CSSProperties
              }
            >
              <div className="ctree-hover-head">
                <strong>{hoveredNode.name}</strong>
                <span>
                  {hoveredNode.isKeystone ? 'Pedra Angular' : `Grau ${hoveredNode.tier}`}
                </span>
              </div>
              <div className="ctree-hover-bonus">{hoveredNode.shortBonus}</div>
              <div className="ctree-hover-foot">
                {unlocked.includes(hoveredNode.id)
                  ? 'Desbloqueado'
                  : isTalentReqMet(hoveredNode, unlocked)
                    ? meta.totalGold >= hoveredNode.cost
                      ? `Disponível · ${hoveredNode.cost} ouro (duplo clique para comprar)`
                      : `Ouro insuficiente · ${hoveredNode.cost} ouro`
                    : `Bloqueado · ${hoveredNode.cost} ouro`}
              </div>
            </div>
          )}

          {/* Transformed Unified Star-Map Stage */}
          <div
            className={`ctree-stage ${isAnimatingCamera ? 'animating' : ''}`}
            style={{
              width: CANVAS_SIZE,
              height: CANVAS_SIZE,
              transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            {/* Unified SVG Astrolabe, Starfield & Constellation Filaments */}
            <svg
              className="ctree-svg"
              viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="ctree-core-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(214, 171, 82, 0.24)" />
                  <stop offset="55%" stopColor="rgba(214, 171, 82, 0.05)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                </radialGradient>
              </defs>

              {/* Ambient celestial core aura */}
              <circle cx={CENTER} cy={CENTER} r={220} fill="url(#ctree-core-glow)" />

              {/* Subtle starfield */}
              {BACKGROUND_STARS.map((s, idx) => (
                <circle
                  key={idx}
                  cx={s.x}
                  cy={s.y}
                  r={s.r}
                  fill="#ebe2d0"
                  opacity={s.o}
                />
              ))}

              {/* Concentric Astrolabe Tier Rings */}
              {([1, 2, 3, 4] as const).map((tier) => (
                <circle
                  key={tier}
                  cx={CENTER}
                  cy={CENTER}
                  r={TIER_RADII[tier]}
                  className={`ctree-ring ${tier === 4 ? 'outer' : ''}`}
                />
              ))}

              {/* Subtle 8-sector dividers halfway between branches */}
              {TALENT_BRANCHES.map((branch, idx) => {
                const divRad = degToRad(getBranchBaseAngle(idx) + 22.5);
                const x1 = CENTER + Math.cos(divRad) * 90;
                const y1 = CENTER + Math.sin(divRad) * 90;
                const x2 = CENTER + Math.cos(divRad) * 545;
                const y2 = CENTER + Math.sin(divRad) * 545;
                return (
                  <line
                    key={`div-${branch.id}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className="ctree-sector-divider"
                  />
                );
              })}

              {/* Soft sector glow for mastered or focused branches */}
              {branchCrests.map(({ branch, sectorX, sectorY }) => {
                const isMastered = isBranchMastered(branch.id, unlocked);
                const isFocused = focusedBranch === branch.id;
                if (!isMastered && !isFocused) return null;
                return (
                  <circle
                    key={`glow-${branch.id}`}
                    cx={sectorX}
                    cy={sectorY}
                    r={185}
                    fill={branch.color}
                    opacity={isFocused ? 0.11 : 0.07}
                  />
                );
              })}

              {/* Unified Constellation Connection Edges */}
              {edges.map((e) => {
                const dimmed = focusedBranch !== 'all' && focusedBranch !== e.branch;
                return (
                  <line
                    key={e.key}
                    x1={e.x1}
                    y1={e.y1}
                    x2={e.x2}
                    y2={e.y2}
                    stroke={e.state === 'owned' ? e.color : undefined}
                    className={`ctree-edge ${e.state} ${e.highlighted ? 'highlighted' : ''} ${
                      dimmed ? 'dimmed' : ''
                    }`}
                  />
                );
              })}
            </svg>

            {/* Central Astral Core Medallion (Root of the Unified Tree) */}
            <button
              type="button"
              className={`ctree-core-node ${selectedId === 'core' ? 'selected' : ''} ${
                masteredBranches.length > 0 ? 'awakened' : ''
              }`}
              style={{ left: CENTER, top: CENTER }}
              onClick={() => {
                if (dragRef.current.moved) return;
                setSelectedId('core');
              }}
              title="Núcleo Astral — Ver marcos de Ascensão"
            >
              <span className="ctree-core-ring" aria-hidden="true" />
              <Crown size={24} className="ctree-core-crown" />
              <span className="ctree-core-title">NÚCLEO</span>
              <span className="ctree-core-count">
                {unlocked.length}/{TALENT_NODES.length}
              </span>
            </button>

            {/* Branch Outer Crests (8 Sector Anchors) */}
            {branchCrests.map(({ branch, x, y }) => {
              const bNodes = TALENT_NODES.filter((n) => n.branch === branch.id);
              const count = bNodes.filter((n) => unlocked.includes(n.id)).length;
              const mastered = count === bNodes.length;
              const dimmed = focusedBranch !== 'all' && focusedBranch !== branch.id;
              return (
                <button
                  key={`crest-${branch.id}`}
                  type="button"
                  className={`ctree-branch-crest ${mastered ? 'mastered' : ''} ${
                    focusedBranch === branch.id ? 'focused' : ''
                  } ${dimmed ? 'dimmed' : ''}`}
                  style={
                    {
                      left: x,
                      top: y,
                      '--branch-color': branch.color,
                    } as React.CSSProperties
                  }
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    if (focusedBranch === branch.id) {
                      resetView();
                    } else {
                      focusOnBranch(branch.id);
                    }
                  }}
                  title={`${branch.name}: ${branch.subtitle} (${count}/${bNodes.length})`}
                >
                  <TalentBranchIcon id={branch.id} size={14} />
                  <span className="ctree-crest-name">{branch.name}</span>
                  <span className="ctree-crest-count">
                    {mastered ? <Crown size={11} /> : `${count}/${bNodes.length}`}
                  </span>
                </button>
              );
            })}

            {/* All 48 Talent Nodes on the Unified Star-Map */}
            {TALENT_NODES.map((node) => {
              const pos = nodePositions.get(node.id);
              if (!pos) return null;
              const branchDef = TALENT_BRANCHES.find((b) => b.id === node.branch);
              const isOwned = unlocked.includes(node.id);
              const reqMet = isTalentReqMet(node, unlocked);
              const canBuy = !isOwned && reqMet && meta.totalGold >= node.cost;
              const isSelected = node.id === selectedId;
              const isDimmed =
                (focusedBranch !== 'all' && focusedBranch !== node.branch) ||
                (highlightAffordable && !canBuy && !isSelected);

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
                  className={`ctree-node ${stateClass} ${node.isKeystone ? 'keystone' : ''} ${
                    isSelected ? 'selected' : ''
                  } ${isDimmed ? 'dimmed' : ''} ${highlightAffordable && canBuy ? 'beacon' : ''}`}
                  style={
                    {
                      left: pos.x,
                      top: pos.y,
                      '--branch-color': branchDef?.color ?? '#cfa34e',
                    } as React.CSSProperties
                  }
                  onClick={() => handleNodeClick(node)}
                  onDoubleClick={() => handleNodeDoubleClick(node)}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                  aria-label={`${node.name} — ${node.shortBonus}`}
                >
                  <span className="ctree-node-medallion">
                    <TalentNodeIcon id={node.id} size={node.isKeystone ? 22 : 17} />
                    {isOwned && (
                      <span className="ctree-node-badge check" aria-hidden="true">
                        <Check size={9} strokeWidth={3} />
                      </span>
                    )}
                    {!isOwned && !reqMet && (
                      <span className="ctree-node-badge lock" aria-hidden="true">
                        <Lock size={8} strokeWidth={2.5} />
                      </span>
                    )}
                  </span>

                  {(showDetailedLabels || isSelected || node.isKeystone) && (
                    <span className="ctree-node-caption">
                      <span className="ctree-node-name">{node.name}</span>
                      <span className="ctree-node-cost">
                        {isOwned ? node.shortBonus : `${node.cost}g`}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Floating Viewport Controls (Bottom-Left) */}
          <div className="ctree-floating-controls">
            <button
              type="button"
              className="ctree-ctrl-btn"
              onClick={() => stepZoom(0.16)}
              title="Aproximar (Zoom +)"
              aria-label="Aproximar"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              className="ctree-ctrl-btn"
              onClick={() => stepZoom(-0.16)}
              title="Afastar (Zoom -)"
              aria-label="Afastar"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              className="ctree-ctrl-btn"
              onClick={resetView}
              title="Enquadrar toda a árvore"
              aria-label="Enquadrar tudo"
            >
              <Maximize2 size={13} />
            </button>
            <button
              type="button"
              className={`ctree-ctrl-btn wide ${highlightAffordable ? 'active' : ''}`}
              onClick={() => setHighlightAffordable((v) => !v)}
              disabled={affordableCount === 0 && !highlightAffordable}
              title="Destacar talentos disponíveis para desbloquear agora"
            >
              <Focus size={13} />
              <span>Disponíveis ({affordableCount})</span>
            </button>
          </div>

          {/* Subtle Gesture Hint (Bottom-Right) */}
          <div className="ctree-gesture-hint">
            Arraste para mover · Roda do mouse para zoom · Duplo clique compra
          </div>
        </div>

        {/* Sleek Gothic Inspector Panel */}
        {selectedId === 'core' || !selectedNode ? (
          <aside className="talent-inspector ctree-inspector core-mode">
            <div className="talent-inspector-head">
              <div className="talent-inspector-icon core">
                <Crown size={26} />
              </div>
              <div className="talent-inspector-titles">
                <div className="talent-inspector-badges">
                  <span className="talent-tier-badge keystone">ORIGEM ASTRAL</span>
                </div>
                <h3>Ascensão da Constelação</h3>
              </div>
            </div>

            <p className="talent-inspector-desc">
              Todos os 8 ramos irradiam deste núcleo. Complete todos os 6 nós de um ramo para
              despertar seu <strong>Domínio</strong> e acumule Domínios para liberar marcos de{' '}
              <strong>Ascensão Astral</strong> permanentes.
            </p>

            <div className="ctree-ascension-list">
              {ASCENSION_TIERS.map((tier) => {
                const active = masteredBranches.length >= tier.requiredMasteries;
                return (
                  <div
                    key={tier.requiredMasteries}
                    className={`ctree-ascension-item ${active ? 'active' : ''}`}
                  >
                    <div className="ctree-ascension-row">
                      <strong>{tier.name}</strong>
                      <span>
                        <Crown size={10} /> {tier.requiredMasteries} Domínios
                      </span>
                    </div>
                    <div className="ctree-ascension-bonus">{tier.bonus}</div>
                  </div>
                );
              })}
            </div>

            <div className="ctree-inspector-summary">
              <span>Ouro investido na árvore</span>
              <strong>
                <GameIcon kind="pickup" id="gold" size={12} /> {totalGoldSpent.toLocaleString('pt-BR')}
              </strong>
            </div>
          </aside>
        ) : (
          <aside
            className={`talent-inspector ctree-inspector ${selOwned ? 'owned' : ''} ${
              selectedNode.isKeystone ? 'keystone' : ''
            }`}
            style={{ '--branch-color': selectedBranch.color } as React.CSSProperties}
          >
            <div className="talent-inspector-head">
              <div className="talent-inspector-icon">
                <TalentNodeIcon id={selectedNode.id} size={26} />
              </div>
              <div className="talent-inspector-titles">
                <div className="talent-inspector-badges">
                  <button
                    type="button"
                    className="talent-branch-badge clickable"
                    onClick={() => focusOnBranch(selectedBranch.id)}
                    title={`Focar no ramo ${selectedBranch.name}`}
                  >
                    <TalentBranchIcon id={selectedBranch.id} size={11} />
                    {selectedBranch.name}
                  </button>
                  <span
                    className={`talent-tier-badge ${selectedNode.isKeystone ? 'keystone' : ''}`}
                  >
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
                        onClick={() => selectAndFocusNode(rn.id)}
                      >
                        {has ? <Check size={11} /> : <Lock size={11} />}
                        <span>{rn.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {nextNodes.length > 0 && (
              <div className="talent-inspector-reqs">
                <span className="talent-reqs-label">Conecta para:</span>
                <div className="talent-reqs-list">
                  {nextNodes.map((nn) => {
                    const has = unlocked.includes(nn.id);
                    return (
                      <button
                        key={nn.id}
                        type="button"
                        className={`talent-req-pill ${has ? 'met' : ''}`}
                        onClick={() => selectAndFocusNode(nn.id)}
                      >
                        <ArrowRight size={11} />
                        <span>{nn.name}</span>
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
                      OURO INSUFICIENTE · <GameIcon kind="pickup" id="gold" size={12} />{' '}
                      {selectedNode.cost}
                    </>
                  ) : (
                    <>
                      DESBLOQUEAR · <GameIcon kind="pickup" id="gold" size={12} />{' '}
                      {selectedNode.cost}
                    </>
                  )}
                </button>
              )}
            </div>

            <div
              className={`constellation-mastery-box inspector ${selBranchMastered ? 'unlocked' : ''}`}
            >
              <div className="constellation-mastery-head">
                <Crown size={11} />
                <span>
                  {selectedBranch.masteryLabel} ({selBranchUnlocked}/{selBranchNodes.length})
                </span>
              </div>
              <div className="constellation-branch-progress" aria-hidden="true">
                <span
                  style={{
                    width: `${Math.round(
                      (selBranchUnlocked / Math.max(1, selBranchNodes.length)) * 100
                    )}%`,
                  }}
                />
              </div>
              <div className="constellation-mastery-text">{selectedBranch.masteryBonus}</div>
            </div>

            {(onBuyBranchTalents || onRefundBranchTalents) && (
              <div className="talent-branch-quick-actions">
                {onBuyBranchTalents && !selBranchMastered && (
                  <button
                    type="button"
                    className={`talent-branch-btn ${selBranchBuyInfo.count > 0 ? 'ready' : ''}`}
                    disabled={selBranchBuyInfo.count === 0}
                    onClick={() => onBuyBranchTalents(selectedBranch.id)}
                  >
                    <Sparkles size={12} />
                    {selBranchBuyInfo.count > 0 ? (
                      <>
                        Desbloquear +{selBranchBuyInfo.count} em {selectedBranch.name} ·{' '}
                        <GameIcon kind="pickup" id="gold" size={11} /> {selBranchBuyInfo.totalCost}
                      </>
                    ) : (
                      `Ouro insuficiente para ${selectedBranch.name}`
                    )}
                  </button>
                )}
                {onRefundBranchTalents && selBranchUnlocked > 0 && (
                  <button
                    type="button"
                    className="talent-branch-btn refund"
                    onClick={() => onRefundBranchTalents(selectedBranch.id)}
                  >
                    <RotateCcw size={12} />
                    Reembolsar {selectedBranch.name} (+
                    <GameIcon kind="pickup" id="gold" size={11} /> {selBranchSpent})
                  </button>
                )}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
