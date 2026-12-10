'use client';

import type { Application, Filter, Sprite, Texture } from 'pixi.js';
import type { AdvancedBloomFilter, GlitchFilter, ShockwaveFilter } from 'pixi-filters';
import { AURA_SKINS, DASH_STYLES } from '../data';
import type { EngineState } from '../types';

function hexToNumber(hex: string | undefined, fallback: number): number {
  if (!hex || !hex.startsWith('#')) return fallback;
  const parsed = Number.parseInt(hex.slice(1), 16);
  return Number.isFinite(parsed) ? parsed : fallback;
}

interface GlowMote {
  sprite: Sprite;
  vx: number;
  vy: number;
  phase: number;
  baseAlpha: number;
  baseScale: number;
}

const BIOME_MOTE_COLORS: Record<string, number> = {
  graveyard: 0xa78bfa,
  volcano: 0xf97316,
  glacier: 0xbae6fd,
  swamp: 0x4ade80,
  cathedral: 0xfde047,
  abyss: 0x67e8f9,
  desert: 0xf59e0b,
  citadel: 0x38bdf8,
};

/**
 * GPU-accelerated PixiJS v8 WebGL/WebGPU VFX overlay.
 * Renders additive-blended biome motes, boss/ultimate energy glows, and high-impact bursts
 * with automatic graceful fallback if WebGL is unavailable.
 */
export class PixiVfxOverlay {
  private app: Application | null = null;
  private glowTexture: Texture | null = null;
  private motes: GlowMote[] = [];
  private burstSprites: Sprite[] = [];
  private playerAuraGlow: Sprite | null = null;
  private bloomFilter: AdvancedBloomFilter | null = null;
  private shockwaveFilter: ShockwaveFilter | null = null;
  private glitchFilter: GlitchFilter | null = null;
  private shockwaveActive = false;
  private shockwaveCooldown = 0;
  private glitchTimer = 0;
  private prevPlayerHp = -1;
  private ready = false;
  private destroyed = false;

  async init(container: HTMLElement): Promise<boolean> {
    if (typeof window === 'undefined' || this.destroyed) return false;
    try {
      const PIXI = await import('pixi.js');
      if (this.destroyed) return false;

      const app = new PIXI.Application();
      await app.init({
        resizeTo: container,
        backgroundAlpha: 0,
        antialias: false,
        powerPreference: 'high-performance',
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      });

      if (this.destroyed) {
        app.destroy(true);
        return false;
      }

      const canvas = app.canvas as HTMLCanvasElement;
      canvas.style.position = 'absolute';
      canvas.style.inset = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '2';
      container.appendChild(canvas);

      // Generate a soft radial glow texture on an offscreen canvas once
      const texCanvas = document.createElement('canvas');
      texCanvas.width = 64;
      texCanvas.height = 64;
      const tctx = texCanvas.getContext('2d');
      if (tctx) {
        const grad = tctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.45)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        tctx.fillStyle = grad;
        tctx.fillRect(0, 0, 64, 64);
      }

      this.glowTexture = PIXI.Texture.from(texCanvas);
      this.app = app;

      // Pre-allocate pooled ambient motes
      const moteCount = 36;
      for (let i = 0; i < moteCount; i++) {
        const sp = new PIXI.Sprite(this.glowTexture);
        sp.anchor.set(0.5);
        sp.blendMode = 'add';
        sp.x = Math.random() * (app.screen.width || 1280);
        sp.y = Math.random() * (app.screen.height || 720);
        const baseScale = 0.16 + Math.random() * 0.28;
        sp.scale.set(baseScale);
        app.stage.addChild(sp);
        this.motes.push({
          sprite: sp,
          vx: (Math.random() - 0.5) * 18,
          vy: -8 - Math.random() * 18,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: 0.16 + Math.random() * 0.26,
          baseScale,
        });
      }

      // Pre-allocate pooled VFX burst sprites (bosses, explosions, eclipse arena)
      for (let i = 0; i < 24; i++) {
        const sp = new PIXI.Sprite(this.glowTexture);
        sp.anchor.set(0.5);
        sp.blendMode = 'add';
        sp.visible = false;
        app.stage.addChild(sp);
        this.burstSprites.push(sp);
      }

      // Dedicated additive GPU glow halo for the player's equipped Aura / Dash cosmetic
      const auraSp = new PIXI.Sprite(this.glowTexture);
      auraSp.anchor.set(0.5);
      auraSp.blendMode = 'add';
      auraSp.visible = false;
      app.stage.addChild(auraSp);
      this.playerAuraGlow = auraSp;

      // Load GPU post-processing shaders (Bloom, Shockwave, Glitch) with safe fallback
      try {
        const filters = await import('pixi-filters');
        if (!this.destroyed) {
          this.bloomFilter = new filters.AdvancedBloomFilter({
            threshold: 0.45,
            bloomScale: 0.75,
            brightness: 1.08,
            blur: 4,
            quality: 3,
          });
          this.shockwaveFilter = new filters.ShockwaveFilter({
            center: { x: (app.screen.width || 1280) / 2, y: (app.screen.height || 720) / 2 },
            speed: 620,
            amplitude: 22,
            wavelength: 140,
            brightness: 1.15,
            radius: 520,
            time: 0,
          });
          this.glitchFilter = new filters.GlitchFilter({
            slices: 6,
            offset: 18,
            direction: 0,
            red: { x: 3, y: 0 },
            blue: { x: -3, y: 0 },
            green: { x: 0, y: 1 },
          });
        }
      } catch {
        // Shaders are optional visual enhancements; keep running without them if unsupported
      }

      this.ready = true;
      return true;
    } catch {
      return false;
    }
  }

  update(eng: EngineState, dt: number): void {
    if (!this.ready || !this.app) return;
    const w = this.app.screen.width || window.innerWidth;
    const h = this.app.screen.height || window.innerHeight;
    const reduced = Boolean(eng.settings?.reducedParticles);
    const tintColor =
      eng.nightEvent?.kind === 'blood_moon'
        ? 0xf43f5e
        : BIOME_MOTE_COLORS[eng.mapId ?? 'graveyard'] ?? 0xa78bfa;

    // Update ambient GPU motes
    const activeMotes = reduced ? 10 : this.motes.length;
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      if (i >= activeMotes) {
        m.sprite.visible = false;
        continue;
      }
      m.sprite.visible = true;
      m.sprite.tint = tintColor;
      m.sprite.x += (m.vx + Math.sin(eng.elapsed * 1.4 + m.phase) * 10) * dt;
      m.sprite.y += m.vy * dt;
      if (m.sprite.y < -20) {
        m.sprite.y = h + 20;
        m.sprite.x = Math.random() * w;
      }
      if (m.sprite.x < -20) m.sprite.x = w + 20;
      if (m.sprite.x > w + 20) m.sprite.x = -20;
      const pulse = 0.75 + 0.25 * Math.sin(eng.elapsed * 2.8 + m.phase);
      m.sprite.alpha = m.baseAlpha * pulse;
      m.sprite.scale.set(m.baseScale * pulse);
    }

    // Mirror major explosions & visual effects as additive GPU bloom halos
    const p = eng.player;
    let burstIdx = 0;
    if (this.playerAuraGlow) {
      const auraId = eng.settings?.auraSkin;
      const isDashing = Boolean(p && p.dashTimer > 0);
      if (p && !reduced && (isDashing || (auraId && auraId !== 'default'))) {
        const auraDef = AURA_SKINS.find((a) => a.id === auraId);
        const dashDef = DASH_STYLES.find((d) => d.id === (eng.settings?.dashStyle ?? 'classic'));
        this.playerAuraGlow.visible = true;
        this.playerAuraGlow.x = w / 2;
        this.playerAuraGlow.y = h / 2 + 4;
        const pulse = 1 + Math.sin(eng.elapsed * 4.5) * 0.1;
        this.playerAuraGlow.scale.set((isDashing ? 2.15 : 1.55) * pulse);
        this.playerAuraGlow.alpha = isDashing ? 0.42 : 0.28;
        this.playerAuraGlow.tint = isDashing
          ? hexToNumber(dashDef?.color, 0x38bdf8)
          : hexToNumber(auraDef?.color, 0xa855f7);
      } else {
        this.playerAuraGlow.visible = false;
      }
    }
    if (p && !reduced) {
      const camX = p.x - w / 2;
      const camY = p.y - h / 2;

      for (let i = 0; i < eng.visualEffects.length && burstIdx < this.burstSprites.length; i++) {
        const fx = eng.visualEffects[i];
        if (fx.kind !== 'explosion' && fx.kind !== 'lightning') continue;
        const sp = this.burstSprites[burstIdx++];
        const ratio = Math.max(0, fx.life / fx.maxLife);
        sp.visible = true;
        sp.x = fx.x - camX;
        sp.y = fx.y - camY;
        const r = fx.radius ?? 60;
        sp.scale.set((r * 2.2) / 64);
        sp.alpha = ratio * 0.42;
        sp.tint =
          fx.style === 'frost'
            ? 0x38bdf8
            : fx.style === 'poison'
              ? 0x84cc16
              : fx.style === 'holy'
                ? 0xfde047
                : fx.style === 'arcane'
                  ? 0xc084fc
                  : fx.style === 'blood'
                    ? 0xf43f5e
                    : fx.kind === 'lightning'
                      ? 0xfef08a
                      : 0xf97316;
      }
    }

    for (let i = burstIdx; i < this.burstSprites.length; i++) {
      this.burstSprites[i].visible = false;
    }

    // Update GPU post-processing filters (Bloom + reactive Shockwave & Glitch)
    if (this.shockwaveCooldown > 0) this.shockwaveCooldown = Math.max(0, this.shockwaveCooldown - dt);
    if (this.glitchTimer > 0) this.glitchTimer = Math.max(0, this.glitchTimer - dt);

    if (p) {
      if (this.prevPlayerHp > 0 && p.hp < this.prevPlayerHp - 2) {
        this.glitchTimer = 0.16;
      }
      this.prevPlayerHp = p.hp;
    } else {
      this.prevPlayerHp = -1;
    }

    const triggerWave =
      !reduced &&
      this.shockwaveCooldown <= 0 &&
      ((eng.screenFlash?.alpha ?? 0) > 0.32 ||
        Boolean(p && p.parryFlashTimer > 0.36) ||
        eng.screenShake >= 10);

    if (triggerWave && this.shockwaveFilter) {
      this.shockwaveActive = true;
      this.shockwaveCooldown = 0.9;
      this.shockwaveFilter.time = 0.01;
      this.shockwaveFilter.uniforms.uCenter = { x: w / 2, y: h / 2 };
    }

    if (this.shockwaveActive && this.shockwaveFilter) {
      this.shockwaveFilter.time += dt;
      if (this.shockwaveFilter.time >= 0.72) {
        this.shockwaveActive = false;
        this.shockwaveFilter.time = 0;
      }
    }

    const activeFilters: Filter[] = [];
    if (!reduced && this.bloomFilter) {
      activeFilters.push(this.bloomFilter);
    }
    if (!reduced && this.shockwaveActive && this.shockwaveFilter) {
      activeFilters.push(this.shockwaveFilter);
    }
    if (!reduced && this.glitchTimer > 0 && this.glitchFilter) {
      this.glitchFilter.seed = Math.random();
      this.glitchFilter.offset = 10 + (this.glitchTimer / 0.16) * 18;
      activeFilters.push(this.glitchFilter);
    }
    this.app.stage.filters = activeFilters.length > 0 ? activeFilters : null;
  }

  destroy(): void {
    this.destroyed = true;
    this.ready = false;
    if (this.app) {
      try {
        const canvas = this.app.canvas as HTMLCanvasElement;
        canvas.parentElement?.removeChild(canvas);
        this.app.destroy(true);
      } catch {}
      this.app = null;
    }
    this.motes = [];
    this.burstSprites = [];
    this.playerAuraGlow = null;
    this.bloomFilter = null;
    this.shockwaveFilter = null;
    this.glitchFilter = null;
    this.shockwaveActive = false;
    this.glitchTimer = 0;
    this.prevPlayerHp = -1;
    this.glowTexture = null;
  }
}
