import { CharacterDef, EnemyTypeDef, WeaponId } from './data';
import {
  CHARACTER_ANIM_SPRITES,
  CharacterAnimFrame,
  CHARACTER_SPRITES,
  drawPixelSpriteToCanvas,
  ENEMY_SPRITES,
  EVOLVED_WEAPON_SPRITES,
  PICKUP_SPRITES,
  PROJECTILE_SPRITES,
  WEAPON_SPRITES,
} from './gameIconsData';

export type EnemyAnimFrame = 0 | 1 | 2 | 3;

const enemySpriteCache = new Map<string, HTMLCanvasElement>();
const enemyFlashCache = new Map<string, HTMLCanvasElement>();
const playerSpriteCache = new Map<string, HTMLCanvasElement>();
const playerFlashCache = new Map<string, HTMLCanvasElement>();
const pickupSpriteCache = new Map<string, HTMLCanvasElement>();
const weaponSpriteCache = new Map<string, HTMLCanvasElement>();
const projectileSpriteCache = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
  }
  return [c, ctx];
}

function createTintedSilhouette(src: HTMLCanvasElement, color: string): HTMLCanvasElement | null {
  const [c, ctx] = makeCanvas(src.width, src.height);
  if (!ctx) return null;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, src.width, src.height);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

export function getPlayerSprite(
  charDef: CharacterDef,
  frame: CharacterAnimFrame = 'idle'
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${charDef.id}_${frame}`;
  const cached = playerSpriteCache.get(key);
  if (cached) return cached;

  const size = 54;
  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  const set = CHARACTER_ANIM_SPRITES[charDef.id] || CHARACTER_ANIM_SPRITES.alaric;
  const sprite = set?.[frame] || CHARACTER_SPRITES[charDef.id] || CHARACTER_SPRITES.alaric;
  drawPixelSpriteToCanvas(ctx, sprite, size, 2);

  playerSpriteCache.set(key, c);
  return c;
}

export function getPlayerFlashSprite(
  charDef: CharacterDef,
  frame: CharacterAnimFrame = 'idle',
  color = '#fda4af'
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${charDef.id}_${frame}_${color}`;
  const cached = playerFlashCache.get(key);
  if (cached) return cached;

  const base = getPlayerSprite(charDef, frame);
  if (!base) return null;
  const tinted = createTintedSilhouette(base, color);
  if (!tinted) return null;
  playerFlashCache.set(key, tinted);
  return tinted;
}

export function getEnemySprite(
  typeDef: EnemyTypeDef,
  frame: EnemyAnimFrame = 0
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cacheKey = `${typeDef.id}_${frame}`;
  const cached = enemySpriteCache.get(cacheKey);
  if (cached) return cached;

  const size = typeDef.isBoss ? 88 : Math.max(38, Math.round(typeDef.radius * 2.4 + 8));
  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  const sprite = ENEMY_SPRITES[typeDef.id] || ENEMY_SPRITES.bat;
  if (frame === 0) {
    drawPixelSpriteToCanvas(ctx, sprite, size, 2);
  } else {
    const [baseCanvas, baseCtx] = makeCanvas(size, size);
    if (baseCtx) {
      drawPixelSpriteToCanvas(baseCtx, sprite, size, 2);
      const id = typeDef.id;
      const isWingedFlyer = id === 'bat' || id === 'boss_dragon' || id === 'gargoyle';
      const isFloater =
        id === 'wraith' ||
        id === 'banshee' ||
        id === 'cultist' ||
        id === 'lich_acolyte' ||
        id === 'summoner' ||
        id === 'boss_necromancer' ||
        id === 'boss_reaper' ||
        id === 'boss_eclipse';
      const isCrawler = id === 'spider' || id === 'leech' || id === 'hellhound' || id === 'werewolf';
      const stepPx = Math.max(2, Math.round(size / 11));

      if (isWingedFlyer) {
        // 4-stage wing beat: 0 neutral, 1 wings high UP, 2 glide tuck, 3 wings deep DOWN
        const wingW = Math.floor(size * 0.31);
        const bodyW = size - wingW * 2;
        const wingShift = frame === 1 ? -stepPx - 1 : frame === 3 ? stepPx + 2 : frame === 2 ? 1 : 0;
        const bodyShift = frame === 1 ? 2 : frame === 3 ? -2 : 0;
        ctx.drawImage(baseCanvas, 0, 0, wingW, size, 0, wingShift, wingW, size);
        ctx.drawImage(baseCanvas, wingW, 0, bodyW, size, wingW, bodyShift, bodyW, size);
        ctx.drawImage(baseCanvas, wingW + bodyW, 0, wingW, size, wingW + bodyW, wingShift, wingW, size);
      } else if (isFloater) {
        // Ethereal 4-stage robe/hem undulation while upper body hovers smoothly
        const hemY = Math.floor(size * 0.62);
        const third = Math.floor(size / 3);
        const torsoY = frame === 1 ? -2 : frame === 3 ? 2 : 0;
        ctx.drawImage(baseCanvas, 0, 0, size, hemY, 0, torsoY, size, hemY);
        const s1 = frame === 1 ? -2 : frame === 3 ? 2 : 0;
        const s2 = frame === 2 ? -2 : 2;
        const s3 = -s1;
        ctx.drawImage(baseCanvas, 0, hemY, third, size - hemY, s1, hemY + torsoY, third, size - hemY);
        ctx.drawImage(baseCanvas, third, hemY, third, size - hemY, third + s2, hemY + torsoY, third, size - hemY);
        ctx.drawImage(
          baseCanvas,
          third * 2,
          hemY,
          size - third * 2,
          size - hemY,
          third * 2 + s3,
          hemY + torsoY,
          size - third * 2,
          size - hemY
        );
      } else if (isCrawler) {
        // 4-stage alternating multi-leg skitter & gallop
        const legY = Math.floor(size * 0.6);
        const q = Math.floor(size / 4);
        const bodyY = frame === 1 || frame === 3 ? -2 : 1;
        ctx.drawImage(baseCanvas, 0, 0, size, legY, 0, bodyY, size, legY);
        for (let seg = 0; seg < 4; seg++) {
          const sx = seg * q;
          const sw = seg === 3 ? size - sx : q;
          const lift = (seg + frame) % 2 === 0 ? -stepPx - 1 : 0;
          const slide = frame === 1 ? 2 : frame === 3 ? -2 : 0;
          ctx.drawImage(baseCanvas, sx, legY, sw, size - legY, sx + slide, legY + lift, sw, size - legY);
        }
      } else {
        // True alternating bipedal walk: frame 1 lifts left leg & swings torso right; frame 3 lifts right leg & swings left
        const headY = Math.floor(size * 0.36);
        const legY = Math.floor(size * 0.7);
        const halfX = Math.floor(size * 0.5);
        const torsoDx = frame === 1 ? 2 : frame === 3 ? -2 : 0;
        const torsoDy = frame === 1 || frame === 3 ? -2 : 0;

        // Head & shoulders
        ctx.drawImage(baseCanvas, 0, 0, size, headY, Math.round(torsoDx * 0.5), torsoDy, size, headY);
        // Mid-torso / arms counter-sway
        ctx.drawImage(baseCanvas, 0, headY, size, legY - headY, torsoDx, headY + torsoDy, size, legY - headY);
        // Legs: alternate left (frame 1) and right (frame 3)
        const leftLift = frame === 1 ? stepPx + 1 : 0;
        const rightLift = frame === 3 ? stepPx + 1 : 0;
        ctx.drawImage(baseCanvas, 0, legY, halfX, size - legY, frame === 1 ? 2 : 0, legY - leftLift, halfX, size - legY);
        ctx.drawImage(
          baseCanvas,
          halfX,
          legY,
          size - halfX,
          size - legY,
          halfX + (frame === 3 ? -2 : 0),
          legY - rightLift,
          size - halfX,
          size - legY
        );
      }
    }
  }

  enemySpriteCache.set(cacheKey, c);
  return c;
}

export function getEnemyFlashSprite(
  typeDef: EnemyTypeDef,
  frame: EnemyAnimFrame = 0
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cacheKey = `${typeDef.id}_${frame}_flash`;
  const cached = enemyFlashCache.get(cacheKey);
  if (cached) return cached;

  const base = getEnemySprite(typeDef, frame);
  if (!base) return null;
  const flash = createTintedSilhouette(base, '#ffffff');
  if (!flash) return null;
  enemyFlashCache.set(cacheKey, flash);
  return flash;
}

export function getPickupSprite(kind: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = pickupSpriteCache.get(kind);
  if (cached) return cached;

  const isLargeOrb =
    kind === 'heal' ||
    kind === 'magnet' ||
    kind === 'nuke' ||
    kind === 'freeze_all' ||
    kind === 'frenzy_orb' ||
    kind === 'overdrive_orb' ||
    kind === 'shield_orb' ||
    kind === 'blood_chalice' ||
    kind === 'chrono_orb' ||
    kind === 'golden_nova';
  const size = kind === 'chest' ? 32 : isLargeOrb ? 24 : 18;
  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  const sprite = PICKUP_SPRITES[kind] || PICKUP_SPRITES.xp_blue;
  drawPixelSpriteToCanvas(ctx, sprite, size, 1);

  pickupSpriteCache.set(kind, c);
  return c;
}

export function getWeaponSprite(weaponId: WeaponId, size = 28, evolved = false): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${weaponId}_${evolved ? 'evo' : 'base'}_${size}`;
  const cached = weaponSpriteCache.get(key);
  if (cached) return cached;

  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  const sprite =
    (evolved ? EVOLVED_WEAPON_SPRITES[weaponId] : undefined) ||
    WEAPON_SPRITES[weaponId] ||
    WEAPON_SPRITES.wand;
  drawPixelSpriteToCanvas(ctx, sprite, size, 1);

  weaponSpriteCache.set(key, c);
  return c;
}

export function getProjectileSprite(id: string, size = 24): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${id}_${size}`;
  const cached = projectileSpriteCache.get(key);
  if (cached) return cached;

  const sprite = PROJECTILE_SPRITES[id];
  if (!sprite) return null;

  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  drawPixelSpriteToCanvas(ctx, sprite, size, 1);

  projectileSpriteCache.set(key, c);
  return c;
}
