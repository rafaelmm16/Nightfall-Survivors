import { AURA_SKINS, DASH_STYLES, getWeaponStats, WEAPONS } from './data';
import { renderParticlesAndTexts, renderVisualEffects } from './render/renderEffects';
import { drawMinimap, drawOffscreenIndicators } from './render/renderMinimap';
import { renderEclipseArenaOverlay, renderWorldEntities } from './render/renderWorldEntities';
import { getProjectileSprite } from './sprites';
import { EngineState } from './types';
import { drawBackground } from './worldBackground';

export { drawBackground };

let cachedVignetteKey = '';
let cachedVignetteCtx: CanvasRenderingContext2D | null = null;
let cachedVignetteGrad: CanvasGradient | null = null;
let smoothLookX = 0;
let smoothLookY = 0;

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

  const shakeX = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const shakeY = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const camX = p.x - viewW / 2 + smoothLookX + shakeX;
  const camY = p.y - viewH / 2 + smoothLookY + shakeY;

  drawBackground(ctx, viewW, viewH, camX, camY, eng.elapsed, eng.mapId, Boolean(eng.settings?.reducedParticles));

  // Subtle biome atmospheric color grading & rim lighting
  ctx.save();
  const atmGrad = ctx.createRadialGradient(
    viewW / 2,
    viewH / 2,
    Math.min(viewW, viewH) * 0.22,
    viewW / 2,
    viewH / 2,
    Math.max(viewW, viewH) * 0.76
  );
  if (eng.mapId === 'volcano') {
    atmGrad.addColorStop(0, 'rgba(234, 88, 12, 0.05)');
    atmGrad.addColorStop(1, 'rgba(153, 27, 27, 0.22)');
  } else if (eng.mapId === 'glacier') {
    atmGrad.addColorStop(0, 'rgba(186, 230, 253, 0.04)');
    atmGrad.addColorStop(1, 'rgba(12, 74, 110, 0.24)');
  } else if (eng.mapId === 'swamp') {
    atmGrad.addColorStop(0, 'rgba(74, 222, 128, 0.04)');
    atmGrad.addColorStop(1, 'rgba(6, 78, 59, 0.22)');
  } else if (eng.mapId === 'cathedral') {
    atmGrad.addColorStop(0, 'rgba(214, 171, 82, 0.05)');
    atmGrad.addColorStop(1, 'rgba(136, 19, 55, 0.24)');
  } else if (eng.mapId === 'abyss') {
    atmGrad.addColorStop(0, 'rgba(103, 232, 249, 0.04)');
    atmGrad.addColorStop(1, 'rgba(76, 29, 149, 0.26)');
  } else {
    atmGrad.addColorStop(0, 'rgba(167, 139, 250, 0.03)');
    atmGrad.addColorStop(1, 'rgba(22, 16, 38, 0.22)');
  }
  ctx.fillStyle = atmGrad;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();

  if (eng.nightEvent) {
    const ev = eng.nightEvent;
    ctx.save();
    if (ev.kind === 'blood_moon') {
      const bmGrad = ctx.createRadialGradient(
        viewW / 2,
        viewH / 2,
        Math.min(viewW, viewH) * 0.28,
        viewW / 2,
        viewH / 2,
        Math.max(viewW, viewH) * 0.72
      );
      bmGrad.addColorStop(0, 'rgba(120, 16, 26, 0.04)');
      bmGrad.addColorStop(1, 'rgba(140, 18, 30, 0.34)');
      ctx.fillStyle = bmGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      // Drifting crimson blood-moon motes
      ctx.fillStyle = 'rgba(224, 96, 108, 0.45)';
      for (let m = 0; m < 16; m++) {
        const mx = ((m * 173 + eng.elapsed * (18 + (m % 4) * 7)) % (viewW + 40)) - 20;
        const my = ((m * 97 + eng.elapsed * (12 + (m % 3) * 6)) % (viewH + 40)) - 20;
        ctx.fillRect(mx, my, 2.2, 2.2);
      }
    } else if (ev.kind === 'swarm') {
      const pulse = 0.24 + Math.sin(eng.elapsed * 4.5) * 0.06;
      const swGrad = ctx.createRadialGradient(
        viewW / 2,
        viewH / 2,
        Math.min(viewW, viewH) * 0.3,
        viewW / 2,
        viewH / 2,
        Math.max(viewW, viewH) * 0.72
      );
      swGrad.addColorStop(0, 'rgba(10, 8, 12, 0)');
      swGrad.addColorStop(1, `rgba(14, 10, 20, ${pulse.toFixed(2)})`);
      ctx.fillStyle = swGrad;
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (ev.kind === 'arcane_storm') {
      const glint = Math.max(0, Math.sin(eng.elapsed * 7.5)) > 0.94 ? 0.14 : 0.05;
      const stGrad = ctx.createRadialGradient(
        viewW / 2,
        viewH / 2,
        Math.min(viewW, viewH) * 0.32,
        viewW / 2,
        viewH / 2,
        Math.max(viewW, viewH) * 0.72
      );
      stGrad.addColorStop(0, `rgba(110, 153, 171, ${(glint * 0.4).toFixed(2)})`);
      stGrad.addColorStop(1, `rgba(54, 86, 108, ${(0.22 + glint).toFixed(2)})`);
      ctx.fillStyle = stGrad;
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
  if (eng.activeChallenge) {
    const ch = eng.activeChallenge;
    const px = p.x - camX;
    const py = p.y - camY + 6;
    const pct = Math.max(0, Math.min(1, ch.progress / ch.target));
    ctx.save();
    ctx.strokeStyle = 'rgba(207, 163, 78, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 33, 0, Math.PI * 2);
    ctx.stroke();

    if (pct > 0) {
      ctx.strokeStyle = 'rgba(230, 201, 135, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, 33, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }
    ctx.restore();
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

  const auraId = eng.settings?.auraSkin;
  if (auraId && auraId !== 'default') {
    const skin = AURA_SKINS.find((s) => s.id === auraId);
    if (skin) {
      const ax = p.x - camX;
      const ay = p.y - camY + 3;
      const baseR = 25 + Math.sin(eng.elapsed * 4) * 2;
      const secColor = skin.secondaryColor || skin.color;
      ctx.save();

      // Inner soft radial halo
      ctx.globalAlpha = auraId === 'eclipse' ? 0.3 : 0.22;
      ctx.fillStyle = skin.color;
      ctx.beginPath();
      ctx.arc(ax, ay, baseR + 4, 0, Math.PI * 2);
      ctx.fill();

      // Outer rotating rune / geometric sigil
      ctx.globalAlpha = 0.76 + Math.sin(eng.elapsed * 5) * 0.16;
      ctx.strokeStyle = skin.color;
      ctx.lineWidth = auraId === 'eclipse' ? 2.8 : 2.2;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(eng.elapsed * (auraId === 'frost_crown' ? 0.9 : 1.4));

      if (auraId === 'frost_crown') {
        // Rotating hexagonal frost crystal ring
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const ang = (Math.PI / 3) * s;
          const hx = Math.cos(ang) * (baseR + 2);
          const hy = Math.sin(ang) * (baseR + 2);
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (auraId === 'eclipse') {
        // Dark obsidian inner rim + blazing solar corona outer rim
        ctx.strokeStyle = '#09070a';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(0, 0, baseR - 1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = skin.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, baseR + 2, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        if (auraId === 'spectral' || auraId === 'void' || auraId === 'celestial' || auraId === 'phantom_rose') {
          ctx.setLineDash([8, 6]);
        }
        ctx.beginPath();
        ctx.arc(0, 0, baseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Secondary counter-rotating sigil for higher-tier auras
      if (
        auraId === 'gold' ||
        auraId === 'void' ||
        auraId === 'celestial' ||
        auraId === 'eclipse' ||
        auraId === 'phantom_rose' ||
        auraId === 'frost_crown'
      ) {
        ctx.rotate(-eng.elapsed * 2.6);
        ctx.strokeStyle = secColor;
        ctx.setLineDash(auraId === 'eclipse' ? [10, 5] : [4, 7]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, baseR + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Orbiting sparks / stars / petals around the player
      const orbCount =
        auraId === 'frost_crown'
          ? 6
          : auraId === 'celestial' || auraId === 'eclipse'
            ? 5
            : auraId === 'gold' || auraId === 'void' || auraId === 'phantom_rose'
              ? 4
              : 3;
      const orbSpeed = auraId === 'crimson' || auraId === 'eclipse' ? 3.2 : 2.3;
      ctx.globalAlpha = 0.92;
      for (let i = 0; i < orbCount; i++) {
        const ang = eng.elapsed * orbSpeed + (i * Math.PI * 2) / orbCount;
        const ox = ax + Math.cos(ang) * (baseR + 3);
        const oy = ay + Math.sin(ang) * (baseR + 3);
        ctx.fillStyle = i % 2 === 0 ? skin.color : secColor;
        if (auraId === 'celestial' || auraId === 'frost_crown') {
          // Crisp 4-point diamond/star spark
          const sr = auraId === 'celestial' ? 4 : 3.4;
          ctx.beginPath();
          ctx.moveTo(ox, oy - sr);
          ctx.lineTo(ox + sr * 0.65, oy);
          ctx.lineTo(ox, oy + sr);
          ctx.lineTo(ox - sr * 0.65, oy);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(ox, oy, auraId === 'eclipse' ? 3.3 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // Custom Dash Style luminous wake behind player while dashing
  if (p.dashTimer > 0) {
    const dashId = eng.settings?.dashStyle ?? 'classic';
    const dStyle = DASH_STYLES.find((d) => d.id === dashId) || DASH_STYLES[0];
    const px = p.x - camX;
    const py = p.y - camY;
    ctx.save();
    for (let g = 1; g <= 3; g++) {
      ctx.globalAlpha = 0.34 - g * 0.08;
      ctx.fillStyle = g === 1 ? dStyle.secondaryColor : dStyle.color;
      ctx.beginPath();
      ctx.arc(px - p.dashDirX * g * 14, py - p.dashDirY * g * 14, 15 - g * 2.5, 0, Math.PI * 2);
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

  const vigKey = `${viewW}x${viewH}`;
  if (!cachedVignetteGrad || cachedVignetteKey !== vigKey || cachedVignetteCtx !== ctx) {
    cachedVignetteKey = vigKey;
    cachedVignetteCtx = ctx;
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

  // Active Random Map Event atmospheric border aura
  if (eng.nightEvent && eng.state !== 'menu') {
    const ev = eng.nightEvent;
    const pulse = 0.09 + Math.abs(Math.sin(eng.elapsed * 3.1)) * 0.08;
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
    const evGrad = ctx.createRadialGradient(
      viewW / 2,
      viewH / 2,
      Math.min(viewW, viewH) * 0.38,
      viewW / 2,
      viewH / 2,
      Math.max(viewW, viewH) * 0.74
    );
    evGrad.addColorStop(0, `rgba(${rgb}, 0)`);
    evGrad.addColorStop(1, `rgba(${rgb}, ${pulse.toFixed(2)})`);
    ctx.fillStyle = evGrad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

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

  if (eng.state !== 'menu') {
    drawMinimap(ctx, viewW, viewH, eng);
  }
}
