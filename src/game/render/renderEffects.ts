import { EngineState } from '../types';

export function renderVisualEffects(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  eng: EngineState
): void {
  for (const fx of eng.visualEffects) {
    const alpha = Math.max(0, fx.life / fx.maxLife);
    ctx.save();
    if (fx.kind === 'whip') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const dir = fx.dir ?? 1;
      const range = fx.range ?? 135;
      const tipX = sx + dir * range;
      const tipY = sy - 4;
      ctx.globalAlpha = alpha;

      // Wide shadow arc glow
      ctx.strokeStyle = fx.evolved ? 'rgba(192, 38, 211, 0.42)' : 'rgba(147, 51, 234, 0.38)';
      ctx.lineWidth = (fx.evolved ? 26 : 18) * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - 42,
        sx + dir * range * 0.68,
        sy + 26,
        tipX,
        tipY
      );
      ctx.stroke();

      // Main purple whip cord
      ctx.strokeStyle = fx.evolved ? '#e879f9' : '#a855f7';
      ctx.lineWidth = (fx.evolved ? 8 : 6) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - 42,
        sx + dir * range * 0.68,
        sy + 26,
        tipX,
        tipY
      );
      ctx.stroke();

      // Bright core highlight along the whip
      ctx.strokeStyle = fx.evolved ? '#fdf4ff' : '#e9d5ff';
      ctx.lineWidth = (fx.evolved ? 3 : 2.2) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - 42,
        sx + dir * range * 0.68,
        sy + 26,
        tipX,
        tipY
      );
      ctx.stroke();

      // Whip crack spark at tip
      ctx.fillStyle = '#f3e8ff';
      ctx.beginPath();
      ctx.arc(tipX, tipY, (fx.evolved ? 7 : 5) * alpha, 0, Math.PI * 2);
      ctx.fill();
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
    } else if (fx.kind === 'chain') {
      const x1 = fx.x - camX;
      const y1 = fx.y - camY;
      const x2 = (fx.x2 ?? fx.x) - camX;
      const y2 = (fx.y2 ?? fx.y) - camY;
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';

      // Outer spectral glow
      ctx.strokeStyle = fx.evolved ? 'rgba(232, 121, 249, 0.42)' : 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = (fx.evolved ? 14 : 11) * alpha;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Metallic chain links
      ctx.strokeStyle = fx.evolved ? '#e879f9' : '#38bdf8';
      ctx.lineWidth = (fx.evolved ? 5 : 4) * alpha;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Bright inner soul thread
      ctx.setLineDash([]);
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 1.8 * alpha;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Soul shackle ring around chained enemy
      ctx.strokeStyle = fx.evolved ? '#f0abfc' : '#7dd3fc';
      ctx.lineWidth = 2.2 * alpha;
      ctx.beginPath();
      ctx.arc(x2, y2, 16 * (1.1 - alpha * 0.2), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderParticlesAndTexts(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  eng: EngineState
): void {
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
}
