import { CharacterDef, EnemyTypeDef } from './data';
import { CHARACTER_ICON_BODIES, ENEMY_ICON_BODIES } from './gameIconsData';

const enemySpriteCache = new Map<string, HTMLCanvasElement>();
const playerSpriteCache = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function renderGameIconToCanvas(
  c: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  body: string,
  color: string,
  isBoss: boolean
): void {
  const size = c.width;
  const cx = size / 2;
  const cy = size / 2;

  // Immediate fallback medallion so frame 1 is never blank while SVG decodes
  ctx.save();
  ctx.fillStyle = 'rgba(12, 10, 20, 0.72)';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = isBoss ? 3 : 2;
  ctx.stroke();
  ctx.restore();

  const coloredBody = body.replaceAll('currentColor', color);
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">`,
    `<g stroke="#090710" stroke-width="20" stroke-linejoin="round" paint-order="stroke fill">`,
    coloredBody,
    `</g>`,
    `</svg>`,
  ].join('');

  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.shadowColor = isBoss ? 'rgba(244, 63, 94, 0.75)' : 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = isBoss ? 10 : 5;
    const pad = isBoss ? 4 : 5;
    ctx.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
    ctx.restore();
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getPlayerSprite(charDef: CharacterDef): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = playerSpriteCache.get(charDef.id);
  if (cached) return cached;

  const [c, ctx] = makeCanvas(56, 56);
  if (!ctx) return null;

  const body = CHARACTER_ICON_BODIES[charDef.id] || CHARACTER_ICON_BODIES.alaric;
  renderGameIconToCanvas(c, ctx, body, charDef.color, false);

  playerSpriteCache.set(charDef.id, c);
  return c;
}

export function getEnemySprite(typeDef: EnemyTypeDef): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = enemySpriteCache.get(typeDef.id);
  if (cached) return cached;

  const size = typeDef.isBoss ? 92 : Math.max(40, Math.round(typeDef.radius * 2.5 + 10));
  const [c, ctx] = makeCanvas(size, size);
  if (!ctx) return null;

  const body = ENEMY_ICON_BODIES[typeDef.id] || ENEMY_ICON_BODIES.bat;
  renderGameIconToCanvas(c, ctx, body, typeDef.color, !!typeDef.isBoss);

  enemySpriteCache.set(typeDef.id, c);
  return c;
}
