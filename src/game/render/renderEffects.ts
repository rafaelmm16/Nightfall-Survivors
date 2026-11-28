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

      // Wide arc glow (crimson-blood for Lâmina Sanguinária, shadow-violet for base whip)
      ctx.strokeStyle = fx.evolved ? 'rgba(225, 29, 72, 0.48)' : 'rgba(147, 51, 234, 0.38)';
      ctx.lineWidth = (fx.evolved ? 28 : 18) * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - (fx.evolved ? 48 : 42),
        sx + dir * range * 0.68,
        sy + (fx.evolved ? 30 : 26),
        tipX,
        tipY
      );
      ctx.stroke();

      // Main lash cord
      ctx.strokeStyle = fx.evolved ? '#f43f5e' : '#a855f7';
      ctx.lineWidth = (fx.evolved ? 9 : 6) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - (fx.evolved ? 48 : 42),
        sx + dir * range * 0.68,
        sy + (fx.evolved ? 30 : 26),
        tipX,
        tipY
      );
      ctx.stroke();

      // Bright razor core highlight along the whip
      ctx.strokeStyle = fx.evolved ? '#ffe4e6' : '#e9d5ff';
      ctx.lineWidth = (fx.evolved ? 3.2 : 2.2) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - (fx.evolved ? 48 : 42),
        sx + dir * range * 0.68,
        sy + (fx.evolved ? 30 : 26),
        tipX,
        tipY
      );
      ctx.stroke();

      // Secondary gilded slash wave on evolved Lâmina Sanguinária
      if (fx.evolved) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
        ctx.lineWidth = 2.2 * alpha;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.bezierCurveTo(
          sx + dir * range * 0.35,
          sy + 26,
          sx + dir * range * 0.72,
          sy - 24,
          tipX,
          tipY + 4
        );
        ctx.stroke();
      }

      // Whip crack spark at tip
      ctx.fillStyle = fx.evolved ? '#fef08a' : '#f3e8ff';
      ctx.beginPath();
      ctx.arc(tipX, tipY, (fx.evolved ? 8 : 5) * alpha, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'beam') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const ang = fx.angle ?? 0;
      const len = fx.range ?? 480;
      const width = (fx.radius ?? 22) * (0.6 + alpha * 0.55);
      const isPrism = fx.style === 'prism';
      const ex = sx + Math.cos(ang) * len;
      const ey = sy + Math.sin(ang) * len;

      ctx.globalAlpha = Math.min(1, alpha * 1.25);
      ctx.lineCap = 'round';

      // Wide outer energy bloom
      ctx.strokeStyle = isPrism
        ? 'rgba(232, 121, 249, 0.35)'
        : fx.evolved
          ? 'rgba(245, 158, 11, 0.4)'
          : 'rgba(225, 29, 72, 0.38)';
      ctx.lineWidth = width * 1.55;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Main beam body
      ctx.strokeStyle = fx.color || (isPrism ? '#e879f9' : fx.evolved ? '#f59e0b' : '#f43f5e');
      ctx.lineWidth = width * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // White-hot inner core
      ctx.strokeStyle = isPrism ? '#e0f2fe' : '#fffbeb';
      ctx.lineWidth = Math.max(3, width * 0.32);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Muzzle flare ring at origin
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, width * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'claw') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const dir = fx.dir ?? 1;
      const range = fx.range ?? 95;
      const progress = 1 - alpha;
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';

      const glowColor = fx.evolved ? 'rgba(244, 63, 94, 0.45)' : 'rgba(94, 234, 212, 0.4)';
      const mainColor = fx.evolved ? '#fb7185' : '#2dd4bf';
      const coreColor = fx.evolved ? '#ffe4e6' : '#f0fdfa';

      // 3 parallel curved claw rake marks
      for (let k = -1; k <= 1; k++) {
        const yOff = k * 14;
        const arcR = range * (0.62 + (k === 0 ? 0.12 : 0));
        const startA = dir > 0 ? -0.78 : Math.PI - 0.78;
        const endA = dir > 0 ? 0.78 : Math.PI + 0.78;
        const reachX = sx + dir * progress * 14;

        ctx.strokeStyle = glowColor;
        ctx.lineWidth = (fx.evolved ? 10 : 7) * alpha;
        ctx.beginPath();
        ctx.arc(reachX, sy + yOff, arcR, startA, endA);
        ctx.stroke();

        ctx.strokeStyle = mainColor;
        ctx.lineWidth = (fx.evolved ? 4.2 : 3.2) * alpha;
        ctx.beginPath();
        ctx.arc(reachX, sy + yOff, arcR, startA, endA);
        ctx.stroke();

        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 1.5 * alpha;
        ctx.beginPath();
        ctx.arc(reachX, sy + yOff, arcR, startA, endA);
        ctx.stroke();
      }
    } else if (fx.kind === 'lightning') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const rad = fx.radius ?? 46;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.evolved ? 'rgba(56, 189, 248, 0.5)' : 'rgba(253, 224, 71, 0.42)';
      ctx.lineWidth = fx.evolved ? 14 : 10;
      ctx.beginPath();
      ctx.moveTo(sx + (Math.random() - 0.5) * 18, sy - 290);
      ctx.lineTo(sx - 18, sy - 165);
      ctx.lineTo(sx + 15, sy - 85);
      ctx.lineTo(sx - 7, sy - 35);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.strokeStyle = fx.evolved ? '#ffffff' : '#fef9c3';
      ctx.lineWidth = fx.evolved ? 4.5 : 3.5;
      ctx.stroke();

      if (fx.evolved) {
        // Forked secondary storm branch for Trovão Celestial
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx + 15, sy - 85);
        ctx.lineTo(sx + 34, sy - 42);
        ctx.lineTo(sx + 22, sy - 8);
        ctx.stroke();
      }

      ctx.fillStyle = fx.evolved ? 'rgba(125, 211, 252, 0.28)' : 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(sx, sy, rad * (1.15 - alpha * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = fx.evolved ? '#fde047' : '#fde047';
      ctx.lineWidth = fx.evolved ? 2.8 : 2;
      ctx.stroke();

      if (fx.evolved) {
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, rad * 0.65 * (1.15 - alpha * 0.2), 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx.kind === 'aura') {
      ctx.globalAlpha = alpha * (fx.evolved ? 0.68 : 0.55);
      ctx.strokeStyle = fx.evolved ? '#fb7185' : '#d8b4fe';
      ctx.lineWidth = fx.evolved ? 3.8 : 3;
      ctx.beginPath();
      ctx.arc(fx.x - camX, fx.y - camY, (fx.radius ?? 74) * (1.05 - alpha * 0.18), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'explosion') {
      const ex = fx.x - camX;
      const ey = fx.y - camY;
      const er = (fx.radius ?? 60) * (1.12 - alpha * 0.35);
      const style = fx.style ?? 'fire';
      ctx.globalAlpha = alpha * 0.84;

      const palette =
        style === 'frost'
          ? { c0: 'rgba(224, 242, 254, 0.65)', c1: 'rgba(56, 189, 248, 0.38)', c2: 'rgba(2, 132, 199, 0)', ring: '#7dd3fc' }
          : style === 'poison'
            ? { c0: 'rgba(217, 249, 157, 0.6)', c1: 'rgba(132, 204, 22, 0.38)', c2: 'rgba(22, 163, 74, 0)', ring: '#a3e635' }
            : style === 'holy'
              ? { c0: 'rgba(254, 249, 195, 0.72)', c1: 'rgba(251, 191, 36, 0.42)', c2: 'rgba(217, 119, 6, 0)', ring: '#fde047' }
              : style === 'arcane'
                ? { c0: 'rgba(245, 208, 254, 0.68)', c1: 'rgba(192, 132, 252, 0.4)', c2: 'rgba(126, 34, 206, 0)', ring: '#e879f9' }
                : style === 'blood'
                  ? { c0: 'rgba(255, 228, 230, 0.68)', c1: 'rgba(244, 63, 94, 0.44)', c2: 'rgba(159, 18, 57, 0)', ring: '#fb7185' }
                  : style === 'star'
                    ? { c0: 'rgba(254, 249, 195, 0.7)', c1: 'rgba(56, 189, 248, 0.36)', c2: 'rgba(14, 165, 233, 0)', ring: '#fde047' }
                    : { c0: 'rgba(254, 240, 138, 0.6)', c1: 'rgba(249, 115, 22, 0.38)', c2: 'rgba(239, 68, 68, 0)', ring: fx.evolved ? '#fef08a' : '#fb923c' };

      const eGrad = ctx.createRadialGradient(ex, ey, 4, ex, ey, er);
      eGrad.addColorStop(0, palette.c0);
      eGrad.addColorStop(0.6, palette.c1);
      eGrad.addColorStop(1, palette.c2);
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();

      // Primary expanding shockwave ring
      ctx.strokeStyle = palette.ring;
      ctx.lineWidth = (fx.evolved ? 4.2 : 3.2) * alpha;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.stroke();

      // Style-specific signature geometry for instant attack perception
      if (style === 'holy') {
        // Golden radial ground-slam rays / solar cross
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.6 * alpha;
        for (let r = 0; r < 6; r++) {
          const ang = (Math.PI * 2 * r) / 6;
          ctx.beginPath();
          ctx.moveTo(ex + Math.cos(ang) * er * 0.25, ey + Math.sin(ang) * er * 0.25);
          ctx.lineTo(ex + Math.cos(ang) * er * 1.05, ey + Math.sin(ang) * er * 1.05);
          ctx.stroke();
        }
      } else if (style === 'star') {
        // 8-ray cosmic star pulse
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2 * alpha;
        for (let r = 0; r < 8; r++) {
          const ang = (Math.PI * 2 * r) / 8 + (1 - alpha) * 0.5;
          ctx.beginPath();
          ctx.moveTo(ex + Math.cos(ang) * er * 0.3, ey + Math.sin(ang) * er * 0.3);
          ctx.lineTo(ex + Math.cos(ang) * er * 1.1, ey + Math.sin(ang) * er * 1.1);
          ctx.stroke();
        }
      } else if (style === 'frost') {
        // Crystalline hexagonal frost burst
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2 * alpha;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const ang = (Math.PI / 3) * s;
          const hx = ex + Math.cos(ang) * er * 0.85;
          const hy = ey + Math.sin(ang) * er * 0.85;
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (style === 'poison') {
        // Bubbling acid cloud rings
        ctx.strokeStyle = '#bef264';
        ctx.lineWidth = 1.8 * alpha;
        for (let b = 0; b < 4; b++) {
          const ang = (Math.PI / 2) * b + (1 - alpha);
          ctx.beginPath();
          ctx.arc(ex + Math.cos(ang) * er * 0.45, ey + Math.sin(ang) * er * 0.45, er * 0.16, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (style === 'arcane') {
        // Falling meteor sky-beam + inner arcane ring
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.65)';
        ctx.lineWidth = 6 * alpha;
        ctx.beginPath();
        ctx.moveTo(ex + 22, ey - 170 * alpha);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5 * alpha;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 0.62, 0, Math.PI * 2);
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
