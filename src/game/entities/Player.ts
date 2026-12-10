import {
  ArcanaId,
  CharacterDef,
  getEvolvedWeaponMaxLevel,
  PASSIVES,
  PassiveId,
  PermUpgradeId,
  WEAPONS,
  WeaponId,
} from '../data';
import { getPlayerFlashSprite, getPlayerSprite } from '../sprites';
import { ExpeditionBuffId } from '../types';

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
  public comboFeverTier: 0 | 1 | 2 | 3 = 0;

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
    const feverSpd = this.comboFeverTier >= 1 ? 1.1 : 1;
    return this.baseSpeed * (1 + boots * 0.12) * expSwift * feverSpd;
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
    const feverDmg = this.comboFeverTier >= 3 ? 1.3 : this.comboFeverTier >= 2 ? 1.18 : 1;
    return this.baseDamageMult * (1 + gauntlet * 0.15) * fury * windArcana * expFury * midasBonus * bloodPact * berserkBonus * feverDmg;
  }

  get cooldownMult(): number {
    const tome = this.passives.tome || 0;
    const chronoArcana = this.arcanas.includes('chrono_echo') ? 0.86 : 1;
    const feverCd = this.comboFeverTier >= 3 ? 0.85 : this.comboFeverTier >= 2 ? 0.9 : 1;
    return Math.max(0.4, this.baseCooldownMult * Math.pow(0.92, tome) * chronoArcana * feverCd);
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
    const titanArmor = this.arcanas.includes('titan_aegis') ? 3 : 0;
    return this.baseArmor + armorLvl * 3 + expArmor + titanArmor;
  }

  get critChance(): number {
    const cloverLvl = this.passives.clover || 0;
    const expCrit = this.expeditionBuffs.includes('titan_blade') ? 0.12 : 0;
    return Math.min(0.85, this.baseCritChance + cloverLvl * 0.1 + expCrit);
  }

  get xpMult(): number {
    const crownLvl = this.passives.crown || 0;
    const expFortune = this.expeditionBuffs.includes('fortune_charm') ? 1.35 : 1;
    const midasXp = this.arcanas.includes('midas_touch') ? 1.2 : 1;
    const feverXp = this.comboFeverTier >= 1 ? 1.1 : 1;
    return this.baseXpMult * (1 + crownLvl * 0.12) * expFortune * midasXp * feverXp;
  }

  get goldBonusMult(): number {
    const cloverLvl = this.passives.clover || 0;
    const greedLvl = this.passives.greed_coin || 0;
    const expFortune = this.expeditionBuffs.includes('fortune_charm') ? 1.35 : 1;
    const midasGold = this.arcanas.includes('midas_touch') ? 1.35 : 1;
    const feverGold = this.comboFeverTier >= 3 ? 1.2 : 1;
    return this.baseGoldMult * (1 + cloverLvl * 0.1 + greedLvl * 0.18) * expFortune * midasGold * feverGold;
  }

  get critDmgMult(): number {
    const vampCrit = this.arcanas.includes('vampiric_frenzy') ? 0.2 : 0;
    return 1.85 + this.baseCritDmgBonus + vampCrit + (this.passives.crit_dmg || 0) * 0.18;
  }

  get projSpeedMult(): number {
    const echoSpd = (this.passives.echo_crystal || 0) * 0.08;
    return this.baseProjSpeedMult * (1 + (this.passives.projectile_speed || 0) * 0.15 + echoSpd);
  }

  get durationMult(): number {
    const chronoDur = this.arcanas.includes('chrono_echo') ? 0.2 : 0;
    return 1 + (this.passives.duration || 0) * 0.15 + chronoDur;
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
      if (cur.evolved) {
        cur.level = Math.min(getEvolvedWeaponMaxLevel(id), cur.level + 1);
      } else {
        cur.level = allowInfinite ? cur.level + 1 : Math.min(WEAPONS[id].maxLevel, cur.level + 1);
      }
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
    this.invulnTimer = 0.30;
    this.hurtAnimTimer = 0.22;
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

    // Subtle flowing cape / scarf tail behind hero shoulders (crisp facing without paper-thin squash)
    const visualFlip = this.facingSign >= 0 ? 1 : -1;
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
