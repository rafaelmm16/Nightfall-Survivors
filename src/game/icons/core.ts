// 16-bit Pixel Art Sprite & Asset Library (Vampire Survivors / Retro RPG style)
// All sprites are 16x16 pixel grids rendered with crisp-edges (no blurring).

export interface PixelSpriteDef {
  w: number;
  h: number;
  palette: Record<string, string>;
  rows: string[];
}

export function pixelSpriteToSvgBody(sprite: PixelSpriteDef): string {
  const offsetX = Math.floor((16 - sprite.w) / 2);
  const offsetY = Math.floor((16 - sprite.h) / 2);
  const rects: string[] = [];
  for (let y = 0; y < sprite.rows.length; y++) {
    const row = sprite.rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = sprite.palette[ch];
      if (!color || ch === '.') {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }
      rects.push(`<rect x="${x + offsetX}" y="${y + offsetY}" width="${run}" height="1" fill="${color}"/>`);
      x += run;
    }
  }
  return rects.join('');
}

export function drawPixelSpriteToCanvas(
  ctx: CanvasRenderingContext2D,
  sprite: PixelSpriteDef,
  targetSize: number,
  pad = 2
): void {
  ctx.imageSmoothingEnabled = false;
  const drawArea = targetSize - pad * 2;
  const scaleX = drawArea / sprite.w;
  const scaleY = drawArea / sprite.h;

  for (let y = 0; y < sprite.rows.length; y++) {
    const row = sprite.rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = sprite.palette[ch];
      if (!color || ch === '.') {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }
      ctx.fillStyle = color;
      const rx = Math.round(pad + x * scaleX);
      const ry = Math.round(pad + y * scaleY);
      const rw = Math.max(1, Math.round(pad + (x + run) * scaleX) - rx);
      const rh = Math.max(1, Math.round(pad + (y + 1) * scaleY) - ry);
      ctx.fillRect(rx, ry, rw, rh);
      x += run;
    }
  }
}

export const COMMON = {
  '#': '#090710', // Dark outline
  W: '#ffffff',
  S: '#fde68a', // Warm skin / light gold
  s: '#f5cba7', // Skin
  d: '#d4a373', // Shaded skin
};
