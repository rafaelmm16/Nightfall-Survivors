import { getWeaponStats, WEAPONS } from './data';
import { drawHeroAccessory, drawHeroAura, drawHeroDashWake } from './render/cosmetics';
import { renderParticlesAndTexts, renderVisualEffects } from './render/renderEffects';
import { drawMinimap, drawOffscreenIndicators } from './render/renderMinimap';
import { renderEclipseArenaOverlay, renderWorldEntities } from './render/renderWorldEntities';
import { getPlayerSprite, getProjectileSprite } from './sprites';
import { EngineState } from './types';
import { drawBackground } from './worldBackground';

export { drawBackground };

let cachedAtmosphereKey = '';
let cachedAtmosphereCanvas: HTMLCanvasElement | null = null;
let cachedVignetteKey = '';
let cachedVignetteCtx: CanvasRenderingContext2D | null = null;
let cachedVignetteGrad: CanvasGradient | null = null;
let smoothLookX = 0;
let smoothLookY = 0;

function getCombinedAtmosphereCanvas(mapId: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (cachedAtmosphereCanvas && cachedAtmosphereKey === mapId) {
    return cachedAtmosphereCanvas;
  }
  const sz = 256;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const gctx = c.getContext('2d');
  if (!gctx) return null;

  // Bake subtle biome outer rim tint + edge vignette (center stays 100% transparent so no spotlight circle covers the hero)
  const atmGrad = gctx.createRadialGradient(sz / 2, sz / 2, sz * 0.28, sz / 2, sz / 2, sz * 0.72);
  if (mapId === 'volcano') {
    atmGrad.addColorStop(0, 'rgba(234, 88, 12, 0)');
    atmGrad.addColorStop(1, 'rgba(153, 27, 27, 0.22)');
  } else if (mapId === 'glacier') {
    atmGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
    atmGrad.addColorStop(1, 'rgba(12, 74, 110, 0.24)');
  } else if (mapId === 'swamp') {
    atmGrad.addColorStop(0, 'rgba(74, 222, 128, 0)');
    atmGrad.addColorStop(1, 'rgba(6, 78, 59, 0.22)');
  } else if (mapId === 'cathedral') {
    atmGrad.addColorStop(0, 'rgba(214, 171, 82, 0)');
    atmGrad.addColorStop(1, 'rgba(136, 19, 55, 0.24)');
  } else if (mapId === 'abyss') {
    atmGrad.addColorStop(0, 'rgba(103, 232, 249, 0)');
    atmGrad.addColorStop(1, 'rgba(76, 29, 149, 0.26)');
  } else if (mapId === 'desert') {
    atmGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
    atmGrad.addColorStop(1, 'rgba(120, 53, 15, 0.25)');
  } else if (mapId === 'citadel') {
    atmGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    atmGrad.addColorStop(1, 'rgba(15, 23, 42, 0.28)');
  } else if (mapId === 'blood_forest') {
    atmGrad.addColorStop(0, 'rgba(251, 113, 133, 0)');
    atmGrad.addColorStop(1, 'rgba(136, 19, 55, 0.25)');
  } else if (mapId === 'sunken_ruins') {
    atmGrad.addColorStop(0, 'rgba(94, 234, 212, 0)');
    atmGrad.addColorStop(1, 'rgba(13, 78, 86, 0.26)');
  } else {
    atmGrad.addColorStop(0, 'rgba(167, 139, 250, 0)');
    atmGrad.addColorStop(1, 'rgba(22, 16, 38, 0.22)');
  }
  gctx.fillStyle = atmGrad;
  gctx.fillRect(0, 0, sz, sz);

  const vigGrad = gctx.createRadialGradient(sz / 2, sz / 2, sz * 0.34, sz / 2, sz / 2, sz * 0.74);
  vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vigGrad.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
  gctx.fillStyle = vigGrad;
  gctx.fillRect(0, 0, sz, sz);

  cachedAtmosphereKey = mapId;
  cachedAtmosphereCanvas = c;
  return c;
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
      performance.now() * 0.001,
      eng.mapId,
      Boolean(eng.settings?.reducedParticles)
    );
    return;
  }

  const targetLookX = p.isMoving || p.dashTimer > 0 ? p.facingX * 26 : 0;
  const targetLookY = p.isMoving || p.dashTimer > 0 ? p.facingY * 18 : 0;
  smoothLookX += (targetLookX - smoothLookX) * 0.08;
  smoothLookY += (targetLookY - smoothLookY) * 0.08;

  const shakeAmt = eng.screenShake > 0 ? eng.screenShake : 0;
  const shakeX =
    shakeAmt > 0
      ? (Math.sin(eng.elapsed * 78) * 0.55 + (Math.random() - 0.5) * 0.9) * shakeAmt
      : 0;
  const shakeY =
    shakeAmt > 0
      ? (Math.cos(eng.elapsed * 92) * 0.55 + (Math.random() - 0.5) * 0.9) * shakeAmt
      : 0;
  const camX = p.x - viewW / 2 + smoothLookX + shakeX;
  const camY = p.y - viewH / 2 + smoothLookY + shakeY;

  drawBackground(
    ctx,
    viewW,
    viewH,
    camX,
    camY,
    eng.elapsed,
    eng.mapId,
    Boolean(eng.settings?.reducedParticles || eng.isTouch)
  );

  if (eng.nightEvent) {
    const ev = eng.nightEvent;
    ctx.save();
    if (ev.kind === 'blood_moon') {
      ctx.fillStyle = 'rgba(140, 18, 30, 0.16)';
      ctx.fillRect(0, 0, viewW, viewH);

      // Drifting crimson blood-moon motes
      const moteTotal = eng.isTouch ? 8 : 16;
      ctx.fillStyle = 'rgba(224, 96, 108, 0.45)';
      for (let m = 0; m < moteTotal; m++) {
        const mx = ((m * 173 + eng.elapsed * (18 + (m % 4) * 7)) % (viewW + 40)) - 20;
        const my = ((m * 97 + eng.elapsed * (12 + (m % 3) * 6)) % (viewH + 40)) - 20;
        ctx.fillRect(mx, my, 2.2, 2.2);
      }
    } else if (ev.kind === 'swarm') {
      const pulse = 0.14 + Math.sin(eng.elapsed * 4.5) * 0.04;
      ctx.fillStyle = `rgba(14, 10, 20, ${pulse.toFixed(2)})`;
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (ev.kind === 'arcane_storm') {
      const glint = Math.max(0, Math.sin(eng.elapsed * 7.5)) > 0.94 ? 0.12 : 0.04;
      ctx.fillStyle = `rgba(54, 86, 108, ${(0.1 + glint).toFixed(2)})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    ctx.restore();
  }

  if (p.weapons.aura) {
    const aState = p.weapons.aura;
    const aStats = WEAPONS.aura.getStats(aState.level, aState.evolved);
    const r = (aStats.radius ?? 74) * p.areaMult;
    const px = p.x - camX;
    const py = p.y - camY;
    ctx.save();
    const auraGrad = ctx.createRadialGradient(px, py, r * 0.28, px, py, r);
    auraGrad.addColorStop(0, 'rgba(0,0,0,0)');
    auraGrad.addColorStop(1, aState.evolved ? 'rgba(176, 44, 58, 0.2)' : 'rgba(140, 106, 166, 0.16)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(px, py);
    ctx.strokeStyle = aState.evolved ? 'rgba(218, 92, 106, 0.55)' : 'rgba(172, 142, 196, 0.46)';
    ctx.lineWidth = aState.evolved ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(eng.elapsed * 0.75);
    ctx.strokeStyle = aState.evolved ? 'rgba(240, 182, 128, 0.65)' : 'rgba(210, 190, 224, 0.48)';
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI * 2 * k) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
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
      if (e.isBounty && eng.bounty) {
        const ex = e.x - camX;
        const ey = e.y - camY;
        const timeRatio = Math.max(0, Math.min(1, eng.bounty.timeLeft / Math.max(1, eng.bounty.duration)));
        ctx.save();
        // Rotating golden hunter crosshair
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(eng.elapsed * 1.4);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        for (let k = 0; k < 4; k++) {
          const a = (Math.PI * k) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (e.radius + 9), Math.sin(a) * (e.radius + 9));
          ctx.lineTo(Math.cos(a) * (e.radius + 17), Math.sin(a) * (e.radius + 17));
          ctx.stroke();
        }
        ctx.restore();
        // Draining golden bounty countdown arc
        ctx.strokeStyle = 'rgba(20, 15, 10, 0.75)';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(ex, ey, e.radius + 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = timeRatio < 0.25 ? '#f43f5e' : '#fbbf24';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(ex, ey, e.radius + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timeRatio);
        ctx.stroke();
        // Floating golden crown silhouette above target
        const crownY = ey - e.radius - 23 + Math.sin(eng.elapsed * 6) * 2;
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#422006';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ex - 8, crownY + 5);
        ctx.lineTo(ex - 9, crownY - 4);
        ctx.lineTo(ex - 3, crownY + 1);
        ctx.lineTo(ex, crownY - 7);
        ctx.lineTo(ex + 3, crownY + 1);
        ctx.lineTo(ex + 9, crownY - 4);
        ctx.lineTo(ex + 8, crownY + 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (e.isMiniBoss && e.affix) {
        const ex = e.x - camX;
        const ey = e.y - camY;
        const affixColor =
          e.affix === 'swift' ? '#38bdf8' : e.affix === 'vampiric' ? '#f43f5e' : '#f97316';
        ctx.save();
        ctx.strokeStyle = affixColor;
        ctx.lineWidth = 2;
        if (e.affix === 'swift') {
          const spin = eng.elapsed * 4.5;
          ctx.setLineDash([9, 7]);
          ctx.beginPath();
          ctx.arc(ex, ey, e.radius + 7, spin, spin + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (e.affix === 'vampiric') {
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(ex, ey, e.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fb7185';
          for (let m = 0; m < 3; m++) {
            const ma = eng.elapsed * 3.1 + (m * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(ex + Math.cos(ma) * (e.radius + 8), ey + Math.sin(ma) * (e.radius + 8), 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          const pulse = 0.5 + 0.5 * Math.sin(eng.elapsed * 12);
          ctx.globalAlpha = 0.55 + pulse * 0.4;
          ctx.beginPath();
          ctx.arc(ex, ey, e.radius + 5 + pulse * 3.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      e.draw(ctx, camX, camY, eng.elapsed, (eng.freezeTimer ?? 0) > 0);
    }
  }
  for (const proj of eng.projectiles) {
    if (proj.x >= minX && proj.x <= maxX && proj.y >= minY && proj.y <= maxY) {
      proj.draw(ctx, camX, camY);
    }
  }
  if (eng.telegraphs && eng.telegraphs.length > 0) {
    for (const t of eng.telegraphs) {
      const tx = t.x - camX;
      const ty = t.y - camY;
      const progress = Math.max(0, Math.min(1, 1 - t.timeLeft / t.maxTime));
      const imminent = progress >= 0.78;
      const flash = imminent && Math.floor(eng.elapsed * 26) % 2 === 0;
      ctx.save();

      // Dark outer contrast ring so telegraphs read clearly on bright lava/ice floors
      ctx.strokeStyle = 'rgba(10, 6, 6, 0.78)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Base danger zone fill
      ctx.fillStyle = imminent ? 'rgba(184, 34, 48, 0.22)' : 'rgba(158, 31, 43, 0.14)';
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.fill();

      // Expanding detonation progress disc
      ctx.fillStyle = flash ? 'rgba(245, 210, 145, 0.42)' : 'rgba(206, 46, 60, 0.34)';
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius * progress, 0, Math.PI * 2);
      ctx.fill();

      // Expanding inner shock ring edge
      ctx.strokeStyle = flash ? '#f5e2b3' : 'rgba(240, 136, 146, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius * progress, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp outer danger rim
      ctx.strokeStyle = flash ? '#f5e2b3' : '#d63e4d';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Center impact reticle
      ctx.strokeStyle = flash ? '#f5e2b3' : 'rgba(240, 160, 168, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty);
      ctx.lineTo(tx + 6, ty);
      ctx.moveTo(tx, ty - 6);
      ctx.lineTo(tx, ty + 6);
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

  const pxScreen = p.x - camX;
  const pyScreen = p.y - camY;
  const facingLeft = p.facingSign < 0;

  // Equipped Aura (signature geometry + orbiting runes)
  drawHeroAura(ctx, pxScreen, pyScreen + 3, eng.elapsed, eng.settings?.auraSkin);

  // Equipped Back Accessory (wings, void mantle) drawn behind the hero
  drawHeroAccessory(
    ctx,
    pxScreen,
    pyScreen,
    eng.elapsed,
    eng.settings?.accessorySkin,
    facingLeft,
    'back'
  );

  // Custom Dash Style luminous wake & silhouette afterimages behind player while dashing
  if (p.dashTimer > 0) {
    drawHeroDashWake(
      ctx,
      pxScreen,
      pyScreen,
      p.dashDirX,
      p.dashDirY,
      eng.settings?.dashStyle,
      getPlayerSprite(p.charDef, 'walk1'),
      facingLeft
    );
  }
  p.draw(ctx, camX, camY, eng.elapsed);

  // Equipped Head Accessory (crown, halo, horns, frost tiara) drawn over the hero
  drawHeroAccessory(
    ctx,
    pxScreen,
    pyScreen,
    eng.elapsed,
    eng.settings?.accessorySkin,
    facingLeft,
    'front'
  );

  // Co-op Player 2 rendering
  if (eng.coOpMode && eng.player2 && eng.player2.hp > 0) {
    const p2 = eng.player2;
    p2.draw(ctx, camX, camY, eng.elapsed);
    ctx.save();
    ctx.font = '800 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('P2', p2.x - camX, p2.y - camY - 38);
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
    const oStats = getWeaponStats('orbs', oState.level, oState.evolved);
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

    const orbSp = getProjectileSprite(oState.evolved ? 'orb_evo' : 'orb_base', oState.evolved ? 30 : 24);
    for (let i = 0; i < count; i++) {
      const a = eng.orbAngle + (i * Math.PI * 2) / count;
      const ox = px + Math.cos(a) * radius;
      const oy = py + Math.sin(a) * radius;
      // Curved orbital wake behind each orb
      ctx.strokeStyle = oState.evolved ? 'rgba(251, 191, 36, 0.6)' : 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = oState.evolved ? 6.5 : 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(px, py, radius, a - (oState.evolved ? 0.68 : 0.55), a);
      ctx.stroke();

      ctx.fillStyle = oState.evolved ? 'rgba(251, 191, 36, 0.34)' : 'rgba(168, 85, 247, 0.32)';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 19 : 15, 0, Math.PI * 2);
      ctx.fill();

      if (oState.evolved) {
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.8)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ox, oy, 16 + Math.sin(eng.elapsed * 9 + i) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (orbSp) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(ox, oy);
        ctx.rotate(eng.elapsed * (oState.evolved ? 3.5 : 2.0) + i);
        ctx.drawImage(orbSp, -orbSp.width / 2, -orbSp.height / 2);
        ctx.restore();
      } else {
        ctx.fillStyle = oState.evolved ? '#f59e0b' : '#c084fc';
        ctx.beginPath();
        ctx.arc(ox, oy, oState.evolved ? 13 : 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  renderEclipseArenaOverlay(ctx, camX, camY, eng);
  renderParticlesAndTexts(ctx, camX, camY, minX, maxX, minY, maxY, eng);

  const atmOverlay = getCombinedAtmosphereCanvas(eng.mapId ?? 'graveyard');
  if (atmOverlay) {
    ctx.drawImage(atmOverlay, 0, 0, viewW, viewH);
  } else {
    const vigKey = `${viewW}x${viewH}`;
    if (!cachedVignetteGrad || cachedVignetteKey !== vigKey || cachedVignetteCtx !== ctx) {
      cachedVignetteKey = vigKey;
      cachedVignetteCtx = ctx;
      const grad = ctx.createRadialGradient(
        viewW / 2,
        viewH / 2,
        Math.min(viewW, viewH) * 0.32,
        viewW / 2,
        viewH / 2,
        Math.max(viewW, viewH) * 0.78
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.32)');
      cachedVignetteGrad = grad;
    }
    ctx.fillStyle = cachedVignetteGrad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  // Active Random Map Event atmospheric border accent (lightweight frame glow instead of full-screen gradient)
  if (eng.nightEvent && eng.state !== 'menu') {
    const ev = eng.nightEvent;
    const pulse = 0.2 + Math.abs(Math.sin(eng.elapsed * 3.1)) * 0.16;
    const rgb =
      ev.kind === 'blood_moon'
        ? '196, 43, 57'
        : ev.kind === 'meteor_rain'
          ? '234, 88, 12'
          : ev.kind === 'treasure_rush'
            ? '217, 169, 64'
            : ev.kind === 'arcane_storm'
              ? '56, 189, 248'
              : ev.kind === 'eclipse_rift'
                ? '168, 85, 247'
                : '185, 76, 52';
    ctx.save();
    ctx.strokeStyle = `rgba(${rgb}, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, viewW - 10, viewH - 10);
    ctx.restore();
  }

  // Impact / Ultimate / Parry Screen Flash (capped softly so visibility is never lost)
  if (eng.screenFlash && eng.screenFlash.alpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.15, eng.screenFlash.alpha);
    ctx.fillStyle = eng.screenFlash.color;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  // Combo Fever Overdrive pulsing edge aura
  if (p.comboFeverTier > 0 && eng.state !== 'menu') {
    const feverPulse = 0.14 + Math.abs(Math.sin(eng.elapsed * (3.2 + p.comboFeverTier * 1.4))) * 0.16;
    const feverRgb =
      p.comboFeverTier === 3 ? '244, 63, 94' : p.comboFeverTier === 2 ? '251, 146, 60' : '250, 204, 21';
    ctx.save();
    ctx.strokeStyle = `rgba(${feverRgb}, ${feverPulse.toFixed(2)})`;
    ctx.lineWidth = p.comboFeverTier === 3 ? 10 : p.comboFeverTier === 2 ? 7 : 4;
    ctx.strokeRect(
      ctx.lineWidth / 2,
      ctx.lineWidth / 2,
      viewW - ctx.lineWidth,
      viewH - ctx.lineWidth
    );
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
    const alpha = Math.min(1, eng.bannerTimer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    const isMobile = viewW < 640;
    ctx.font = isMobile ? '700 11.5px "Cinzel", Georgia, serif' : '700 15px "Cinzel", Georgia, serif';
    const textW = ctx.measureText(eng.bannerText).width;
    const boxW = Math.min(viewW - 28, Math.max(isMobile ? 190 : 290, textW + (isMobile ? 32 : 60)));
    const boxH = isMobile ? 30 : 38;
    const bx = Math.round(viewW / 2 - boxW / 2);
    const hasBoss = eng.enemies.some((e) => e.isBoss && e.hp > 0);
    const by = hasBoss ? (isMobile ? 148 : 146) : isMobile ? 112 : 92;

    // Chiseled wrought-iron banner plate
    ctx.fillStyle = 'rgba(18, 15, 14, 0.94)';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = '#52473f';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);

    // Antique brass top/bottom accent edges & corner ticks
    ctx.fillStyle = '#cfa34e';
    ctx.fillRect(bx, by, 12, 2);
    ctx.fillRect(bx + boxW - 12, by, 12, 2);
    ctx.fillRect(bx, by + boxH - 2, 12, 2);
    ctx.fillRect(bx + boxW - 12, by + boxH - 2, 12, 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e6c987';
    ctx.fillText(eng.bannerText, viewW / 2, by + boxH / 2 + 1);
    ctx.restore();
  }

  // Keep bottom-left clear on narrow mobile screens (left thumb movement zone); offscreen pointers already guide to bosses/chests/shrines
  if (eng.state !== 'menu' && viewW >= 640) {
    drawMinimap(ctx, viewW, viewH, eng);
  }
}
