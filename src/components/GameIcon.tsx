'use client';

import React from 'react';
import { CHARACTER_ICON_BODIES, PASSIVE_ICON_BODIES, WEAPON_ICON_BODIES } from '@/game/gameIconsData';

interface GameIconProps {
  kind: 'char' | 'weapon' | 'passive';
  id: string;
  color?: string;
  size?: number;
  className?: string;
}

export function GameIcon({ kind, id, color = '#fef3c7', size = 24, className }: GameIconProps) {
  const map =
    kind === 'char'
      ? CHARACTER_ICON_BODIES
      : kind === 'passive'
        ? PASSIVE_ICON_BODIES
        : WEAPON_ICON_BODIES;
  const body = map[id];
  if (!body) return null;

  const coloredBody = body.replaceAll('currentColor', color);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: coloredBody }}
    />
  );
}

