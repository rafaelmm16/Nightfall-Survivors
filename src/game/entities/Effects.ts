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
  | 'shield_orb';

export class Pickup {
  public x: number;
  public y: number;
  public kind: PickupKind;
  public value: number;
  public magnetized = false;
  public bobSeed = Math.random() * 6.28;

  constructor(x: number, y: number, kind: PickupKind, value = 1) {
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.value = value;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number): void {
    const sx = Math.round(this.x - camX);
    const sy = Math.round(this.y - camY + Math.sin(time * 4 + this.bobSeed) * 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (this.kind === 'chest') {
      const pulse = 1 + Math.sin(time * 6) * 0.14;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.beginPath();
      ctx.arc(sx, sy, 20 * pulse, 0, Math.PI * 2);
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
      this.kind === 'shield_orb'
    ) {
      const auraCol =
        this.kind === 'freeze_all' || this.kind === 'shield_orb'
          ? 'rgba(56, 189, 248, 0.3)'
          : this.kind === 'frenzy_orb'
            ? 'rgba(249, 115, 22, 0.28)'
            : this.kind === 'magnet' || this.kind === 'overdrive_orb'
              ? 'rgba(168, 85, 247, 0.3)'
              : 'rgba(250, 204, 21, 0.28)';
      ctx.fillStyle = auraCol;
      ctx.beginPath();
      ctx.arc(sx, sy, 15 + Math.sin(time * 7 + this.bobSeed) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    const sp = getPickupSprite(this.kind);
    if (sp) {
      ctx.drawImage(sp, Math.round(sx - sp.width / 2), Math.round(sy - sp.height / 2));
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
      const expandR = this.size * (0.45 + (1 - alpha) * 1.65);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = Math.max(1.2, 2.8 * alpha);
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
      ctx.rotate(this.rotation);
      ctx.globalAlpha = Math.min(1, alpha * 1.1);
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
  public text: string;
  public color: string;
  public size: number;
  public life = 0.65;
  public maxLife = 0.65;
  public outlineColor: string;
  public glowColor?: string;
  public isCrit: boolean;

  constructor(
    x: number,
    y: number,
    text: string,
    color = '#ffffff',
    size = 14,
    opts?: { outlineColor?: string; glowColor?: string; isCrit?: boolean }
  ) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
    this.outlineColor = opts?.outlineColor ?? 'rgba(0,0,0,0.88)';
    this.glowColor = opts?.glowColor;
    this.isCrit = Boolean(opts?.isCrit);
  }

  update(dt: number): void {
    this.y -= (this.isCrit ? 42 : 34) * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const alpha = Math.max(0, this.life / this.maxLife);
    const popScale = 1 + Math.sin((1 - alpha) * Math.PI) * (this.isCrit ? 0.36 : 0.22);
    ctx.save();
    ctx.translate(this.x - camX, this.y - camY);
    ctx.scale(popScale, popScale);
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${this.size}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    if (this.glowColor) {
      ctx.shadowColor = this.glowColor;
      ctx.shadowBlur = this.isCrit ? 10 : 6;
    }
    ctx.strokeStyle = this.outlineColor;
    ctx.lineWidth = this.isCrit ? 3.8 : 3.2;
    ctx.strokeText(this.text, 0, 0);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}
