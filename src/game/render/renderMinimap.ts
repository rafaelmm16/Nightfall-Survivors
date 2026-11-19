import { getPickupSprite } from '../sprites';
import { EngineState } from '../types';
import { isRoadCol, isRoadRow, tileHash } from '../worldBackground';

export function drawOffscreenIndicators(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  camY: number,
  eng: EngineState
): void {
  const p = eng.player;
  if (!p) return;

  const isMobile = viewW < 640;
  const sideMargin = isMobile ? 24 : 38;
  const topMargin = isMobile ? 122 : 66;
  const bottomMargin = isMobile ? 106 : 56;
  const minXBound = sideMargin;
  const maxXBound = viewW - sideMargin;
  const minYBound = topMargin;
  const maxYBound = viewH - bottomMargin;
  const cx = viewW / 2;
  const cy = viewH / 2;
  const clampToSafeBox = (angle: number): { ix: number; iy: number } => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tx = cos > 0 ? (maxXBound - cx) / cos : cos < 0 ? (minXBound - cx) / cos : Infinity;
    const ty = sin > 0 ? (maxYBound - cy) / sin : sin < 0 ? (minYBound - cy) / sin : Infinity;
    const t = Math.max(0, Math.min(tx, ty));
    return { ix: cx + cos * t, iy: cy + sin * t };
  };
  const chestSprite = getPickupSprite('chest');

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Point to off-screen chests
  for (const pk of eng.pickups) {
    if (pk.kind !== 'chest') continue;
    const sx = pk.x - camX;
    const sy = pk.y - camY;
    if (sx >= 16 && sx <= viewW - 16 && sy >= 16 && sy <= viewH - 16) continue;

    const dx = pk.x - p.x;
    const dy = pk.y - p.y;
    const angle = Math.atan2(dy, dx);
    const { ix, iy } = clampToSafeBox(angle);

    ctx.save();
    ctx.translate(ix, iy);

    ctx.fillStyle = 'rgba(15, 11, 24, 0.9)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (chestSprite) {
      ctx.drawImage(chestSprite, -10, -10, 20, 20);
    }

    // Little directional arrow outside badge
    ctx.rotate(angle);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(15, -5);
    ctx.lineTo(15, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Point to off-screen Shrines & Treasure Goblins
  const extraTargets: Array<{ x: number; y: number; color: string; icon: string }> = [];
  for (const sh of eng.shrines || []) {
    extraTargets.push({
      x: sh.x,
      y: sh.y,
      color:
        sh.kind === 'fury'
          ? '#f97316'
          : sh.kind === 'heal'
            ? '#4ade80'
            : sh.kind === 'chaos'
              ? '#c084fc'
              : sh.kind === 'magnet'
                ? '#38bdf8'
                : sh.kind === 'overdrive'
                  ? '#fde047'
                  : '#fbbf24',
      icon:
        sh.kind === 'fury'
          ? '🔥'
          : sh.kind === 'heal'
            ? '💚'
            : sh.kind === 'chaos'
              ? '🎲'
              : sh.kind === 'magnet'
                ? '🧲'
                : sh.kind === 'overdrive'
                  ? '⚡'
                  : '🪙',
    });
  }
  if (eng.merchant) {
    extraTargets.push({ x: eng.merchant.x, y: eng.merchant.y, color: '#fbbf24', icon: '🛒' });
  }
  for (const e of eng.enemies) {
    if (e.hp > 0 && e.type.id === 'treasure_goblin') {
      extraTargets.push({ x: e.x, y: e.y, color: '#fde047', icon: '💰' });
    }
  }
  for (const tgt of extraTargets) {
    const sx = tgt.x - camX;
    const sy = tgt.y - camY;
    if (sx >= 16 && sx <= viewW - 16 && sy >= 16 && sy <= viewH - 16) continue;
    const dx = tgt.x - p.x;
    const dy = tgt.y - p.y;
    const angle = Math.atan2(dy, dx);
    const { ix, iy } = clampToSafeBox(angle);
    ctx.save();
    ctx.translate(ix, iy);
    ctx.fillStyle = 'rgba(15, 11, 24, 0.9)';
    ctx.strokeStyle = tgt.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tgt.icon, 0, 1);
    ctx.restore();
  }

  ctx.restore();
}

export function drawMinimap(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, eng: EngineState): void {
  const p = eng.player;
  if (!p) return;

  const isMobile = viewW < 640;
  const size = isMobile ? 84 : 134;
  const pad = isMobile ? 10 : 18;
  const x0 = viewW - size - pad;
  const y0 = viewH - size - pad;
  const cx = x0 + size / 2;
  const cy = y0 + size / 2;
  const range = 1250;
  const scale = (size / 2 - 6) / range;

  ctx.save();

  // Frame
  ctx.fillStyle = 'rgba(10, 8, 18, 0.88)';
  ctx.strokeStyle = 'rgba(217, 170, 99, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x0, y0, size, size, 8);
  ctx.fill();
  ctx.stroke();

  // Clip interior
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 2, size - 4, size - 4, 6);
  ctx.clip();

  // Radar rings & crosshairs
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, y0);
  ctx.lineTo(cx, y0 + size);
  ctx.moveTo(x0, cy);
  ctx.lineTo(x0 + size, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, (size - 12) * 0.25, 0, Math.PI * 2);
  ctx.arc(cx, cy, (size - 12) * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // World roads & structures on minimap
  const tile = 96;
  const minCol = Math.floor((p.x - range) / tile);
  const maxCol = Math.floor((p.x + range) / tile);
  const minRow = Math.floor((p.y - range) / tile);
  const maxRow = Math.floor((p.y + range) / tile);

  const roadColor =
    eng.mapId === 'volcano'
      ? 'rgba(249, 115, 22, 0.34)'
      : eng.mapId === 'glacier'
        ? 'rgba(125, 211, 252, 0.32)'
        : eng.mapId === 'swamp'
          ? 'rgba(180, 140, 85, 0.34)'
          : 'rgba(148, 163, 184, 0.24)';

  const landmarkColor =
    eng.mapId === 'volcano'
      ? 'rgba(251, 146, 60, 0.85)'
      : eng.mapId === 'glacier'
        ? 'rgba(56, 189, 248, 0.85)'
        : eng.mapId === 'swamp'
          ? 'rgba(74, 222, 128, 0.85)'
          : 'rgba(56, 189, 248, 0.65)';

  for (let r = minRow; r <= maxRow; r++) {
    const roadR = isRoadRow(r, eng.mapId);
    for (let c = minCol; c <= maxCol; c++) {
      const roadC = isRoadCol(c, eng.mapId);
      const wx = (c + 0.5) * tile;
      const wy = (r + 0.5) * tile;
      const mx = cx + (wx - p.x) * scale;
      const my = cy + (wy - p.y) * scale;

      if (roadR || roadC) {
        ctx.fillStyle = roadColor;
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
        continue;
      }

      const h = tileHash(c, r, 1);
      if (h > 0.965) {
        ctx.fillStyle = landmarkColor;
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
      } else if (h > 0.865) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.fillRect(mx - 1, my - 1, 2, 2);
      }
    }
  }

  // Scattered pickups (non-xp or high-value)
  for (const pk of eng.pickups) {
    if (pk.kind === 'xp_blue') continue;
    const dx = pk.x - p.x;
    const dy = pk.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;

    if (pk.kind === 'chest') {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (pk.kind === 'magnet') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    } else if (pk.kind === 'heal') {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    } else if (pk.kind === 'gold') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.fillRect(mx - 1, my - 1, 2, 2);
    }
  }

  // Interactive shrines on minimap
  for (const sh of eng.shrines || []) {
    const dx = sh.x - p.x;
    const dy = sh.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;
    ctx.fillStyle = sh.kind === 'fury' ? '#f97316' : sh.kind === 'heal' ? '#4ade80' : '#fbbf24';
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.6, -2.6, 5.2, 5.2);
    ctx.restore();
  }

  // Wandering Merchant on minimap
  if (eng.merchant) {
    const dx = eng.merchant.x - p.x;
    const dy = eng.merchant.y - p.y;
    if (Math.abs(dx) <= range && Math.abs(dy) <= range) {
      const mx = cx + dx * scale;
      const my = cy + dy * scale;
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.fillRect(mx - 3, my - 3, 6, 6);
      ctx.strokeRect(mx - 3, my - 3, 6, 6);
    }
  }

  // Enemies
  for (const e of eng.enemies) {
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;

    if (e.isBoss) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (e.isMiniBoss) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.fillRect(mx - 1.2, my - 1.2, 2.4, 2.4);
    }
  }

  // Player directional marker at center
  const angle = Math.atan2(p.facingY, p.facingX);
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(5.5, 0);
  ctx.lineTo(-4, -3.5);
  ctx.lineTo(-2.5, 0);
  ctx.lineTo(-4, 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Mini label
  ctx.save();
  ctx.font = '800 9px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
  ctx.fillText('MAPA', cx, y0 + 11);
  ctx.restore();
}
