import { AURA_SKINS, WEAPONS } from './data';
import { renderParticlesAndTexts, renderVisualEffects } from './render/renderEffects';
import { drawMinimap, drawOffscreenIndicators } from './render/renderMinimap';
import { renderWorldEntities } from './render/renderWorldEntities';
import { EngineState } from './types';
import { drawBackground } from './worldBackground';

export { drawBackground };

let cachedVignetteKey = '';
let cachedVignetteGrad: CanvasGradient | null = null;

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
    const r = (aStats.radius ?? 74) * p.areaMult;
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

  renderWorldEntities(ctx, camX, camY, minX, maxX, minY, maxY, eng);
  renderVisualEffects(ctx, camX, camY, eng);

  for (const e of eng.enemies) {
    if (e.x >= minX && e.x <= maxX && e.y >= minY && e.y <= maxY) {
      if (e.isBoss && e.enraged) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
        ctx.lineWidth = 3;
        const rPulse = e.radius + 10 + Math.sin(eng.elapsed * 12) * 3;
        ctx.beginPath();
        ctx.arc(e.x - camX, e.y - camY, rPulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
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
      const ax = p.x - camX;
      const ay = p.y - camY + 3;
      const baseR = 25 + Math.sin(eng.elapsed * 4) * 2;
      ctx.save();

      // Inner soft radial halo
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = skin.color;
      ctx.beginPath();
      ctx.arc(ax, ay, baseR + 4, 0, Math.PI * 2);
      ctx.fill();

      // Outer rotating rune ring
      ctx.globalAlpha = 0.72 + Math.sin(eng.elapsed * 5) * 0.18;
      ctx.strokeStyle = skin.color;
      ctx.lineWidth = 2.4;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(eng.elapsed * 1.4);
      if (auraId === 'spectral' || auraId === 'void' || auraId === 'celestial') {
        ctx.setLineDash([8, 6]);
      }
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary counter-rotating sigil for higher-tier auras
      if (auraId === 'gold' || auraId === 'void' || auraId === 'celestial') {
        ctx.rotate(-eng.elapsed * 2.8);
        ctx.setLineDash([4, 7]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, baseR + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Orbiting sparks / stars around the player
      const orbCount = auraId === 'celestial' ? 5 : auraId === 'gold' || auraId === 'void' ? 4 : 3;
      const orbSpeed = auraId === 'crimson' ? 3.2 : 2.4;
      ctx.fillStyle = skin.color;
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < orbCount; i++) {
        const ang = eng.elapsed * orbSpeed + (i * Math.PI * 2) / orbCount;
        const ox = ax + Math.cos(ang) * (baseR + 3);
        const oy = ay + Math.sin(ang) * (baseR + 3);
        ctx.beginPath();
        ctx.arc(ox, oy, auraId === 'celestial' ? 3.2 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // Dash Afterimage Ghosts
  if (p.dashTimer > 0) {
    const px = p.x - camX;
    const py = p.y - camY;
    ctx.save();
    for (let g = 1; g <= 3; g++) {
      ctx.globalAlpha = 0.28 - g * 0.07;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px - p.dashDirX * g * 14, py - p.dashDirY * g * 14, 15 - g * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  p.draw(ctx, camX, camY, eng.elapsed);

  // Co-op Player 2 rendering
  if (eng.coOpMode && eng.player2 && eng.player2.hp > 0) {
    const p2 = eng.player2;
    p2.draw(ctx, camX, camY, eng.elapsed);
    ctx.save();
    ctx.font = '800 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('P2', p2.x - camX, p2.y - camY - 24);
    ctx.restore();
  }

  // Active Parry Stance & Perfect Parry Flash Dome
  if (p.parryWindowTimer > 0 || p.parryFlashTimer > 0) {
    const px = p.x - camX;
    const py = p.y - camY;
    const isFlash = p.parryFlashTimer > 0;
    const r = isFlash ? 34 + (0.45 - p.parryFlashTimer) * 40 : 28;
    ctx.save();
    ctx.globalAlpha = isFlash ? Math.min(1, p.parryFlashTimer * 2.2) : 0.72;
    ctx.strokeStyle = isFlash ? '#fde047' : '#38bdf8';
    ctx.fillStyle = isFlash ? 'rgba(253, 224, 71, 0.16)' : 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = isFlash ? 3.5 : 2.2;
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const ang = (Math.PI / 3) * s + eng.elapsed * 2.5;
      const hx = px + Math.cos(ang) * r;
      const hy = py + Math.sin(ang) * r;
      if (s === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const famLvl = p.passives.familiar || 0;
  if (famLvl > 0) {
    const famAngle = eng.elapsed * 2.4;
    const wx = eng.familiarPos ? eng.familiarPos.x : p.x + Math.cos(famAngle) * 62;
    const wy = eng.familiarPos ? eng.familiarPos.y : p.y + Math.sin(famAngle) * 62;
    const fx = wx - camX;
    const fy = wy - camY;
    const wing = Math.sin(eng.elapsed * 18) * 6;
    const isAscended = famLvl >= 5;
    ctx.save();
    // Subtle ethereal tether back to player
    ctx.strokeStyle = isAscended ? 'rgba(253, 224, 71, 0.22)' : 'rgba(192, 132, 252, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(p.x - camX, p.y - camY);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer arcane glow
    ctx.fillStyle = isAscended ? 'rgba(250, 204, 21, 0.32)' : 'rgba(168, 85, 247, 0.34)';
    ctx.beginPath();
    ctx.arc(fx, fy, isAscended ? 18 : 14, 0, Math.PI * 2);
    ctx.fill();

    if (isAscended) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fx, fy, 15 + Math.sin(eng.elapsed * 8) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Flapping spectral wings
    ctx.strokeStyle = isAscended ? '#fde047' : '#e879f9';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx - 12, fy - wing);
    ctx.lineTo(fx, fy);
    ctx.lineTo(fx + 12, fy - wing);
    ctx.stroke();

    // Crow body & glowing eye
    ctx.fillStyle = isAscended ? '#f59e0b' : '#c084fc';
    ctx.beginPath();
    ctx.arc(fx, fy, isAscended ? 7.5 : 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isAscended ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.arc(fx + 2.5, fy - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (p.weapons.orbs) {
    const oState = p.weapons.orbs;
    const oStats = WEAPONS.orbs.getStats(oState.level, oState.evolved);
    const count = oStats.count ?? 2;
    const radius = (oStats.radius ?? 78) * p.areaMult;
    const px = p.x - camX;
    const py = p.y - camY;
    ctx.save();
    // Subtle orbital path ring
    ctx.strokeStyle = oState.evolved ? 'rgba(251, 191, 36, 0.2)' : 'rgba(192, 132, 252, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < count; i++) {
      const a = eng.orbAngle + (i * Math.PI * 2) / count;
      const ox = px + Math.cos(a) * radius;
      const oy = py + Math.sin(a) * radius;
      // Curved orbital wake behind each orb
      ctx.strokeStyle = oState.evolved ? 'rgba(251, 191, 36, 0.55)' : 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = oState.evolved ? 6 : 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(px, py, radius, a - 0.55, a);
      ctx.stroke();

      ctx.fillStyle = oState.evolved ? 'rgba(251, 191, 36, 0.32)' : 'rgba(168, 85, 247, 0.32)';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 18 : 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = oState.evolved ? '#f59e0b' : '#c084fc';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 13 : 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderParticlesAndTexts(ctx, camX, camY, minX, maxX, minY, maxY, eng);

  const vigKey = `${viewW}x${viewH}`;
  if (!cachedVignetteGrad || cachedVignetteKey !== vigKey) {
    cachedVignetteKey = vigKey;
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
    cachedVignetteGrad = grad;
  }
  ctx.fillStyle = cachedVignetteGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Impact / Ultimate / Parry Screen Flash
  if (eng.screenFlash && eng.screenFlash.alpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = eng.screenFlash.alpha;
    ctx.fillStyle = eng.screenFlash.color;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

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
    const by = hasBoss ? (isMobile ? 148 : 146) : isMobile ? 112 : 92;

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
