import { getPickupSprite } from '../sprites';
import { EngineState } from '../types';

function drawShrineGlyph(
  ctx: CanvasRenderingContext2D,
  kind: 'fury' | 'heal' | 'gold' | 'chaos' | 'magnet' | 'overdrive',
  x: number,
  y: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'fury') {
    // Flame sigil
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(6, -1, 4, 5);
    ctx.quadraticCurveTo(0, 8, -4, 5);
    ctx.quadraticCurveTo(-6, -1, 0, -8);
    ctx.fill();
  } else if (kind === 'heal') {
    // Gothic cross
    ctx.fillRect(-2.2, -7, 4.4, 14);
    ctx.fillRect(-7, -2.2, 14, 4.4);
  } else if (kind === 'gold') {
    // Faceted coin / diamond
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, 7.5);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'magnet') {
    // U-shaped magnet arc
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -1, 5.5, 0, Math.PI, false);
    ctx.moveTo(-5.5, -1);
    ctx.lineTo(-5.5, -6);
    ctx.moveTo(5.5, -1);
    ctx.lineTo(5.5, -6);
    ctx.stroke();
  } else if (kind === 'overdrive') {
    // Lightning bolt
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.lineTo(-4, 0.5);
    ctx.lineTo(0.5, 0.5);
    ctx.lineTo(-2, 8);
    ctx.lineTo(4.5, -0.5);
    ctx.lineTo(0, -0.5);
    ctx.closePath();
    ctx.fill();
  } else {
    // Chaos 8-point star
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4;
      const r = i % 2 === 0 ? 7.5 : 3;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWorldPlaque(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accentColor: string
): void {
  ctx.save();
  ctx.font = '700 10px "Barlow", "Segoe UI", sans-serif';
  const tw = ctx.measureText(text).width;
  const padX = 7;
  const w = tw + padX * 2;
  const h = 17;
  const bx = Math.round(x - w / 2);
  const by = Math.round(y - h / 2);

  ctx.fillStyle = 'rgba(15, 13, 12, 0.9)';
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = 'rgba(78, 67, 59, 0.95)';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);

  ctx.fillStyle = accentColor;
  ctx.fillRect(bx, by, 2.5, h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ebe2d0';
  ctx.fillText(text, x + 1, y + 0.5);
  ctx.restore();
}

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
  const t = eng.elapsed;

  // 1) Elemental Biome Zones — grounded terrain decals with distinct patterns
  if (eng.biomeZones && eng.biomeZones.length > 0) {
    for (const z of eng.biomeZones) {
      if (z.x < minX - 100 || z.x > maxX + 100 || z.y < minY - 100 || z.y > maxY + 100) continue;
      const zx = z.x - camX;
      const zy = z.y - camY;
      const age = z.maxLife - z.life;
      const fadeIn = Math.min(1, age / 0.45);
      const fadeOut = Math.min(1, z.life / 1.5);
      const alpha = fadeIn * fadeOut;
      const r = z.radius * (0.9 + 0.1 * fadeIn);

      const theme =
        z.kind === 'magma'
          ? { primary: '#d96426', light: '#f6a76c', dark: 'rgba(64, 18, 8, 0.42)', label: 'FISSURA (+FÚRIA)' }
          : z.kind === 'frost'
            ? { primary: '#6ca9c2', light: '#cce8f4', dark: 'rgba(14, 34, 48, 0.4)', label: 'GEADA (+DASH)' }
            : z.kind === 'acid'
              ? { primary: '#66a844', light: '#bce39a', dark: 'rgba(18, 40, 14, 0.42)', label: 'MIASMA' }
              : z.kind === 'sanctified'
                ? { primary: '#e11d48', light: '#fde68a', dark: 'rgba(58, 12, 26, 0.42)', label: 'CÍRCULO SAGRADO' }
                : z.kind === 'void_well'
                  ? { primary: '#a855f7', light: '#67e8f9', dark: 'rgba(26, 10, 48, 0.46)', label: 'POÇO DO VAZIO' }
                  : z.kind === 'sandstorm'
                    ? { primary: '#f59e0b', light: '#fef08a', dark: 'rgba(62, 38, 10, 0.44)', label: 'REDEMOINHO (+DASH)' }
                    : z.kind === 'storm_spire'
                      ? { primary: '#38bdf8', light: '#fde047', dark: 'rgba(10, 30, 56, 0.46)', label: 'ESPIRAL (+ULT)' }
                      : z.kind === 'blood_bloom'
                        ? { primary: '#e11d48', light: '#fda4af', dark: 'rgba(66, 10, 24, 0.46)', label: 'ALTAR FLORAL (+FÚRIA)' }
                        : z.kind === 'tidal_surge'
                          ? { primary: '#14b8a6', light: '#99f6e4', dark: 'rgba(8, 42, 48, 0.46)', label: 'CORRENTE (+DASH/ULT)' }
                          : { primary: '#a67cc4', light: '#dec8f0', dark: 'rgba(34, 20, 48, 0.4)', label: 'SANTUÁRIO (+FÚRIA)' };

      ctx.save();
      ctx.globalAlpha = alpha;

      // Grounded shadow rim
      const baseGrad = ctx.createRadialGradient(zx, zy, r * 0.15, zx, zy, r);
      baseGrad.addColorStop(0, `${theme.primary}38`);
      baseGrad.addColorStop(0.72, theme.dark);
      baseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.arc(zx, zy, r, 0, Math.PI * 2);
      ctx.fill();

      // Subtle double perimeter ring with etched cardinal ticks
      ctx.strokeStyle = `${theme.primary}88`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(zx, zy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `${theme.light}44`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(zx, zy, r - 5, 0, Math.PI * 2);
      ctx.stroke();

      // Elemental interior detail
      if (z.kind === 'magma') {
        // Radiating molten cracks
        ctx.strokeStyle = `${theme.light}99`;
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 5; k++) {
          const ang = (Math.PI * 2 * k) / 5 + 0.35;
          const midR = r * (0.45 + Math.sin(t * 2 + k) * 0.06);
          const endR = r * 0.82;
          ctx.beginPath();
          ctx.moveTo(zx, zy);
          ctx.lineTo(zx + Math.cos(ang + 0.18) * midR, zy + Math.sin(ang + 0.18) * midR);
          ctx.lineTo(zx + Math.cos(ang) * endR, zy + Math.sin(ang) * endR);
          ctx.stroke();
        }
      } else if (z.kind === 'frost') {
        // Slowly rotating crystalline hexagram
        ctx.save();
        ctx.translate(zx, zy);
        ctx.rotate(t * 0.25);
        ctx.strokeStyle = `${theme.light}77`;
        ctx.lineWidth = 1.3;
        for (let tri = 0; tri < 2; tri++) {
          ctx.beginPath();
          for (let s = 0; s < 3; s++) {
            const ang = (Math.PI * 2 * s) / 3 + (tri * Math.PI) / 3;
            const px = Math.cos(ang) * r * 0.72;
            const py = Math.sin(ang) * r * 0.72;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      } else if (z.kind === 'acid') {
        // Bubbling mire rings
        ctx.strokeStyle = `${theme.light}88`;
        ctx.lineWidth = 1.4;
        for (let b = 0; b < 4; b++) {
          const phase = (t * 0.9 + b * 0.27) % 1;
          const ang = b * 1.57 + 0.4;
          const dist = r * (0.25 + (b % 2) * 0.28);
          ctx.globalAlpha = alpha * (1 - phase);
          ctx.beginPath();
          ctx.arc(zx + Math.cos(ang) * dist, zy + Math.sin(ang) * dist, 4 + phase * 11, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
      } else if (z.kind === 'sanctified') {
        // Gothic cathedral rose-window cross + radiant brass arcs
        ctx.save();
        ctx.translate(zx, zy);
        ctx.rotate(t * 0.22);
        ctx.strokeStyle = `${theme.light}aa`;
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 4; k++) {
          const a = (Math.PI * k) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (r * 0.22), Math.sin(a) * (r * 0.22));
          ctx.lineTo(Math.cos(a) * (r * 0.78), Math.sin(a) * (r * 0.78));
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (z.kind === 'void_well' || z.kind === 'sandstorm') {
        // Swirling vortex spiral arms (void gravity or golden desert sandstorm)
        ctx.save();
        ctx.translate(zx, zy);
        ctx.rotate((z.kind === 'sandstorm' ? 1.85 : -1.15) * t);
        ctx.strokeStyle = `${theme.light}99`;
        ctx.lineWidth = z.kind === 'sandstorm' ? 1.8 : 1.5;
        for (let arm = 0; arm < 3; arm++) {
          const baseA = (Math.PI * 2 * arm) / 3;
          ctx.beginPath();
          for (let step = 0; step <= 14; step++) {
            const frac = step / 14;
            const rad = r * 0.14 + frac * r * 0.72;
            const ang = baseA + frac * 2.1;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (step === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (z.kind === 'storm_spire') {
        // Crackling Tesla voltaic arcs radiating from the center conduit
        ctx.save();
        ctx.translate(zx, zy);
        ctx.strokeStyle = `${theme.light}cc`;
        ctx.lineWidth = 1.6;
        for (let bolt = 0; bolt < 5; bolt++) {
          const ang = (Math.PI * 2 * bolt) / 5 + t * 0.9;
          const midR = r * 0.45;
          const endR = r * 0.84;
          const jitter = Math.sin(t * 22 + bolt * 3.1) * 0.22;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang + jitter) * midR, Math.sin(ang + jitter) * midR);
          ctx.lineTo(Math.cos(ang) * endR, Math.sin(ang) * endR);
          ctx.stroke();
        }
        ctx.fillStyle = theme.light;
        ctx.beginPath();
        ctx.arc(0, 0, 5 + Math.sin(t * 10) * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (z.kind === 'blood_bloom') {
        // Gothic 6-petal sanguine rose geometry + pulsing ruby core
        ctx.save();
        ctx.translate(zx, zy);
        ctx.rotate(t * 0.35);
        const bloomPulse = 0.94 + Math.sin(t * 4.2) * 0.06;
        ctx.strokeStyle = `${theme.light}aa`;
        ctx.fillStyle = `${theme.primary}2c`;
        ctx.lineWidth = 1.5;
        for (let p = 0; p < 6; p++) {
          const ang = (Math.PI * 2 * p) / 6;
          ctx.save();
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(r * 0.34 * bloomPulse, -r * 0.24, r * 0.74 * bloomPulse, 0);
          ctx.quadraticCurveTo(r * 0.34 * bloomPulse, r * 0.24, 0, 0);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = theme.light;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5 + Math.sin(t * 6) * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (z.kind === 'tidal_surge') {
        // Counter-rotating abyssal hydro currents + expanding seafoam pulse ring
        ctx.save();
        ctx.translate(zx, zy);
        const wavePhase = (t * 0.85) % 1;
        ctx.strokeStyle = `${theme.light}88`;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = alpha * (1 - wavePhase * 0.75);
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.2 + wavePhase * 0.72), 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.rotate(-t * 1.05);
        ctx.strokeStyle = `${theme.light}aa`;
        ctx.lineWidth = 1.7;
        for (let c = 0; c < 4; c++) {
          const baseA = (Math.PI * c) / 2;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.62, baseA, baseA + 0.95);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.36, baseA + 0.4, baseA + 1.25);
          ctx.stroke();
        }
        ctx.fillStyle = theme.light;
        for (let d = 0; d < 4; d++) {
          const da = (Math.PI * d) / 2 + 0.95;
          ctx.beginPath();
          ctx.arc(Math.cos(da) * r * 0.62, Math.sin(da) * r * 0.62, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Spirit sanctuary: rotating runic ticks + center emblem
        ctx.save();
        ctx.translate(zx, zy);
        ctx.rotate(-t * 0.45);
        ctx.strokeStyle = `${theme.light}88`;
        ctx.lineWidth = 1.5;
        for (let n = 0; n < 8; n++) {
          const a = (Math.PI * 2 * n) / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
          ctx.lineTo(Math.cos(a) * (r + 1), Math.sin(a) * (r + 1));
          ctx.stroke();
        }
        ctx.restore();
      }

      // Life-remaining arc tucked subtly along bottom rim
      const lifeRatio = Math.max(0, Math.min(1, z.life / z.maxLife));
      ctx.strokeStyle = theme.light;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(zx, zy, r + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lifeRatio);
      ctx.stroke();

      if (z.kind === 'spirit') {
        drawWorldPlaque(ctx, zx, zy - r - 11, theme.label, theme.primary);
      }

      ctx.restore();
    }
  }

  // 2) Interactive Shrines — carved stone altars with engraved capture rings
  if (eng.shrines && eng.shrines.length > 0) {
    for (const sh of eng.shrines) {
      if (sh.x < minX - 80 || sh.x > maxX + 80 || sh.y < minY - 80 || sh.y > maxY + 80) continue;
      const sx = sh.x - camX;
      const sy = sh.y - camY;
      const cfg =
        sh.kind === 'fury'
          ? { color: '#d96b2b', soft: '#f2b180', label: 'ALTAR DA FÚRIA' }
          : sh.kind === 'heal'
            ? { color: '#569c68', soft: '#a6d9b3', label: 'FONTE SAGRADA' }
            : sh.kind === 'chaos'
              ? { color: '#9c78b8', soft: '#d3bce3', label: 'ALTAR DO CAOS' }
              : sh.kind === 'magnet'
                ? { color: '#6e99ab', soft: '#b7d5e2', label: 'ALTAR MAGNÉTICO' }
                : sh.kind === 'overdrive'
                  ? { color: '#cfa34e', soft: '#f0d89e', label: 'ALTAR DE CARGA' }
                  : { color: '#cfa34e', soft: '#ebd08d', label: 'OBELISCO DE OURO' };

      const pct = Math.max(0, Math.min(1, sh.progress / sh.duration));
      const pulse = 0.96 + Math.sin(t * 3.5 + sx * 0.01) * 0.04;

      ctx.save();

      // Subtle darkened ground sanctuary circle
      ctx.fillStyle = 'rgba(12, 10, 9, 0.42)';
      ctx.beginPath();
      ctx.arc(sx, sy, sh.radius, 0, Math.PI * 2);
      ctx.fill();

      // Capture fill rising from center as player channels
      if (pct > 0) {
        const r1 = Math.max(2, sh.radius * pct);
        const r0 = Math.min(6, r1 * 0.5);
        const fillGrad = ctx.createRadialGradient(sx, sy, r0, sx, sy, r1);
        fillGrad.addColorStop(0, `${cfg.color}55`);
        fillGrad.addColorStop(1, `${cfg.color}1c`);
        ctx.fillStyle = fillGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, sh.radius * (0.2 + 0.8 * pct), 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer stone/brass boundary ring
      ctx.strokeStyle = `${cfg.color}aa`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sx, sy, sh.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating runic cardinal markers around perimeter
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * (pct > 0 ? 1.1 : 0.3));
      ctx.strokeStyle = `${cfg.soft}88`;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (sh.radius - 6), Math.sin(a) * (sh.radius - 6));
        ctx.lineTo(Math.cos(a) * (sh.radius + 2), Math.sin(a) * (sh.radius + 2));
        ctx.stroke();
      }
      ctx.restore();

      // Active capture progress ring
      if (pct > 0) {
        ctx.strokeStyle = cfg.soft;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(sx, sy, sh.radius + 3.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      }

      // Subtle rising vertical light veil when active/idle
      const beamH = 44 + pct * 28;
      const beamGrad = ctx.createLinearGradient(sx, sy, sx, sy - beamH);
      beamGrad.addColorStop(0, `${cfg.color}${pct > 0 ? '44' : '22'}`);
      beamGrad.addColorStop(1, `${cfg.color}00`);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(sx - 9, sy - beamH, 18, beamH);

      // Center carved octagonal stone plinth
      ctx.fillStyle = '#171412';
      ctx.strokeStyle = pct > 0 ? cfg.soft : '#5c4e43';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let s = 0; s < 8; s++) {
        const a = (Math.PI * 2 * s) / 8 + Math.PI / 8;
        const px = sx + Math.cos(a) * 16 * pulse;
        const py = sy + Math.sin(a) * 16 * pulse;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp geometric emblem inside stone plinth
      drawShrineGlyph(ctx, sh.kind, sx, sy, cfg.soft);

      // Nameplate plaque
      const titleText = pct > 0 ? `${cfg.label} · ${Math.round(pct * 100)}%` : cfg.label;
      drawWorldPlaque(ctx, sx, sy - sh.radius - 13, titleText, cfg.color);

      ctx.restore();
    }
  }

  // 3) Destructibles (Urns & Crates)
  for (const d of eng.destructibles || []) {
    if (d.x < minX - 24 || d.x > maxX + 24 || d.y < minY - 24 || d.y > maxY + 24) continue;
    const dx = d.x - camX;
    const dy = d.y - camY;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(dx, dy + 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (d.kind === 'urn') {
      ctx.fillStyle = '#3b3531';
      ctx.strokeStyle = '#85786c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#a8998a';
      ctx.fillRect(dx - 5, dy - 13, 10, 4);
    } else {
      ctx.fillStyle = '#5c3a1e';
      ctx.strokeStyle = '#b08646';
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

  // 3b) Volatile Elemental Traps (Dash or shoot to trigger chain reactions!)
  if (eng.volatileTraps && eng.volatileTraps.length > 0) {
    for (const tr of eng.volatileTraps) {
      if (tr.x < minX - 90 || tr.x > maxX + 90 || tr.y < minY - 90 || tr.y > maxY + 90) continue;
      const tx = tr.x - camX;
      const ty = tr.y - camY;
      const isPrimed = tr.primedTimer !== undefined;
      const fadeOut = Math.min(1, tr.life / 2.0);
      const bob = Math.sin(t * 4.2 + tr.x * 0.03) * 2.2;

      // Detect if any enemy is currently inside the trap's blast radius so the ring pulses "ARMED!"
      let foesInBlast = 0;
      const brSq = tr.blastRadius * tr.blastRadius;
      for (let ei = 0; ei < eng.enemies.length; ei++) {
        const foe = eng.enemies[ei];
        if (foe.hp <= 0) continue;
        const edx = foe.x - tr.x;
        const edy = foe.y - tr.y;
        if (edx * edx + edy * edy <= brSq) {
          foesInBlast++;
          if (foesInBlast >= 3) break;
        }
      }

      const cfg =
        tr.kind === 'fire_keg'
          ? { color: '#f97316', bright: '#fde047', dark: '#5c1414', label: 'PÓLVORA RÚNICA' }
          : tr.kind === 'frost_crystal'
            ? { color: '#38bdf8', bright: '#e0f2fe', dark: '#0c3048', label: 'CRISTAL CRIO' }
            : tr.kind === 'storm_coil'
              ? { color: '#eab308', bright: '#fef9c3', dark: '#1e2c3f', label: 'BOBINA VOLTAICA' }
              : { color: '#a855f7', bright: '#f3e8ff', dark: '#281040', label: 'MINA DO VAZIO' };

      ctx.save();
      ctx.globalAlpha = fadeOut;

      // Subtle dashed blast radius indicator (brightens when enemies walk inside!)
      const ringAlpha = isPrimed
        ? 0.85
        : foesInBlast > 0
          ? 0.34 + Math.sin(t * 10) * 0.14
          : 0.14;
      ctx.strokeStyle = isPrimed ? '#fef08a' : cfg.color;
      ctx.globalAlpha = fadeOut * ringAlpha;
      ctx.lineWidth = isPrimed ? 2.4 : foesInBlast > 0 ? 1.6 : 1.1;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(tx, ty, tr.blastRadius * (isPrimed ? 0.65 + (tr.primedTimer ?? 0) * 2 : 1), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ground shadow & radiant halo
      ctx.globalAlpha = fadeOut;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(tx, ty + 14, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const haloR = (isPrimed ? 34 : 26) + Math.sin(t * 6) * 2.5;
      const haloGrad = ctx.createRadialGradient(tx, ty + bob, 3, tx, ty + bob, haloR);
      haloGrad.addColorStop(0, `${cfg.color}${isPrimed ? '88' : '44'}`);
      haloGrad.addColorStop(1, `${cfg.color}00`);
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(tx, ty + bob, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Custom gothic silhouette per element
      const cy = ty + bob;
      if (tr.kind === 'fire_keg') {
        // Iron-banded crimson keg with glowing ember fuse
        ctx.fillStyle = cfg.dark;
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx - 11, cy - 13, 22, 24, 5);
        ctx.fill();
        ctx.stroke();
        // Brass bands
        ctx.fillStyle = '#cfa34e';
        ctx.fillRect(tx - 11, cy - 7, 22, 3);
        ctx.fillRect(tx - 11, cy + 4, 22, 3);
        // Burning fuse spark
        const sparkR = 3.5 + Math.sin(t * 22) * 1.4;
        ctx.fillStyle = cfg.bright;
        ctx.beginPath();
        ctx.arc(tx + 2, cy - 16, sparkR, 0, Math.PI * 2);
        ctx.fill();
      } else if (tr.kind === 'frost_crystal') {
        // Faceted crystalline ice diamond
        ctx.fillStyle = cfg.dark;
        ctx.strokeStyle = cfg.bright;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, cy - 17);
        ctx.lineTo(tx + 12, cy - 3);
        ctx.lineTo(tx + 8, cy + 13);
        ctx.lineTo(tx - 8, cy + 13);
        ctx.lineTo(tx - 12, cy - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = cfg.color;
        ctx.beginPath();
        ctx.moveTo(tx, cy - 12);
        ctx.lineTo(tx + 6, cy - 2);
        ctx.lineTo(tx, cy + 8);
        ctx.lineTo(tx - 6, cy - 2);
        ctx.closePath();
        ctx.fill();
      } else if (tr.kind === 'storm_coil') {
        // Tesla brass spire with crackling electric halo
        ctx.fillStyle = '#2a241f';
        ctx.strokeStyle = '#cfa34e';
        ctx.lineWidth = 1.8;
        ctx.fillRect(tx - 9, cy + 5, 18, 8);
        ctx.strokeRect(tx - 9, cy + 5, 18, 8);
        ctx.fillStyle = cfg.dark;
        ctx.strokeStyle = '#38bdf8';
        ctx.fillRect(tx - 5, cy - 10, 10, 15);
        ctx.strokeRect(tx - 5, cy - 10, 10, 15);
        // Glowing coil orb
        ctx.fillStyle = cfg.bright;
        ctx.beginPath();
        ctx.arc(tx, cy - 13, 5 + Math.sin(t * 16) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Swirling gravitational void sphere
        ctx.fillStyle = '#12071f';
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(tx, cy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(tx, cy);
        ctx.rotate(t * 3.4);
        ctx.strokeStyle = cfg.bright;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 6.5, 0.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (foesInBlast > 0 || isPrimed) {
        drawWorldPlaque(
          ctx,
          tx,
          cy - 25,
          isPrimed ? 'DETONANDO!' : `${cfg.label} · ${foesInBlast >= 3 ? 'PRONTO!' : 'ATACAR'}`,
          cfg.color,
        );
      }

      ctx.restore();
    }
  }

  // 4) Pickups
  for (const pk of eng.pickups) {
    if (pk.x >= minX && pk.x <= maxX && pk.y >= minY && pk.y <= maxY) {
      pk.draw(ctx, camX, camY, t);
    }
  }

  // 5) Wandering Merchant Camp — lantern-lit tent & brass timer ring (no emoji!)
  if (eng.merchant) {
    const m = eng.merchant;
    if (m.x >= minX - 80 && m.x <= maxX + 80 && m.y >= minY - 80 && m.y <= maxY + 80) {
      const mx = m.x - camX;
      const my = m.y - camY;
      const timeRatio = Math.max(0, Math.min(1, m.life / Math.max(1, m.maxLife)));
      const flicker = 0.92 + Math.sin(t * 9) * 0.08;

      ctx.save();

      // Warm lantern ground pool
      const lampGrad = ctx.createRadialGradient(mx, my, 4, mx, my, m.radius * 1.15);
      lampGrad.addColorStop(0, `rgba(214, 171, 82, ${(0.28 * flicker).toFixed(2)})`);
      lampGrad.addColorStop(0.68, 'rgba(92, 62, 24, 0.14)');
      lampGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lampGrad;
      ctx.beginPath();
      ctx.arc(mx, my, m.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Base iron ring + draining brass timer arc
      ctx.strokeStyle = 'rgba(78, 67, 59, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, m.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#d6ab52';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(mx, my, m.radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timeRatio);
      ctx.stroke();

      // Ground mat & merchant stall silhouette
      ctx.fillStyle = '#181412';
      ctx.strokeStyle = '#9c7a43';
      ctx.lineWidth = 1.6;
      ctx.fillRect(mx - 15, my - 11, 30, 22);
      ctx.strokeRect(mx - 15, my - 11, 30, 22);

      // Crimson canopy roof
      ctx.fillStyle = '#7c1a24';
      ctx.beginPath();
      ctx.moveTo(mx - 18, my - 7);
      ctx.lineTo(mx, my - 18);
      ctx.lineTo(mx + 18, my - 7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#caa35c';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Pixel-art treasure chest on counter
      const chestSp = getPickupSprite('chest');
      if (chestSp) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(chestSp, Math.round(mx - 10), Math.round(my - 7), 20, 20);
      }

      drawWorldPlaque(ctx, mx, my - m.radius - 13, `MERCADOR · ${Math.ceil(m.life)}s`, '#cfa34e');
      ctx.restore();
    }
  }

  // 6) Final Boss Eclipse Arena — dramatic outer eclipse veil, runic rings, monolith pillars & beams
  if (eng.eclipseArena) {
    const arena = eng.eclipseArena;
    const acx = arena.cx - camX;
    const acy = arena.cy - camY;
    const isPhase3 = arena.phase === 3;
    const ringColor = isPhase3 ? '#c42b39' : '#9c78b8';
    const ringBright = isPhase3 ? '#f0a6ad' : '#d8c2eb';

    ctx.save();

    // Subtle eclipse veil outside the arena boundary
    ctx.fillStyle = isPhase3 ? 'rgba(18, 4, 7, 0.56)' : 'rgba(6, 4, 10, 0.5)';
    ctx.beginPath();
    ctx.rect(minX - camX - 200, minY - camY - 200, maxX - minX + 400, maxY - minY + 400);
    ctx.arc(acx, acy, arena.radius, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    // Outer & inner engraved boundary rings
    ctx.strokeStyle = `${ringColor}cc`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(acx, acy, arena.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `${ringBright}55`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(acx, acy, arena.radius - 8, 0, Math.PI * 2);
    ctx.stroke();

    // 16 rotating cardinal rune notches along the arena ring
    ctx.save();
    ctx.translate(acx, acy);
    ctx.rotate(t * (isPhase3 ? 0.25 : 0.1));
    ctx.strokeStyle = ringBright;
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      const inner = i % 4 === 0 ? arena.radius - 14 : arena.radius - 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * (arena.radius + 3), Math.sin(a) * (arena.radius + 3));
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }
}

export function renderEclipseArenaOverlay(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  eng: EngineState
): void {
  const arena = eng.eclipseArena;
  if (!arena) return;
  const t = eng.elapsed;
  const isPhase3 = arena.phase === 3;
  const boss = eng.enemies.find((e) => e.type.id === 'boss_eclipse' && e.hp > 0);

  ctx.save();
  for (const pil of arena.pillars) {
    const px = pil.x - camX;
    const py = pil.y - camY;
    const ratio = Math.max(0, pil.hp / pil.maxHp);

    if (boss) {
      const bx = boss.x - camX;
      const by = boss.y - camY;
      ctx.strokeStyle = 'rgba(156, 120, 184, 0.42)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.strokeStyle = '#d8c2eb';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(bx, by);
      ctx.stroke();

      const travel = (t * 0.9) % 1;
      const tx = px + (bx - px) * travel;
      const ty = py + (by - py) * travel;
      ctx.fillStyle = '#f5e2b3';
      ctx.beginPath();
      ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Carved octagonal obsidian monolith
    ctx.fillStyle = '#1b1321';
    ctx.strokeStyle = '#b48fd4';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let s = 0; s < 8; s++) {
      const a = (Math.PI * 2 * s) / 8 + Math.PI / 8;
      const vx = px + Math.cos(a) * pil.radius;
      const vy = py + Math.sin(a) * pil.radius;
      if (s === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glowing crystal core
    ctx.fillStyle = '#d8c2eb';
    ctx.beginPath();
    ctx.arc(px, py, 6 + Math.sin(t * 5) * 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Iron-framed pillar HP bar
    const bw = 48;
    ctx.fillStyle = '#0d0b0a';
    ctx.fillRect(px - bw / 2 - 1, py - pil.radius - 14, bw + 2, 7);
    ctx.fillStyle = '#b48fd4';
    ctx.fillRect(px - bw / 2, py - pil.radius - 13, bw * ratio, 5);
  }

  if (isPhase3 && boss) {
    const bx = boss.x - camX;
    const by = boss.y - camY;
    const beamLen = arena.radius * 1.6;
    const isWarmingUp = (arena.laserWarmup ?? 0) > 0;
    for (let b = 0; b < 3; b++) {
      const ang = arena.laserAngle + (b * Math.PI * 2) / 3;
      const ex = bx + Math.cos(ang) * beamLen;
      const ey = by + Math.sin(ang) * beamLen;
      if (isWarmingUp) {
        ctx.save();
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = 'rgba(158, 31, 43, 0.34)';
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(214, 70, 84, 0.85)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.strokeStyle = '#f5e2b3';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
