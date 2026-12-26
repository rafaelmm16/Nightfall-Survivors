import { WeaponId } from '../data';
import { getProjectileSprite, getWeaponSprite } from '../sprites';
import type { Enemy } from './Enemy';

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
  public accelX: number;
  public accelY: number;
  public spin: number;
  public aoeRadius: number;
  public angle = 0;
  public homing = false;
  public bounce = false;
  public evolved = false;
  public gravityPull = 0;
  public drag = 0;
  public screenBounce = false;
  public chainOnHit = 0;
  public splitOnHit = false;
  public splitCount = 4;
  public splitDone = false;
  public waveAmp = 0;
  public waveFreq = 0;
  public waveAge = 0;
  public age = 0;
  public hitSet = new Set<Enemy>();
  public hitPillars = new Set<object>();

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
    accelX?: number;
    accelY?: number;
    spin?: number;
    aoeRadius?: number;
    angle?: number;
    homing?: boolean;
    bounce?: boolean;
    evolved?: boolean;
    gravityPull?: number;
    drag?: number;
    screenBounce?: boolean;
    chainOnHit?: number;
    splitOnHit?: boolean;
    splitCount?: number;
    waveAmp?: number;
    waveFreq?: number;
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
    this.accelX = opts.accelX ?? 0;
    this.accelY = opts.accelY ?? 0;
    this.spin = opts.spin ?? 0;
    this.aoeRadius = opts.aoeRadius ?? 0;
    this.angle = opts.angle ?? 0;
    this.homing = opts.homing ?? false;
    this.bounce = opts.bounce ?? false;
    this.evolved = opts.evolved ?? false;
    this.gravityPull = opts.gravityPull ?? 0;
    this.drag = opts.drag ?? 0;
    this.screenBounce = opts.screenBounce ?? false;
    this.chainOnHit = opts.chainOnHit ?? 0;
    this.splitOnHit = opts.splitOnHit ?? false;
    this.splitCount = opts.splitCount ?? 4;
    this.waveAmp = opts.waveAmp ?? 0;
    this.waveFreq = opts.waveFreq ?? 0;
  }

  update(dt: number): void {
    this.vx += this.accelX * dt;
    this.vy += (this.gravity + this.accelY) * dt;
    if (this.drag > 0) {
      const damp = Math.exp(-this.drag * dt);
      this.vx *= damp;
      this.vy *= damp;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.waveAmp > 0 && this.waveFreq > 0) {
      this.waveAge += dt;
      const spd = Math.hypot(this.vx, this.vy) || 1;
      const perpX = -this.vy / spd;
      const perpY = this.vx / spd;
      const offset = Math.cos(this.waveAge * this.waveFreq) * this.waveAmp * dt;
      this.x += perpX * offset;
      this.y += perpY * offset;
    }
    this.angle += this.spin * dt;
    this.age += dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;
    const flightAngle = Math.atan2(this.vy, this.vx);
    const speed = Math.hypot(this.vx, this.vy);
    const isSpinningBlade =
      this.weaponId === 'axe' ||
      this.weaponId === 'scythe' ||
      this.weaponId === 'crimson_reap' ||
      this.weaponId === 'boomerang' ||
      this.weaponId === 'chakram' ||
      this.weaponId === 'sawblade' ||
      this.weaponId === 'blood_saw' ||
      this.weaponId === 'frost_scythe' ||
      this.weaponId === 'glacial_reaper' ||
      this.weaponId === 'phantom_cards';
    const isCrescentWave =
      this.weaponId === 'holy_sword' ||
      this.weaponId === 'solar_eclipse';
    const isGravityOrb =
      this.weaponId === 'void_orb' ||
      this.weaponId === 'abyssal_storm';
    const isPiercingLance =
      this.weaponId === 'dagger' ||
      this.weaponId === 'spear' ||
      this.weaponId === 'crossbow' ||
      this.weaponId === 'blood_lance' ||
      this.weaponId === 'celestial_lance' ||
      this.weaponId === 'storm_javelin';
    const isCometOrb =
      this.weaponId === 'fireball' ||
      this.weaponId === 'thermo_orb' ||
      this.weaponId === 'eclipse_nova' ||
      this.weaponId === 'ember_fan' ||
      this.weaponId === 'inferno_mortar';

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(sx, sy);
    if (this.age < 0.065) {
      const t = Math.max(0, Math.min(1, this.age / 0.065));
      const pop = 0.45 + (1 - Math.pow(1 - t, 3)) * 0.55 + Math.sin(t * Math.PI) * 0.1;
      ctx.scale(pop, pop);
    }

    // 1) Archetype-specific attack telegraph & motion trail
    if (isPiercingLance) {
      ctx.save();
      ctx.rotate(flightAngle);
      const trailLen = Math.min(this.evolved ? 68 : 54, Math.max(24, speed * (this.evolved ? 0.09 : 0.075)));
      const grad = ctx.createLinearGradient(0, 0, -trailLen, 0);
      grad.addColorStop(0, `${this.color}ee`);
      grad.addColorStop(0.5, `${this.color}70`);
      grad.addColorStop(1, `${this.color}00`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(this.radius * 1.25, 0);
      ctx.lineTo(-trailLen, -this.radius * (this.evolved ? 0.8 : 0.65));
      ctx.lineTo(-trailLen * 0.72, 0);
      ctx.lineTo(-trailLen, this.radius * (this.evolved ? 0.8 : 0.65));
      ctx.closePath();
      ctx.fill();

      // Bright piercing shock-cone at tip
      ctx.strokeStyle = this.evolved ? '#fef08add' : '#ffffffcc';
      ctx.lineWidth = this.evolved ? 2.1 : 1.6;
      ctx.beginPath();
      ctx.moveTo(this.radius * 0.25, -this.radius * 0.78);
      ctx.lineTo(this.radius * 1.45, 0);
      ctx.lineTo(this.radius * 0.25, this.radius * 0.78);
      ctx.stroke();

      if (this.evolved) {
        ctx.strokeStyle = '#ffffffaa';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.5, -this.radius * 1.05);
        ctx.lineTo(this.radius * 0.85, 0);
        ctx.lineTo(-this.radius * 0.5, this.radius * 1.05);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isSpinningBlade) {
      // Sweeping circular motion-blur slash arcs showing exact cutting radius
      ctx.save();
      ctx.strokeStyle = `${this.color}bb`;
      ctx.lineWidth = Math.max(3.2, this.radius * (this.evolved ? 0.38 : 0.32));
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * (this.evolved ? 1.36 : 1.28), this.angle - 1.85, this.angle + 0.35);
      ctx.stroke();

      if (this.evolved) {
        ctx.strokeStyle = `${this.color}77`;
        ctx.lineWidth = Math.max(2.2, this.radius * 0.22);
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 1.42, this.angle + Math.PI - 1.3, this.angle + Math.PI + 0.25);
        ctx.stroke();
      }

      ctx.strokeStyle = this.evolved ? '#fef9c3cc' : '#ffffff88';
      ctx.lineWidth = this.evolved ? 2 : 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.16, this.angle - 0.95, this.angle + 0.28);
      ctx.stroke();
      ctx.restore();
    } else if (isCometOrb) {
      // Fiery / cosmic comet tail + bright core aura
      ctx.save();
      ctx.rotate(flightAngle);
      const tailLen = Math.min(this.evolved ? 60 : 48, this.radius * (this.evolved ? 4.0 : 3.4));
      const grad = ctx.createLinearGradient(0, 0, -tailLen, 0);
      grad.addColorStop(0, `${this.color}dd`);
      grad.addColorStop(0.5, `${this.color}66`);
      grad.addColorStop(1, `${this.color}00`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(this.radius * 0.55, -this.radius * 1.0);
      ctx.lineTo(-tailLen, 0);
      ctx.lineTo(this.radius * 0.55, this.radius * 1.0);
      ctx.closePath();
      ctx.fill();

      if (this.evolved) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.52)';
        ctx.beginPath();
        ctx.moveTo(this.radius * 0.35, -this.radius * 0.5);
        ctx.lineTo(-tailLen * 0.65, 0);
        ctx.lineTo(this.radius * 0.35, this.radius * 0.5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = `${this.color}48`;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * (this.evolved ? 1.85 : 1.65), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (this.weaponId === 'frost') {
      // Sharp crystalline ice diamond trail
      ctx.save();
      ctx.rotate(flightAngle);
      ctx.fillStyle = this.evolved ? 'rgba(224, 242, 254, 0.72)' : 'rgba(186, 230, 253, 0.55)';
      ctx.beginPath();
      ctx.moveTo(this.radius * 1.6, 0);
      ctx.lineTo(-this.radius * (this.evolved ? 2.8 : 2.2), -this.radius * 0.75);
      ctx.lineTo(-this.radius * 1.3, 0);
      ctx.lineTo(-this.radius * (this.evolved ? 2.8 : 2.2), this.radius * 0.75);
      ctx.closePath();
      ctx.fill();
      if (this.evolved) {
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 1.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (this.weaponId === 'poison') {
      // Bubbling toxic aura
      ctx.fillStyle = this.evolved ? 'rgba(132, 204, 22, 0.42)' : 'rgba(132, 204, 22, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * (this.evolved ? 1.8 : 1.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.evolved ? 'rgba(253, 224, 71, 0.85)' : 'rgba(190, 242, 100, 0.8)';
      ctx.lineWidth = 1.7;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.4, this.angle, this.angle + Math.PI * 1.8);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (this.weaponId === 'nova_pulse') {
      // Rotating 4-point star flare
      ctx.save();
      ctx.rotate(this.angle);
      ctx.fillStyle = `${this.color}aa`;
      ctx.beginPath();
      const rays = this.evolved ? 16 : 8;
      for (let p = 0; p < rays; p++) {
        const a = (Math.PI * 2 * p) / rays;
        const rad = p % 2 === 0 ? this.radius * (this.evolved ? 2.3 : 2.05) : this.radius * 0.75;
        if (p === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (this.weaponId === 'mirror_blade' || this.weaponId === 'soul_vortex') {
      // Homing spectral ribbon trail
      ctx.strokeStyle = `${this.color}aa`;
      ctx.lineWidth = Math.max(3, this.radius * (this.evolved ? 0.75 : 0.62));
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-this.vx * (this.evolved ? 0.068 : 0.055), -this.vy * (this.evolved ? 0.068 : 0.055));
      ctx.stroke();
      ctx.fillStyle = `${this.color}48`;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * (this.evolved ? 1.65 : 1.45), 0, Math.PI * 2);
      ctx.fill();
    } else if (this.weaponId === 'wand') {
      // Crisp arcane / holy crystal bolt wake
      ctx.save();
      ctx.rotate(flightAngle);
      const tailLen = Math.min(this.evolved ? 42 : 30, Math.max(18, speed * 0.065));
      const grad = ctx.createLinearGradient(0, 0, -tailLen, 0);
      grad.addColorStop(0, `${this.color}cc`);
      grad.addColorStop(0.55, `${this.color}55`);
      grad.addColorStop(1, `${this.color}00`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(this.radius * 0.7, -this.radius * 0.65);
      ctx.lineTo(-tailLen, 0);
      ctx.lineTo(this.radius * 0.7, this.radius * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `${this.color}44`;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * (this.evolved ? 1.75 : 1.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (isCrescentWave) {
      // Wide luminous sweeping golden/solar sword-wave crescent
      ctx.save();
      ctx.rotate(flightAngle);
      const r = this.radius * (this.evolved ? 2.2 : 1.85);
      ctx.strokeStyle = `${this.color}66`;
      ctx.lineWidth = this.evolved ? 12 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-r * 0.35, 0, r, -1.05, 1.05);
      ctx.stroke();

      ctx.strokeStyle = this.evolved ? '#fef9c3' : '#fef08a';
      ctx.lineWidth = this.evolved ? 4.2 : 3;
      ctx.beginPath();
      ctx.arc(-r * 0.35, 0, r * 0.96, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    } else if (isGravityOrb) {
      // Dark singularity core + swirling accretion vortex & inward pull ring
      ctx.save();
      const pullR = this.radius * (this.evolved ? 2.6 : 2.1);
      ctx.strokeStyle = this.weaponId === 'abyssal_storm' ? 'rgba(56, 189, 248, 0.65)' : 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, pullR, this.angle, this.angle + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(15, 10, 32, 0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    } else if (this.weaponId === 'lunar_disc' || this.weaponId === 'chrono_eclipse') {
      // Glowing curved moonlight / chrono-spiral ribbon
      ctx.save();
      const isChrono = this.weaponId === 'chrono_eclipse';
      ctx.strokeStyle = isChrono ? 'rgba(132, 204, 22, 0.7)' : 'rgba(226, 232, 240, 0.7)';
      ctx.lineWidth = isChrono ? 4.5 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.5, this.angle - 1.9, this.angle + 0.5);
      ctx.stroke();
      ctx.strokeStyle = isChrono ? 'rgba(56, 189, 248, 0.85)' : 'rgba(192, 132, 252, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.2, this.angle + Math.PI - 1.5, this.angle + Math.PI + 0.4);
      ctx.stroke();
      ctx.restore();
    } else if (this.weaponId === 'plague_flask') {
      // Corrosive dripping bottle aura
      ctx.fillStyle = this.evolved ? 'rgba(244, 63, 94, 0.34)' : 'rgba(132, 204, 22, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.45, this.angle, this.angle + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (this.weaponId === 'prism_turret' || this.weaponId === 'apocalypse_beam') {
      // Prismatic refracting diamond halo
      ctx.save();
      ctx.rotate(flightAngle);
      ctx.fillStyle = 'rgba(232, 121, 249, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.radius * 1.6, 0);
      ctx.lineTo(-this.radius * 2.2, -this.radius * 0.7);
      ctx.moveTo(this.radius * 1.6, 0);
      ctx.lineTo(-this.radius * 2.2, this.radius * 0.7);
      ctx.stroke();
      ctx.restore();
    } else if (this.weaponId === 'rune_turret') {
      // Crisp geometric diamond rune wake
      ctx.save();
      ctx.rotate(flightAngle);
      ctx.strokeStyle = this.evolved ? '#38bdf8dd' : '#818cf8cc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.radius * 1.4, 0);
      ctx.lineTo(0, -this.radius * 1.1);
      ctx.lineTo(-this.radius * 2.4, 0);
      ctx.lineTo(0, this.radius * 1.1);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else {
      // Default clean streak + glow
      ctx.strokeStyle = `${this.color}66`;
      ctx.lineWidth = Math.max(2.5, this.radius * 0.75);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-this.vx * 0.038, -this.vy * 0.038);
      ctx.stroke();

      ctx.fillStyle = `${this.color}38`;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Extra crackle sparks for Storm Javelin & gravitational halo for Blood Saw
    if (this.weaponId === 'storm_javelin' || this.weaponId === 'abyssal_storm') {
      ctx.save();
      ctx.rotate(flightAngle);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(this.radius * 0.8, 0);
      ctx.lineTo(-this.radius * 0.5, -this.radius * 0.85);
      ctx.lineTo(-this.radius * 1.4, this.radius * 0.65);
      ctx.lineTo(-this.radius * 2.5, -this.radius * 0.35);
      ctx.stroke();
      ctx.restore();
    } else if (this.weaponId === 'blood_saw') {
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 2.2, -this.angle * 0.6, -this.angle * 0.6 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (
      isSpinningBlade ||
      this.weaponId === 'hammer' ||
      this.weaponId === 'poison' ||
      this.weaponId === 'nova_pulse' ||
      this.weaponId === 'lunar_disc' ||
      this.weaponId === 'chrono_eclipse' ||
      this.weaponId === 'plague_flask' ||
      this.weaponId === 'inferno_mortar'
    ) {
      ctx.rotate(this.angle);
    } else {
      ctx.rotate(flightAngle + Math.PI / 4);
    }

    const size = Math.min(48, Math.max(24, Math.round(this.radius * (this.evolved ? 2.75 : 2.55))));
    const projSpriteMap: Partial<Record<WeaponId, [string, string]>> = {
      crossbow: ['crossbow_bolt', 'crossbow_bolt_evo'],
      wand: ['wand_bolt', 'wand_bolt_evo'],
      holy_sword: ['holy_sword_wave', 'holy_sword_wave'],
      storm_javelin: ['storm_javelin_bolt', 'storm_javelin_bolt'],
      lunar_disc: ['lunar_disc_proj', 'lunar_disc_proj'],
      plague_flask: ['plague_flask_proj', 'plague_flask_proj'],
      solar_eclipse: ['solar_eclipse_wave', 'solar_eclipse_wave'],
      phantom_cards: ['phantom_card_proj', 'phantom_card_proj'],
      inferno_mortar: ['inferno_shell_proj', 'inferno_shell_proj'],
    };
    const mapped = projSpriteMap[this.weaponId];
    const sp = mapped
      ? getProjectileSprite(this.evolved ? mapped[1] : mapped[0], size)
      : getWeaponSprite(this.weaponId, size, this.evolved);
    if (sp) {
      ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
    } else {
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2);
    }

    ctx.restore();
  }
}
