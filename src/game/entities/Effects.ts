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

export class Particle {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public color: string;
  public size: number;
  public life: number;
  public maxLife: number;

  constructor(x: number, y: number, vx: number, vy: number, color: string, size: number, life: number) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
  }

  update(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.94;
    this.vy *= 0.94;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x - camX, this.y - camY, this.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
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

  constructor(x: number, y: number, text: string, color = '#ffffff', size = 14) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
  }

  update(dt: number): void {
    this.y -= 34 * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const alpha = Math.max(0, this.life / this.maxLife);
    const popScale = 1 + Math.sin((1 - alpha) * Math.PI) * 0.22;
    ctx.save();
    ctx.translate(this.x - camX, this.y - camY);
    ctx.scale(popScale, popScale);
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${this.size}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.88)';
    ctx.lineWidth = 3.2;
    ctx.strokeText(this.text, 0, 0);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}
