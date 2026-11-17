import { AURA_SKINS, WEAPONS } from './data';
import { drawPixelSpriteToCanvas, PixelSpriteDef } from './gameIconsData';
import { getPickupSprite } from './sprites';
import { EngineState } from './types';

function tileHash(c: number, r: number, salt = 0): number {
  const x = Math.sin(c * 12.9898 + r * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

function biomeValue(c: number, r: number): number {
  const nx = Math.sin(c * 0.085 + r * 0.045) * 0.5 + Math.cos(c * 0.04 - r * 0.09) * 0.5;
  return (nx + 1) * 0.5; // 0..1
}

function isRoadCol(c: number): boolean {
  return Math.abs(c) % 11 === 0;
}

function isRoadRow(r: number): boolean {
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

export function renderGame(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, eng: EngineState): void {
  const viewW = canvas.clientWidth || window.innerWidth || canvas.width;
  const viewH = canvas.clientHeight || window.innerHeight || canvas.height;
  const p = eng.player;
  if (!p) {
    drawBackground(
      ctx,
      viewW,
      viewH,
      performance.now() * 0.02,
      performance.now() * 0.01,
      performance.now() * 0.001
    );
    return;
  }

  const shakeX = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const shakeY = eng.screenShake > 0 ? (Math.random() - 0.5) * eng.screenShake : 0;
  const camX = p.x - viewW / 2 + shakeX;
  const camY = p.y - viewH / 2 + shakeY;

  drawBackground(ctx, viewW, viewH, camX, camY, eng.elapsed);

  if (eng.mapId === 'volcano') {
    ctx.fillStyle = 'rgba(185, 28, 28, 0.14)';
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (eng.mapId === 'glacier') {
    ctx.fillStyle = 'rgba(14, 116, 144, 0.16)';
    ctx.fillRect(0, 0, viewW, viewH);
  }

  if (eng.nightEvent?.kind === 'blood_moon') {
    ctx.fillStyle = 'rgba(153, 27, 27, 0.16)';
    ctx.fillRect(0, 0, viewW, viewH);
  }

  if (p.weapons.aura) {
    const aState = p.weapons.aura;
    const aStats = WEAPONS.aura.getStats(aState.level, aState.evolved);
    const r = aStats.radius ?? 74;
    const px = p.x - camX;
    const py = p.y - camY;
    ctx.save();
    const auraGrad = ctx.createRadialGradient(px, py, r * 0.2, px, py, r);
    auraGrad.addColorStop(0, 'rgba(0,0,0,0)');
    auraGrad.addColorStop(1, aState.evolved ? 'rgba(244, 63, 94, 0.22)' : 'rgba(168, 85, 247, 0.18)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(px, py);
    ctx.rotate(eng.elapsed * 0.9);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = aState.evolved ? 'rgba(251, 113, 133, 0.65)' : 'rgba(192, 132, 252, 0.52)';
    ctx.lineWidth = aState.evolved ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const minX = camX - 70;
  const maxX = camX + viewW + 70;
  const minY = camY - 70;
  const maxY = camY + viewH + 70;

  if (eng.shrines && eng.shrines.length > 0) {
    for (const sh of eng.shrines) {
      if (sh.x < minX - 60 || sh.x > maxX + 60 || sh.y < minY - 60 || sh.y > maxY + 60) continue;
      const sx = sh.x - camX;
      const sy = sh.y - camY;
      const color = sh.kind === 'fury' ? '#f97316' : sh.kind === 'heal' ? '#4ade80' : '#fbbf24';
      const label = sh.kind === 'fury' ? '🔥 FÚRIA' : sh.kind === 'heal' ? '💚 CURA' : '🪙 OURO';
      const pct = Math.min(1, sh.progress / sh.duration);

      ctx.save();
      ctx.fillStyle = `${color}1f`;
      ctx.beginPath();
      ctx.arc(sx, sy, sh.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${color}99`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(sx, sy, sh.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (pct > 0) {
        ctx.setLineDash([]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sx, sy, sh.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      }

      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.fillText(label, sx, sy - sh.radius - 8);
      ctx.restore();
    }
  }

  for (const d of eng.destructibles || []) {
    if (d.x < minX - 24 || d.x > maxX + 24 || d.y < minY - 24 || d.y > maxY + 24) continue;
    const dx = d.x - camX;
    const dy = d.y - camY;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(dx, dy + 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (d.kind === 'urn') {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(dx - 5, dy - 13, 10, 4);
    } else {
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.8;
      ctx.fillRect(dx - 11, dy - 11, 22, 22);
      ctx.strokeRect(dx - 11, dy - 11, 22, 22);
      ctx.beginPath();
      ctx.moveTo(dx - 11, dy - 11);
      ctx.lineTo(dx + 11, dy + 11);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const pk of eng.pickups) {
    if (pk.x >= minX && pk.x <= maxX && pk.y >= minY && pk.y <= maxY) {
      pk.draw(ctx, camX, camY, eng.elapsed);
    }
  }

  for (const fx of eng.visualEffects) {
    const alpha = Math.max(0, fx.life / fx.maxLife);
    ctx.save();
    if (fx.kind === 'whip') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const dir = fx.dir ?? 1;
      const range = fx.range ?? 135;
      const tipX = sx + dir * range;
      const tipY = sy - 4;
      ctx.globalAlpha = alpha;

      // Wide shadow arc glow
      ctx.strokeStyle = fx.evolved ? 'rgba(192, 38, 211, 0.42)' : 'rgba(147, 51, 234, 0.38)';
      ctx.lineWidth = (fx.evolved ? 26 : 18) * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - 42,
        sx + dir * range * 0.68,
        sy + 26,
        tipX,
        tipY
      );
      ctx.stroke();

      // Main purple whip cord
      ctx.strokeStyle = fx.evolved ? '#e879f9' : '#a855f7';
      ctx.lineWidth = (fx.evolved ? 8 : 6) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - 42,
        sx + dir * range * 0.68,
        sy + 26,
        tipX,
        tipY
      );
      ctx.stroke();

      // Bright core highlight along the whip
      ctx.strokeStyle = fx.evolved ? '#fdf4ff' : '#e9d5ff';
      ctx.lineWidth = (fx.evolved ? 3 : 2.2) * alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + dir * range * 0.32,
        sy - 42,
        sx + dir * range * 0.68,
        sy + 26,
        tipX,
        tipY
      );
      ctx.stroke();

      // Whip crack spark at tip
      ctx.fillStyle = '#f3e8ff';
      ctx.beginPath();
      ctx.arc(tipX, tipY, (fx.evolved ? 7 : 5) * alpha, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'lightning') {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const rad = fx.radius ?? 46;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.4)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sx + (Math.random() - 0.5) * 18, sy - 280);
      ctx.lineTo(sx - 16, sy - 160);
      ctx.lineTo(sx + 14, sy - 85);
      ctx.lineTo(sx - 6, sy - 35);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(sx, sy, rad * (1.15 - alpha * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (fx.kind === 'aura') {
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = '#d8b4fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx.x - camX, fx.y - camY, (fx.radius ?? 74) * (1.05 - alpha * 0.18), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'explosion') {
      const ex = fx.x - camX;
      const ey = fx.y - camY;
      const er = (fx.radius ?? 60) * (1.12 - alpha * 0.35);
      ctx.globalAlpha = alpha * 0.78;
      const eGrad = ctx.createRadialGradient(ex, ey, 4, ex, ey, er);
      eGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      eGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.35)');
      eGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = fx.evolved ? '#fef08a' : '#fb923c';
      ctx.lineWidth = 3.5 * alpha;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5 * alpha;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const e of eng.enemies) {
    if (e.x >= minX && e.x <= maxX && e.y >= minY && e.y <= maxY) {
      if (e.isMiniBoss && e.affix) {
        const affixColor =
          e.affix === 'swift' ? '#38bdf8' : e.affix === 'vampiric' ? '#f43f5e' : '#f97316';
        ctx.save();
        ctx.strokeStyle = affixColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x - camX, e.y - camY, e.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      e.draw(ctx, camX, camY, eng.elapsed);
      if ((eng.freezeTimer ?? 0) > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(e.x - camX, e.y - camY, e.radius + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  for (const proj of eng.projectiles) {
    if (proj.x >= minX && proj.x <= maxX && proj.y >= minY && proj.y <= maxY) {
      proj.draw(ctx, camX, camY);
    }
  }
  if (eng.activeChallenge) {
    const ch = eng.activeChallenge;
    const px = p.x - camX;
    const py = p.y - camY + 6;
    const pct = Math.max(0, Math.min(1, ch.progress / ch.target));
    const pulse = 1 + Math.sin(eng.elapsed * 5) * 0.05;
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, 28 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    if (pct > 0) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(px, py, 28 * pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (eng.telegraphs && eng.telegraphs.length > 0) {
    for (const t of eng.telegraphs) {
      const tx = t.x - camX;
      const ty = t.y - camY;
      const progress = Math.max(0, Math.min(1, 1 - t.timeLeft / t.maxTime));
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius * progress, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (eng.enemyProjectiles && eng.enemyProjectiles.length > 0) {
    for (const ep of eng.enemyProjectiles) {
      const ex = ep.x - camX;
      const ey = ep.y - camY;
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath();
      ctx.arc(ex, ey, ep.radius * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ep.color;
      ctx.beginPath();
      ctx.arc(ex, ey, ep.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef2f2';
      ctx.beginPath();
      ctx.arc(ex, ey, ep.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const auraId = eng.settings?.auraSkin;
  if (auraId && auraId !== 'default') {
    const skin = AURA_SKINS.find((s) => s.id === auraId);
    if (skin) {
      ctx.save();
      ctx.strokeStyle = skin.color;
      ctx.globalAlpha = 0.65 + Math.sin(eng.elapsed * 5) * 0.2;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y - camY + 3, 24 + Math.sin(eng.elapsed * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  p.draw(ctx, camX, camY, eng.elapsed);

  if (p.weapons.orbs) {
    const oState = p.weapons.orbs;
    const oStats = WEAPONS.orbs.getStats(oState.level, oState.evolved);
    const count = oStats.count ?? 2;
    const radius = oStats.radius ?? 78;
    for (let i = 0; i < count; i++) {
      const a = eng.orbAngle + (i * Math.PI * 2) / count;
      const ox = p.x + Math.cos(a) * radius - camX;
      const oy = p.y + Math.sin(a) * radius - camY;
      ctx.fillStyle = oState.evolved ? 'rgba(251, 191, 36, 0.28)' : 'rgba(168, 85, 247, 0.28)';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 17 : 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = oState.evolved ? '#f59e0b' : '#c084fc';
      ctx.beginPath();
      ctx.arc(ox, oy, oState.evolved ? 13 : 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox, oy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const pt of eng.particles) {
    if (pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY) {
      pt.draw(ctx, camX, camY);
    }
  }
  for (const ft of eng.floatingTexts) {
    if (ft.x >= minX && ft.x <= maxX && ft.y >= minY && ft.y <= maxY) {
      ft.draw(ctx, camX, camY);
    }
  }

  const grad = ctx.createRadialGradient(
    viewW / 2,
    viewH / 2,
    40,
    viewW / 2,
    viewH / 2,
    Math.max(viewW, viewH) * 0.78
  );
  grad.addColorStop(0, 'rgba(255, 220, 150, 0.08)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Off-screen Chest & Boss Directional Pointers
  if (eng.state !== 'menu') {
    drawOffscreenIndicators(ctx, viewW, viewH, camX, camY, eng);
  }

  if (eng.bannerTimer > 0 && eng.bannerText && !(eng.activeChallenge && eng.bannerText.includes('MISSÃO:'))) {
    const alpha = Math.min(1, eng.bannerTimer * 1.3);
    ctx.save();
    ctx.globalAlpha = alpha;
    const isMobile = viewW < 640;
    ctx.font = isMobile ? '800 12px "Segoe UI", sans-serif' : '900 17px "Segoe UI", sans-serif';
    const textW = ctx.measureText(eng.bannerText).width;
    const boxW = Math.min(viewW - 28, Math.max(isMobile ? 180 : 280, textW + (isMobile ? 28 : 56)));
    const boxH = isMobile ? 32 : 40;
    const bx = viewW / 2 - boxW / 2;
    const hasBoss = eng.enemies.some((e) => e.isBoss && e.hp > 0);
    const by = hasBoss ? (isMobile ? 126 : 146) : isMobile ? 96 : 92;

    const bgGrad = ctx.createLinearGradient(bx, by, bx + boxW, by);
    bgGrad.addColorStop(0, 'rgba(12, 10, 18, 0.1)');
    bgGrad.addColorStop(0.18, 'rgba(20, 16, 30, 0.92)');
    bgGrad.addColorStop(0.82, 'rgba(20, 16, 30, 0.92)');
    bgGrad.addColorStop(1, 'rgba(12, 10, 18, 0.1)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(eng.bannerText, viewW / 2, by + (isMobile ? 20 : 25));
    ctx.restore();
  }

  if (eng.state !== 'menu') {
    drawMinimap(ctx, viewW, viewH, eng);
  }
}

function drawOffscreenIndicators(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  camY: number,
  eng: EngineState
): void {
  const p = eng.player;
  if (!p) return;

  const margin = 38;
  const cx = viewW / 2;
  const cy = viewH / 2;
  const maxX = cx - margin;
  const maxY = cy - margin;
  const chestSprite = getPickupSprite('chest');

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Point to off-screen chests
  for (const pk of eng.pickups) {
    if (pk.kind !== 'chest') continue;
    const sx = pk.x - camX;
    const sy = pk.y - camY;
    if (sx >= 16 && sx <= viewW - 16 && sy >= 16 && sy <= viewH - 16) continue;

    const dx = pk.x - p.x;
    const dy = pk.y - p.y;
    const angle = Math.atan2(dy, dx);
    const scale = Math.min(
      maxX / (Math.abs(Math.cos(angle)) || 0.001),
      maxY / (Math.abs(Math.sin(angle)) || 0.001)
    );
    const ix = cx + Math.cos(angle) * scale;
    const iy = cy + Math.sin(angle) * scale;

    ctx.save();
    ctx.translate(ix, iy);

    ctx.fillStyle = 'rgba(15, 11, 24, 0.9)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (chestSprite) {
      ctx.drawImage(chestSprite, -10, -10, 20, 20);
    }

    // Little directional arrow outside badge
    ctx.rotate(angle);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(15, -5);
    ctx.lineTo(15, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawMinimap(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, eng: EngineState): void {
  const p = eng.player;
  if (!p) return;

  const isMobile = viewW < 640;
  const size = isMobile ? 96 : 134;
  const pad = isMobile ? 14 : 18;
  const x0 = viewW - size - pad;
  const y0 = viewH - size - pad;
  const cx = x0 + size / 2;
  const cy = y0 + size / 2;
  const range = 1250;
  const scale = (size / 2 - 6) / range;

  ctx.save();

  // Frame
  ctx.fillStyle = 'rgba(10, 8, 18, 0.88)';
  ctx.strokeStyle = 'rgba(217, 170, 99, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x0, y0, size, size, 8);
  ctx.fill();
  ctx.stroke();

  // Clip interior
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 2, size - 4, size - 4, 6);
  ctx.clip();

  // Radar rings & crosshairs
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, y0);
  ctx.lineTo(cx, y0 + size);
  ctx.moveTo(x0, cy);
  ctx.lineTo(x0 + size, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, (size - 12) * 0.25, 0, Math.PI * 2);
  ctx.arc(cx, cy, (size - 12) * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  // World roads & structures on minimap
  const tile = 96;
  const minCol = Math.floor((p.x - range) / tile);
  const maxCol = Math.floor((p.x + range) / tile);
  const minRow = Math.floor((p.y - range) / tile);
  const maxRow = Math.floor((p.y + range) / tile);

  for (let r = minRow; r <= maxRow; r++) {
    const roadR = isRoadRow(r);
    for (let c = minCol; c <= maxCol; c++) {
      const roadC = isRoadCol(c);
      const wx = (c + 0.5) * tile;
      const wy = (r + 0.5) * tile;
      const mx = cx + (wx - p.x) * scale;
      const my = cy + (wy - p.y) * scale;

      if (roadR || roadC) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
        continue;
      }

      const h = tileHash(c, r, 1);
      if (h > 0.965) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
      } else if (h > 0.865) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.fillRect(mx - 1, my - 1, 2, 2);
      }
    }
  }

  // Scattered pickups (non-xp or high-value)
  for (const pk of eng.pickups) {
    if (pk.kind === 'xp_blue') continue;
    const dx = pk.x - p.x;
    const dy = pk.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;

    if (pk.kind === 'chest') {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (pk.kind === 'magnet') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    } else if (pk.kind === 'heal') {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    } else if (pk.kind === 'gold') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.fillRect(mx - 1, my - 1, 2, 2);
    }
  }

  // Interactive shrines on minimap
  for (const sh of eng.shrines || []) {
    const dx = sh.x - p.x;
    const dy = sh.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;
    ctx.fillStyle = sh.kind === 'fury' ? '#f97316' : sh.kind === 'heal' ? '#4ade80' : '#fbbf24';
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.6, -2.6, 5.2, 5.2);
    ctx.restore();
  }

  // Enemies
  for (const e of eng.enemies) {
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
    const mx = cx + dx * scale;
    const my = cy + dy * scale;

    if (e.isBoss) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (e.isMiniBoss) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.fillRect(mx - 1.2, my - 1.2, 2.4, 2.4);
    }
  }

  // Player directional marker at center
  const angle = Math.atan2(p.facingY, p.facingX);
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(5.5, 0);
  ctx.lineTo(-4, -3.5);
  ctx.lineTo(-2.5, 0);
  ctx.lineTo(-4, 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Mini label
  ctx.save();
  ctx.font = '800 9px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
  ctx.fillText('MAPA', cx, y0 + 11);
  ctx.restore();
}
