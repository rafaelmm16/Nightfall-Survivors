import { getPickupSprite } from '../sprites';
import { EngineState } from '../types';
import { isRoadCol, isRoadRow, tileHash } from '../worldBackground';

type PointerKind =
  | 'chest'
  | 'boss'
  | 'bounty'
  | 'merchant'
  | 'goblin'
  | 'fury'
  | 'heal'
  | 'gold'
  | 'chaos'
  | 'magnet'
  | 'overdrive';

function getShrineColor(kind: 'fury' | 'heal' | 'gold' | 'chaos' | 'magnet' | 'overdrive'): string {
  if (kind === 'fury') return '#d96b2b';
  if (kind === 'heal') return '#569c68';
  if (kind === 'chaos') return '#9c78b8';
  if (kind === 'magnet') return '#6e99ab';
  return '#cfa34e';
}

function drawIndicatorSymbol(ctx: CanvasRenderingContext2D, kind: PointerKind, color: string): void {
  if (kind === 'chest') {
    const sp = getPickupSprite('chest');
    if (sp) {
      ctx.drawImage(sp, -9, -9, 18, 18);
      return;
    }
  }
  if (kind === 'gold' || kind === 'goblin') {
    const sp = getPickupSprite('gold');
    if (sp) {
      ctx.drawImage(sp, -8, -8, 16, 16);
      return;
    }
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'boss' || kind === 'bounty') {
    // Crown silhouette
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-6, -3);
    ctx.lineTo(-2.5, 0.5);
    ctx.lineTo(0, -5);
    ctx.lineTo(2.5, 0.5);
    ctx.lineTo(6, -3);
    ctx.lineTo(6, 4);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'merchant') {
    // Awning / scale triangle
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-6, -1);
    ctx.lineTo(0, -6);
    ctx.lineTo(6, -1);
    ctx.lineTo(6, 4);
    ctx.closePath();
    ctx.stroke();
    ctx.fillRect(-2, 0, 4, 4);
  } else if (kind === 'fury') {
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.quadraticCurveTo(5, -1, 3.5, 4);
    ctx.quadraticCurveTo(0, 6.5, -3.5, 4);
    ctx.quadraticCurveTo(-5, -1, 0, -6.5);
    ctx.fill();
  } else if (kind === 'heal') {
    ctx.fillRect(-1.8, -5.5, 3.6, 11);
    ctx.fillRect(-5.5, -1.8, 11, 3.6);
  } else if (kind === 'magnet') {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI, false);
    ctx.moveTo(-4.5, 0);
    ctx.lineTo(-4.5, -4.5);
    ctx.moveTo(4.5, 0);
    ctx.lineTo(4.5, -4.5);
    ctx.stroke();
  } else if (kind === 'overdrive') {
    ctx.beginPath();
    ctx.moveTo(1.5, -6.5);
    ctx.lineTo(-3.5, 0.5);
    ctx.lineTo(0.5, 0.5);
    ctx.lineTo(-1.5, 6.5);
    ctx.lineTo(3.5, -0.5);
    ctx.lineTo(-0.5, -0.5);
    ctx.closePath();
    ctx.fill();
  } else {
    // Chaos star
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4;
      const r = i % 2 === 0 ? 6 : 2.4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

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
  const sideMargin = isMobile ? 28 : 42;
  const topMargin = isMobile ? 124 : 74;
  const bottomMargin = isMobile ? 110 : 62;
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

  const targets: Array<{ x: number; y: number; color: string; kind: PointerKind }> = [];

  for (const pk of eng.pickups) {
    if (pk.kind === 'chest') {
      targets.push({ x: pk.x, y: pk.y, color: '#cfa34e', kind: 'chest' });
    }
  }

  for (const sh of eng.shrines || []) {
    targets.push({ x: sh.x, y: sh.y, color: getShrineColor(sh.kind), kind: sh.kind });
  }

  if (eng.merchant) {
    targets.push({ x: eng.merchant.x, y: eng.merchant.y, color: '#cfa34e', kind: 'merchant' });
  }

  for (const e of eng.enemies) {
    if (e.hp <= 0) continue;
    if (e.isBoss) {
      targets.push({ x: e.x, y: e.y, color: '#c42b39', kind: 'boss' });
    } else if (e.isBounty) {
      targets.push({ x: e.x, y: e.y, color: '#fde047', kind: 'bounty' });
    } else if (e.type.id === 'treasure_goblin') {
      targets.push({ x: e.x, y: e.y, color: '#e6c987', kind: 'goblin' });
    }
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  for (const tgt of targets) {
    const sx = tgt.x - camX;
    const sy = tgt.y - camY;
    if (sx >= 20 && sx <= viewW - 20 && sy >= 20 && sy <= viewH - 20) continue;

    const dx = tgt.x - p.x;
    const dy = tgt.y - p.y;
    const distMeters = Math.max(1, Math.round(Math.hypot(dx, dy) / 14));
    const angle = Math.atan2(dy, dx);
    const { ix, iy } = clampToSafeBox(angle);

    ctx.save();
    ctx.translate(ix, iy);

    // Directional iron-brass pointer arrow
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = tgt.color;
    ctx.beginPath();
    ctx.moveTo(23, 0);
    ctx.lineTo(15, -5.5);
    ctx.lineTo(15, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Chiseled octagonal dark-iron badge
    ctx.fillStyle = 'rgba(18, 15, 14, 0.95)';
    ctx.strokeStyle = tgt.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let s = 0; s < 8; s++) {
      const a = (Math.PI * 2 * s) / 8 + Math.PI / 8;
      const px = Math.cos(a) * 14.5;
      const py = Math.sin(a) * 14.5;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawIndicatorSymbol(ctx, tgt.kind, tgt.color);

    // Distance tag below badge
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(12, 10, 9, 0.85)';
    ctx.fillRect(-15, 16, 30, 11);
    ctx.fillStyle = '#ebe2d0';
    ctx.fillText(`${distMeters}m`, 0, 17);

    ctx.restore();
  }

  ctx.restore();
}

export function drawMinimap(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, eng: EngineState): void {
  const p = eng.player;
  if (!p) return;

  const isMobile = viewW < 640;
  const isTouchLayout = isMobile || Boolean(eng.isTouch);
  const size = isMobile ? 78 : isTouchLayout ? 108 : 136;
  const pad = isMobile ? 10 : 16;
  const x0 = isTouchLayout ? pad : viewW - size - pad;
  const y0 = viewH - size - pad;
  const cx = x0 + size / 2;
  const cy = y0 + size / 2;
  const range = 1250;
  const scale = (size / 2 - 6) / range;

  ctx.save();

  // Wrought-iron minimap frame
  ctx.fillStyle = 'rgba(16, 14, 13, 0.93)';
  ctx.fillRect(x0, y0, size, size);

  const borderTint =
    eng.nightEvent?.kind === 'blood_moon'
      ? '#c42b39'
      : eng.nightEvent?.kind === 'meteor_rain'
        ? '#ea580c'
        : eng.nightEvent?.kind === 'treasure_rush'
          ? '#d9a940'
          : eng.nightEvent?.kind === 'arcane_storm'
            ? '#38bdf8'
            : eng.nightEvent?.kind === 'eclipse_rift'
              ? '#a855f7'
              : eng.nightEvent?.kind === 'swarm'
                ? '#c2410c'
                : eng.eclipseArena
                  ? '#9c78b8'
                  : '#52473f';
  ctx.strokeStyle = borderTint;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, size - 1, size - 1);

  // Brass corner brackets
  ctx.fillStyle = '#9c7a43';
  ctx.fillRect(x0, y0, 10, 2);
  ctx.fillRect(x0, y0, 2, 10);
  ctx.fillRect(x0 + size - 10, y0, 10, 2);
  ctx.fillRect(x0 + size - 2, y0, 2, 10);
  ctx.fillRect(x0, y0 + size - 2, 10, 2);
  ctx.fillRect(x0, y0 + size - 10, 2, 10);
  ctx.fillRect(x0 + size - 10, y0 + size - 2, 10, 2);
  ctx.fillRect(x0 + size - 2, y0 + size - 10, 2, 10);

  // Clip interior
  ctx.beginPath();
  ctx.rect(x0 + 2, y0 + 2, size - 4, size - 4);
  ctx.clip();

  // Subtle compass crosshairs & range rings
  ctx.strokeStyle = 'rgba(182, 168, 149, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, y0);
  ctx.lineTo(cx, y0 + size);
  ctx.moveTo(x0, cy);
  ctx.lineTo(x0 + size, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, (size - 12) * 0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, (size - 12) * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // World roads & structures
  const tile = 96;
  const minCol = Math.floor((p.x - range) / tile);
  const maxCol = Math.floor((p.x + range) / tile);
  const minRow = Math.floor((p.y - range) / tile);
  const maxRow = Math.floor((p.y + range) / tile);

  const roadColor =
    eng.mapId === 'volcano'
      ? 'rgba(196, 104, 53, 0.34)'
      : eng.mapId === 'glacier'
        ? 'rgba(110, 153, 171, 0.32)'
        : eng.mapId === 'swamp'
          ? 'rgba(140, 122, 82, 0.34)'
          : eng.mapId === 'cathedral'
            ? 'rgba(190, 24, 93, 0.38)'
            : eng.mapId === 'abyss'
              ? 'rgba(168, 85, 247, 0.38)'
              : eng.mapId === 'desert'
                ? 'rgba(245, 158, 11, 0.36)'
                : eng.mapId === 'citadel'
                  ? 'rgba(56, 189, 248, 0.38)'
                  : eng.mapId === 'blood_forest'
                    ? 'rgba(225, 29, 72, 0.36)'
                    : eng.mapId === 'sunken_ruins'
                      ? 'rgba(20, 184, 166, 0.36)'
                      : 'rgba(125, 112, 97, 0.24)';

  const landmarkColor =
    eng.mapId === 'volcano'
      ? 'rgba(217, 107, 43, 0.8)'
      : eng.mapId === 'glacier'
        ? 'rgba(110, 153, 171, 0.8)'
        : eng.mapId === 'swamp'
          ? 'rgba(86, 156, 104, 0.8)'
          : eng.mapId === 'cathedral'
            ? 'rgba(214, 171, 82, 0.85)'
            : eng.mapId === 'abyss'
              ? 'rgba(192, 132, 252, 0.85)'
              : eng.mapId === 'desert'
                ? 'rgba(251, 191, 36, 0.85)'
                : eng.mapId === 'citadel'
                  ? 'rgba(56, 189, 248, 0.88)'
                  : eng.mapId === 'blood_forest'
                    ? 'rgba(251, 113, 133, 0.85)'
                    : eng.mapId === 'sunken_ruins'
                      ? 'rgba(45, 212, 191, 0.86)'
                      : 'rgba(156, 122, 67, 0.65)';

  // Draw road grid lines directly in O(rows + cols) instead of O(rows * cols) per-tile fillRects
  ctx.fillStyle = roadColor;
  for (let r = minRow; r <= maxRow; r++) {
    if (!isRoadRow(r, eng.mapId)) continue;
    const my = cy + ((r + 0.5) * tile - p.y) * scale;
    ctx.fillRect(x0 + 2, my - 1, size - 4, 2);
  }
  for (let c = minCol; c <= maxCol; c++) {
    if (!isRoadCol(c, eng.mapId)) continue;
    const mx = cx + ((c + 0.5) * tile - p.x) * scale;
    ctx.fillRect(mx - 1, y0 + 2, 2, size - 4);
  }

  // Only plot major landmarks on larger desktop minimaps to save hundreds of draw calls on mobile
  if (!isTouchLayout) {
    ctx.fillStyle = landmarkColor;
    for (let r = minRow; r <= maxRow; r += 2) {
      for (let c = minCol; c <= maxCol; c += 2) {
        if (tileHash(c, r, 1) > 0.965) {
          const mx = cx + ((c + 0.5) * tile - p.x) * scale;
          const my = cy + ((r + 0.5) * tile - p.y) * scale;
          ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
        }
      }
    }
  }

  // Biome Zones on minimap
  for (const z of eng.biomeZones || []) {
    const dx = z.x - p.x;
    const dy = z.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;
    const mr = Math.max(3, z.radius * scale);
    ctx.fillStyle =
      z.kind === 'magma'
        ? 'rgba(217, 100, 38, 0.28)'
        : z.kind === 'frost'
          ? 'rgba(108, 169, 194, 0.28)'
          : z.kind === 'acid'
            ? 'rgba(102, 168, 68, 0.28)'
            : z.kind === 'sanctified'
              ? 'rgba(225, 29, 72, 0.32)'
              : z.kind === 'void_well'
                ? 'rgba(168, 85, 247, 0.34)'
                : z.kind === 'sandstorm'
                  ? 'rgba(245, 158, 11, 0.32)'
                  : z.kind === 'storm_spire'
                    ? 'rgba(56, 189, 248, 0.34)'
                    : z.kind === 'blood_bloom'
                      ? 'rgba(225, 29, 72, 0.34)'
                      : z.kind === 'tidal_surge'
                        ? 'rgba(20, 184, 166, 0.34)'
                        : 'rgba(166, 124, 196, 0.32)';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eclipse Arena boundary & Pillars on minimap
  if (eng.eclipseArena) {
    const arena = eng.eclipseArena;
    const amx = cx + (arena.cx - p.x) * scale;
    const amy = cy + (arena.cy - p.y) * scale;
    ctx.strokeStyle = arena.phase === 3 ? '#c42b39' : '#9c78b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(amx, amy, arena.radius * scale, 0, Math.PI * 2);
    ctx.stroke();

    for (const pil of arena.pillars) {
      const pmx = cx + (pil.x - p.x) * scale;
      const pmy = cy + (pil.y - p.y) * scale;
      ctx.fillStyle = '#d8c2eb';
      ctx.fillRect(pmx - 2, pmy - 2, 4, 4);
    }
  }

  // Pickups
  for (const pk of eng.pickups) {
    if (pk.kind === 'xp_blue') continue;
    const dx = pk.x - p.x;
    const dy = pk.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;

    if (pk.kind === 'chest') {
      ctx.fillStyle = '#cfa34e';
      ctx.beginPath();
      ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ebe2d0';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (pk.kind === 'magnet') {
      ctx.fillStyle = '#6e99ab';
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    } else if (pk.kind === 'heal') {
      ctx.fillStyle = '#569c68';
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    } else if (pk.kind === 'gold') {
      ctx.fillStyle = 'rgba(207, 163, 78, 0.72)';
      ctx.fillRect(mx - 1, my - 1, 2, 2);
    } else if (
      pk.kind === 'nuke' ||
      pk.kind === 'freeze_all' ||
      pk.kind === 'frenzy_orb' ||
      pk.kind === 'overdrive_orb' ||
      pk.kind === 'shield_orb' ||
      pk.kind === 'blood_chalice' ||
      pk.kind === 'chrono_orb' ||
      pk.kind === 'golden_nova'
    ) {
      ctx.fillStyle =
        pk.kind === 'nuke' || pk.kind === 'golden_nova'
          ? '#fde047'
          : pk.kind === 'blood_chalice'
            ? '#f43f5e'
            : pk.kind === 'chrono_orb'
              ? '#67e8f9'
              : pk.kind === 'freeze_all' || pk.kind === 'shield_orb'
                ? '#38bdf8'
                : pk.kind === 'overdrive_orb'
                  ? '#e879f9'
                  : '#fb923c';
      ctx.beginPath();
      ctx.arc(mx, my, pk.kind === 'blood_chalice' || pk.kind === 'chrono_orb' || pk.kind === 'golden_nova' ? 2.8 : 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (pk.kind === 'blood_chalice' || pk.kind === 'chrono_orb' || pk.kind === 'golden_nova') {
        ctx.strokeStyle = '#ebe2d0';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }

  // Shrines (rotated diamond with border)
  for (const sh of eng.shrines || []) {
    const dx = sh.x - p.x;
    const dy = sh.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;
    const col = getShrineColor(sh.kind);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = col;
    ctx.fillRect(-3, -3, 6, 6);
    ctx.strokeStyle = '#ebe2d0';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-3, -3, 6, 6);
    ctx.restore();
  }

  // Volatile Elemental Traps (small glowing triangle markers)
  for (const tr of eng.volatileTraps || []) {
    const dx = tr.x - p.x;
    const dy = tr.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;
    ctx.fillStyle =
      tr.kind === 'fire_keg'
        ? '#f97316'
        : tr.kind === 'frost_crystal'
          ? '#38bdf8'
          : tr.kind === 'storm_coil'
            ? '#fde047'
            : '#c084fc';
    ctx.beginPath();
    ctx.moveTo(mx, my - 3.2);
    ctx.lineTo(mx + 3, my + 2.4);
    ctx.lineTo(mx - 3, my + 2.4);
    ctx.closePath();
    ctx.fill();
  }

  // Wandering Merchant
  if (eng.merchant) {
    const dx = eng.merchant.x - p.x;
    const dy = eng.merchant.y - p.y;
    if (Math.abs(dx) <= range && Math.abs(dy) <= range) {
      const mx = cx + dx * scale;
      const my = cy + dy * scale;
      ctx.fillStyle = '#cfa34e';
      ctx.strokeStyle = '#ebe2d0';
      ctx.lineWidth = 1;
      ctx.fillRect(mx - 3.2, my - 3.2, 6.4, 6.4);
      ctx.strokeRect(mx - 3.2, my - 3.2, 6.4, 6.4);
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
      ctx.fillStyle = '#c42b39';
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e6c987';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (e.isBounty) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (e.isMiniBoss) {
      ctx.fillStyle = '#cfa34e';
      ctx.beginPath();
      ctx.arc(mx, my, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type.id === 'treasure_goblin') {
      ctx.fillStyle = '#f0d89e';
      ctx.beginPath();
      ctx.arc(mx, my, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(184, 58, 68, 0.82)';
      ctx.fillRect(mx - 1.1, my - 1.1, 2.2, 2.2);
    }
  }

  // Co-op Player 2 marker
  if (eng.coOpMode && eng.player2 && eng.player2.hp > 0) {
    const p2dx = eng.player2.x - p.x;
    const p2dy = eng.player2.y - p.y;
    if (Math.abs(p2dx) <= range && Math.abs(p2dy) <= range) {
      const p2mx = cx + p2dx * scale;
      const p2my = cy + p2dy * scale;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(p2mx, p2my, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ebe2d0';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Player directional marker at center
  const angle = Math.atan2(p.facingY, p.facingX);
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = '#ebe2d0';
  ctx.beginPath();
  ctx.moveTo(5.5, 0);
  ctx.lineTo(-4, -3.5);
  ctx.lineTo(-2.2, 0);
  ctx.lineTo(-4, 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Header label
  ctx.save();
  ctx.font = '700 8.5px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(230, 201, 135, 0.85)';
  ctx.fillText('MAPA', cx, y0 + 11);
  ctx.restore();
}
