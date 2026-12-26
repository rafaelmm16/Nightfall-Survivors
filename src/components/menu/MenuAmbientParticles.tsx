'use client';

import React, { useMemo } from 'react';
import type { Engine, ISourceOptions } from '@tsparticles/engine';
import { Particles, ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import { MapId } from '@/game/data';

async function initSlimEngine(engine: Engine): Promise<void> {
  await loadSlim(engine);
}

const BIOME_PARTICLE_THEMES: Record<
  MapId,
  { colors: string[]; direction: 'top' | 'bottom' | 'top-right' | 'none'; speed: number; count: number }
> = {
  graveyard: { colors: ['#cfa34e', '#a78bfa', '#e6c987'], direction: 'top', speed: 0.45, count: 34 },
  volcano: { colors: ['#f97316', '#ef4444', '#fde047'], direction: 'top', speed: 0.85, count: 44 },
  glacier: { colors: ['#bae6fd', '#e0f2fe', '#7dd3fc'], direction: 'bottom', speed: 0.65, count: 42 },
  swamp: { colors: ['#4ade80', '#a3e635', '#86efac'], direction: 'top', speed: 0.35, count: 32 },
  cathedral: { colors: ['#e11d48', '#cfa34e', '#fda4af'], direction: 'top', speed: 0.5, count: 36 },
  abyss: { colors: ['#a855f7', '#67e8f9', '#e879f9'], direction: 'none', speed: 0.4, count: 40 },
  desert: { colors: ['#fbbf24', '#f59e0b', '#fef08a'], direction: 'top-right', speed: 0.75, count: 38 },
  citadel: { colors: ['#38bdf8', '#fde047', '#93c5fd'], direction: 'top', speed: 0.9, count: 40 },
  blood_forest: { colors: ['#e11d48', '#fb7185', '#fda4af'], direction: 'bottom', speed: 0.55, count: 40 },
  sunken_ruins: { colors: ['#14b8a6', '#5eead4', '#99f6e4'], direction: 'top', speed: 0.48, count: 42 },
};

interface MenuAmbientParticlesProps {
  mapId: MapId;
  reducedParticles?: boolean;
}

export function MenuAmbientParticles({ mapId, reducedParticles = false }: MenuAmbientParticlesProps) {
  const options = useMemo<ISourceOptions>(() => {
    const theme = BIOME_PARTICLE_THEMES[mapId] ?? BIOME_PARTICLE_THEMES.graveyard;
    return {
      fullScreen: { enable: false },
      fpsLimit: 45,
      detectRetina: true,
      background: { color: { value: 'transparent' } },
      particles: {
        number: { value: theme.count, density: { enable: true } },
        color: { value: theme.colors },
        shape: { type: 'circle' },
        opacity: {
          value: { min: 0.08, max: 0.48 },
          animation: { enable: true, speed: 0.6, sync: false },
        },
        size: {
          value: { min: 1, max: 3 },
          animation: { enable: true, speed: 1.4, sync: false },
        },
        move: {
          enable: true,
          speed: { min: theme.speed * 0.4, max: theme.speed },
          direction: theme.direction,
          random: true,
          straight: false,
          outModes: { default: 'out' },
        },
      },
      interactivity: {
        events: {
          onHover: { enable: false },
          onClick: { enable: false },
        },
      },
    };
  }, [mapId]);

  if (reducedParticles) return null;

  return (
    <ParticlesProvider init={initSlimEngine}>
      <Particles
        id={`mm-ambient-particles-${mapId}`}
        className="mm-ambient-particles"
        options={options}
      />
    </ParticlesProvider>
  );
}
