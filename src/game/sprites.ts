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

const enemySpriteCache = new Map<string, HTMLCanvasElement>();
const playerSpriteCache = new Map<string, HTMLCanvasElement>();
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

export function getEnemySprite(typeDef: EnemyTypeDef): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = enemySpriteCache.get(typeDef.id);
  if (cached) return cached;

  const size = typeDef.isBoss ? 88 : Math.max(38, Math.round(typeDef.radius * 2.4 + 8));
  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  const sprite = ENEMY_SPRITES[typeDef.id] || ENEMY_SPRITES.bat;
  drawPixelSpriteToCanvas(ctx, sprite, size, 2);

  enemySpriteCache.set(typeDef.id, c);
  return c;
}

export function getPickupSprite(kind: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = pickupSpriteCache.get(kind);
  if (cached) return cached;

  const size = kind === 'chest' ? 32 : kind === 'heal' || kind === 'magnet' ? 24 : 18;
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
