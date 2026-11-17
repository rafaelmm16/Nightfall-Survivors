import { drawPixelSpriteToCanvas, PixelSpriteDef } from './gameIconsData';

export function tileHash(c: number, r: number, salt = 0): number {
  const x = Math.sin(c * 12.9898 + r * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

function biomeValue(c: number, r: number): number {
  const nx = Math.sin(c * 0.085 + r * 0.045) * 0.5 + Math.cos(c * 0.04 - r * 0.09) * 0.5;
  return (nx + 1) * 0.5; // 0..1
}

export function isRoadCol(c: number): boolean {
  return Math.abs(c) % 11 === 0;
}

export function isRoadRow(r: number): boolean {
  return Math.abs(r) % 9 === 0;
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

function getGroundTileCanvas(kind: string, variant: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${kind}_${variant}`;
  const cached = groundTileCache.get(key);
  if (cached) return cached;

  const size = 96;
  const grid = 24; // 24x24 crisp pixel art grid (each pixel = 4x4 screen px)
  const px = size / grid;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;

  // Base fill per biome / tile kind
  let base = '#181526';
  let alt1 = '#1e1b2e';
  let alt2 = '#14111f';
  let detail = '#2a2440';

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

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Pixel-art dither & stone/grass texture
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const h = tileHash(gx + variant * 31, gy + variant * 17, 3);
      if (kind.startsWith('road')) {
        // Cobblestone paver pattern (6x4 blocks)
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
      } else if (kind === 'sanctuary') {
        const isBorder = gx === 0 || gy === 0 || gx === grid - 1 || gy === grid - 1;
        if (isBorder) {
          ctx.fillStyle = 'rgba(217, 170, 99, 0.28)';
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
        } else if (h > 0.48 && h < 0.51) {
          ctx.fillStyle = detail;
          ctx.fillRect(gx * px, gy * px, px * 2, px);
        }
      }
    }
  }

  // Road curb borders
  if (kind === 'road_h') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, size, px);
    ctx.fillRect(0, size - px, size, px);
  } else if (kind === 'road_v') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, px, size);
    ctx.fillRect(size - px, 0, px, size);
  }

  // Subtle pixel grass tufts or pebbles
  if (!kind.startsWith('road') && kind !== 'sanctuary') {
    const tuftX = Math.floor(tileHash(variant, 1, 9) * 16 + 3) * px;
    const tuftY = Math.floor(tileHash(variant, 2, 9) * 16 + 3) * px;
    ctx.fillStyle = kind === 'forest' ? '#22c55e44' : kind === 'blood' ? '#f43f5e38' : '#64748b44';
    ctx.fillRect(tuftX, tuftY, px, px * 2);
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
  time = 0
): void {
  ctx.fillStyle = '#120f1d';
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
    const roadR = isRoadRow(r);
    for (let c = startCol; c <= endCol; c++) {
      const roadC = isRoadCol(c);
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
        kind = b > 0.64 ? 'forest' : b < 0.34 ? 'blood' : 'ruins';
      }

      const tileCanvas = getGroundTileCanvas(kind, variant);
      if (tileCanvas) {
        ctx.drawImage(tileCanvas, sx, sy);
      }
    }
  }

  // Pass 2: Environmental Props, Torchlight & Landmarks
  for (let r = startRow; r <= endRow; r++) {
    const roadR = isRoadRow(r);
    for (let c = startCol; c <= endCol; c++) {
      const roadC = isRoadCol(c);
      if (c === 0 && r === 0) continue; // Keep exact spawn point clear

      const sx = Math.round(c * tile - camX);
      const sy = Math.round(r * tile - camY);
      const hash = tileHash(c, r, 1);
      const subHash = tileHash(c, r, 2);
      const cx = Math.round(sx + tile * 0.5 + (subHash - 0.5) * 22);
      const cy = Math.round(sy + tile * 0.5 + (hash - 0.5) * 18);

      // Corner braziers around spawn sanctuary or road intersections
      const isSanctuaryCorner = Math.abs(c) === 2 && Math.abs(r) === 2;
      const isRoadLamp = (roadR && !roadC && Math.abs(c) % 4 === 0 && hash > 0.45) || isSanctuaryCorner;

      let propId: string | null = null;
      let propSize = 44;

      if (isRoadLamp) {
        propId = 'brazier';
        propSize = 42;
      } else if (!roadR && !roadC && !isSanctuaryTile(c, r)) {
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

      if (propId) {
        // Ground shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + propSize * 0.34, propSize * 0.34, propSize * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm torchlight or arcane glow
        if (propId === 'brazier') {
          const flicker = Math.sin(time * 9 + c * 3.1 + r * 5.7) * 3;
          const grad = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy - 6, 56 + flicker);
          grad.addColorStop(0, 'rgba(251, 146, 60, 0.26)');
          grad.addColorStop(0.5, 'rgba(245, 158, 11, 0.09)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy - 6, 56 + flicker, 0, Math.PI * 2);
          ctx.fill();
        } else if (propId === 'obelisk' || propId === 'mushrooms') {
          const glowR = propId === 'obelisk' ? 48 : 30;
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowR);
          grad.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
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

  ctx.restore();
}
