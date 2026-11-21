import { EngineState } from '../types';

export function renderWorldEntities(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  eng: EngineState
): void {
  if (eng.biomeZones && eng.biomeZones.length > 0) {
    for (const z of eng.biomeZones) {
      if (z.x < minX - 80 || z.x > maxX + 80 || z.y < minY - 80 || z.y > maxY + 80) continue;
      const zx = z.x - camX;
      const zy = z.y - camY;
      const zColor =
        z.kind === 'magma'
          ? '#f97316'
          : z.kind === 'frost'
            ? '#38bdf8'
            : z.kind === 'acid'
              ? '#4ade80'
              : '#a855f7';
      const alpha = Math.min(1, z.life / 2);
      const pulseR = z.radius * (0.94 + Math.sin(eng.elapsed * 4 + zx * 0.02) * 0.06);
      ctx.save();
      ctx.globalAlpha = alpha;
      const zGrad = ctx.createRadialGradient(zx, zy, 6, zx, zy, pulseR);
      zGrad.addColorStop(0, `${zColor}48`);
      zGrad.addColorStop(0.65, `${zColor}22`);
      zGrad.addColorStop(1, `${zColor}05`);
      ctx.fillStyle = zGrad;
      ctx.beginPath();
      ctx.arc(zx, zy, pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `${zColor}99`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(zx, zy, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (eng.shrines && eng.shrines.length > 0) {
    for (const sh of eng.shrines) {
      if (sh.x < minX - 60 || sh.x > maxX + 60 || sh.y < minY - 60 || sh.y > maxY + 60) continue;
      const sx = sh.x - camX;
      const sy = sh.y - camY;
      const color =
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
                  : '#fbbf24';
      const label =
        sh.kind === 'fury'
          ? '🔥 FÚRIA'
          : sh.kind === 'heal'
            ? '💚 CURA'
            : sh.kind === 'chaos'
              ? '🎲 CAOS'
              : sh.kind === 'magnet'
                ? '🧲 ÍMÃ'
                : sh.kind === 'overdrive'
                  ? '⚡ CARGA'
                  : '🪙 OURO';
      const pct = Math.min(1, sh.progress / sh.duration);

      ctx.save();
      const beamGrad = ctx.createLinearGradient(sx, sy, sx, sy - 64);
      beamGrad.addColorStop(0, `${color}44`);
      beamGrad.addColorStop(1, `${color}00`);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(sx - 12, sy - 64, 24, 64);

      ctx.fillStyle = `${color}24`;
      ctx.beginPath();
      ctx.arc(sx, sy, sh.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${color}99`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(sx, sy, sh.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (pct > 0) {
        ctx.setLineDash([]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sx, sy, sh.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      }

      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.fillText(label, sx, sy - sh.radius - 8);
      ctx.restore();
    }
  }

  for (const d of eng.destructibles || []) {
    if (d.x < minX - 24 || d.x > maxX + 24 || d.y < minY - 24 || d.y > maxY + 24) continue;
    const dx = d.x - camX;
    const dy = d.y - camY;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(dx, dy + 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (d.kind === 'urn') {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(dx - 5, dy - 13, 10, 4);
    } else {
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.8;
      ctx.fillRect(dx - 11, dy - 11, 22, 22);
      ctx.strokeRect(dx - 11, dy - 11, 22, 22);
      ctx.beginPath();
      ctx.moveTo(dx - 11, dy - 11);
      ctx.lineTo(dx + 11, dy + 11);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const pk of eng.pickups) {
    if (pk.x >= minX && pk.x <= maxX && pk.y >= minY && pk.y <= maxY) {
      pk.draw(ctx, camX, camY, eng.elapsed);
    }
  }

  // Wandering Merchant NPC
  if (eng.merchant) {
    const m = eng.merchant;
    if (m.x >= minX - 60 && m.x <= maxX + 60 && m.y >= minY - 60 && m.y <= maxY + 60) {
      const mx = m.x - camX;
      const my = m.y - camY;
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.beginPath();
      ctx.arc(mx, my, m.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(mx, my, m.radius + Math.sin(eng.elapsed * 5) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '22px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🛒', mx, my);
      ctx.font = '800 10px "Segoe UI", sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`MERCADOR (${Math.ceil(m.life)}s)`, mx, my - m.radius - 8);
      ctx.restore();
    }
  }

  // Final Boss Eclipse Arena (Boundary + Shield Pillars + Phase 3 Lasers)
  if (eng.eclipseArena) {
    const arena = eng.eclipseArena;
    const acx = arena.cx - camX;
    const acy = arena.cy - camY;
    ctx.save();
    ctx.strokeStyle = arena.phase === 3 ? 'rgba(244, 63, 94, 0.85)' : 'rgba(192, 132, 252, 0.8)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 8]);
    ctx.beginPath();
    ctx.arc(acx, acy, arena.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const boss = eng.enemies.find((e) => e.type.id === 'boss_eclipse' && e.hp > 0);
    for (const pil of arena.pillars) {
      const px = pil.x - camX;
      const py = pil.y - camY;
      if (boss) {
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.65)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(boss.x - camX, boss.y - camY);
        ctx.stroke();
      }
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py, pil.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pillar HP bar
      const bw = 44;
      const ratio = Math.max(0, pil.hp / pil.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(px - bw / 2, py - pil.radius - 12, bw, 5);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(px - bw / 2, py - pil.radius - 12, bw * ratio, 5);
    }

    if (arena.phase === 3 && boss) {
      const bx = boss.x - camX;
      const by = boss.y - camY;
      const beamLen = arena.radius * 1.6;
      for (let b = 0; b < 2; b++) {
        const ang = arena.laserAngle + b * Math.PI;
        const ex = bx + Math.cos(ang) * beamLen;
        const ey = by + Math.sin(ang) * beamLen;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
