'use client';

import React from 'react';
import {
  CHARACTER_ICON_BODIES,
  CHARACTER_SPRITES,
  ENEMY_ICON_BODIES,
  ENEMY_SPRITES,
  PASSIVE_ICON_BODIES,
  PASSIVE_SPRITES,
  PICKUP_ICON_BODIES,
  PICKUP_SPRITES,
  UPGRADE_ICON_BODIES,
  UPGRADE_SPRITES,
  WEAPON_ICON_BODIES,
  WEAPON_SPRITES,
} from '@/game/gameIconsData';

interface GameIconProps {
  kind: 'char' | 'weapon' | 'passive' | 'enemy' | 'upgrade' | 'pickup';
  id: string;
  color?: string;
  size?: number;
  className?: string;
}

export function GameIcon({ kind, id, size = 24, className }: GameIconProps) {
  const [bodyMap, spriteMap] =
    kind === 'char'
      ? [CHARACTER_ICON_BODIES, CHARACTER_SPRITES]
      : kind === 'passive'
        ? [PASSIVE_ICON_BODIES, PASSIVE_SPRITES]
        : kind === 'enemy'
          ? [ENEMY_ICON_BODIES, ENEMY_SPRITES]
          : kind === 'upgrade'
            ? [UPGRADE_ICON_BODIES, UPGRADE_SPRITES]
            : kind === 'pickup'
              ? [PICKUP_ICON_BODIES, PICKUP_SPRITES]
              : [WEAPON_ICON_BODIES, WEAPON_SPRITES];

  const body = bodyMap[id] || WEAPON_ICON_BODIES.whip;
  const sprite = spriteMap[id] || WEAPON_SPRITES.whip;
  if (!body) return null;

  const vw = sprite?.w ?? 16;
  const vh = sprite?.h ?? 16;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${vw} ${vh}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        imageRendering: 'pixelated',
      }}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
