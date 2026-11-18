import { MapId } from './data';
import { drawPixelSpriteToCanvas, PixelSpriteDef } from './gameIconsData';

export function tileHash(c: number, r: number, salt = 0): number {
  const x = Math.sin(c * 12.9898 + r * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

function biomeValue(c: number, r: number): number {
  const nx = Math.sin(c * 0.085 + r * 0.045) * 0.5 + Math.cos(c * 0.04 - r * 0.09) * 0.5;
  return (nx + 1) * 0.5; // 0..1
}

export function isRoadCol(c: number, mapId: MapId = 'graveyard'): boolean {
  const step = mapId === 'volcano' ? 13 : mapId === 'glacier' ? 9 : mapId === 'swamp' ? 10 : 11;
  return Math.abs(c) % step === 0;
}

export function isRoadRow(r: number, mapId: MapId = 'graveyard'): boolean {
  const step = mapId === 'volcano' ? 8 : mapId === 'glacier' ? 12 : mapId === 'swamp' ? 10 : 9;
  return Math.abs(r) % step === 0;
}

function isSanctuaryTile(c: number, r: number): boolean {
  return Math.abs(c) <= 2 && Math.abs(r) <= 2;
}

// 16x16 Pixel Art World Props
const MAP_PROP_SPRITES: Record<string, PixelSpriteDef> = {
  pillar: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      S: '#94a3b8',
      s: '#64748b',
      d: '#475569',
      M: '#22c55e',
      m: '#15803d',
    },
    rows: [
      '....########....',
      '...#SSSSSSSS#...',
      '...#sddddddS#...',
      '....#SSssSS#....',
      '....#SMMssS#....',
      '....#SmMssd#....',
      '....#SSsssd#....',
      '....#sSsssd#....',
      '....#sSSssd#....',
      '....#ssMMsd#....',
      '....#ssmMsd#....',
      '...#SSSSSSSS#...',
      '..#SSssssssSS#..',
      '..#dddddddddd#..',
      '..############..',
      '................',
    ],
  },
  tombstone: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      G: '#94a3b8',
      g: '#64748b',
      d: '#334155',
      W: '#cbd5e1',
      M: '#4ade80',
    },
    rows: [
      '.....######.....',
      '....#GGGGGG#....',
      '...#GGWWWWGG#...',
      '...#GGGGGGGG#...',
      '..#GGGg##gGGG#..',
      '..#GG######GG#..',
      '..#GGGg##gGGG#..',
      '..#GGGg##gGGG#..',
      '..#gggg##gggg#..',
      '..#ggddddddgg#..',
      '..#gddddddddg#..',
      '.##MMddddddMM##.',
      '.#MMMddddddMMM#.',
      '.##############.',
      '................',
      '................',
    ],
  },
  brazier: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      Y: '#fef08a',
      O: '#f97316',
      R: '#dc2626',
      M: '#64748b',
      d: '#334155',
      G: '#fbbf24',
    },
    rows: [
      '.......##.......',
      '......#YY#......',
      '.....#OYYO#.....',
      '....#ROYYOR#....',
      '....#RYYYYR#....',
      '..############..',
      '.#GGGGGGGGGGGG#.',
      '.#dMMMMMMMMMMd#.',
      '..##dMMMMMMd##..',
      '....#dMMMMd#....',
      '....#ddMMdd#....',
      '...#MMMMMMMM#...',
      '..#dddddddddd#..',
      '..############..',
      '................',
      '................',
    ],
  },
  tree: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      B: '#78350f',
      b: '#451a03',
      R: '#e11d48',
      E: '#fbbf24',
    },
    rows: [
      '.##..........##.',
      '#BB#...##...#BB#',
      '.#BB#.#BB#.#BB#.',
      '..#BB##BB##BB#..',
      '...##BBBBBB##...',
      '....#BbBBbB#....',
      '...#BB#EE#BB#...',
      '....#B####B#....',
      '....#BbbbbB#....',
      '....#BBbbBB#....',
      '...#BBBbbBBB#...',
      '..#BBb#bb#bBB#..',
      '.#bb#..##..#bb#.',
      '.###........###.',
      '................',
      '................',
    ],
  },
  obelisk: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      P: '#3b0764',
      p: '#581c87',
      C: '#38bdf8',
      W: '#e0f2fe',
      d: '#1e1b4b',
    },
    rows: [
      '.......##.......',
      '......#pp#......',
      '.....#pCWp#.....',
      '....#ppCCpp#....',
      '....#pPWWPp#....',
      '....#pPCCPp#....',
      '....#ppWWpp#....',
      '....#pPCCPp#....',
      '....#dPPPPd#....',
      '...#ddPPPPdd#...',
      '..#dddPPPPddd#..',
      '..############..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  mushrooms: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      C: '#38bdf8',
      W: '#e0f2fe',
      P: '#c084fc',
      S: '#cbd5e1',
    },
    rows: [
      '................',
      '................',
      '.....######.....',
      '...##CCCCCC##...',
      '..#CCWWCCCCWC#..',
      '..#CCCCCCCCCC#..',
      '..############..',
      '.....#SSSS#.##..',
      '..##.#SSSS#PWP#.',
      '.#CW#.#SS##PPP#.',
      '.####.#SS#.###..',
      '..##..####..#S#.',
      '............###.',
      '................',
      '................',
      '................',
    ],
  },
  bones: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      W: '#f1f5f9',
      G: '#94a3b8',
    },
    rows: [
      '................',
      '................',
      '................',
      '....######......',
      '...#WWWWWW#.....',
      '...#W#WW#W#.##..',
      '...#WWWWWW#GWW#.',
      '....#G##G##WW#..',
      '..###WWWWWW##...',
      '.#WWWGGGGWWW#...',
      '..###....###....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  lava_vent: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      R: '#291518',
      r: '#451a23',
      O: '#f97316',
      Y: '#fde047',
      W: '#fef9c3',
    },
    rows: [
      '................',
      '......##..##....',
      '.....#YY##OO#...',
      '....#OOWWWOO#...',
      '...##OOOOOOOO##.',
      '..#rrOOOOOOOOrr#',
      '.#rrrOOYYYYOOrrr',
      '.#rrROOYYYYOORrr',
      '.#RRRR######RRRR',
      '..#RRRRRRRRRRRR#',
      '..#rrrrrrrrrrrr#',
      '...############.',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  ice_crystal: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      C: '#38bdf8',
      c: '#0284c7',
      W: '#e0f2fe',
      B: '#bae6fd',
    },
    rows: [
      '.......##.......',
      '......#WW#......',
      '.....#WCCW#.....',
      '.....#WBBW#.##..',
      '..##.#WCCW##WW#.',
      '.#WW##WBBW#WCC#.',
      '.#CCW#WCCW#WBB#.',
      '.#BBC#WBBW#CCc#.',
      '..#cC#CCCC#cc#..',
      '..#ccCCCCCCcc#..',
      '...#cccccccc#...',
      '...##########...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  pine_snow: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      W: '#f0f9ff',
      C: '#bae6fd',
      G: '#0f766e',
      g: '#134e4a',
      B: '#451a03',
    },
    rows: [
      '.......##.......',
      '......#WW#......',
      '.....#WCCW#.....',
      '....#GGGGGG#....',
      '.....#WWWW#.....',
      '...##WCCCCW##...',
      '..#GGGGGGGGGG#..',
      '...#WWWWWWWW#...',
      '.##WCCCCCCCCW##.',
      '#GGGGGGGGGGGGGG#',
      '.#####gggg#####.',
      '......#BB#......',
      '......#BB#......',
      '.....######.....',
      '................',
      '................',
    ],
  },
  cauldron_mire: {
    w: 16,
    h: 16,
    palette: {
      '#': '#090710',
      G: '#84cc16',
      Y: '#bef264',
      S: '#334155',
      s: '#1e293b',
    },
    rows: [
      '.....##..##.....',
      '....#YY..GG#....',
      '...##########...',
      '..#GGGGGGGGGG#..',
      '.#GGYYGGGGYYGG#.',
      '.##############.',
      '.#SSSSSSSSSSSS#.',
      '#SSssssssssssSS#',
      '#SSssssssssssSS#',
      '.#SSssssssssSS#.',
      '..#SSSSSSSSSS#..',
      '...##ssssss##...',
      '...#.#....#.#...',
      '................',
      '................',
      '................',
    ],
  },
};

const propCanvasCache = new Map<string, HTMLCanvasElement>();
const groundTileCache = new Map<string, HTMLCanvasElement>();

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
          // Wooden boardwalk planks
          const isPlankGap = gy % 3 === 0 || gx % 12 === 0;
          if (isPlankGap) {
            ctx.fillStyle = alt2;
            ctx.fillRect(gx * px, gy * px, px, px);
          } else if (h > 0.65) {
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

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  camY: number,
  time = 0,
  mapId: MapId = 'graveyard'
): void {
  ctx.fillStyle =
    mapId === 'volcano'
      ? '#14080a'
      : mapId === 'glacier'
        ? '#081424'
        : mapId === 'swamp'
          ? '#07140d'
          : '#120f1d';
  ctx.fillRect(0, 0, width, height);

  const tile = 96;
  const startCol = Math.floor(camX / tile) - 1;
  const endCol = startCol + Math.ceil(width / tile) + 3;
  const startRow = Math.floor(camY / tile) - 1;
  const endRow = startRow + Math.ceil(height / tile) + 3;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Pass 1: Ground tiles
  for (let r = startRow; r <= endRow; r++) {
    const roadR = isRoadRow(r, mapId);
    for (let c = startCol; c <= endCol; c++) {
      const roadC = isRoadCol(c, mapId);
      const sx = Math.round(c * tile - camX);
      const sy = Math.round(r * tile - camY);
      const hash = tileHash(c, r, 1);
      const variant = Math.floor(hash * 6);

      let kind = 'ruins';
      if (isSanctuaryTile(c, r)) {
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

      const tileCanvas = getGroundTileCanvas(mapId, kind, variant);
      if (tileCanvas) {
        ctx.drawImage(tileCanvas, sx, sy);
      }
    }
  }

  // Pass 2: Environmental Props, Torchlight & Landmarks per Biome
  for (let r = startRow; r <= endRow; r++) {
    const roadR = isRoadRow(r, mapId);
    for (let c = startCol; c <= endCol; c++) {
      const roadC = isRoadCol(c, mapId);
      if (c === 0 && r === 0) continue;

      const sx = Math.round(c * tile - camX);
      const sy = Math.round(r * tile - camY);
      const hash = tileHash(c, r, 1);
      const subHash = tileHash(c, r, 2);
      const cx = Math.round(sx + tile * 0.5 + (subHash - 0.5) * 22);
      const cy = Math.round(sy + tile * 0.5 + (hash - 0.5) * 18);

      const isSanctuaryCorner = Math.abs(c) === 2 && Math.abs(r) === 2;
      const isRoadLamp = (roadR && !roadC && Math.abs(c) % 4 === 0 && hash > 0.45) || isSanctuaryCorner;

      let propId: string | null = null;
      let propSize = 44;

      if (isRoadLamp) {
        propId = mapId === 'glacier' ? 'ice_crystal' : mapId === 'swamp' ? 'cauldron_mire' : 'brazier';
        propSize = 42;
      } else if (!roadR && !roadC && !isSanctuaryTile(c, r)) {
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
        } else {
          if (hash > 0.965) {
            propId = 'obelisk';
            propSize = 52;
          } else if (hash > 0.935) {
            propId = 'pillar';
            propSize = 48;
          } else if (hash > 0.9) {
            propId = 'tombstone';
            propSize = 42;
          } else if (hash > 0.865) {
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

      if (propId) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + propSize * 0.34, propSize * 0.34, propSize * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        if (propId === 'brazier' || propId === 'lava_vent') {
          const flicker = Math.sin(time * 9 + c * 3.1 + r * 5.7) * 3;
          const grad = ctx.createRadialGradient(cx, cy - 4, 4, cx, cy - 4, 58 + flicker);
          grad.addColorStop(0, 'rgba(251, 146, 60, 0.32)');
          grad.addColorStop(0.5, 'rgba(234, 88, 12, 0.12)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy - 4, 58 + flicker, 0, Math.PI * 2);
          ctx.fill();
        } else if (propId === 'obelisk' || propId === 'ice_crystal') {
          const glowR = 52;
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowR);
          grad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
          ctx.fill();
        } else if (propId === 'cauldron_mire' || propId === 'mushrooms') {
          const glowR = 44;
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowR);
          grad.addColorStop(0, 'rgba(132, 204, 22, 0.24)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        const sp = getPropCanvas(propId, propSize);
        if (sp) {
          ctx.drawImage(sp, Math.round(cx - sp.width / 2), Math.round(cy - sp.height / 2));
        }
      }
    }
  }

  // Pass 3: Ambient Biome Weather Motes (Embers / Snowflakes / Swamp Spores / Mist)
  const moteColor =
    mapId === 'volcano'
      ? '#fb923c'
      : mapId === 'glacier'
        ? '#e0f2fe'
        : mapId === 'swamp'
          ? '#a3e635'
          : '#c084fc';
  ctx.fillStyle = moteColor;
  for (let m = 0; m < 22; m++) {
    const seedX = tileHash(m, 11, 7) * width;
    const seedY = tileHash(m, 23, 9) * height;
    const driftX =
      mapId === 'glacier'
        ? (seedX + time * (18 + (m % 5) * 4) + Math.sin(time * 2 + m) * 20) % width
        : (seedX + Math.sin(time * 1.5 + m) * 28 + width) % width;
    const driftY =
      mapId === 'glacier'
        ? (seedY + time * (32 + (m % 4) * 7)) % height
        : (seedY - time * (22 + (m % 5) * 6) + height * 100) % height;
    ctx.globalAlpha = 0.25 + Math.sin(time * 3 + m) * 0.15;
    const sz = m % 3 === 0 ? 3 : 2;
    ctx.fillRect(Math.round(driftX), Math.round(driftY), sz, sz);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
