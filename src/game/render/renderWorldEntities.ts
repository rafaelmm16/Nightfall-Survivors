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
}
