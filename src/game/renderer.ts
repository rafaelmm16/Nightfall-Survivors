import { WEAPONS } from './data';
import { EngineState } from './types';

function tileHash(c: number, r: number, salt = 0): number {
  const x = Math.sin(c * 12.9898 + r * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  camY: number,
  time = 0
): void {
  ctx.fillStyle = '#151321';
  ctx.fillRect(0, 0, width, height);

  const tile = 96;
  const startCol = Math.floor(camX / tile) - 1;
  const endCol = startCol + Math.ceil(width / tile) + 3;
  const startRow = Math.floor(camY / tile) - 1;
  const endRow = startRow + Math.ceil(height / tile) + 3;

  ctx.lineWidth = 1.5;
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const sx = c * tile - camX;
      const sy = r * tile - camY;
      const hash = tileHash(c, r, 1);
      const subHash = tileHash(c, r, 2);

      // Base stone / earth tile variation
      ctx.fillStyle =
        hash > 0.72 ? '#27233b' : hash > 0.42 ? '#211e33' : hash > 0.18 ? '#1d2232' : '#1b1f2c';
      ctx.fillRect(sx + 2, sy + 2, tile - 4, tile - 4);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.strokeRect(sx + 2, sy + 2, tile - 4, tile - 4);

      // Subtle moss or crack detail
      if (subHash < 0.22) {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.05)';
        ctx.beginPath();
        ctx.ellipse(sx + 24 + subHash * 120, sy + 30 + hash * 40, 14, 8, subHash * 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (subHash > 0.82) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.moveTo(sx + 18, sy + 24);
        ctx.lineTo(sx + 46, sy + 52);
        ctx.lineTo(sx + 68, sy + 44);
        ctx.stroke();
      }

      const cx = sx + tile * 0.5 + (subHash - 0.5) * 20;
      const cy = sy + tile * 0.5 + (hash - 0.5) * 16;

      if (hash > 0.965) {
        // Ruined stone pillar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 6, cy + 16, 18, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#3f3b59';
        ctx.fillRect(cx - 12, cy - 22, 24, 34);
        ctx.fillStyle = '#524d73';
        ctx.fillRect(cx - 15, cy + 6, 30, 8);
        ctx.fillStyle = '#645e8a';
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy - 22);
        ctx.lineTo(cx - 4, cy - 29);
        ctx.lineTo(cx + 6, cy - 24);
        ctx.lineTo(cx + 12, cy - 22);
        ctx.closePath();
        ctx.fill();
      } else if (hash > 0.935) {
        // Gothic tombstone
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.beginPath();
        ctx.ellipse(cx + 4, cy + 14, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 10, Math.PI, 0);
        ctx.lineTo(cx + 10, cy + 12);
        ctx.lineTo(cx - 10, cy + 12);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 10);
        ctx.lineTo(cx, cy + 3);
        ctx.moveTo(cx - 5, cy - 5);
        ctx.lineTo(cx + 5, cy - 5);
        ctx.stroke();
      } else if (hash > 0.91) {
        // Flickering stone brazier
        const flicker = Math.sin(time * 8 + c * 3.1 + r * 5.7) * 2.2;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy - 4, 28 + flicker * 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#334155';
        ctx.fillRect(cx - 10, cy, 20, 10);
        ctx.fillStyle = '#475569';
        ctx.fillRect(cx - 13, cy - 4, 26, 5);

        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(cx, cy - 7, 7 + flicker * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(cx, cy - 8, 3.8 + flicker * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (hash > 0.88) {
        // Twisted dead tree
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(cx + 5, cy + 16, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#4a3525';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 15);
        ctx.lineTo(cx - 2, cy - 10);
        ctx.lineTo(cx - 14, cy - 22);
        ctx.moveTo(cx - 2, cy - 6);
        ctx.lineTo(cx + 13, cy - 18);
        ctx.stroke();
        ctx.lineWidth = 1.5;
      } else if (hash > 0.85) {
        // Crumbling mossy wall / boulders
        ctx.fillStyle = '#334155';
        ctx.fillRect(cx - 18, cy - 4, 17, 12);
        ctx.fillRect(cx + 1, cy - 2, 15, 10);
        ctx.fillStyle = '#475569';
        ctx.fillRect(cx - 12, cy - 10, 14, 8);
        ctx.fillStyle = 'rgba(74, 222, 128, 0.28)';
        ctx.fillRect(cx - 16, cy - 4, 9, 4);
      } else if (hash < 0.03) {
        // Arcane floor circle
        ctx.fillStyle = 'rgba(167, 139, 250, 0.14)';
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.25)';
        ctx.beginPath();
        ctx.arc(cx, cy, 21, 0, Math.PI * 2);
        ctx.stroke();
      } else if (hash < 0.085) {
        // Scattered bones
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy + 4);
        ctx.lineTo(cx + 8, cy - 4);
        ctx.moveTo(cx - 5, cy - 6);
        ctx.lineTo(cx + 6, cy + 6);
        ctx.stroke();
        ctx.lineWidth = 1.5;
      } else if (hash < 0.13) {
        // Scattered broken crate / wood planks
        ctx.fillStyle = 'rgba(146, 64, 14, 0.45)';
        ctx.fillRect(cx - 9, cy - 5, 16, 11);
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
        ctx.strokeRect(cx - 9, cy - 5, 16, 11);
      }
    }
  }
}

export function renderGame(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, eng: EngineState): void {
  const viewW = canvas.clientWidth || window.innerWidth || canvas.width;
  const viewH = canvas.clientHeight || window.innerHeight || canvas.height;
  const p = eng.player;
  if (!p) {
    drawBackground(
      ctx,
      viewW,
      viewH,
      performance.now() * 0.02,
      performance.now() * 0.01,
      performance.now() * 0.001
    );
    return;
  }

  const shakeX = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const shakeY = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const camX = p.x - viewW / 2 + shakeX;
  const camY = p.y - viewH / 2 + shakeY;

  drawBackground(ctx, viewW, viewH, camX, camY, eng.elapsed);

  if (p.weapons.aura) {
    const aState = p.weapons.aura;
    const aStats = WEAPONS.aura.getStats(aState.level, aState.evolved);
    const r = aStats.radius ?? 74;
    const px = p.x - camX;
    const py = p.y - camY;
    ctx.save();
    const auraGrad = ctx.createRadialGradient(px, py, r * 0.2, px, py, r);
    auraGrad.addColorStop(0, 'rgba(0,0,0,0)');
    auraGrad.addColorStop(1, aState.evolved ? 'rgba(244, 63, 94, 0.22)' : 'rgba(168, 85, 247, 0.18)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(px, py);
    ctx.rotate(eng.elapsed * 0.9);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = aState.evolved ? 'rgba(251, 113, 133, 0.65)' : 'rgba(192, 132, 252, 0.52)';
    ctx.lineWidth = aState.evolved ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const minX = camX - 70;
  const maxX = camX + viewW + 70;
  const minY = camY - 70;
  const maxY = camY + viewH + 70;

  for (const pk of eng.pickups) {
    if (pk.x >= minX && pk.x <= maxX && pk.y >= minY && pk.y <= maxY) {
      pk.draw(ctx, camX, camY, eng.elapsed);
    }
  }

  for (const fx of eng.visualEffects) {
    const alpha = Math.max(0, fx.life / fx.maxLife);
    ctx.save();
    if (fx.kind === 'whip') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const dir = fx.dir ?? 1;
      const range = fx.range ?? 135;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.evolved ? 'rgba(244, 63, 94, 0.4)' : 'rgba(253, 164, 175, 0.35)';
      ctx.lineWidth = (fx.evolved ? 22 : 16) * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + dir * range * 0.55, sy - 30, sx + dir * range, sy + 6);
      ctx.stroke();

      ctx.strokeStyle = fx.evolved ? '#fb7185' : '#ffe4e6';
      ctx.lineWidth = (fx.evolved ? 7 : 5) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + dir * range * 0.55, sy - 30, sx + dir * range, sy + 6);
      ctx.stroke();
    } else if (fx.kind === 'lightning') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const rad = fx.radius ?? 46;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.4)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sx + (Math.random() - 0.5) * 18, sy - 280);
      ctx.lineTo(sx - 16, sy - 160);
      ctx.lineTo(sx + 14, sy - 85);
      ctx.lineTo(sx - 6, sy - 35);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(sx, sy, rad * (1.15 - alpha * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (fx.kind === 'aura') {
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = '#d8b4fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx.x - camX, fx.y - camY, (fx.radius ?? 74) * (1.05 - alpha * 0.18), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'explosion') {
      const ex = fx.x - camX;
      const ey = fx.y - camY;
      const er = (fx.radius ?? 60) * (1.12 - alpha * 0.35);
      ctx.globalAlpha = alpha * 0.78;
      const eGrad = ctx.createRadialGradient(ex, ey, 4, ex, ey, er);
      eGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      eGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.35)');
      eGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = fx.evolved ? '#fef08a' : '#fb923c';
      ctx.lineWidth = 3.5 * alpha;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5 * alpha;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const e of eng.enemies) {
    if (e.x >= minX && e.x <= maxX && e.y >= minY && e.y <= maxY) {
      e.draw(ctx, camX, camY, eng.elapsed);
    }
  }
  for (const proj of eng.projectiles) {
    if (proj.x >= minX && proj.x <= maxX && proj.y >= minY && proj.y <= maxY) {
      proj.draw(ctx, camX, camY);
    }
  }
  if (eng.activeChallenge) {
    const ch = eng.activeChallenge;
    const px = p.x - camX;
    const py = p.y - camY + 6;
    const pct = Math.max(0, Math.min(1, ch.progress / ch.target));
    const pulse = 1 + Math.sin(eng.elapsed * 5) * 0.05;
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, 28 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    if (pct > 0) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(px, py, 28 * pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }
    ctx.restore();
  }
  p.draw(ctx, camX, camY, eng.elapsed);

  if (p.weapons.orbs) {
    const oState = p.weapons.orbs;
    const oStats = WEAPONS.orbs.getStats(oState.level, oState.evolved);
    const count = oStats.count ?? 2;
    const radius = oStats.radius ?? 78;
    for (let i = 0; i < count; i++) {
      const a = eng.orbAngle + (i * Math.PI * 2) / count;
      const ox = p.x + Math.cos(a) * radius - camX;
      const oy = p.y + Math.sin(a) * radius - camY;
      ctx.fillStyle = oState.evolved ? 'rgba(251, 191, 36, 0.28)' : 'rgba(168, 85, 247, 0.28)';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 17 : 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = oState.evolved ? '#f59e0b' : '#c084fc';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 13 : 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox, oy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const pt of eng.particles) {
    if (pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY) {
      pt.draw(ctx, camX, camY);
    }
  }
  for (const ft of eng.floatingTexts) {
    if (ft.x >= minX && ft.x <= maxX && ft.y >= minY && ft.y <= maxY) {
      ft.draw(ctx, camX, camY);
    }
  }

  const grad = ctx.createRadialGradient(
    viewW / 2,
    viewH / 2,
    40,
    viewW / 2,
    viewH / 2,
    Math.max(viewW, viewH) * 0.78
  );
  grad.addColorStop(0, 'rgba(255, 220, 150, 0.08)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  if (eng.bannerTimer > 0 && eng.bannerText) {
    const alpha = Math.min(1, eng.bannerTimer * 1.3);
    ctx.save();
    ctx.globalAlpha = alpha;
    const isMobile = viewW < 640;
    ctx.font = isMobile ? '900 14px "Segoe UI", sans-serif' : '900 18px "Segoe UI", sans-serif';
    const textW = ctx.measureText(eng.bannerText).width;
    const boxW = Math.min(viewW - 24, Math.max(260, textW + 48));
    const boxH = eng.activeChallenge ? 54 : 42;
    const bx = viewW / 2 - boxW / 2;
    const hasBoss = eng.enemies.some((e) => e.isBoss && e.hp > 0);
    const by = hasBoss ? 146 : isMobile ? 114 : 92;

    const bgGrad = ctx.createLinearGradient(bx, by, bx + boxW, by);
    bgGrad.addColorStop(0, 'rgba(12, 10, 18, 0.1)');
    bgGrad.addColorStop(0.18, 'rgba(20, 16, 30, 0.94)');
    bgGrad.addColorStop(0.82, 'rgba(20, 16, 30, 0.94)');
    bgGrad.addColorStop(1, 'rgba(12, 10, 18, 0.1)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(eng.bannerText, viewW / 2, by + 26);

    if (eng.activeChallenge && eng.bannerText.includes('MISSÃO')) {
      ctx.font = isMobile ? '700 11px "Segoe UI", sans-serif' : '700 12px "Segoe UI", sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(
        `Meta: ${eng.activeChallenge.target} • Tempo: ${eng.activeChallenge.duration}s • Recompensa: +${eng.activeChallenge.rewardGold}🪙`,
        viewW / 2,
        by + 44
      );
    }
    ctx.restore();
  }

  if (eng.state !== 'menu') {
    drawMinimap(ctx, viewW, viewH, eng);
  }
}

function drawMinimap(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, eng: EngineState): void {
  const p = eng.player;
  if (!p) return;

  const isMobile = viewW < 640;
  const size = isMobile ? 96 : 132;
  const pad = isMobile ? 14 : 18;
  const x0 = viewW - size - pad;
  const y0 = viewH - size - pad;
  const cx = x0 + size / 2;
  const cy = y0 + size / 2;
  const range = 1250;
  const scale = (size / 2 - 6) / range;

  ctx.save();

  // Frame
  ctx.fillStyle = 'rgba(11, 9, 20, 0.82)';
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x0, y0, size, size, 12);
  ctx.fill();
  ctx.stroke();

  // Clip interior
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 2, size - 4, size - 4, 10);
  ctx.clip();

  // Radar rings & crosshairs
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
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

  // World structures on minimap
  const tile = 96;
  const minCol = Math.floor((p.x - range) / tile);
  const maxCol = Math.floor((p.x + range) / tile);
  const minRow = Math.floor((p.y - range) / tile);
  const maxRow = Math.floor((p.y + range) / tile);

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      const h = tileHash(c, r, 1);
      if (h <= 0.85) continue;
      const wx = (c + 0.5) * tile;
      const wy = (r + 0.5) * tile;
      const mx = cx + (wx - p.x) * scale;
      const my = cy + (wy - p.y) * scale;
      if (h > 0.91 && h <= 0.935) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.55)';
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
      } else {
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
      ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
      ctx.fill();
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
  ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
  ctx.fillText('MAPA', cx, y0 + 11);
  ctx.restore();
}

