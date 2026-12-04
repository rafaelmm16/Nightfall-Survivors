'use client';

import { useEffect, useRef } from 'react';
import { CHARACTERS, DASH_STYLES } from '@/game/data';
import { FloatingText, Particle } from '@/game/entities/Effects';
import {
  createKillEffectParticles,
  createTrailParticles,
  drawHeroAccessory,
  drawHeroAura,
  drawHeroDashWake,
  getDamageTextOptions,
} from '@/game/render/cosmetics';
import { getPlayerSprite } from '@/game/sprites';
import type {
  AccessorySkinId,
  AuraSkinId,
  DamageStyleId,
  DashStyleId,
  KillEffectId,
  TrailSkinId,
} from '@/game/types';

export interface CosmeticPreviewProps {
  charId: string;
  auraSkin: AuraSkinId;
  trailSkin: TrailSkinId;
  dashStyle: DashStyleId;
  killEffect: KillEffectId;
  damageStyle: DamageStyleId;
  accessorySkin: AccessorySkinId;
  dashTrigger: number;
  killTrigger: number;
  damageTrigger: number;
  previewLabel?: string | null;
}

export function CosmeticPreviewCanvas({
  charId,
  auraSkin,
  trailSkin,
  dashStyle,
  killEffect,
  damageStyle,
  accessorySkin,
  dashTrigger,
  killTrigger,
  damageTrigger,
  previewLabel,
}: CosmeticPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    charId,
    auraSkin,
    trailSkin,
    dashStyle,
    killEffect,
    damageStyle,
    accessorySkin,
  });
  propsRef.current = {
    charId,
    auraSkin,
    trailSkin,
    dashStyle,
    killEffect,
    damageStyle,
    accessorySkin,
  };

  const simRef = useRef<{
    particles: Particle[];
    texts: FloatingText[];
    dashTimer: number;
    heroOffsetX: number;
    elapsed: number;
    trailAcc: number;
  }>({
    particles: [],
    texts: [],
    dashTimer: 0,
    heroOffsetX: 0,
    elapsed: 0,
    trailAcc: 0,
  });

  // Trigger Dash preview burst
  useEffect(() => {
    if (dashTrigger <= 0) return;
    const sim = simRef.current;
    const cur = propsRef.current;
    const dDef = DASH_STYLES.find((d) => d.id === cur.dashStyle) || DASH_STYLES[0];
    sim.dashTimer = 0.36;
    sim.heroOffsetX = 24;
    for (let i = 0; i < 14; i++) {
      const ang = Math.PI + (Math.random() - 0.5) * 1.4;
      const spd = 60 + Math.random() * 130;
      sim.particles.push(
        new Particle(
          112,
          76,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          i % 2 === 0 ? dDef.color : dDef.secondaryColor,
          4.4,
          0.45,
          cur.dashStyle === 'glacial_slide'
            ? 'diamond'
            : cur.dashStyle === 'thunder_step' || cur.dashStyle === 'solar_flare'
              ? 'spark'
              : 'circle'
        )
      );
    }
    sim.particles.push(new Particle(112, 76, 0, 0, dDef.color, 18, 0.32, 'ring'));
  }, [dashTrigger]);

  // Trigger Kill Effect preview burst
  useEffect(() => {
    if (killTrigger <= 0) return;
    const sim = simRef.current;
    const cur = propsRef.current;
    const fxId = cur.killEffect === 'classic' ? 'soul_burst' : cur.killEffect;
    const burst = createKillEffectParticles(178, 72, fxId, true);
    for (const p of burst) sim.particles.push(p);
  }, [killTrigger]);

  // Trigger Damage Number preview pop
  useEffect(() => {
    if (damageTrigger <= 0) return;
    const sim = simRef.current;
    const cur = propsRef.current;
    const normalOpts = getDamageTextOptions(cur.damageStyle, false);
    const critOpts = getDamageTextOptions(cur.damageStyle, true);
    sim.texts.push(
      new FloatingText(152, 68, '124', normalOpts.normalColor, 13, {
        outlineColor: normalOpts.outlineColor,
        glowColor: normalOpts.glowColor,
        isCrit: false,
      }),
      new FloatingText(178, 56, '380', normalOpts.heavyColor, 16, {
        outlineColor: normalOpts.outlineColor,
        glowColor: normalOpts.glowColor,
        isCrit: false,
      }),
      new FloatingText(202, 46, '940!', critOpts.critColor, 19, {
        outlineColor: critOpts.outlineColor,
        glowColor: critOpts.glowColor,
        isCrit: true,
      })
    );
  }, [damageTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 240;
    const H = 132;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const sim = simRef.current;
      const cur = propsRef.current;
      sim.elapsed += dt;

      if (sim.dashTimer > 0) {
        sim.dashTimer = Math.max(0, sim.dashTimer - dt);
      }
      sim.heroOffsetX += (0 - sim.heroOffsetX) * Math.min(1, dt * 8);

      // Spawn continuous trail particles drifting left (simulating running right)
      if (cur.trailSkin !== 'none') {
        sim.trailAcc += dt;
        if (sim.trailAcc >= 0.065) {
          sim.trailAcc = 0;
          const spawned = createTrailParticles(112 + sim.heroOffsetX - 10, 74, cur.trailSkin);
          for (const sp of spawned) {
            sp.vx -= 58;
            sim.particles.push(sp);
          }
        }
      }

      // Update particles & floating texts
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const pt = sim.particles[i];
        pt.update(dt);
        if (pt.life <= 0) sim.particles.splice(i, 1);
      }
      if (sim.particles.length > 90) sim.particles.splice(0, sim.particles.length - 90);

      for (let i = sim.texts.length - 1; i >= 0; i--) {
        const ft = sim.texts[i];
        ft.update(dt);
        if (ft.life <= 0) sim.texts.splice(i, 1);
      }

      // Draw studio arena background
      ctx.clearRect(0, 0, W, H);
      const bgGrad = ctx.createRadialGradient(112, 74, 8, 112, 74, 128);
      bgGrad.addColorStop(0, '#1c1715');
      bgGrad.addColorStop(1, '#090808');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Scrolling subtle ground tiles to convey movement
      const scroll = (sim.elapsed * 46) % 24;
      ctx.strokeStyle = 'rgba(207, 163, 78, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = -scroll; gx < W; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 18; gy < H; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const heroX = 112 + sim.heroOffsetX;
      const heroY = 74;
      const bob = Math.abs(Math.sin(sim.elapsed * 7.5)) * 2.5;
      const charDef = CHARACTERS.find((c) => c.id === cur.charId) || CHARACTERS[0];
      const spriteFrame = Math.floor(sim.elapsed * 6) % 2 === 0 ? 'walk1' : 'walk2';
      const heroSprite = getPlayerSprite(charDef, spriteFrame);

      // 1. Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath();
      ctx.ellipse(heroX, heroY + 20, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Trail & background particles
      for (const pt of sim.particles) {
        pt.draw(ctx, 0, 0);
      }

      // 3. Aura
      drawHeroAura(ctx, heroX, heroY + 3, sim.elapsed, cur.auraSkin, 1.05);

      // 4. Back accessory (wings / mantle)
      drawHeroAccessory(ctx, heroX, heroY - bob, sim.elapsed, cur.accessorySkin, false, 'back', 1.08);

      // 5. Dash wake
      if (sim.dashTimer > 0) {
        drawHeroDashWake(ctx, heroX, heroY - bob, 1, 0, cur.dashStyle, heroSprite, false, 1.08);
      }

      // 6. Hero sprite
      if (heroSprite) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const sw = heroSprite.width * 1.12;
        const sh = heroSprite.height * 1.12;
        ctx.drawImage(
          heroSprite,
          Math.round(heroX - sw / 2),
          Math.round(heroY - sh / 2 - bob),
          Math.round(sw),
          Math.round(sh)
        );
        ctx.restore();
      }

      // 7. Front/head accessory (crown / halo / horns / tiara)
      drawHeroAccessory(ctx, heroX, heroY - bob, sim.elapsed, cur.accessorySkin, false, 'front', 1.08);

      // 8. Floating damage preview texts
      for (const ft of sim.texts) {
        ft.draw(ctx, 0, 0);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="custom-live-stage-wrap">
      <canvas
        ref={canvasRef}
        className="custom-live-canvas"
        width={240}
        height={132}
        aria-label="Pré-visualização ao vivo do caçador em combate"
      />
      {previewLabel && (
        <span className="custom-live-hover-badge">PRÉVIA · {previewLabel}</span>
      )}
    </div>
  );
}
