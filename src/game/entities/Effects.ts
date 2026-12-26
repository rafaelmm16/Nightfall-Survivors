import { getPickupSprite } from '../sprites';

export type PickupKind =
  | 'xp_blue'
  | 'xp_green'
  | 'xp_purple'
  | 'heal'
  | 'magnet'
  | 'chest'
  | 'gold'
  | 'nuke'
  | 'freeze_all'
  | 'frenzy_orb'
  | 'overdrive_orb'
  | 'shield_orb'
  | 'blood_chalice'
  | 'chrono_orb'
  | 'golden_nova';

export class Pickup {
  public x: number;
  public y: number;
  public kind: PickupKind;
  public value: number;
  public magnetized = false;
  public magnetTime = 0;
  public spawnAnim = 0;
  public bobSeed = Math.random() * 6.28;

  constructor(x: number, y: number, kind: PickupKind, value = 1) {
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.value = value;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number): void {
    // Crisp spawn pop-in arc (bounces up slightly when dropped)
    const sp = this.spawnAnim >= 1 ? 1 : Math.max(0.01, this.spawnAnim);
    const popArc = sp >= 1 ? 0 : Math.sin(sp * Math.PI) * 10;
    const popScale = sp >= 1 ? 1 : 0.35 + (1 - Math.pow(1 - sp, 3)) * 0.65 + Math.sin(sp * Math.PI) * 0.18;
    const bobY = this.magnetized ? 0 : Math.sin(time * 4.2 + this.bobSeed) * 2.4;
    const sx = Math.round(this.x - camX);
    const sy = Math.round(this.y - camY + bobY - popArc);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(sx, sy);
    if (popScale !== 1) {
      ctx.scale(popScale, popScale);
    }
    if (this.magnetized) {
      const pullPulse = Math.min(1, this.magnetTime * 4);
      ctx.fillStyle = this.kind === 'gold' ? 'rgba(251, 191, 36, 0.32)' : 'rgba(125, 211, 252, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 8 + pullPulse * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.kind === 'chest') {
      const pulse = 1 + Math.sin(time * 6) * 0.14;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (
      this.kind === 'nuke' ||
      this.kind === 'freeze_all' ||
      this.kind === 'frenzy_orb' ||
      this.kind === 'magnet' ||
      this.kind === 'overdrive_orb' ||
      this.kind === 'shield_orb' ||
      this.kind === 'blood_chalice' ||
      this.kind === 'chrono_orb' ||
      this.kind === 'golden_nova'
    ) {
      const auraCol =
        this.kind === 'blood_chalice'
          ? 'rgba(225, 29, 72, 0.34)'
          : this.kind === 'chrono_orb'
            ? 'rgba(99, 102, 241, 0.34)'
            : this.kind === 'golden_nova'
              ? 'rgba(250, 204, 21, 0.38)'
              : this.kind === 'freeze_all' || this.kind === 'shield_orb'
                ? 'rgba(56, 189, 248, 0.3)'
                : this.kind === 'frenzy_orb'
                  ? 'rgba(249, 115, 22, 0.28)'
                  : this.kind === 'magnet' || this.kind === 'overdrive_orb'
                    ? 'rgba(168, 85, 247, 0.3)'
                    : 'rgba(250, 204, 21, 0.28)';
      const pulseR = 15 + Math.sin(time * 7 + this.bobSeed) * 2;
      ctx.fillStyle = auraCol;
      ctx.beginPath();
      ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
      ctx.fill();
      if (this.kind === 'blood_chalice' || this.kind === 'chrono_orb' || this.kind === 'golden_nova') {
        ctx.strokeStyle =
          this.kind === 'blood_chalice'
            ? 'rgba(251, 113, 133, 0.72)'
            : this.kind === 'chrono_orb'
              ? 'rgba(103, 232, 249, 0.72)'
              : 'rgba(254, 240, 138, 0.8)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    const spSprite = getPickupSprite(this.kind);
    if (spSprite) {
      ctx.drawImage(spSprite, Math.round(-spSprite.width / 2), Math.round(-spSprite.height / 2));
    }
    ctx.restore();
  }
}

export type ParticleShape = 'circle' | 'diamond' | 'petal' | 'spark' | 'ring' | 'smoke';

export class Particle {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public color: string;
  public size: number;
  public life: number;
  public maxLife: number;
  public shape: ParticleShape;
  public rotation: number;
  public vRot: number;
  public gravity: number;

  constructor(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: string,
    size: number,
    life: number,
    shape: ParticleShape = 'circle',
    gravity = 0
  ) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.shape = shape;
    this.rotation = Math.random() * Math.PI * 2;
    this.vRot = (Math.random() - 0.5) * 7;
    this.gravity = gravity;
  }

  update(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.94;
    this.vy = this.vy * 0.94 + this.gravity * dt;
    this.rotation += this.vRot * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const alpha = Math.max(0, this.life / this.maxLife);
    const sx = this.x - camX;
    const sy = this.y - camY;
    const r = Math.max(0.6, this.size * (this.shape === 'smoke' ? 0.8 + (1 - alpha) * 1.1 : alpha));

    if (this.shape === 'circle') {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }

    ctx.save();
    ctx.translate(sx, sy);
    if (this.shape === 'ring') {
      const p = 1 - alpha;
      const easeOut = 1 - Math.pow(1 - p, 3);
      const expandR = this.size * (0.4 + easeOut * 1.85);
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = Math.max(1.1, 3.0 * alpha);
      ctx.beginPath();
      ctx.arc(0, 0, expandR, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.shape === 'smoke') {
      ctx.globalAlpha = alpha * 0.48;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.shape === 'diamond') {
      ctx.rotate(this.rotation);
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.35);
      ctx.lineTo(r * 0.85, 0);
      ctx.lineTo(0, r * 1.35);
      ctx.lineTo(-r * 0.85, 0);
      ctx.closePath();
      ctx.fill();
    } else if (this.shape === 'petal') {
      ctx.rotate(this.rotation);
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.45, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.shape === 'spark') {
      const spd = Math.hypot(this.vx, this.vy);
      if (spd > 30) {
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const stretch = Math.min(2.4, 1 + spd * 0.0045);
        ctx.scale(stretch, 1 / Math.sqrt(stretch));
      } else {
        ctx.rotate(this.rotation);
      }
      ctx.globalAlpha = Math.min(1, alpha * 1.12);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.65);
      ctx.lineTo(r * 0.42, -r * 0.42);
      ctx.lineTo(r * 1.65, 0);
      ctx.lineTo(r * 0.42, r * 0.42);
      ctx.lineTo(0, r * 1.65);
      ctx.lineTo(-r * 0.42, r * 0.42);
      ctx.lineTo(-r * 1.65, 0);
      ctx.lineTo(-r * 0.42, -r * 0.42);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export class FloatingText {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public text: string;
  public color: string;
  public size: number;
  public life: number;
  public maxLife: number;
  public outlineColor: string;
  public glowColor?: string;
  public isCrit: boolean;

  constructor(
    x: number,
    y: number,
    text: string,
    color = '#ffffff',
    size = 13,
    opts?: { outlineColor?: string; glowColor?: string; isCrit?: boolean }
  ) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
    this.outlineColor = opts?.outlineColor ?? 'rgba(0,0,0,0.85)';
    this.glowColor = opts?.glowColor;
    this.isCrit = Boolean(opts?.isCrit);
    this.maxLife = this.isCrit ? 0.58 : 0.48;
    this.life = this.maxLife;
    // Slight horizontal scatter + punchy upward burst that decelerates cleanly
    this.vx = (Math.random() - 0.5) * (this.isCrit ? 48 : 32);
    this.vy = this.isCrit ? -78 : -58;
  }

  update(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= Math.pow(0.08, dt);
    this.vy += (this.isCrit ? 115 : 85) * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const progress = Math.max(0, Math.min(1, 1 - this.life / this.maxLife));
    // Snappy elastic pop-in during first 22% of lifetime, then settles to 1.0
    let popScale = 1;
    if (progress < 0.22) {
      const t = progress / 0.22;
      const overshoot = this.isCrit ? 0.34 : 0.18;
      popScale = 0.55 + (0.45 + overshoot) * (1 - Math.pow(1 - t, 3));
    } else if (progress < 0.42) {
      const t = (progress - 0.22) / 0.2;
      const overshoot = this.isCrit ? 0.34 : 0.18;
      popScale = 1 + overshoot * (1 - t);
    }
    // Hold crisp visibility until 65% of life, then fade smoothly
    const fadeAlpha = progress < 0.65 ? 1 : Math.max(0, 1 - (progress - 0.65) / 0.35);
    const alpha = fadeAlpha * fadeAlpha;
    ctx.save();
    ctx.translate(this.x - camX, this.y - camY);
    ctx.scale(popScale, popScale);
    ctx.globalAlpha = this.isCrit ? alpha : alpha * 0.88;
    ctx.font = `800 ${this.size}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    if (this.isCrit && this.glowColor) {
      ctx.shadowColor = this.glowColor;
      ctx.shadowBlur = 8;
    }
    ctx.strokeStyle = this.outlineColor;
    ctx.lineWidth = this.isCrit ? 3.0 : 2.2;
    ctx.strokeText(this.text, 0, 0);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}
