import { CharacterDef, EnemyTypeDef, PASSIVES, PassiveId, PermUpgradeId, WEAPONS, WeaponId } from './data';
import { getEnemySprite, getPlayerSprite } from './sprites';

const spriteCache = new Map<string, HTMLCanvasElement>();

function getEmojiSprite(icon: string, size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${icon}_${size}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const pad = Math.ceil(size * 0.45);
  const dim = size + pad;
  const off = document.createElement('canvas');
  off.width = dim;
  off.height = dim;
  const octx = off.getContext('2d');
  if (octx) {
    octx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(icon, dim / 2, dim / 2);
  }
  spriteCache.set(key, off);
  return off;
}

export interface WeaponState {
  level: number;
  timer: number;
  damageDealt: number;
  evolved?: boolean;
}

export class Player {
  public charDef: CharacterDef;
  public x = 0;
  public y = 0;
  public radius = 16;
  public facingX = 1;
  public facingY = 0;

  public baseMaxHp: number;
  public maxHp: number;
  public hp: number;
  public baseSpeed: number;
  public baseDamageMult: number;
  public baseCooldownMult: number;
  public basePickupRadius: number;
  public baseRegen: number;

  public level = 1;
  public xp = 0;
  public xpToNext = 8;
  public kills = 0;
  public gold = 0;

  public invulnTimer = 0;
  public walkAnim = 0;

  public weapons: Partial<Record<WeaponId, WeaponState>> = {};
  public passives: Partial<Record<PassiveId, number>> = {};

  constructor(charDef: CharacterDef, permUpgrades: Partial<Record<PermUpgradeId, number>> = {}) {
    this.charDef = charDef;
    const mightLvl = permUpgrades.might || 0;
    const vitalityLvl = permUpgrades.vitality || 0;
    const agilityLvl = permUpgrades.agility || 0;
    const hasteLvl = permUpgrades.haste || 0;
    const magnetLvl = permUpgrades.greedMagnet || 0;
    const recoveryLvl = permUpgrades.recovery || 0;

    this.baseMaxHp = charDef.stats.maxHp + vitalityLvl * 15;
    this.maxHp = this.baseMaxHp;
    this.hp = this.maxHp;
    this.baseSpeed = charDef.stats.speed * (1 + agilityLvl * 0.05);
    this.baseDamageMult = charDef.stats.damageMult * (1 + mightLvl * 0.05);
    this.baseCooldownMult = charDef.stats.cooldownMult * Math.pow(0.96, hasteLvl);
    this.basePickupRadius = charDef.stats.pickupRadius * (1 + magnetLvl * 0.15);
    this.baseRegen = (charDef.stats.regen || 0) + recoveryLvl * 0.4;

    this.addWeapon(charDef.startWeapon);
  }

  get speed(): number {
    const boots = this.passives.boots || 0;
    return this.baseSpeed * (1 + boots * 0.12);
  }

  get damageMult(): number {
    const gauntlet = this.passives.gauntlet || 0;
    return this.baseDamageMult * (1 + gauntlet * 0.15);
  }

  get cooldownMult(): number {
    const tome = this.passives.tome || 0;
    return Math.max(0.45, this.baseCooldownMult * Math.pow(0.92, tome));
  }

  get pickupRadius(): number {
    const magnet = this.passives.magnet || 0;
    return this.basePickupRadius * (1 + magnet * 0.3);
  }

  get regenPerSec(): number {
    const heart = this.passives.heart || 0;
    return this.baseRegen + heart * 0.6;
  }

  recalcMaxHp(healDiff = false): void {
    const heart = this.passives.heart || 0;
    const newMax = this.baseMaxHp + heart * 25;
    if (healDiff && newMax > this.maxHp) {
      this.hp = Math.min(newMax, this.hp + (newMax - this.maxHp));
    }
    this.maxHp = newMax;
  }

  addWeapon(id: WeaponId, allowInfinite = false): void {
    const cur = this.weapons[id];
    if (cur) {
      cur.level = allowInfinite ? cur.level + 1 : Math.min(WEAPONS[id].maxLevel, cur.level + 1);
    } else {
      this.weapons[id] = { level: 1, timer: 0.1, damageDealt: 0, evolved: false };
    }
  }

  evolveWeapon(id: WeaponId): void {
    const cur = this.weapons[id];
    if (cur) {
      cur.level = Math.max(cur.level, WEAPONS[id].maxLevel);
      cur.evolved = true;
    }
  }

  addPassive(id: PassiveId, allowInfinite = false): void {
    const cur = this.passives[id] || 0;
    this.passives[id] = allowInfinite ? cur + 1 : Math.min(PASSIVES[id].maxLevel, cur + 1);
    if (id === 'heart') {
      this.recalcMaxHp(true);
    }
  }

  gainXp(amount: number): boolean {
    this.xp += amount;
    let leveled = false;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level++;
      this.xpToNext = Math.floor(8 + this.level * 5 + Math.pow(this.level, 1.35) * 1.6);
      leveled = true;
    }
    return leveled;
  }

  takeDamage(amount: number): boolean {
    if (this.invulnTimer > 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.42;
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;
    const bob = Math.sin(this.walkAnim * 12) * 2.2;

    ctx.save();
    ctx.translate(sx, sy);

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.invulnTimer > 0 && Math.floor(time * 24) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const sprite = getPlayerSprite(this.charDef);
    if (sprite) {
      ctx.save();
      ctx.translate(0, bob);
      ctx.scale(this.facingX >= 0 ? 1 : -1, 1);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(253, 230, 138, 0.85)';
    ctx.beginPath();
    ctx.arc(this.facingX * 20, this.facingY * 20 + bob, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    const barW = 40;
    const barH = 5;
    const bx = sx - barW / 2;
    const by = sy + 24;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    const ratio = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = ratio > 0.35 ? '#ef4444' : '#fbbf24';
    ctx.fillRect(bx, by, barW * ratio, barH);
  }
}

export class Enemy {
  public type: EnemyTypeDef;
  public x: number;
  public y: number;
  public radius: number;
  public maxHp: number;
  public hp: number;
  public speed: number;
  public damage: number;
  public xp: number;
  public isBoss: boolean;
  public isMiniBoss = false;

  public hitFlash = 0;
  public slowTimer = 0;
  public knockX = 0;
  public knockY = 0;
  public orbHitCooldown = 0;
  public facingX = 1;
  public seed: number;

  constructor(typeDef: EnemyTypeDef, x: number, y: number, hpMult = 1, dmgMult = 1, speedMult = 1) {
    this.type = typeDef;
    this.x = x;
    this.y = y;
    this.radius = typeDef.radius;
    this.maxHp = Math.round(typeDef.hp * hpMult);
    this.hp = this.maxHp;
    this.speed = typeDef.speed * speedMult;
    this.damage = Math.round(typeDef.damage * dmgMult);
    this.xp = typeDef.xp;
    this.isBoss = !!typeDef.isBoss;
    this.seed = Math.random() * 10;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;
    const isFlyer = this.type.id === 'bat' || this.type.id === 'wraith';
    const animSpeed = isFlyer ? 13 : this.isBoss ? 6.5 : 9.5;
    const phase = time * animSpeed + this.seed;

    const bounceY = isFlyer
      ? Math.sin(phase) * 4.5
      : -Math.abs(Math.sin(phase)) * (this.isBoss ? 5 : 4.2);
    const tilt = isFlyer
      ? Math.sin(phase * 0.7) * 0.1
      : Math.sin(phase) * (this.isBoss ? 0.07 : 0.13);
    const flap = Math.sin(phase * 1.4);
    const scaleX = isFlyer ? 1 + flap * 0.09 : 1 + Math.abs(Math.sin(phase)) * 0.05;
    const scaleY = isFlyer ? 1 - flap * 0.08 : 1 - Math.abs(Math.sin(phase)) * 0.05;
    const shadowScale = 1 - Math.min(0.22, Math.abs(bounceY) * 0.035);

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(
      sx,
      sy + this.radius * 0.9,
      this.radius * 0.85 * shadowScale,
      this.radius * 0.34 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (this.isBoss) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, this.radius + 8 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.isMiniBoss) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy + bounceY, this.radius + 6 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();

      const bw = 34;
      const bh = 4;
      const bx = sx - bw / 2;
      const by = sy + bounceY - this.radius - 13;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx, by, bw * Math.max(0, this.hp / this.maxHp), bh);
    }

    if (this.hitFlash > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(sx, sy + bounceY, this.radius + 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.slowTimer > 0) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy + bounceY, this.radius + 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sprite = getEnemySprite(this.type);
    if (sprite) {
      ctx.save();
      ctx.translate(sx, sy + bounceY);
      ctx.rotate(tilt);
      ctx.scale(this.facingX * scaleX, scaleY);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    }
  }
}

export class Projectile {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public radius: number;
  public damage: number;
  public pierce: number;
  public life: number;
  public color: string;
  public weaponId: WeaponId;
  public gravity: number;
  public spin: number;
  public aoeRadius: number;
  public angle = 0;
  public hitSet = new Set<Enemy>();

  constructor(opts: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    damage: number;
    pierce?: number;
    life?: number;
    color?: string;
    weaponId: WeaponId;
    gravity?: number;
    spin?: number;
    aoeRadius?: number;
    angle?: number;
  }) {
    this.x = opts.x;
    this.y = opts.y;
    this.vx = opts.vx;
    this.vy = opts.vy;
    this.radius = opts.radius;
    this.damage = opts.damage;
    this.pierce = opts.pierce ?? 1;
    this.life = opts.life ?? 2.0;
    this.color = opts.color ?? '#38bdf8';
    this.weaponId = opts.weaponId;
    this.gravity = opts.gravity ?? 0;
    this.spin = opts.spin ?? 0;
    this.aoeRadius = opts.aoeRadius ?? 0;
    this.angle = opts.angle ?? 0;
  }

  update(dt: number): void {
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.angle += this.spin * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;
    const flightAngle = Math.atan2(this.vy, this.vx);
    ctx.save();
    ctx.translate(sx, sy);

    if (this.weaponId === 'axe') {
      ctx.rotate(this.angle);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2.5, -13, 5, 26);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(4, -6, 10, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-4, -6, 7, Math.PI / 2, (Math.PI * 3) / 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (this.weaponId === 'scythe') {
      ctx.rotate(this.angle);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 1.4);
      ctx.stroke();

      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 2, -Math.PI * 0.75, Math.PI * 0.45);
      ctx.arc(-3, -2, this.radius * 0.65, Math.PI * 0.45, -Math.PI * 0.75, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (this.weaponId === 'dagger') {
      ctx.rotate(flightAngle);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-18, -3);
      ctx.lineTo(-18, 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-7, -4.5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (this.weaponId === 'frost') {
      ctx.rotate(flightAngle);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(this.radius + 6, 0);
      ctx.lineTo(0, -this.radius * 0.65);
      ctx.lineTo(-this.radius - 4, 0);
      ctx.lineTo(0, this.radius * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    } else if (this.weaponId === 'fireball') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(flightAngle);
      ctx.fillStyle = 'rgba(167, 139, 250, 0.3)';
      ctx.beginPath();
      ctx.ellipse(-5, 0, this.radius * 1.8, this.radius * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export type PickupKind = 'xp_blue' | 'xp_green' | 'xp_purple' | 'heal' | 'magnet' | 'chest' | 'gold';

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
    const sx = this.x - camX;
    const sy = this.y - camY + Math.sin(time * 4 + this.bobSeed) * 2;

    if (this.kind.startsWith('xp_')) {
      ctx.fillStyle =
        this.kind === 'xp_purple' ? '#c084fc' : this.kind === 'xp_green' ? '#4ade80' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 7);
      ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx, sy + 7);
      ctx.lineTo(sx - 5, sy);
      ctx.closePath();
      ctx.fill();
    } else if (this.kind === 'heal') {
      const sp = getEmojiSprite('🍗', 18);
      if (sp) ctx.drawImage(sp, sx - sp.width / 2, sy - sp.height / 2);
    } else if (this.kind === 'magnet') {
      const sp = getEmojiSprite('🧲', 18);
      if (sp) ctx.drawImage(sp, sx - sp.width / 2, sy - sp.height / 2);
    } else if (this.kind === 'gold') {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (this.kind === 'chest') {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.fill();
      const sp = getEmojiSprite('🧰', 24);
      if (sp) ctx.drawImage(sp, sx - sp.width / 2, sy - sp.height / 2);
    }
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
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${this.size}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(this.text, this.x - camX, this.y - camY);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, this.x - camX, this.y - camY);
    ctx.restore();
  }
}

