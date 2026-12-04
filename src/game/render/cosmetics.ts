import { AURA_SKINS, DAMAGE_STYLES, DASH_STYLES, KILL_EFFECTS, TRAIL_SKINS } from '../data';
import { Particle, ParticleShape } from '../entities/Effects';
import type {
  AccessorySkinId,
  AuraSkinId,
  DamageStyleId,
  DashStyleId,
  KillEffectId,
  TrailSkinId,
} from '../types';

/**
 * Renders the hero's equipped Aura with signature geometry, counter-rotating runes,
 * and orbiting sparks/petals/stars. Shared between live gameplay and the menu preview canvas.
 */
export function drawHeroAura(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  elapsed: number,
  auraId: AuraSkinId | undefined,
  scale = 1
): void {
  if (!auraId || auraId === 'default') return;
  const skin = AURA_SKINS.find((s) => s.id === auraId);
  if (!skin) return;

  const baseR = (26 + Math.sin(elapsed * 4) * 2.2) * scale;
  const secColor = skin.secondaryColor || skin.color;

  ctx.save();

  // 1. Inner soft radial halo
  const grad = ctx.createRadialGradient(ax, ay, baseR * 0.15, ax, ay, baseR + 10 * scale);
  grad.addColorStop(0, `${skin.color}44`);
  grad.addColorStop(0.65, `${skin.color}22`);
  grad.addColorStop(1, `${skin.color}00`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ax, ay, baseR + 10 * scale, 0, Math.PI * 2);
  ctx.fill();

  // 2. Signature primary ring
  ctx.save();
  ctx.translate(ax, ay);
  ctx.globalAlpha = 0.82 + Math.sin(elapsed * 5) * 0.14;
  ctx.strokeStyle = skin.color;
  ctx.lineWidth = (auraId === 'eclipse' ? 2.8 : 2.2) * scale;

  if (auraId === 'frost_crown') {
    ctx.rotate(elapsed * 0.9);
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const ang = (Math.PI / 3) * s;
      const hx = Math.cos(ang) * (baseR + 3 * scale);
      const hy = Math.sin(ang) * (baseR + 3 * scale);
      if (s === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
    // Crystal vertex spikes
    ctx.strokeStyle = secColor;
    ctx.lineWidth = 1.4 * scale;
    for (let s = 0; s < 6; s++) {
      const ang = (Math.PI / 3) * s;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (baseR + 1 * scale), Math.sin(ang) * (baseR + 1 * scale));
      ctx.lineTo(Math.cos(ang) * (baseR + 8 * scale), Math.sin(ang) * (baseR + 8 * scale));
      ctx.stroke();
    }
  } else if (auraId === 'eclipse') {
    ctx.rotate(elapsed * 1.1);
    // Obsidian inner rim
    ctx.strokeStyle = '#09070a';
    ctx.lineWidth = 4.6 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, baseR - 1 * scale, 0, Math.PI * 2);
    ctx.stroke();
    // Blazing solar corona rim
    ctx.strokeStyle = skin.color;
    ctx.lineWidth = 2.4 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, baseR + 2 * scale, 0, Math.PI * 2);
    ctx.stroke();
    // Radiating solar flare tongues
    ctx.fillStyle = secColor;
    ctx.globalAlpha = 0.72;
    for (let s = 0; s < 10; s++) {
      const ang = (Math.PI * 2 * s) / 10;
      const flare = (5 + Math.sin(elapsed * 7 + s * 1.4) * 2.5) * scale;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang - 0.14) * (baseR + 2 * scale), Math.sin(ang - 0.14) * (baseR + 2 * scale));
      ctx.lineTo(Math.cos(ang) * (baseR + 2 * scale + flare), Math.sin(ang) * (baseR + 2 * scale + flare));
      ctx.lineTo(Math.cos(ang + 0.14) * (baseR + 2 * scale), Math.sin(ang + 0.14) * (baseR + 2 * scale));
      ctx.closePath();
      ctx.fill();
    }
  } else if (auraId === 'gold') {
    ctx.rotate(elapsed * 1.1);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();
    // 12-ray sun corona ticks
    ctx.strokeStyle = secColor;
    ctx.lineWidth = 1.6 * scale;
    for (let s = 0; s < 12; s++) {
      const ang = (Math.PI * 2 * s) / 12;
      const len = (s % 2 === 0 ? 7 : 4) * scale;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (baseR + 1 * scale), Math.sin(ang) * (baseR + 1 * scale));
      ctx.lineTo(Math.cos(ang) * (baseR + 1 * scale + len), Math.sin(ang) * (baseR + 1 * scale + len));
      ctx.stroke();
    }
  } else if (auraId === 'spectral') {
    // Undulating ghostly ring
    ctx.beginPath();
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const ang = (Math.PI * 2 * i) / steps;
      const wave = Math.sin(ang * 5 + elapsed * 5) * 2.4 * scale;
      const rx = Math.cos(ang) * (baseR + wave);
      const ry = Math.sin(ang) * (baseR + wave);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (auraId === 'crimson') {
    ctx.rotate(elapsed * 1.6);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();
    // 3 orbiting crimson blood-crescent arcs
    ctx.strokeStyle = secColor;
    ctx.lineWidth = 2.6 * scale;
    for (let s = 0; s < 3; s++) {
      const a0 = (Math.PI * 2 * s) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, baseR + 5 * scale, a0, a0 + 0.72);
      ctx.stroke();
    }
  } else if (auraId === 'celestial') {
    ctx.rotate(elapsed * 0.85);
    ctx.setLineDash([7 * scale, 5 * scale]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // 8-point astral compass ticks
    ctx.strokeStyle = secColor;
    ctx.lineWidth = 1.5 * scale;
    for (let s = 0; s < 8; s++) {
      const ang = (Math.PI / 4) * s;
      const rIn = (s % 2 === 0 ? baseR - 5 : baseR - 2) * 1;
      const rOut = (s % 2 === 0 ? baseR + 7 : baseR + 4) * 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
      ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
      ctx.stroke();
    }
  } else if (auraId === 'void') {
    ctx.rotate(elapsed * 1.5);
    ctx.setLineDash([11 * scale, 6 * scale]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-elapsed * 3.1);
    ctx.strokeStyle = secColor;
    ctx.lineWidth = 1.8 * scale;
    ctx.setLineDash([5 * scale, 8 * scale]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR + 5.5 * scale, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.rotate(elapsed * 1.3);
    if (auraId === 'phantom_rose') {
      ctx.setLineDash([8 * scale, 5 * scale]);
    }
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Secondary counter-rotating sigil for higher-tier auras
  if (
    auraId === 'gold' ||
    auraId === 'celestial' ||
    auraId === 'eclipse' ||
    auraId === 'phantom_rose' ||
    auraId === 'frost_crown' ||
    auraId === 'emerald'
  ) {
    ctx.rotate(-elapsed * 2.4);
    ctx.strokeStyle = secColor;
    ctx.setLineDash([4 * scale, 7 * scale]);
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, baseR + 6 * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Orbiting sparks / petals / stars / shards
  const orbCount =
    auraId === 'frost_crown'
      ? 6
      : auraId === 'celestial' || auraId === 'eclipse' || auraId === 'phantom_rose'
        ? 5
        : auraId === 'gold' || auraId === 'void' || auraId === 'emerald'
          ? 4
          : 3;
  const orbSpeed = auraId === 'crimson' || auraId === 'eclipse' ? 3.2 : 2.3;
  ctx.globalAlpha = 0.94;
  for (let i = 0; i < orbCount; i++) {
    const ang = elapsed * orbSpeed + (i * Math.PI * 2) / orbCount;
    const ox = ax + Math.cos(ang) * (baseR + 3.5 * scale);
    const oy = ay + Math.sin(ang) * (baseR + 3.5 * scale);
    ctx.fillStyle = i % 2 === 0 ? skin.color : secColor;

    if (auraId === 'celestial' || auraId === 'frost_crown' || auraId === 'emerald') {
      const sr = (auraId === 'celestial' ? 4.4 : 3.6) * scale;
      ctx.beginPath();
      ctx.moveTo(ox, oy - sr);
      ctx.lineTo(ox + sr * 0.65, oy);
      ctx.lineTo(ox, oy + sr);
      ctx.lineTo(ox - sr * 0.65, oy);
      ctx.closePath();
      ctx.fill();
    } else if (auraId === 'phantom_rose') {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(ang + Math.PI / 4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(ox, oy, (auraId === 'eclipse' ? 3.5 : 2.8) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Renders equipped Hero Accessories directly on/behind the hero sprite in-game and in the studio preview.
 * Call with layer='back' before drawing the hero sprite, and layer='front' after drawing the hero sprite.
 */
export function drawHeroAccessory(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  elapsed: number,
  accessoryId: AccessorySkinId | undefined,
  facingLeft: boolean,
  layer: 'back' | 'front',
  scale = 1
): void {
  if (!accessoryId || accessoryId === 'none') return;
  const bob = Math.sin(elapsed * 4.5) * 1.8 * scale;

  ctx.save();
  ctx.translate(px, py);

  if (layer === 'back') {
    if (accessoryId === 'eclipse_wings') {
      const flap = Math.sin(elapsed * 7.5) * 0.16;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 6 * scale, -2 * scale + bob * 0.5);
        ctx.scale(side, 1);
        ctx.rotate(-0.18 + flap);
        // Outer obsidian wing silhouette
        ctx.fillStyle = '#18101c';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(14 * scale, -18 * scale, 26 * scale, -10 * scale);
        ctx.quadraticCurveTo(21 * scale, -1 * scale, 24 * scale, 4 * scale);
        ctx.quadraticCurveTo(14 * scale, 4 * scale, 16 * scale, 11 * scale);
        ctx.quadraticCurveTo(7 * scale, 9 * scale, 0, 6 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner blazing feather vein
        ctx.fillStyle = '#fde047';
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(3 * scale, 0);
        ctx.quadraticCurveTo(13 * scale, -11 * scale, 21 * scale, -6 * scale);
        ctx.quadraticCurveTo(13 * scale, -2 * scale, 3 * scale, 3 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (accessoryId === 'void_mantle') {
      const sway = Math.sin(elapsed * 5.2) * 3 * scale;
      const dir = facingLeft ? 1 : -1;
      // Ethereal dark-purple flowing mantle
      ctx.fillStyle = 'rgba(59, 7, 100, 0.85)';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.moveTo(-10 * scale, -6 * scale);
      ctx.lineTo(10 * scale, -6 * scale);
      ctx.quadraticCurveTo(15 * scale + dir * 4 * scale, 8 * scale, 12 * scale + sway, 19 * scale);
      ctx.lineTo(0 + sway * 0.6, 15 * scale);
      ctx.lineTo(-12 * scale + sway, 19 * scale);
      ctx.quadraticCurveTo(-15 * scale + dir * 4 * scale, 8 * scale, -10 * scale, -6 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3 levitating arcane shoulder orbs
      for (let i = -1; i <= 1; i++) {
        const ox = i * 14 * scale;
        const oy = -14 * scale + Math.sin(elapsed * 4 + i * 1.6) * 3 * scale;
        ctx.fillStyle = i === 0 ? '#e879f9' : '#a855f7';
        ctx.beginPath();
        ctx.arc(ox, oy, 2.8 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // Front / Head accessories
  const headY = -22 * scale + bob;

  if (accessoryId === 'royal_crown') {
    ctx.translate(0, headY);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    ctx.moveTo(-10 * scale, 4 * scale);
    ctx.lineTo(-11 * scale, -6 * scale);
    ctx.lineTo(-4 * scale, -1 * scale);
    ctx.lineTo(0, -9 * scale);
    ctx.lineTo(4 * scale, -1 * scale);
    ctx.lineTo(11 * scale, -6 * scale);
    ctx.lineTo(10 * scale, 4 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Center ruby jewel
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    // Highlight glint
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-1 * scale, -7 * scale, 2 * scale, 2 * scale);
  } else if (accessoryId === 'angel_halo') {
    ctx.translate(0, headY - 5 * scale);
    // Soft outer glow
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 5.2 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Crisp golden-white ring
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 * scale, 3.8 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1 * scale;
    ctx.beginPath();
    ctx.ellipse(0, -0.5 * scale, 10.5 * scale, 2.8 * scale, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (accessoryId === 'demon_horns') {
    ctx.translate(0, headY + 3 * scale);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 1.4 * scale;
      ctx.beginPath();
      ctx.moveTo(5 * scale, 2 * scale);
      ctx.quadraticCurveTo(13 * scale, -2 * scale, 13 * scale, -11 * scale);
      ctx.quadraticCurveTo(9 * scale, -5 * scale, 7 * scale, -3 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (accessoryId === 'frost_tiara') {
    ctx.translate(0, headY + 1 * scale);
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.3 * scale;
    // 3 crystal spikes
    const spikes = [
      { x: -7, h: -6, w: 3.2 },
      { x: 0, h: -10, w: 4 },
      { x: 7, h: -6, w: 3.2 },
    ];
    for (const sp of spikes) {
      ctx.beginPath();
      ctx.moveTo((sp.x - sp.w) * scale, 3 * scale);
      ctx.lineTo(sp.x * scale, sp.h * scale);
      ctx.lineTo((sp.x + sp.w) * scale, 3 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -4 * scale, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Renders stylized afterimage silhouettes + directional speed streaks behind the hero while dashing.
 */
export function drawHeroDashWake(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  dashDirX: number,
  dashDirY: number,
  dashStyleId: DashStyleId | undefined,
  charSprite: HTMLCanvasElement | null,
  facingLeft: boolean,
  scale = 1
): void {
  const id = dashStyleId ?? 'classic';
  const dStyle = DASH_STYLES.find((d) => d.id === id) || DASH_STYLES[0];
  const dirLen = Math.hypot(dashDirX, dashDirY) || 1;
  const dx = dashDirX / dirLen;
  const dy = dashDirY / dirLen;

  ctx.save();
  // Directional luminous speed streaks
  const perpX = -dy;
  const perpY = dx;
  ctx.lineCap = 'round';
  for (let s = -1; s <= 1; s++) {
    ctx.strokeStyle = s === 0 ? dStyle.secondaryColor : dStyle.color;
    ctx.globalAlpha = s === 0 ? 0.65 : 0.45;
    ctx.lineWidth = (s === 0 ? 3.2 : 2) * scale;
    const offX = perpX * s * 10 * scale;
    const offY = perpY * s * 10 * scale;
    ctx.beginPath();
    ctx.moveTo(px + offX - dx * 6 * scale, py + offY - dy * 6 * scale);
    ctx.lineTo(px + offX - dx * 48 * scale, py + offY - dy * 48 * scale);
    ctx.stroke();
  }

  // Afterimage hero silhouettes + elemental glow halos
  for (let g = 3; g >= 1; g--) {
    const gx = px - dx * g * 15 * scale;
    const gy = py - dy * g * 15 * scale;
    ctx.save();
    ctx.globalAlpha = 0.38 - g * 0.09;
    ctx.fillStyle = g === 1 ? dStyle.secondaryColor : dStyle.color;
    ctx.beginPath();
    ctx.arc(gx, gy, (18 - g * 2.5) * scale, 0, Math.PI * 2);
    ctx.fill();

    if (charSprite) {
      ctx.globalAlpha = 0.52 - g * 0.12;
      ctx.translate(gx, gy);
      if (facingLeft) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = false;
      const w = charSprite.width * scale;
      const h = charSprite.height * scale;
      ctx.drawImage(charSprite, Math.round(-w / 2), Math.round(-h / 2), Math.round(w), Math.round(h));
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Creates styled trail particles for the equipped trailSkin.
 */
export function createTrailParticles(
  x: number,
  y: number,
  trailId: TrailSkinId | undefined
): Particle[] {
  if (!trailId || trailId === 'none') return [];
  const def = TRAIL_SKINS.find((t) => t.id === trailId);
  if (!def) return [];

  const col =
    def.secondaryColor && Math.random() < 0.45 ? def.secondaryColor : def.color;
  const ang = Math.random() * Math.PI * 2;

  let shape: ParticleShape = 'circle';
  let size = 4.2;
  let life = 0.45;
  let speed = 34;
  let gravity = 0;

  switch (trailId) {
    case 'sakura_petals':
      shape = 'petal';
      size = 4.8;
      life = 0.72;
      speed = 26;
      gravity = 22;
      break;
    case 'frost':
      shape = 'diamond';
      size = 4.4;
      life = 0.55;
      speed = 24;
      break;
    case 'lightning_arc':
      shape = 'spark';
      size = 4.6;
      life = 0.34;
      speed = 64;
      break;
    case 'golden_sparks':
      shape = 'spark';
      size = 4.2;
      life = 0.52;
      speed = 32;
      gravity = -18;
      break;
    case 'embers':
      shape = 'spark';
      size = 4.0;
      life = 0.5;
      speed = 30;
      gravity = -42;
      break;
    case 'void_mist':
    case 'shadow_smoke':
      shape = 'smoke';
      size = 6.2;
      life = 0.58;
      speed = 22;
      gravity = -16;
      break;
    case 'blood_steps':
      shape = 'petal';
      size = 4.2;
      life = 0.48;
      speed = 20;
      break;
  }

  const out: Particle[] = [
    new Particle(
      x + (Math.random() - 0.5) * 8,
      y + 11 + (Math.random() - 0.5) * 4,
      Math.cos(ang) * speed * (0.4 + Math.random() * 0.7),
      Math.sin(ang) * speed * (0.4 + Math.random() * 0.7),
      col,
      size,
      life,
      shape,
      gravity
    ),
  ];

  // Void mist & lightning get an occasional crisp secondary accent
  if (trailId === 'void_mist' && Math.random() < 0.28) {
    out.push(new Particle(x, y + 11, 0, -10, def.secondaryColor || def.color, 6, 0.35, 'ring'));
  }

  return out;
}

/**
 * Creates styled kill burst particles for the equipped killEffect.
 */
export function createKillEffectParticles(
  x: number,
  y: number,
  killEffectId: KillEffectId | undefined,
  isBoss = false
): Particle[] {
  if (!killEffectId || killEffectId === 'classic') return [];
  const fx = KILL_EFFECTS.find((k) => k.id === killEffectId);
  if (!fx) return [];

  const out: Particle[] = [];
  const count = isBoss ? 14 : 5;

  // Expanding shockwave ring for punchy readability in combat
  out.push(
    new Particle(
      x,
      y,
      0,
      0,
      fx.color,
      isBoss ? 26 : 13,
      isBoss ? 0.45 : 0.3,
      'ring'
    )
  );

  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const spd = (isBoss ? 165 : 105) * (0.55 + Math.random() * 0.65);
    const col = i % 2 === 0 ? fx.color : fx.secondaryColor;

    if (killEffectId === 'soul_burst') {
      out.push(
        new Particle(x, y, Math.cos(ang) * spd * 0.55, -55 - Math.random() * 65, col, 4.6, 0.62, 'spark', -35)
      );
    } else if (killEffectId === 'golden_shatter') {
      out.push(
        new Particle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, col, 4.8, 0.52, 'diamond', 45)
      );
    } else if (killEffectId === 'crimson_mist') {
      out.push(
        new Particle(x, y, Math.cos(ang) * spd * 0.8, Math.sin(ang) * spd * 0.8, col, 5.2, 0.48, i % 2 === 0 ? 'petal' : 'smoke')
      );
    } else if (killEffectId === 'solar_ash') {
      out.push(
        new Particle(x, y, Math.cos(ang) * spd * 0.7, Math.sin(ang) * spd * 0.5 - 38, col, 4.4, 0.58, 'spark', -55)
      );
    } else if (killEffectId === 'void_implosion') {
      out.push(
        new Particle(x, y, Math.cos(ang) * spd * 0.9, Math.sin(ang) * spd * 0.9, col, 4.6, 0.46, i % 2 === 0 ? 'diamond' : 'smoke')
      );
    }
  }

  return out;
}

/**
 * Returns FloatingText styling metadata for the equipped damageStyle.
 */
export function getDamageTextOptions(
  damageStyleId: DamageStyleId | undefined,
  isCrit: boolean
): {
  normalColor: string;
  heavyColor: string;
  critColor: string;
  outlineColor: string;
  glowColor?: string;
} {
  const id = damageStyleId ?? 'classic';
  const style = DAMAGE_STYLES.find((d) => d.id === id) || DAMAGE_STYLES[0];
  switch (id) {
    case 'neon':
      return { ...style, outlineColor: '#1e1b4b', glowColor: isCrit ? '#f0abfc' : '#22d3ee' };
    case 'frostbite':
      return { ...style, outlineColor: '#0c4a6e', glowColor: isCrit ? '#bae6fd' : '#38bdf8' };
    case 'emerald_venom':
      return { ...style, outlineColor: '#052e16', glowColor: isCrit ? '#bef264' : '#22c55e' };
    case 'gold_royal':
      return { ...style, outlineColor: '#451a03', glowColor: isCrit ? '#fef08a' : '#f59e0b' };
    case 'crimson_crit':
      return { ...style, outlineColor: '#450a0a', glowColor: isCrit ? '#ef4444' : '#f43f5e' };
    case 'eclipse_flame':
      return { ...style, outlineColor: '#270902', glowColor: isCrit ? '#fde047' : '#f97316' };
    default:
      return { ...style, outlineColor: 'rgba(0,0,0,0.88)', glowColor: isCrit ? '#fde047' : undefined };
  }
}
