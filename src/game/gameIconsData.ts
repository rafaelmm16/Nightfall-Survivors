import { CHARACTER_ANIM_SPRITES, CharacterAnimFrame, CHARACTER_SPRITES } from './icons/characterSprites';
import { drawPixelSpriteToCanvas, PixelSpriteDef, pixelSpriteToSvgBody } from './icons/core';
import { ENEMY_SPRITES } from './icons/enemySprites';
import { PASSIVE_SPRITES, PICKUP_SPRITES, UPGRADE_SPRITES } from './icons/itemSprites';
import { EVOLVED_WEAPON_SPRITES, PROJECTILE_SPRITES, WEAPON_SPRITES } from './icons/weaponSprites';

export type { CharacterAnimFrame, PixelSpriteDef };
export {
  CHARACTER_ANIM_SPRITES,
  CHARACTER_SPRITES,
  drawPixelSpriteToCanvas,
  ENEMY_SPRITES,
  EVOLVED_WEAPON_SPRITES,
  PASSIVE_SPRITES,
  PICKUP_SPRITES,
  pixelSpriteToSvgBody,
  PROJECTILE_SPRITES,
  UPGRADE_SPRITES,
  WEAPON_SPRITES,
};

export const CHARACTER_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(CHARACTER_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const ENEMY_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(ENEMY_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const WEAPON_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(WEAPON_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const EVOLVED_WEAPON_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(EVOLVED_WEAPON_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const PASSIVE_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(PASSIVE_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const UPGRADE_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(UPGRADE_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);

export const PICKUP_ICON_BODIES: Record<string, string> = Object.fromEntries(
  Object.entries(PICKUP_SPRITES).map(([id, sp]) => [id, pixelSpriteToSvgBody(sp)])
);
