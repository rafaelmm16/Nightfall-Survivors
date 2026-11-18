import { AURA_SKINS, WEAPONS } from './data';
import { getPickupSprite } from './sprites';
import { EngineState } from './types';
import { drawBackground, isRoadCol, isRoadRow, tileHash } from './worldBackground';

export { drawBackground };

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
      performance.now() * 0.001,
      eng.mapId
    );
    return;
  }

  const shakeX = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const shakeY = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const camX = p.x - viewW / 2 + shakeX;
  const camY = p.y - viewH / 2 + shakeY;

  drawBackground(ctx, viewW, viewH, camX, camY, eng.elapsed, eng.mapId);

  if (eng.mapId === 'volcano') {
    ctx.fillStyle = 'rgba(185, 28, 28, 0.14)';
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (eng.mapId === 'glacier') {
    ctx.fillStyle = 'rgba(14, 116, 144, 0.16)';
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (eng.mapId === 'swamp') {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.fillRect(0, 0, viewW, viewH);
  }

  if (eng.nightEvent?.kind === 'blood_moon') {
    ctx.fillStyle = 'rgba(153, 27, 27, 0.16)';
    ctx.fillRect(0, 0, viewW, viewH);
  }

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
              : '#fbbf24';
      const label =
        sh.kind === 'fury'
          ? '🔥 FÚRIA'
          : sh.kind === 'heal'
            ? '💚 CURA'
            : sh.kind === 'chaos'
              ? '🎲 CAOS'
              : '🪙 OURO';
      const pct = Math.min(1, sh.progress / sh.duration);

      ctx.save();
      // Vertical mystical light beam rising from shrine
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

  for (const e of eng.enemies) {
    if (e.x >= minX && e.x <= maxX && e.y >= minY && e.y <= maxY) {
      if (e.isMiniBoss && e.affix) {
        const affixColor =
          e.affix === 'swift' ? '#38bdf8' : e.affix === 'vampiric' ? '#f43f5e' : '#f97316';
        ctx.save();
        ctx.strokeStyle = affixColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x - camX, e.y - camY, e.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      e.draw(ctx, camX, camY, eng.elapsed);
      if ((eng.freezeTimer ?? 0) > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(e.x - camX, e.y - camY, e.radius + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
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
  if (eng.telegraphs && eng.telegraphs.length > 0) {
    for (const t of eng.telegraphs) {
      const tx = t.x - camX;
      const ty = t.y - camY;
      const progress = Math.max(0, Math.min(1, 1 - t.timeLeft / t.maxTime));
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius * progress, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (eng.enemyProjectiles && eng.enemyProjectiles.length > 0) {
    for (const ep of eng.enemyProjectiles) {
      const ex = ep.x - camX;
      const ey = ep.y - camY;
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath();
      ctx.arc(ex, ey, ep.radius * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ep.color;
      ctx.beginPath();
      ctx.arc(ex, ey, ep.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef2f2';
      ctx.beginPath();
      ctx.arc(ex, ey, ep.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const auraId = eng.settings?.auraSkin;
  if (auraId && auraId !== 'default') {
    const skin = AURA_SKINS.find((s) => s.id === auraId);
    if (skin) {
      ctx.save();
      ctx.strokeStyle = skin.color;
      ctx.globalAlpha = 0.65 + Math.sin(eng.elapsed * 5) * 0.2;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y - camY + 3, 24 + Math.sin(eng.elapsed * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  p.draw(ctx, camX, camY, eng.elapsed);

  if ((p.passives.familiar || 0) > 0) {
    const famAngle = eng.elapsed * 2.2;
    const fx = p.x + Math.cos(famAngle) * 56 - camX;
    const fy = p.y + Math.sin(famAngle) * 56 - camY;
    const wing = Math.sin(eng.elapsed * 16) * 5;
    ctx.save();
    ctx.fillStyle = 'rgba(168, 85, 247, 0.32)';
    ctx.beginPath();
    ctx.arc(fx, fy, 14, 0, Math.PI * 2);
    ctx.fill();
    // Flapping spectral wings
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx - 10, fy - wing);
    ctx.lineTo(fx, fy);
    ctx.lineTo(fx + 10, fy - wing);
    ctx.stroke();
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(fx + 2, fy - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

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
  grad.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Low-HP crimson heartbeat vignette
  if (p.hp > 0 && p.hp / p.maxHp < 0.32) {
    const pulse = 0.14 + Math.abs(Math.sin(eng.elapsed * 6.5)) * 0.18;
    const dangerGrad = ctx.createRadialGradient(
      viewW / 2,
      viewH / 2,
      Math.min(viewW, viewH) * 0.3,
      viewW / 2,
      viewH / 2,
      Math.max(viewW, viewH) * 0.72
    );
    dangerGrad.addColorStop(0, 'rgba(225, 29, 72, 0)');
    dangerGrad.addColorStop(1, `rgba(225, 29, 72, ${pulse.toFixed(2)})`);
    ctx.fillStyle = dangerGrad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  // Off-screen Chest & Boss Directional Pointers
  if (eng.state !== 'menu') {
    drawOffscreenIndicators(ctx, viewW, viewH, camX, camY, eng);
  }

  if (eng.bannerTimer > 0 && eng.bannerText && !(eng.activeChallenge && eng.bannerText.includes('MISSÃO:'))) {
    const alpha = Math.min(1, eng.bannerTimer * 1.3);
    ctx.save();
    ctx.globalAlpha = alpha;
    const isMobile = viewW < 640;
    ctx.font = isMobile ? '800 12px "Segoe UI", sans-serif' : '900 17px "Segoe UI", sans-serif';
    const textW = ctx.measureText(eng.bannerText).width;
    const boxW = Math.min(viewW - 28, Math.max(isMobile ? 180 : 280, textW + (isMobile ? 28 : 56)));
    const boxH = isMobile ? 32 : 40;
    const bx = viewW / 2 - boxW / 2;
    const hasBoss = eng.enemies.some((e) => e.isBoss && e.hp > 0);
    const by = hasBoss ? (isMobile ? 126 : 146) : isMobile ? 96 : 92;

    const bgGrad = ctx.createLinearGradient(bx, by, bx + boxW, by);
    bgGrad.addColorStop(0, 'rgba(12, 10, 18, 0.1)');
    bgGrad.addColorStop(0.18, 'rgba(20, 16, 30, 0.92)');
    bgGrad.addColorStop(0.82, 'rgba(20, 16, 30, 0.92)');
    bgGrad.addColorStop(1, 'rgba(12, 10, 18, 0.1)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(eng.bannerText, viewW / 2, by + (isMobile ? 20 : 25));
    ctx.restore();
  }

  if (eng.state !== 'menu') {
    drawMinimap(ctx, viewW, viewH, eng);
  }
}

function drawOffscreenIndicators(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  camY: number,
  eng: EngineState
): void {
  const p = eng.player;
  if (!p) return;

  const margin = 38;
  const cx = viewW / 2;
  const cy = viewH / 2;
  const maxX = cx - margin;
  const maxY = cy - margin;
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
    const scale = Math.min(
      maxX / (Math.abs(Math.cos(angle)) || 0.001),
      maxY / (Math.abs(Math.sin(angle)) || 0.001)
    );
    const ix = cx + Math.cos(angle) * scale;
    const iy = cy + Math.sin(angle) * scale;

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
      color: sh.kind === 'fury' ? '#f97316' : sh.kind === 'heal' ? '#4ade80' : sh.kind === 'chaos' ? '#c084fc' : '#fbbf24',
      icon: sh.kind === 'fury' ? '🔥' : sh.kind === 'heal' ? '💚' : sh.kind === 'chaos' ? '🎲' : '🪙',
    });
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
    const scale = Math.min(
      maxX / (Math.abs(Math.cos(angle)) || 0.001),
      maxY / (Math.abs(Math.sin(angle)) || 0.001)
    );
    const ix = cx + Math.cos(angle) * scale;
    const iy = cy + Math.sin(angle) * scale;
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

function drawMinimap(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, eng: EngineState): void {
  const p = eng.player;
  if (!p) return;

  const isMobile = viewW < 640;
  const size = isMobile ? 96 : 134;
  const pad = isMobile ? 14 : 18;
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
