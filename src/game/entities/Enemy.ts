import { EnemyTypeDef } from '../data';
import { EnemyAnimFrame, getEnemyFlashSprite, getEnemySprite } from '../sprites';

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
  public enraged = false;
  public dead = false;
  public affix?: 'swift' | 'vampiric' | 'explosive';
  public attackCooldown = 3.5;

  public hitFlash = 0;
  public slowTimer = 0;
  public burnTimer = 0;
  public poisonTimer = 0;
  public knockX = 0;
  public knockY = 0;
  public orbHitCooldown = 0;
  public facingX = 1;
  public facingVisual = 1;
  public spawnAnim = 0;
  public animTime = 0;
  public castCharge = 0;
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

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number, isFrozen = false): void {
    const sx = this.x - camX;
    const sy = this.y - camY;

    const id = this.type.id;
    const isFlyer = id === 'bat' || id === 'wraith' || id === 'banshee' || id === 'boss_dragon' || id === 'gargoyle';
    const isGhost = id === 'wraith' || id === 'banshee' || id === 'boss_reaper' || id === 'boss_eclipse';
    const isCrawler = id === 'spider' || id === 'leech' || id === 'hellhound';
    const isZombie = id === 'zombie';

    const stateRate = isFrozen ? 0 : this.slowTimer > 0 ? 0.55 : this.enraged || this.affix === 'swift' ? 1.38 : 1;
    const baseSpeed = isFlyer ? 7.4 : isCrawler ? 10.6 : this.isBoss ? 5.6 : isZombie ? 5.2 : 7.6;
    const animClock = this.animTime > 0 || isFrozen ? this.animTime : time;
    const phase = animClock * baseSpeed * (stateRate || 1) + this.seed;

    // Elastic spawn-in emergence (0 -> 1 over ~0.3s)
    const sp = this.spawnAnim >= 1 ? 1 : Math.max(0.01, this.spawnAnim);
    const spawnEase = sp >= 1 ? 1 : 1 - Math.pow(1 - sp, 3);
    const spawnPop = sp >= 1 ? 1 : 0.35 + spawnEase * 0.65 + Math.sin(sp * Math.PI) * 0.14;

    let bounceY = 0;
    let driftX = 0;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;

    if (isFlyer) {
      const hover = Math.sin(phase);
      const wing = Math.sin(phase * 1.9);
      bounceY = hover * 5.2 - 3.5;
      driftX = Math.cos(phase * 0.65) * 2.2;
      tilt = Math.sin(phase * 0.75) * 0.065;
      scaleX = 1 + wing * 0.085;
      scaleY = 1 - wing * 0.065;
    } else if (isCrawler) {
      const step = Math.sin(phase * 2.1);
      bounceY = -(step * 0.5 + 0.5) * 2.4;
      tilt = Math.sin(phase) * 0.05;
      scaleX = 1 + step * 0.055;
      scaleY = 1 - step * 0.05;
    } else if (isZombie) {
      // Shambling lurch: uneven limp forward then heavy settle
      const lurch = Math.sin(phase);
      const drag = Math.sin(phase * 2 - 0.6) * 0.5 + 0.5;
      bounceY = -drag * 2.4;
      tilt = 0.06 * this.facingX + lurch * 0.095;
      scaleX = 1 + (1 - drag) * 0.045;
      scaleY = 1 - (1 - drag) * 0.04;
    } else {
      const stride = Math.sin(phase);
      const stepWave = Math.sin(phase * 2 - Math.PI / 2) * 0.5 + 0.5;
      const easedLift = stepWave * stepWave * (3 - 2 * stepWave);
      const liftAmp = this.isBoss ? 4.4 : 3.6;
      bounceY = -easedLift * liftAmp;
      tilt = stride * (this.isBoss ? 0.042 : 0.062);
      const squash = (1 - easedLift) * (this.isBoss ? 0.04 : 0.048);
      scaleX = 1 + squash;
      scaleY = 1 - squash;
    }

    let isLunging = false;
    if (id === 'spider' || id === 'werewolf' || id === 'hellhound') {
      const cycle = (animClock + this.seed) % 2.6;
      if (cycle < 0.35) {
        // Crouch wind-up before pounce
        scaleX *= 1.14;
        scaleY *= 0.84;
        bounceY += 2.6;
      } else if (cycle < 0.8) {
        // Lunge stretch
        isLunging = true;
        scaleX *= 1.12;
        scaleY *= 0.9;
        tilt += this.facingX * 0.14;
        bounceY -= 4.5;
      }
    } else if (id === 'knight') {
      const cycle = (animClock + this.seed) % 4.4;
      if (cycle < 0.4) {
        scaleX *= 1.08;
        scaleY *= 0.92;
      } else if (cycle < 1.05) {
        isLunging = true;
        tilt += this.facingX * 0.12;
        bounceY -= 2.5;
      }
    }

    // Attack cast wind-up anticipation tremor (bosses, mini-bosses, banshee)
    let chargeJitterX = 0;
    if (this.castCharge > 0 && !isFrozen) {
      const c = this.castCharge;
      chargeJitterX = Math.sin(time * 58 + this.seed) * 2.4 * c;
      scaleX *= 1 - c * 0.07;
      scaleY *= 1 + c * 0.1;
      bounceY -= c * 2.5;
    }

    if (this.hitFlash > 0) {
      const hitPulse = Math.min(1, this.hitFlash * 9);
      scaleX *= 1 + 0.13 * hitPulse;
      scaleY *= 1 - 0.1 * hitPulse;
      tilt += (this.facingX >= 0 ? -0.1 : 0.1) * hitPulse;
    }

    scaleX *= spawnPop;
    scaleY *= spawnPop;

    const shadowScale = (1 - Math.min(0.24, Math.abs(bounceY) * 0.032)) * spawnEase;

    // Ground emergence portal ring while spawning
    if (sp < 1) {
      ctx.save();
      ctx.globalAlpha = (1 - sp) * 0.65;
      ctx.strokeStyle = this.isBoss ? '#f43f5e' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, sy + this.radius * 0.88, this.radius * (1.25 - sp * 0.3), this.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Ground contact shadow
    ctx.fillStyle = spawnEase >= 0.99 ? 'rgba(0,0,0,0.42)' : `rgba(0,0,0,${(0.42 * spawnEase).toFixed(2)})`;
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

    // Boss & Enraged animated aura rings
    if (this.isBoss) {
      ctx.save();
      const bossColor = id === 'boss_eclipse' ? '#c084fc' : this.enraged ? '#fb923c' : '#f43f5e';
      ctx.strokeStyle = bossColor;
      ctx.globalAlpha = 0.72 + Math.sin(time * 6) * 0.2;
      ctx.lineWidth = this.enraged ? 3.4 : 2.6;
      ctx.beginPath();
      ctx.arc(sx, sy, this.radius + 8 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.stroke();
      if (this.enraged || id === 'boss_eclipse') {
        const moteCount = 5;
        for (let m = 0; m < moteCount; m++) {
          const a = time * 3.2 + (m * Math.PI * 2) / moteCount;
          const mx = sx + Math.cos(a) * (this.radius + 12);
          const my = sy + Math.sin(a) * (this.radius + 12);
          ctx.fillStyle = id === 'boss_eclipse' ? '#e879f9' : '#fde047';
          ctx.beginPath();
          ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    } else if (this.isMiniBoss) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2.4;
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

    // Cast telegraph charge ring
    if (this.castCharge > 0.05 && !isFrozen) {
      ctx.save();
      ctx.strokeStyle = id === 'banshee' ? '#67e8f9' : '#fb7185';
      ctx.globalAlpha = 0.35 + this.castCharge * 0.55;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy + bounceY, this.radius + 16 * (1 - this.castCharge) + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.type.id === 'treasure_goblin') {
      const gPulse = 1 + Math.sin(time * 10) * 0.15;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.beginPath();
      ctx.arc(sx, sy + bounceY, (this.radius + 7) * gPulse, 0, Math.PI * 2);
      ctx.fill();
    }

    if (id === 'bomber') {
      const fusePulse = 0.5 + 0.5 * Math.sin(time * 14 + this.seed);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + fusePulse * 0.25})`;
      ctx.beginPath();
      ctx.arc(sx, sy + bounceY, this.radius + 4 + fusePulse * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smooth 4-frame enemy sprite selection (0 -> 1 -> 2 -> 3)
    const rawStep = Math.floor(((phase / (Math.PI * 0.5)) % 4 + 4) % 4);
    const animFrame = rawStep as EnemyAnimFrame;
    const sprite = getEnemySprite(this.type, animFrame);
    const visualFlip = this.facingX >= 0 ? 1 : -1;

    if (sprite) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const baseAlpha = spawnEase * (isGhost ? 0.8 + Math.sin(time * 4.5 + this.seed) * 0.14 : 1);

      // Motion afterimage for ethereal enemies, pouncing predators, charging knights, and enraged/swift threats
      const showTrail =
        sp >= 1 &&
        !isFrozen &&
        (isGhost || isLunging || this.enraged || this.affix === 'swift');
      if (showTrail) {
        ctx.save();
        ctx.globalAlpha = isLunging ? 0.28 : 0.2;
        const trailOff = isLunging ? 10 : 6;
        ctx.translate(sx + driftX - this.facingX * trailOff, sy + bounceY + 1.5);
        ctx.rotate(tilt * 0.7);
        ctx.scale(visualFlip * scaleX, scaleY);
        ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
        ctx.restore();
      }

      ctx.globalAlpha = baseAlpha;
      if (isFlyer || isGhost) {
        ctx.translate(sx + driftX + chargeJitterX, sy + bounceY);
        ctx.rotate(tilt);
        ctx.scale(visualFlip * scaleX, scaleY);
        ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
        if (this.hitFlash > 0) {
          const flashSp = getEnemyFlashSprite(this.type, animFrame);
          if (flashSp) {
            ctx.globalAlpha = Math.min(0.88, this.hitFlash * 9.5);
            ctx.drawImage(flashSp, -flashSp.width / 2, -flashSp.height / 2);
          }
        }
      } else {
        // Pivot from the feet so walking lean and squash look grounded
        const footY = sprite.height * 0.42;
        ctx.translate(sx + driftX + chargeJitterX, sy + bounceY + footY);
        ctx.rotate(tilt);
        ctx.scale(visualFlip * scaleX, scaleY);
        ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2 - footY);
        if (this.hitFlash > 0) {
          const flashSp = getEnemyFlashSprite(this.type, animFrame);
          if (flashSp) {
            ctx.globalAlpha = Math.min(0.88, this.hitFlash * 9.5);
            ctx.drawImage(flashSp, -flashSp.width / 2, -flashSp.height / 2 - footY);
          }
        }
      }
      ctx.restore();
    }

    // Animated status effect overlays (burn embers, poison bubbles, frost glint)
    if (this.burnTimer > 0) {
      ctx.save();
      for (let f = 0; f < 3; f++) {
        const ft = (time * 3.4 + this.seed + f * 0.33) % 1;
        const fx = sx + Math.sin(time * 9 + f * 2.1) * (this.radius * 0.55);
        const fy = sy + bounceY + this.radius * 0.4 - ft * (this.radius * 1.45);
        ctx.globalAlpha = (1 - ft) * 0.9;
        ctx.fillStyle = f === 0 ? '#fef08a' : '#f97316';
        ctx.beginPath();
        ctx.arc(fx, fy, (1 - ft) * 3.2 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (this.poisonTimer > 0) {
      ctx.save();
      for (let b = 0; b < 3; b++) {
        const bt = (time * 2.4 + this.seed + b * 0.33) % 1;
        const bx = sx + Math.cos(time * 5 + b * 2.3) * (this.radius * 0.6);
        const by = sy + bounceY + this.radius * 0.3 - bt * (this.radius * 1.3);
        ctx.globalAlpha = (1 - bt) * 0.85;
        ctx.strokeStyle = '#bef264';
        ctx.fillStyle = 'rgba(132, 204, 22, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, by, 2.2 + bt * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    if (this.slowTimer > 0 || isFrozen) {
      ctx.save();
      ctx.strokeStyle = isFrozen ? 'rgba(186, 230, 253, 0.9)' : 'rgba(125, 211, 252, 0.72)';
      ctx.fillStyle = isFrozen ? 'rgba(56, 189, 248, 0.25)' : 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = isFrozen ? 1.8 : 1.4;
      const r = this.radius + 3;
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = (Math.PI / 3) * s + (isFrozen ? 0 : time * 0.9);
        const ix = sx + Math.cos(a) * r;
        const iy = sy + bounceY + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(ix, iy);
        else ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
