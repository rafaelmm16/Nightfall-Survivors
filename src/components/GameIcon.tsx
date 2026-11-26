'use client';

import React from 'react';
import {
  CHARACTER_ICON_BODIES,
  ENEMY_ICON_BODIES,
  EVOLVED_WEAPON_ICON_BODIES,
  PASSIVE_ICON_BODIES,
  PICKUP_ICON_BODIES,
  UPGRADE_ICON_BODIES,
  WEAPON_ICON_BODIES,
} from '@/game/gameIconsData';

interface GameIconProps {
  kind: 'char' | 'weapon' | 'passive' | 'enemy' | 'upgrade' | 'pickup';
  id: string;
  color?: string;
  size?: number;
  className?: string;
  evolved?: boolean;
}

export function GameIcon({ kind, id, size = 24, className, evolved = false }: GameIconProps) {
  const bodyMap =
    kind === 'char'
      ? CHARACTER_ICON_BODIES
      : kind === 'passive'
        ? PASSIVE_ICON_BODIES
        : kind === 'enemy'
          ? ENEMY_ICON_BODIES
          : kind === 'upgrade'
            ? UPGRADE_ICON_BODIES
            : kind === 'pickup'
              ? PICKUP_ICON_BODIES
              : evolved && EVOLVED_WEAPON_ICON_BODIES[id]
                ? EVOLVED_WEAPON_ICON_BODIES
                : WEAPON_ICON_BODIES;

  const body = bodyMap[id] || WEAPON_ICON_BODIES.whip;
  if (!body) return null;

  // All SVG bodies from pixelSpriteToSvgBody are centered onto a 16x16 grid
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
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
