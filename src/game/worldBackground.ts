import { createNoise2D } from 'simplex-noise';
import { MapId } from './data';
import { drawPixelSpriteToCanvas } from './gameIconsData';
import { MAP_PROP_SPRITES } from './icons/propSprites';

const noise2D = createNoise2D(() => 0.4219);

export function tileHash(c: number, r: number, salt = 0): number {
  const x = Math.sin(c * 12.9898 + r * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

function biomeValue(c: number, r: number): number {
  // Multi-octave 2D Simplex noise for organic, connected terrain features
  const n1 = noise2D(c * 0.065, r * 0.065);
  const n2 = noise2D(c * 0.14 + 31.7, r * 0.14 - 19.3) * 0.4;
  return Math.max(0, Math.min(1, ((n1 + n2) / 1.4 + 1) * 0.5));
}

export function isRoadCol(c: number, mapId: MapId = 'graveyard'): boolean {
  const step =
    mapId === 'volcano'
      ? 13
      : mapId === 'glacier'
        ? 9
        : mapId === 'swamp'
          ? 10
          : mapId === 'cathedral'
            ? 8
            : mapId === 'abyss'
              ? 12
              : mapId === 'desert'
                ? 14
                : mapId === 'citadel'
                  ? 7
                  : mapId === 'blood_forest'
                    ? 11
                    : mapId === 'sunken_ruins'
                      ? 9
                      : 11;
  return Math.abs(c) % step === 0;
}

export function isRoadRow(r: number, mapId: MapId = 'graveyard'): boolean {
  const step =
    mapId === 'volcano'
      ? 8
      : mapId === 'glacier'
        ? 12
        : mapId === 'swamp'
          ? 10
          : mapId === 'cathedral'
            ? 8
            : mapId === 'abyss'
              ? 10
              : mapId === 'desert'
                ? 11
                : mapId === 'citadel'
                  ? 7
                  : mapId === 'blood_forest'
                    ? 10
                    : mapId === 'sunken_ruins'
                      ? 9
                      : 9;
  return Math.abs(r) % step === 0;
}

function isSanctuaryTile(c: number, r: number): boolean {
  return Math.abs(c) <= 2 && Math.abs(r) <= 2;
}

const propCanvasCache = new Map<string, HTMLCanvasElement>();
const groundTileCache = new Map<string, HTMLCanvasElement>();
const glowCanvasCache = new Map<string, HTMLCanvasElement>();

interface TileMeta {
  kind: string;
  variant: number;
  propId: string | null;
  propSize: number;
  offsetX: number;
  offsetY: number;
}

const tileMetaCache = new Map<string, TileMeta>();

function getTileMeta(mapId: MapId, c: number, r: number, roadR: boolean, roadC: boolean): TileMeta {
  const key = `${mapId}:${c},${r}`;
  const cached = tileMetaCache.get(key);
  if (cached) return cached;

  if (tileMetaCache.size > 1800) {
    tileMetaCache.clear();
  }

  const hash = tileHash(c, r, 1);
  const subHash = tileHash(c, r, 2);
  const variant = Math.floor(hash * 6);

  let kind = 'ruins';
  const sanctuary = isSanctuaryTile(c, r);
  if (sanctuary) {
    kind = 'sanctuary';
  } else if (roadR && roadC) {
    kind = 'road_cross';
  } else if (roadR) {
    kind = 'road_h';
  } else if (roadC) {
    kind = 'road_v';
  } else {
    const b = biomeValue(c, r);
    kind = b > 0.62 ? 'forest' : b < 0.36 ? 'blood' : 'ruins';
  }

  let propId: string | null = null;
  let propSize = 44;

  if (!(c === 0 && r === 0)) {
    const isSanctuaryCorner = Math.abs(c) === 2 && Math.abs(r) === 2;
    const isRoadLamp = (roadR && !roadC && Math.abs(c) % 4 === 0 && hash > 0.42) || isSanctuaryCorner;

    if (isRoadLamp) {
      propId =
        mapId === 'glacier'
          ? 'ice_crystal'
          : mapId === 'swamp'
            ? 'cauldron_mire'
            : mapId === 'cathedral'
              ? 'candelabra'
              : mapId === 'abyss'
                ? 'void_crystal'
                : mapId === 'volcano'
                  ? 'brazier'
                  : mapId === 'desert'
                    ? 'brazier'
                    : mapId === 'citadel'
                      ? 'obelisk'
                      : mapId === 'blood_forest'
                        ? 'bone_totem'
                        : mapId === 'sunken_ruins'
                          ? 'sunken_lantern'
                          : 'iron_lantern';
      propSize = 42;
    } else if (!roadR && !roadC && !sanctuary) {
      if (mapId === 'volcano') {
        if (hash > 0.945) {
          propId = 'lava_vent';
          propSize = 50;
        } else if (hash > 0.915) {
          propId = 'obelisk';
          propSize = 52;
        } else if (hash > 0.885) {
          propId = 'pillar';
          propSize = 46;
        } else if (hash < 0.055) {
          propId = 'bones';
          propSize = 38;
        }
      } else if (mapId === 'glacier') {
        if (hash > 0.945) {
          propId = 'ice_crystal';
          propSize = 50;
        } else if (hash > 0.895) {
          propId = 'pine_snow';
          propSize = 52;
        } else if (hash > 0.865) {
          propId = 'pillar';
          propSize = 46;
        } else if (hash < 0.045) {
          propId = 'obelisk';
          propSize = 48;
        }
      } else if (mapId === 'swamp') {
        if (hash > 0.95) {
          propId = 'cauldron_mire';
          propSize = 48;
        } else if (hash > 0.9) {
          propId = 'tree';
          propSize = 54;
        } else if (hash > 0.855) {
          propId = 'mushrooms';
          propSize = 42;
        } else if (hash < 0.055) {
          propId = 'bones';
          propSize = 36;
        }
      } else if (mapId === 'cathedral') {
        if (hash > 0.952) {
          propId = 'stained_arch';
          propSize = 54;
        } else if (hash > 0.915) {
          propId = 'gargoyle_statue';
          propSize = 48;
        } else if (hash > 0.88) {
          propId = 'pillar';
          propSize = 50;
        } else if (hash < 0.045) {
          propId = 'candelabra';
          propSize = 42;
        }
      } else if (mapId === 'abyss') {
        if (hash > 0.945) {
          propId = 'astral_monolith';
          propSize = 54;
        } else if (hash > 0.902) {
          propId = 'void_crystal';
          propSize = 48;
        } else if (hash > 0.87) {
          propId = 'obelisk';
          propSize = 50;
        }
      } else if (mapId === 'desert') {
        if (hash > 0.948) {
          propId = 'obelisk';
          propSize = 52;
        } else if (hash > 0.908) {
          propId = 'pillar';
          propSize = 48;
        } else if (hash > 0.88) {
          propId = 'brazier';
          propSize = 42;
        } else if (hash < 0.058) {
          propId = 'bones';
          propSize = 38;
        }
      } else if (mapId === 'citadel') {
        if (hash > 0.945) {
          propId = 'obelisk';
          propSize = 52;
        } else if (hash > 0.908) {
          propId = 'gargoyle_statue';
          propSize = 48;
        } else if (hash > 0.875) {
          propId = 'pillar';
          propSize = 48;
        } else if (hash < 0.045) {
          propId = 'iron_lantern';
          propSize = 42;
        }
      } else if (mapId === 'blood_forest') {
        if (hash > 0.912) {
          propId = 'blood_tree';
          propSize = 56;
        } else if (hash > 0.875) {
          propId = 'bone_totem';
          propSize = 48;
        } else if (hash > 0.852) {
          propId = 'tombstone';
          propSize = 42;
        } else if (hash < 0.03) {
          propId = 'mushrooms';
          propSize = 36;
        } else if (hash < 0.062) {
          propId = 'bones';
          propSize = 38;
        }
      } else if (mapId === 'sunken_ruins') {
        if (hash > 0.915) {
          propId = 'coral_pillar';
          propSize = 52;
        } else if (hash > 0.88) {
          propId = 'sunken_lantern';
          propSize = 46;
        } else if (hash > 0.855) {
          propId = 'pillar';
          propSize = 46;
        } else if (hash < 0.042) {
          propId = 'mushrooms';
          propSize = 38;
        }
      } else {
        if (hash > 0.968) {
          propId = 'gargoyle_statue';
          propSize = 46;
        } else if (hash > 0.942) {
          propId = 'obelisk';
          propSize = 52;
        } else if (hash > 0.918) {
          propId = 'pillar';
          propSize = 48;
        } else if (hash > 0.885) {
          propId = 'tombstone';
          propSize = 42;
        } else if (hash > 0.855) {
          propId = 'tree';
          propSize = 52;
        } else if (hash < 0.032) {
          propId = 'mushrooms';
          propSize = 36;
        } else if (hash < 0.068) {
          propId = 'bones';
          propSize = 36;
        }
      }
    }
  }

  const meta: TileMeta = {
    kind,
    variant,
    propId,
    propSize,
    offsetX: 48 + (subHash - 0.5) * 22,
    offsetY: 48 + (hash - 0.5) * 18,
  };
  tileMetaCache.set(key, meta);
  return meta;
}

type GlowKind = 'fire' | 'frost' | 'mire' | 'candle' | 'crimson' | 'void' | 'aqua';

function getGlowCanvas(kind: GlowKind): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = glowCanvasCache.get(kind);
  if (cached) return cached;

  const r =
    kind === 'fire' || kind === 'crimson'
      ? 66
      : kind === 'void' || kind === 'aqua'
        ? 60
        : kind === 'frost'
          ? 54
          : 48;
  const size = r * 2;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return null;

  const grad = gctx.createRadialGradient(r, r, 2, r, r, r);
  if (kind === 'fire') {
    grad.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
    grad.addColorStop(0.5, 'rgba(234, 88, 12, 0.13)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else if (kind === 'candle') {
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.32)');
    grad.addColorStop(0.45, 'rgba(217, 119, 6, 0.12)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else if (kind === 'crimson') {
    grad.addColorStop(0, 'rgba(244, 63, 94, 0.3)');
    grad.addColorStop(0.5, 'rgba(159, 18, 57, 0.12)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else if (kind === 'void') {
    grad.addColorStop(0, 'rgba(192, 132, 252, 0.32)');
    grad.addColorStop(0.52, 'rgba(107, 33, 168, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else if (kind === 'aqua') {
    grad.addColorStop(0, 'rgba(45, 212, 191, 0.32)');
    grad.addColorStop(0.52, 'rgba(13, 148, 136, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else if (kind === 'frost') {
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.27)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    grad.addColorStop(0, 'rgba(132, 204, 22, 0.26)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  glowCanvasCache.set(kind, c);
  return c;
}

function getPropCanvas(id: string, size = 44): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${id}_${size}`;
  const cached = propCanvasCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const def = MAP_PROP_SPRITES[id];
  if (ctx && def) {
    drawPixelSpriteToCanvas(ctx, def, size, 2);
  }
  propCanvasCache.set(key, c);
  return c;
}

function getGroundTileCanvas(
  mapId: MapId,
  kind: string,
  variant: number
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${mapId}_${kind}_${variant}`;
  const cached = groundTileCache.get(key);
  if (cached) return cached;

  const size = 96;
  const grid = 24;
  const px = size / grid;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;

  let base = '#181526';
  let alt1 = '#1e1b2e';
  let alt2 = '#14111f';
  let detail = '#2a2440';
  let curbColor = '#475569';
  let borderAccent = 'rgba(217, 170, 99, 0.28)';

  if (mapId === 'volcano') {
    curbColor = '#ea580c';
    borderAccent = 'rgba(249, 115, 22, 0.38)';
    if (kind === 'sanctuary') {
      base = '#291314';
      alt1 = '#38191b';
      alt2 = '#1c0c0d';
      detail = '#f97316';
    } else if (kind.startsWith('road')) {
      base = '#261c1f';
      alt1 = '#33252a';
      alt2 = '#1a1215';
      detail = '#ea580c';
    } else if (kind === 'forest') {
      base = '#211717';
      alt1 = '#2b1e1e';
      alt2 = '#171010';
      detail = '#78350f';
    } else if (kind === 'blood') {
      base = '#2e110d';
      alt1 = '#421710';
      alt2 = '#1f0a07';
      detail = '#fb923c';
    } else {
      base = '#1b0e10';
      alt1 = '#261417';
      alt2 = '#12080a';
      detail = '#c2410c';
    }
  } else if (mapId === 'glacier') {
    curbColor = '#38bdf8';
    borderAccent = 'rgba(56, 189, 248, 0.38)';
    if (kind === 'sanctuary') {
      base = '#132a42';
      alt1 = '#1a3857';
      alt2 = '#0d1e30';
      detail = '#7dd3fc';
    } else if (kind.startsWith('road')) {
      base = '#22384f';
      alt1 = '#2c4763';
      alt2 = '#182838';
      detail = '#bae6fd';
    } else if (kind === 'forest') {
      base = '#172e47';
      alt1 = '#213f61';
      alt2 = '#112236';
      detail = '#e0f2fe';
    } else if (kind === 'blood') {
      base = '#0c2740';
      alt1 = '#123657';
      alt2 = '#081b2e';
      detail = '#38bdf8';
    } else {
      base = '#0e1e33';
      alt1 = '#152b47';
      alt2 = '#091524';
      detail = '#0284c7';
    }
  } else if (mapId === 'swamp') {
    curbColor = '#15803d';
    borderAccent = 'rgba(74, 222, 128, 0.34)';
    if (kind === 'sanctuary') {
      base = '#14291e';
      alt1 = '#1b3829';
      alt2 = '#0e1c14';
      detail = '#4ade80';
    } else if (kind.startsWith('road')) {
      base = '#332215';
      alt1 = '#422c1b';
      alt2 = '#21160d';
      detail = '#65a30d';
    } else if (kind === 'forest') {
      base = '#112617';
      alt1 = '#183620';
      alt2 = '#0b1a0f';
      detail = '#22c55e';
    } else if (kind === 'blood') {
      base = '#0b2919';
      alt1 = '#123d26';
      alt2 = '#071c11';
      detail = '#84cc16';
    } else {
      base = '#0d1c14';
      alt1 = '#13291d';
      alt2 = '#08120d';
      detail = '#166534';
    }
  } else if (mapId === 'cathedral') {
    curbColor = '#d6ab52';
    borderAccent = 'rgba(214, 171, 82, 0.4)';
    if (kind === 'sanctuary') {
      base = '#26141d';
      alt1 = '#361b29';
      alt2 = '#1a0c13';
      detail = '#d6ab52';
    } else if (kind.startsWith('road')) {
      base = '#261d24';
      alt1 = '#332730';
      alt2 = '#191318';
      detail = '#9f1239';
    } else if (kind === 'forest') {
      base = '#1f151c';
      alt1 = '#291c25';
      alt2 = '#150e13';
      detail = '#be123c';
    } else if (kind === 'blood') {
      base = '#2b1019';
      alt1 = '#3d1623';
      alt2 = '#1c0910';
      detail = '#f43f5e';
    } else {
      base = '#1a1419';
      alt1 = '#241c23';
      alt2 = '#120e12';
      detail = '#4c3a44';
    }
  } else if (mapId === 'abyss') {
    curbColor = '#a855f7';
    borderAccent = 'rgba(192, 132, 252, 0.4)';
    if (kind === 'sanctuary') {
      base = '#191030';
      alt1 = '#241745';
      alt2 = '#100a21';
      detail = '#c084fc';
    } else if (kind.startsWith('road')) {
      base = '#1c1530';
      alt1 = '#291f45';
      alt2 = '#120d21';
      detail = '#67e8f9';
    } else if (kind === 'forest') {
      base = '#110c24';
      alt1 = '#191236';
      alt2 = '#0a0717';
      detail = '#8b5cf6';
    } else if (kind === 'blood') {
      base = '#1c0c2b';
      alt1 = '#2a1240';
      alt2 = '#12071c';
      detail = '#e879f9';
    } else {
      base = '#0c091a';
      alt1 = '#140f29';
      alt2 = '#070510';
      detail = '#4c1d95';
    }
  } else if (mapId === 'desert') {
    curbColor = '#d97706';
    borderAccent = 'rgba(251, 191, 36, 0.38)';
    if (kind === 'sanctuary') {
      base = '#3a2714';
      alt1 = '#4a3319';
      alt2 = '#291a0c';
      detail = '#fbbf24';
    } else if (kind.startsWith('road')) {
      base = '#47321b';
      alt1 = '#593f22';
      alt2 = '#332211';
      detail = '#f59e0b';
    } else if (kind === 'forest') {
      base = '#2e1f10';
      alt1 = '#3b2814';
      alt2 = '#211509';
      detail = '#b45309';
    } else if (kind === 'blood') {
      base = '#361b12';
      alt1 = '#472417';
      alt2 = '#26110b';
      detail = '#f97316';
    } else {
      base = '#26190d';
      alt1 = '#332212';
      alt2 = '#1c1208';
      detail = '#92400e';
    }
  } else if (mapId === 'citadel') {
    curbColor = '#0284c7';
    borderAccent = 'rgba(56, 189, 248, 0.42)';
    if (kind === 'sanctuary') {
      base = '#132036';
      alt1 = '#1c2f4f';
      alt2 = '#0c1526';
      detail = '#fde047';
    } else if (kind.startsWith('road')) {
      base = '#19263b';
      alt1 = '#233552';
      alt2 = '#101929';
      detail = '#38bdf8';
    } else if (kind === 'forest') {
      base = '#101b2e';
      alt1 = '#172742';
      alt2 = '#0a1221';
      detail = '#0ea5e9';
    } else if (kind === 'blood') {
      base = '#181833';
      alt1 = '#24234a';
      alt2 = '#0f0f24';
      detail = '#818cf8';
    } else {
      base = '#0c1524';
      alt1 = '#121f36';
      alt2 = '#070d17';
      detail = '#1e3a5f';
    }
  } else if (mapId === 'blood_forest') {
    curbColor = '#be123c';
    borderAccent = 'rgba(225, 29, 72, 0.4)';
    if (kind === 'sanctuary') {
      base = '#290c14';
      alt1 = '#3a111d';
      alt2 = '#1a070c';
      detail = '#fb7185';
    } else if (kind.startsWith('road')) {
      base = '#2b171d';
      alt1 = '#381f26';
      alt2 = '#1c0e12';
      detail = '#e11d48';
    } else if (kind === 'forest') {
      base = '#1d0a11';
      alt1 = '#2b0f19';
      alt2 = '#12060a';
      detail = '#be123c';
    } else if (kind === 'blood') {
      base = '#2e0a14';
      alt1 = '#420f1d';
      alt2 = '#1d060c';
      detail = '#f43f5e';
    } else {
      base = '#190910';
      alt1 = '#240d17';
      alt2 = '#10050a';
      detail = '#9f1239';
    }
  } else if (mapId === 'sunken_ruins') {
    curbColor = '#0d9488';
    borderAccent = 'rgba(45, 212, 191, 0.42)';
    if (kind === 'sanctuary') {
      base = '#0d2b30';
      alt1 = '#133d45';
      alt2 = '#081c20';
      detail = '#5eead4';
    } else if (kind.startsWith('road')) {
      base = '#122d33';
      alt1 = '#1a3d45';
      alt2 = '#0b1e22';
      detail = '#14b8a6';
    } else if (kind === 'forest') {
      base = '#0a2429';
      alt1 = '#10343b';
      alt2 = '#06181c';
      detail = '#2dd4bf';
    } else if (kind === 'blood') {
      base = '#08212e';
      alt1 = '#0e3142';
      alt2 = '#05161f';
      detail = '#38bdf8';
    } else {
      base = '#081b21';
      alt1 = '#0e2830';
      alt2 = '#051217';
      detail = '#0f766e';
    }
  } else {
    if (kind === 'sanctuary') {
      base = '#231d36';
      alt1 = '#2c2545';
      alt2 = '#1b162b';
      detail = '#d9aa63';
    } else if (kind.startsWith('road')) {
      base = '#2b2838';
      alt1 = '#363247';
      alt2 = '#211e2b';
      detail = '#47425c';
    } else if (kind === 'forest') {
      base = '#131d24';
      alt1 = '#17252e';
      alt2 = '#0f171d';
      detail = '#1e3a2f';
    } else if (kind === 'blood') {
      base = '#211321';
      alt1 = '#2b182b';
      alt2 = '#180d18';
      detail = '#4a1d34';
    }
  }

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const h = tileHash(gx + variant * 31, gy + variant * 17, 3);
      if (kind.startsWith('road')) {
        if (mapId === 'swamp') {
          const isPlankGap = gy % 3 === 0 || gx % 12 === 0;
          if (isPlankGap) {
            ctx.fillStyle = alt2;
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (h > 0.65) {
            ctx.fillStyle = alt1;
            ctx.fillRect(gx * px, gy * px, px, px);
          }
        } else if (mapId === 'cathedral') {
          // Gothic stone with plush crimson velvet carpet runner + antique brass trim
          const inCarpetH = kind === 'road_h' && gy >= 6 && gy <= 17;
          const inCarpetV = kind === 'road_v' && gx >= 6 && gx <= 17;
          const inCarpetCross = kind === 'road_cross' && (gx >= 6 && gx <= 17 || gy >= 6 && gy <= 17);
          const isTrimH = kind === 'road_h' && (gy === 6 || gy === 17);
          const isTrimV = kind === 'road_v' && (gx === 6 || gx === 17);
          const isTrimCross =
            kind === 'road_cross' &&
            (((gx === 6 || gx === 17) && (gy <= 6 || gy >= 17)) ||
              ((gy === 6 || gy === 17) && (gx <= 6 || gx >= 17)));
          if (isTrimH || isTrimV || isTrimCross) {
            ctx.fillStyle = '#c59b49';
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (inCarpetH || inCarpetV || inCarpetCross) {
            ctx.fillStyle = (gx + gy) % 4 === 0 ? '#881337' : '#6c102d';
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if ((gx % 6 === 0) || (gy % 6 === 0)) {
            ctx.fillStyle = alt2;
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (h > 0.72) {
            ctx.fillStyle = alt1;
            ctx.fillRect(gx * px, gy * px, px, px);
          }
        } else if (mapId === 'abyss') {
          // Runic astral causeway with cyan-violet glowing seams
          const isSlabEdge = gx % 8 === 0 || gy % 8 === 0;
          const isCenterRune =
            (kind === 'road_h' && (gy === 11 || gy === 12) && gx % 4 === 0) ||
            (kind === 'road_v' && (gx === 11 || gx === 12) && gy % 4 === 0) ||
            (kind === 'road_cross' && gx >= 10 && gx <= 13 && gy >= 10 && gy <= 13);
          if (isCenterRune) {
            ctx.fillStyle = '#a855f7';
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (isSlabEdge) {
            ctx.fillStyle = alt2;
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (h > 0.7) {
            ctx.fillStyle = alt1;
            ctx.fillRect(gx * px, gy * px, px, px);
          }
        } else {
          const brickRow = Math.floor(gy / 4);
          const offset = (brickRow % 2) * 3;
          const isMortar = gy % 4 === 0 || (gx + offset) % 6 === 0;
          if (isMortar) {
            ctx.fillStyle = alt2;
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (h > 0.65) {
            ctx.fillStyle = alt1;
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (h < 0.14) {
            ctx.fillStyle = detail;
            ctx.fillRect(gx * px, gy * px, px, px);
          }
        }
      } else if (kind === 'sanctuary') {
        const isBorder = gx === 0 || gy === 0 || gx === grid - 1 || gy === grid - 1;
        if (isBorder) {
          ctx.fillStyle = borderAccent;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if ((gx + gy) % 6 === 0 && h > 0.4) {
          ctx.fillStyle = alt1;
          ctx.fillRect(gx * px, gy * px, px, px);
        }
      } else if (mapId === 'cathedral') {
        // Checkered gothic marble tiles
        const checker = (Math.floor(gx / 6) + Math.floor(gy / 6)) % 2 === 0;
        const seam = gx % 6 === 0 || gy % 6 === 0;
        if (seam) {
          ctx.fillStyle = alt2;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (checker && h > 0.25) {
          ctx.fillStyle = alt1;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h > 0.94) {
          ctx.fillStyle = detail;
          ctx.fillRect(gx * px, gy * px, px, px);
        }
      } else if (mapId === 'abyss') {
        // Obsidian void slate with pinpoint starlight specks
        if (h > 0.978) {
          ctx.fillStyle = h > 0.99 ? '#e9d5ff' : '#67e8f9';
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h > 0.78) {
          ctx.fillStyle = alt1;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h < 0.16) {
          ctx.fillStyle = alt2;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h > 0.49 && h < 0.51) {
          ctx.fillStyle = detail;
          ctx.fillRect(gx * px, gy * px, px * 2, px);
        }
      } else if (mapId === 'sunken_ruins') {
        // Flooded temple flagstones with subtle bioluminescent reef specks
        const seam = gx % 8 === 0 || gy % 8 === 0;
        if (h > 0.982) {
          ctx.fillStyle = '#5eead4';
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (seam) {
          ctx.fillStyle = alt2;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h > 0.76) {
          ctx.fillStyle = alt1;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h > 0.49 && h < 0.515) {
          ctx.fillStyle = detail;
          ctx.fillRect(gx * px, gy * px, px * 2, px);
        }
      } else {
        if (h > 0.78) {
          ctx.fillStyle = alt1;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h < 0.16) {
          ctx.fillStyle = alt2;
          ctx.fillRect(gx * px, gy * px, px, px);
        } else if (h > 0.48 && h < 0.52) {
          ctx.fillStyle = detail;
          ctx.fillRect(gx * px, gy * px, px * 2, px);
        }
      }
    }
  }

  if (kind === 'road_h') {
    ctx.fillStyle = curbColor;
    ctx.fillRect(0, 0, size, px);
    ctx.fillRect(0, size - px, size, px);
  } else if (kind === 'road_v') {
    ctx.fillStyle = curbColor;
    ctx.fillRect(0, 0, px, size);
    ctx.fillRect(size - px, 0, px, size);
  }

  if (!kind.startsWith('road') && kind !== 'sanctuary') {
    const tuftX = Math.floor(tileHash(variant, 1, 9) * 16 + 3) * px;
    const tuftY = Math.floor(tileHash(variant, 2, 9) * 16 + 3) * px;
    ctx.fillStyle =
      mapId === 'volcano'
        ? '#fb923c66'
        : mapId === 'glacier'
          ? '#e0f2fe66'
          : mapId === 'swamp'
            ? '#84cc1666'
            : mapId === 'cathedral'
              ? '#f43f5e44'
              : mapId === 'abyss'
                ? '#c084fc55'
                : mapId === 'desert'
                  ? '#fbbf2455'
                  : mapId === 'citadel'
                    ? '#38bdf855'
                    : mapId === 'blood_forest'
                      ? '#fb718566'
                      : mapId === 'sunken_ruins'
                        ? '#2dd4bf66'
                        : kind === 'forest'
                          ? '#22c55e44'
                          : kind === 'blood'
                            ? '#f43f5e38'
                            : '#64748b44';
    ctx.fillRect(tuftX, tuftY, px * 2, px * 2);
    ctx.fillRect(tuftX + px * 2, tuftY + px, px, px);
  }

  groundTileCache.set(key, c);
  return c;
}

function drawSanctuaryMedallion(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  time: number,
  mapId: MapId
): void {
  const accent =
    mapId === 'volcano'
      ? '#f97316'
      : mapId === 'glacier'
        ? '#38bdf8'
        : mapId === 'swamp'
          ? '#4ade80'
          : mapId === 'cathedral'
            ? '#e11d48'
            : mapId === 'abyss'
              ? '#c084fc'
              : mapId === 'desert'
                ? '#f59e0b'
                : mapId === 'citadel'
                  ? '#38bdf8'
                  : mapId === 'blood_forest'
                    ? '#e11d48'
                    : mapId === 'sunken_ruins'
                      ? '#14b8a6'
                      : '#cfa34e';
  const secondary =
    mapId === 'cathedral'
      ? '#d6ab52'
      : mapId === 'abyss'
        ? '#67e8f9'
        : mapId === 'desert'
          ? '#fef08a'
          : mapId === 'citadel'
            ? '#fde047'
            : mapId === 'blood_forest'
              ? '#fda4af'
              : mapId === 'sunken_ruins'
                ? '#99f6e4'
                : accent;

  ctx.save();
  ctx.translate(sx, sy);

  // Outer engraved sanctuary ring
  const pulse = 0.24 + Math.sin(time * 1.8) * 0.06;
  ctx.strokeStyle = accent;
  ctx.globalAlpha = pulse;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 126, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = secondary;
  ctx.globalAlpha = pulse * 0.72;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Cardinal runes & rotating geometry per biome
  ctx.save();
  ctx.rotate(mapId === 'abyss' ? time * 0.14 : mapId === 'glacier' ? -time * 0.06 : 0);
  const spokes = mapId === 'cathedral' ? 12 : mapId === 'glacier' ? 6 : 8;
  for (let i = 0; i < spokes; i++) {
    const a = (Math.PI * 2 * i) / spokes;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 56, Math.sin(a) * 56);
    ctx.lineTo(Math.cos(a) * 122, Math.sin(a) * 122);
    ctx.stroke();
  }
  ctx.restore();

  // Inner emblem ring
  ctx.globalAlpha = pulse * 0.9;
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();

  // Central diamond / rose crest
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const rad = i % 2 === 0 ? 34 : 15;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  camY: number,
  time = 0,
  mapId: MapId = 'graveyard',
  reducedParticles = false
): void {
  const tile = 96;
  const startCol = Math.floor(camX / tile) - 1;
  const endCol = startCol + Math.ceil(width / tile) + 2;
  const startRow = Math.floor(camY / tile) - 1;
  const endRow = startRow + Math.ceil(height / tile) + 2;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Pass 1: Ground tiles (cached biome/road metadata avoids per-frame simplex-noise)
  for (let r = startRow; r <= endRow; r++) {
    const roadR = isRoadRow(r, mapId);
    const sy = Math.round(r * tile - camY);
    for (let c = startCol; c <= endCol; c++) {
      const roadC = isRoadCol(c, mapId);
      const sx = Math.round(c * tile - camX);
      const meta = getTileMeta(mapId, c, r, roadR, roadC);
      const tileCanvas = getGroundTileCanvas(mapId, meta.kind, meta.variant);
      if (tileCanvas) {
        ctx.drawImage(tileCanvas, sx, sy);
      }
    }
  }

  // Pass 1.5: Starting Sanctuary Engraved Floor Medallion at world (0, 0)
  const originX = 48 - camX;
  const originY = 48 - camY;
  if (originX >= -180 && originX <= width + 180 && originY >= -180 && originY <= height + 180) {
    drawSanctuaryMedallion(ctx, originX, originY, time, mapId);
  }

  // Pass 2: Environmental Props, Torchlight & Landmarks per Biome
  for (let r = startRow; r <= endRow; r++) {
    const roadR = isRoadRow(r, mapId);
    const sy = Math.round(r * tile - camY);
    for (let c = startCol; c <= endCol; c++) {
      const roadC = isRoadCol(c, mapId);
      const meta = getTileMeta(mapId, c, r, roadR, roadC);
      const propId = meta.propId;
      if (!propId) continue;

      const sx = Math.round(c * tile - camX);
      const cx = Math.round(sx + meta.offsetX);
      const cy = Math.round(sy + meta.offsetY);
      const propSize = meta.propSize;

      if (propId) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + propSize * 0.34, propSize * 0.34, propSize * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        if (propId === 'brazier' || propId === 'lava_vent') {
          const glow = getGlowCanvas('fire');
          if (glow) {
            const flicker = Math.sin(time * 9 + c * 3.1 + r * 5.7) * 5;
            const drawSz = glow.width + flicker;
            ctx.drawImage(glow, cx - drawSz / 2, cy - 4 - drawSz / 2, drawSz, drawSz);
          }
        } else if (propId === 'iron_lantern' || propId === 'candelabra') {
          const glow = getGlowCanvas('candle');
          if (glow) {
            const flicker = Math.sin(time * 7.5 + c * 2.3 + r * 4.1) * 4;
            const drawSz = glow.width + flicker;
            ctx.drawImage(glow, cx - drawSz / 2, cy - 6 - drawSz / 2, drawSz, drawSz);
          }
        } else if (propId === 'stained_arch' || propId === 'bone_totem') {
          const glow = getGlowCanvas('crimson');
          if (glow) {
            const flicker = propId === 'bone_totem' ? Math.sin(time * 6.5 + c * 2.7 + r * 3.9) * 4 : 0;
            const drawSz = glow.width + flicker;
            ctx.drawImage(glow, cx - drawSz / 2, cy - drawSz / 2, drawSz, drawSz);
          }
        } else if (propId === 'sunken_lantern' || propId === 'coral_pillar') {
          const glow = getGlowCanvas('aqua');
          if (glow) {
            const pulse = Math.sin(time * 4.2 + c * 2.4 + r * 3.1) * 4;
            const drawSz = glow.width + pulse;
            ctx.drawImage(glow, cx - drawSz / 2, cy - drawSz / 2, drawSz, drawSz);
          }
        } else if (propId === 'void_crystal' || propId === 'astral_monolith') {
          const glow = getGlowCanvas('void');
          if (glow) {
            const pulse = Math.sin(time * 3.8 + c * 2.1 + r * 3.3) * 5;
            const drawSz = glow.width + pulse;
            ctx.drawImage(glow, cx - drawSz / 2, cy - drawSz / 2, drawSz, drawSz);
          }
        } else if (propId === 'obelisk' || propId === 'ice_crystal') {
          const glow = getGlowCanvas('frost');
          if (glow) {
            ctx.drawImage(glow, cx - glow.width / 2, cy - glow.height / 2);
          }
        } else if (propId === 'cauldron_mire' || propId === 'mushrooms') {
          const glow = getGlowCanvas('mire');
          if (glow) {
            ctx.drawImage(glow, cx - glow.width / 2, cy - glow.height / 2);
          }
        }

        const sp = getPropCanvas(propId, propSize);
        if (sp) {
          const floatOffset =
            propId === 'void_crystal' || propId === 'astral_monolith'
              ? Math.sin(time * 2.6 + c + r) * 2.2
              : 0;
          ctx.drawImage(sp, Math.round(cx - sp.width / 2), Math.round(cy - sp.height / 2 + floatOffset));
        }
      }
    }
  }

  // Pass 3: Layered Biome Atmosphere (Fog Bands / Stained-Glass Shafts / Weather Motes)
  const posMod = (v: number, m: number) => ((v % m) + m) % m;

  // 3A) Soft environmental light shafts or low-lying fog ribbons
  if (!reducedParticles) {
    if (mapId === 'cathedral' || mapId === 'sunken_ruins') {
      // Diagonal stained-glass ruby/gold sunbeam shafts or submerged aqua caustic shafts
      ctx.save();
      for (let s = 0; s < 3; s++) {
        const beamX = posMod(s * (width * 0.38) - camX * 0.14 + 120, width + 320) - 160;
        const breathe = 0.045 + Math.sin(time * 0.9 + s * 1.7) * 0.015;
        ctx.fillStyle =
          mapId === 'sunken_ruins'
            ? s % 2 === 0
              ? `rgba(20, 184, 166, ${(breathe * 1.1).toFixed(3)})`
              : `rgba(153, 246, 228, ${(breathe * 0.85).toFixed(3)})`
            : s % 2 === 0
              ? `rgba(225, 29, 72, ${breathe.toFixed(3)})`
              : `rgba(214, 171, 82, ${breathe.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(beamX, 0);
        ctx.lineTo(beamX + 110, 0);
        ctx.lineTo(beamX - 90, height);
        ctx.lineTo(beamX - 200, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (mapId === 'graveyard' || mapId === 'swamp' || mapId === 'abyss' || mapId === 'blood_forest') {
      // Slow parallax mist / cosmic nebula / crimson canopy haze bands
      const mistColor =
        mapId === 'swamp'
          ? 'rgba(74, 222, 128, 0.045)'
          : mapId === 'abyss'
            ? 'rgba(168, 85, 247, 0.055)'
            : mapId === 'blood_forest'
              ? 'rgba(225, 29, 72, 0.052)'
              : 'rgba(180, 176, 210, 0.042)';
      ctx.fillStyle = mistColor;
      for (let f = 0; f < 4; f++) {
        const fy = posMod(f * (height * 0.27) + Math.sin(time * 0.35 + f) * 26, height + 120) - 60;
        const fx = posMod(f * 310 + time * (11 + f * 3) - camX * 0.12, width + 420) - 210;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 190 + f * 24, 34 + (f % 2) * 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3B) Animated biome weather motes (Embers / 2-layer Snow / Spores / Candle Dust / Stars / Blood Petals / Sea Bubbles)
  const moteCount = reducedParticles
    ? 10
    : mapId === 'glacier' || mapId === 'abyss' || mapId === 'blood_forest' || mapId === 'sunken_ruins'
      ? 34
      : 26;
  const moteColor =
    mapId === 'volcano'
      ? '#fb923c'
      : mapId === 'glacier'
        ? '#e0f2fe'
        : mapId === 'swamp'
          ? '#a3e635'
          : mapId === 'cathedral'
            ? '#fde68a'
            : mapId === 'abyss'
              ? '#e9d5ff'
              : mapId === 'desert'
                ? '#fde68a'
                : mapId === 'citadel'
                  ? '#7dd3fc'
                  : mapId === 'blood_forest'
                    ? '#fb7185'
                    : mapId === 'sunken_ruins'
                      ? '#5eead4'
                      : '#c4b5fd';

  for (let m = 0; m < moteCount; m++) {
    const seedX = tileHash(m, 11, 7) * width;
    const seedY = tileHash(m, 23, 9) * height;
    const isNear = m % 3 === 0;
    const parallax = isNear ? 0.24 : 0.1;

    let driftX: number;
    let driftY: number;

    if (mapId === 'glacier') {
      const wind = isNear ? 34 : 18;
      const fall = isNear ? 56 : 30;
      driftX = posMod(seedX + time * wind - camX * parallax + Math.sin(time * 1.9 + m) * 14, width);
      driftY = posMod(seedY + time * fall - camY * parallax, height);
    } else if (mapId === 'volcano') {
      const rise = isNear ? 48 : 26;
      driftX = posMod(seedX + Math.sin(time * 2.4 + m) * 24 - camX * parallax, width);
      driftY = posMod(seedY - time * rise - camY * parallax, height);
    } else if (mapId === 'abyss') {
      driftX = posMod(seedX - camX * parallax + Math.sin(time * 0.7 + m) * 10, width);
      driftY = posMod(seedY - camY * parallax + Math.cos(time * 0.6 + m) * 10, height);
    } else if (mapId === 'desert') {
      const gust = isNear ? 78 : 44;
      driftX = posMod(seedX + time * gust - camX * parallax, width);
      driftY = posMod(seedY + Math.sin(time * 2.5 + m) * 12 - camY * parallax, height);
    } else if (mapId === 'citadel') {
      const drop = isNear ? 88 : 52;
      driftX = posMod(seedX + time * 18 - camX * parallax, width);
      driftY = posMod(seedY + time * drop - camY * parallax, height);
    } else if (mapId === 'blood_forest') {
      // Drifting crimson forest petals swaying downward
      const sway = Math.sin(time * 2.1 + m * 1.3) * (isNear ? 22 : 12);
      const fall = isNear ? 32 : 18;
      driftX = posMod(seedX + time * (isNear ? 16 : 9) + sway - camX * parallax, width);
      driftY = posMod(seedY + time * fall - camY * parallax, height);
    } else if (mapId === 'sunken_ruins') {
      // Rising abyssal sea bubbles & bioluminescent plankton
      const rise = isNear ? 34 : 18;
      const wobble = Math.sin(time * 2.6 + m * 1.7) * (isNear ? 12 : 7);
      driftX = posMod(seedX + wobble - camX * parallax, width);
      driftY = posMod(seedY - time * rise - camY * parallax, height);
    } else {
      driftX = posMod(seedX + Math.sin(time * 1.4 + m) * 26 - camX * parallax, width);
      driftY = posMod(seedY - time * (16 + (m % 5) * 5) - camY * parallax, height);
    }

    const alpha =
      mapId === 'abyss'
        ? 0.25 + Math.abs(Math.sin(time * 2.8 + m * 1.3)) * 0.55
        : 0.22 + Math.sin(time * 3 + m) * 0.16;
    ctx.globalAlpha = Math.max(0.08, alpha);
    ctx.fillStyle =
      mapId === 'cathedral' && m % 3 === 0
        ? '#fb7185'
        : mapId === 'abyss' && m % 4 === 0
          ? '#67e8f9'
          : mapId === 'volcano' && isNear
            ? '#fde047'
            : mapId === 'blood_forest' && m % 3 === 0
              ? '#e11d48'
              : mapId === 'sunken_ruins' && m % 3 === 0
                ? '#ccfbf1'
                : moteColor;

    const sz = isNear ? 3 : 2;
    if (mapId === 'blood_forest' && isNear) {
      // Slightly elongated falling ruby petal
      ctx.fillRect(Math.round(driftX), Math.round(driftY), 4, 2);
    } else if (mapId === 'sunken_ruins' && isNear) {
      // Hollow underwater bubble glint
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(Math.round(driftX), Math.round(driftY), 2.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillRect(Math.round(driftX), Math.round(driftY), sz, sz);
    }
    if (mapId === 'volcano' && isNear) {
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillRect(Math.round(driftX), Math.round(driftY + 3), 2, 4);
    }
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
