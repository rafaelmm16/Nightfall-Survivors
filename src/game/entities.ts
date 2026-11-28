import { ArcanaId, CharacterDef, EnemyTypeDef, PASSIVES, PassiveId, PermUpgradeId, WEAPONS, WeaponId } from './data';
import {
  EnemyAnimFrame,
  getEnemyFlashSprite,
  getEnemySprite,
  getPickupSprite,
  getPlayerFlashSprite,
  getPlayerSprite,
  getProjectileSprite,
  getWeaponSprite,
} from './sprites';
import { ExpeditionBuffId } from './types';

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
  public baseArmor: number;
  public baseXpMult: number;
  public baseCritChance: number;
  public baseGoldMult: number;
  public baseParryChance: number;
  public baseAreaMult: number;
  public initialUltCharge: number;
  public baseDashCdMult: number;

  public level = 1;
  public xp = 0;
  public xpToNext = 8;
  public kills = 0;
  public gold = 0;

  public invulnTimer = 0;
  public walkAnim = 0;
  public isMoving = false;
  public moveBlend = 0;
  public facingSign = 1;
  public facingVisual = 1;
  public attackAnimTimer = 0;
  public hurtAnimTimer = 0;
  public dashRecoverTimer = 0;
  public displayHp: number;
  public stepDustTimer = 0;
  public dashTimer = 0;
  public dashCooldown = 0;
  public dashDirX = 1;
  public dashDirY = 0;
  public parryWindowTimer = 0;
  public parryFlashTimer = 0;
  public grazeCooldown = 0;
  public shield = 0;
  public furyBuffTimer = 0;
  public revivalsUsed = 0;
  public baseCritDmgBonus = 0;
  public baseProjSpeedMult = 1;
  public baseLifestealChance = 0;
  public baseThornsDmg = 0;
  public bonusRevivals = 0;
  public bonusPierce = 0;
  public bonusProjCount = 0;
  public bloodPactEnabled = false;

  public weapons: Partial<Record<WeaponId, WeaponState>> = {};
  public passives: Partial<Record<PassiveId, number>> = {};
  public arcanas: ArcanaId[] = [];
  public expeditionBuffs: ExpeditionBuffId[] = [];

  constructor(charDef: CharacterDef, permUpgrades: Partial<Record<PermUpgradeId, number>> = {}) {
    this.charDef = charDef;
    const mightLvl = permUpgrades.might || 0;
    const vitalityLvl = permUpgrades.vitality || 0;
    const agilityLvl = permUpgrades.agility || 0;
    const hasteLvl = permUpgrades.haste || 0;
    const magnetLvl = permUpgrades.greedMagnet || 0;
    const recoveryLvl = permUpgrades.recovery || 0;
    const armorPermLvl = permUpgrades.armorPerm || 0;
    const wisdomLvl = permUpgrades.wisdom || 0;
    const fortuneLvl = permUpgrades.fortune || 0;
    const parryPermLvl = permUpgrades.parryPerm || 0;
    const blastPermLvl = permUpgrades.blastPerm || 0;
    const ultPermLvl = permUpgrades.ultPerm || 0;
    const dashPermLvl = permUpgrades.dashPerm || 0;
    const critDmgPermLvl = permUpgrades.critDmgPerm || 0;
    const projSpeedPermLvl = permUpgrades.projSpeedPerm || 0;
    const lifestealPermLvl = permUpgrades.lifestealPerm || 0;
    const thornsPermLvl = permUpgrades.thornsPerm || 0;
    const curseGreedLvl = permUpgrades.curseGreedPerm || 0;

    this.baseMaxHp = charDef.stats.maxHp + vitalityLvl * 15;
    this.maxHp = this.baseMaxHp;
    this.hp = this.maxHp;
    this.displayHp = this.maxHp;
    this.baseSpeed = charDef.stats.speed * (1 + agilityLvl * 0.05);
    this.baseDamageMult = charDef.stats.damageMult * (1 + mightLvl * 0.05);
    this.baseCooldownMult = charDef.stats.cooldownMult * Math.pow(0.96, hasteLvl);
    this.basePickupRadius = charDef.stats.pickupRadius * (1 + magnetLvl * 0.15);
    this.baseRegen = (charDef.stats.regen || 0) + recoveryLvl * 0.4;
    this.baseArmor = armorPermLvl * 1;
    this.baseXpMult = 1 + wisdomLvl * 0.06 + curseGreedLvl * 0.04;
    this.baseCritChance = 0.04 + fortuneLvl * 0.04;
    this.baseGoldMult = 1 + fortuneLvl * 0.06 + curseGreedLvl * 0.08;
    this.baseParryChance = parryPermLvl * 0.04;
    this.baseAreaMult = 1 + blastPermLvl * 0.06;
    this.initialUltCharge = Math.min(100, ultPermLvl * 15);
    this.baseDashCdMult = Math.pow(0.92, dashPermLvl);
    this.baseCritDmgBonus = critDmgPermLvl * 0.1;
    this.baseProjSpeedMult = 1 + projSpeedPermLvl * 0.08;
    this.baseLifestealChance = lifestealPermLvl * 0.02;
    this.baseThornsDmg = thornsPermLvl * 15;

    this.addWeapon(charDef.startWeapon);
  }

  get speed(): number {
    const boots = this.passives.boots || 0;
    const expSwift = this.expeditionBuffs.includes('swift_boots') ? 1.18 : 1;
    return this.baseSpeed * (1 + boots * 0.12) * expSwift;
  }

  get damageMult(): number {
    const gauntlet = this.passives.gauntlet || 0;
    const fury = this.furyBuffTimer > 0 ? 1.4 : 1;
    const windArcana = this.arcanas.includes('wind_fury') ? 1.25 : 1;
    const expFury = this.expeditionBuffs.includes('fury_elixir') ? 1.2 : 1;
    const midasBonus = 1 + Math.min(0.3, Math.floor(this.gold / 100) * 0.03);
    const bloodPact = this.bloodPactEnabled && this.hp < this.maxHp * 0.65 ? 1.22 : 1;
    const berserkLvl = this.passives.berserk_totem || 0;
    const missingHpRatio = this.maxHp > 0 ? Math.max(0, 1 - this.hp / this.maxHp) : 0;
    const berserkBonus = 1 + berserkLvl * 0.06 + berserkLvl * 0.16 * missingHpRatio;
    return this.baseDamageMult * (1 + gauntlet * 0.15) * fury * windArcana * expFury * midasBonus * bloodPact * berserkBonus;
  }

  get cooldownMult(): number {
    const tome = this.passives.tome || 0;
    return Math.max(0.45, this.baseCooldownMult * Math.pow(0.92, tome));
  }

  get pickupRadius(): number {
    const magnet = this.passives.magnet || 0;
    const lantern = this.passives.soul_lantern || 0;
    return this.basePickupRadius * (1 + magnet * 0.3 + lantern * 0.1);
  }

  get echoChance(): number {
    return Math.min(0.55, (this.passives.echo_crystal || 0) * 0.1);
  }

  get ultGainMult(): number {
    return 1 + (this.passives.soul_lantern || 0) * 0.15;
  }

  get regenPerSec(): number {
    const heart = this.passives.heart || 0;
    return this.baseRegen + heart * 0.6;
  }

  get armor(): number {
    const armorLvl = this.passives.armor || 0;
    const expArmor = this.expeditionBuffs.includes('iron_aegis') ? 2 : 0;
    return this.baseArmor + armorLvl * 3 + expArmor;
  }

  get critChance(): number {
    const cloverLvl = this.passives.clover || 0;
    const expCrit = this.expeditionBuffs.includes('titan_blade') ? 0.12 : 0;
    return Math.min(0.85, this.baseCritChance + cloverLvl * 0.1 + expCrit);
  }

  get xpMult(): number {
    const crownLvl = this.passives.crown || 0;
    const expFortune = this.expeditionBuffs.includes('fortune_charm') ? 1.35 : 1;
    return this.baseXpMult * (1 + crownLvl * 0.12) * expFortune;
  }

  get goldBonusMult(): number {
    const cloverLvl = this.passives.clover || 0;
    const greedLvl = this.passives.greed_coin || 0;
    const expFortune = this.expeditionBuffs.includes('fortune_charm') ? 1.35 : 1;
    return this.baseGoldMult * (1 + cloverLvl * 0.1 + greedLvl * 0.18) * expFortune;
  }

  get critDmgMult(): number {
    return 1.85 + this.baseCritDmgBonus + (this.passives.crit_dmg || 0) * 0.18;
  }

  get projSpeedMult(): number {
    const echoSpd = (this.passives.echo_crystal || 0) * 0.08;
    return this.baseProjSpeedMult * (1 + (this.passives.projectile_speed || 0) * 0.15 + echoSpd);
  }

  get durationMult(): number {
    return 1 + (this.passives.duration || 0) * 0.15;
  }

  get areaMult(): number {
    const cataclysm = this.arcanas.includes('cataclysm') ? 1.28 : 1;
    const expTitan = this.expeditionBuffs.includes('titan_blade') ? 1.3 : 1;
    return this.baseAreaMult * (1 + (this.passives.area || 0) * 0.15) * cataclysm * expTitan;
  }

  get parryChance(): number {
    return Math.min(0.6, this.baseParryChance + (this.passives.parry_shield || 0) * 0.07);
  }

  get dashCooldownDuration(): number {
    const lvl = this.passives.dash || 0;
    const expSwift = this.expeditionBuffs.includes('swift_boots') ? 0.75 : 1;
    return Math.max(0.95, 4.0 * Math.pow(0.85, lvl) * this.baseDashCdMult * expSwift);
  }

  get dashPowerMult(): number {
    return 1 + (this.passives.dash || 0) * 0.1;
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

  gainXpLevels(amount: number): number {
    this.xp += amount * this.xpMult;
    let gained = 0;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level++;
      this.xpToNext = Math.floor(10 + this.level * 9 + Math.pow(this.level, 1.55) * 3.4);
      gained++;
    }
    return gained;
  }

  gainXp(amount: number): boolean {
    return this.gainXpLevels(amount) > 0;
  }

  healWithShield(amount: number): void {
    if (amount <= 0) return;
    const missing = Math.max(0, this.maxHp - this.hp);
    const toHp = Math.min(missing, amount);
    this.hp += toHp;
    const overflow = amount - toHp;
    if (overflow > 0) {
      const maxShield = Math.round(this.maxHp * 0.4);
      this.shield = Math.max(this.shield, Math.min(maxShield, this.shield + Math.round(overflow * 0.65)));
    }
  }

  triggerAttackAnim(duration = 0.14): void {
    this.attackAnimTimer = Math.max(this.attackAnimTimer, duration);
  }

  takeDamage(amount: number): boolean {
    if (this.invulnTimer > 0) return false;
    let reduced = Math.max(1, Math.round(amount - this.armor));
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, reduced);
      this.shield -= absorbed;
      reduced -= absorbed;
    }
    if (reduced > 0) {
      this.hp = Math.max(0, this.hp - reduced);
    }
    this.invulnTimer = 0.42;
    this.hurtAnimTimer = 0.24;
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;
    const isDashing = this.dashTimer > 0;
    const blend = isDashing ? 1 : this.moveBlend;

    // 4-step natural pixel stride cycle: walk1 (push-off R) -> idle (contact) -> walk2 (push-off L) -> idle (contact)
    const cyclePhase = this.walkAnim * 9.5;
    const stepIndex = Math.floor(cyclePhase) % 4;
    const frame: 'idle' | 'idle2' | 'walk1' | 'walk2' = isDashing
      ? 'walk1'
      : blend > 0.14
        ? stepIndex === 0
          ? 'walk1'
          : stepIndex === 2
            ? 'walk2'
            : 'idle'
        : Math.floor(time * 2.4) % 2 === 0
          ? 'idle'
          : 'idle2';

    // Springy footstep arc (peaks during stride frames, lands softly on contact)
    const strideWave = Math.abs(Math.sin(cyclePhase * (Math.PI * 0.5)));
    const lift = isDashing ? 3.8 : strideWave * 3.2 * blend;
    const idleBreathScaleY = blend <= 0.14 ? 1 + Math.sin(time * 4.2) * 0.024 : 1;
    const idleBreathScaleX = blend <= 0.14 ? 1 - Math.sin(time * 4.2) * 0.014 : 1;

    // Dash landing squash recovery
    const recoverT = this.dashRecoverTimer > 0 ? Math.sin((this.dashRecoverTimer / 0.15) * Math.PI) : 0;
    // Attack / cast pulse impulse
    const atkT = this.attackAnimTimer > 0 ? Math.sin(Math.min(1, this.attackAnimTimer / 0.16) * Math.PI) : 0;
    // Hurt flinch recoil
    const hurtT = this.hurtAnimTimer > 0 ? this.hurtAnimTimer / 0.24 : 0;

    // Squash on foot plant, vertical stretch at stride apex, horizontal stretch on dash, landing squash & attack punch
    let scaleX = isDashing
      ? 1.18
      : idleBreathScaleX + (0.045 - strideWave * 0.075) * blend;
    let scaleY = isDashing
      ? 0.87
      : idleBreathScaleY + (strideWave * 0.068 - 0.04) * blend;

    if (recoverT > 0) {
      scaleX += recoverT * 0.12;
      scaleY -= recoverT * 0.1;
    }
    if (atkT > 0) {
      scaleX += atkT * 0.09;
      scaleY -= atkT * 0.05;
    }
    if (hurtT > 0) {
      scaleX += hurtT * 0.1;
      scaleY -= hurtT * 0.09;
    }

    // Forward lean in movement direction + gentle hip-stride counter-rock + attack lunge + hurt recoil
    const sway = Math.sin(cyclePhase * (Math.PI * 0.5)) * 0.058 * blend;
    const lean =
      (isDashing ? 0.24 : 0.09 * blend) +
      sway +
      atkT * 0.1 -
      hurtT * 0.16;

    const hurtJitterX = hurtT > 0 ? Math.sin(time * 85) * 3.2 * hurtT : 0;

    ctx.save();
    ctx.translate(sx + hurtJitterX, sy);

    // Responsive ground contact shadow (shrinks & softens slightly when feet lift off ground)
    const shadowRx = Math.max(10, 16 - lift * 0.65 + recoverT * 2.2);
    const shadowRy = Math.max(4.5, 6.8 - lift * 0.28 + recoverT * 0.8);
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.48 - lift * 0.03).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, 17, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle brass facing chevron on the ground ring
    const aimAngle = Math.atan2(this.facingY, this.facingX);
    ctx.save();
    ctx.rotate(aimAngle);
    ctx.fillStyle = atkT > 0 ? 'rgba(254, 240, 138, 0.92)' : 'rgba(230, 201, 135, 0.72)';
    const chevOff = atkT * 3.5;
    ctx.beginPath();
    ctx.moveTo(24 + chevOff, 0);
    ctx.lineTo(18.5 + chevOff, -3.5);
    ctx.lineTo(20 + chevOff, 0);
    ctx.lineTo(18.5 + chevOff, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Fury golden aura when buff is active
    if (this.furyBuffTimer > 0) {
      const pulse = 1 + Math.sin(time * 14) * 0.12;
      const fGrad = ctx.createRadialGradient(0, 2, 4, 0, 2, 26 * pulse);
      fGrad.addColorStop(0, 'rgba(251, 146, 60, 0.42)');
      fGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.18)');
      fGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.arc(0, 2, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle flowing cape / scarf tail behind hero shoulders
    const visualFlip =
      Math.abs(this.facingVisual) < 0.22
        ? (this.facingSign >= 0 ? 0.22 : -0.22)
        : this.facingVisual;
    const dirBack = this.facingSign >= 0 ? -1 : 1;
    const capeLen = 11 + blend * 9 + (isDashing ? 8 : 0);
    const capeWave = Math.sin(time * (6 + blend * 9)) * (2.6 + blend * 3.2);
    const capeWave2 = Math.cos(time * (5 + blend * 8)) * (1.8 + blend * 2.4);
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = this.charDef.color || '#c8a45e';
    ctx.beginPath();
    ctx.moveTo(dirBack * 4, -2 - lift);
    ctx.quadraticCurveTo(
      dirBack * (6 + capeLen * 0.55),
      2 - lift + capeWave * 0.5,
      dirBack * (5 + capeLen),
      8 - lift + capeWave
    );
    ctx.lineTo(dirBack * (3 + capeLen * 0.85), 13 - lift + capeWave2);
    ctx.quadraticCurveTo(dirBack * (4 + capeLen * 0.4), 9 - lift, dirBack * 2, 6 - lift);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const sprite = getPlayerSprite(this.charDef, frame);

    // Dash speed lines + ghost afterimages
    if (isDashing && sprite) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.55)';
      ctx.lineWidth = 1.6;
      for (let s = -1; s <= 1; s++) {
        const ox = -this.dashDirX * 14 + -this.dashDirY * s * 9;
        const oy = -this.dashDirY * 14 + this.dashDirX * s * 9;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox - this.dashDirX * 22, oy - this.dashDirY * 22);
        ctx.stroke();
      }
      ctx.restore();

      for (let g = 3; g >= 1; g--) {
        ctx.save();
        ctx.globalAlpha = 0.42 - g * 0.1;
        ctx.imageSmoothingEnabled = false;
        ctx.translate(-this.dashDirX * g * 12, 18 - lift - this.dashDirY * g * 12);
        ctx.scale(visualFlip * scaleX, scaleY);
        ctx.rotate(lean);
        ctx.drawImage(sprite, -sprite.width / 2, -sprite.height + 4);
        ctx.restore();
      }
    }

    if (this.invulnTimer > 0 && hurtT <= 0 && Math.floor(time * 24) % 2 === 0) {
      ctx.globalAlpha = 0.48;
    }

    // Pivot transforms from the feet (y = 18) so boots stay planted while torso leans & bounces
    if (sprite) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(0, 18 - lift);
      ctx.scale(visualFlip * scaleX, scaleY);
      ctx.rotate(lean);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height + 4);

      // Pixel-exact crimson hurt flash overlay
      if (hurtT > 0.15) {
        const flashSp = getPlayerFlashSprite(this.charDef, frame, '#fda4af');
        if (flashSp) {
          ctx.globalAlpha = Math.min(0.78, hurtT * 0.85);
          ctx.drawImage(flashSp, -flashSp.width / 2, -flashSp.height + 4);
        }
      }
      ctx.restore();
    }

    ctx.restore();

    // Smooth HP + Delayed Damage Trail + Shield Bar
    const barW = 42;
    const barH = 5;
    const bx = sx - barW / 2;
    const by = sy + 24;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    const ratio = Math.max(0, Math.min(1, this.hp / this.maxHp));
    const trailRatio = Math.max(ratio, Math.min(1, this.displayHp / this.maxHp));
    if (trailRatio > ratio + 0.005) {
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(bx, by, barW * trailRatio, barH);
    }
    ctx.fillStyle = ratio > 0.35 ? '#ef4444' : '#f59e0b';
    ctx.fillRect(bx, by, barW * ratio, barH);
    if (this.shield > 0) {
      const shieldRatio = Math.max(0, Math.min(1, this.shield / this.maxHp));
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx, by + barH - 2, barW * shieldRatio, 2);
    }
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

    if (id === 'spider' || id === 'werewolf' || id === 'hellhound') {
      const cycle = (animClock + this.seed) % 2.6;
      if (cycle < 0.35) {
        // Crouch wind-up before pounce
        scaleX *= 1.14;
        scaleY *= 0.84;
        bounceY += 2.6;
      } else if (cycle < 0.8) {
        // Lunge stretch
        scaleX *= 1.1;
        scaleY *= 0.92;
        tilt += this.facingX * 0.12;
        bounceY -= 4.0;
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
    ctx.fillStyle = `rgba(0,0,0,${(0.42 * spawnEase).toFixed(2)})`;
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
    const visualFlip =
      Math.abs(this.facingVisual) < 0.25
        ? (this.facingX >= 0 ? 0.25 : -0.25)
        : this.facingVisual;

    if (sprite) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const baseAlpha = spawnEase * (isGhost ? 0.8 + Math.sin(time * 4.5 + this.seed) * 0.14 : 1);

      // Subtle trailing ghostly afterimage for ethereal enemies
      if (isGhost && sp >= 1 && !isFrozen) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.translate(sx + driftX - this.facingX * 6, sy + bounceY + 2);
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
      this.weaponId === 'blood_saw';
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
      this.weaponId === 'ember_fan';

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(sx, sy);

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
      this.weaponId === 'plague_flask'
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

