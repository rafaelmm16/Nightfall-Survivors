import { Enemy } from "./entities";

const CELL_SIZE = 96;
const HASH_OFFSET = 512;
const HASH_STRIDE = 2048;

function cellKey(cx: number, cy: number): number {
  return (cx + HASH_OFFSET) * HASH_STRIDE + (cy + HASH_OFFSET);
}

export class EnemySpatialGrid {
  private cells = new Map<number, Enemy[]>();
  private pool: Enemy[][] = [];

  clear(): void {
    for (const bucket of this.cells.values()) {
      bucket.length = 0;
      this.pool.push(bucket);
    }
    this.cells.clear();
  }

  build(enemies: Enemy[]): void {
    this.clear();
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.hp <= 0) continue;
      const cx = Math.floor(e.x / CELL_SIZE);
      const cy = Math.floor(e.y / CELL_SIZE);
      const key = cellKey(cx, cy);
      let bucket = this.cells.get(key);
      if (!bucket) {
        bucket = this.pool.pop() ?? [];
        this.cells.set(key, bucket);
      }
      bucket.push(e);
    }
  }

  queryRadius(x: number, y: number, radius: number, out: Enemy[]): Enemy[] {
    out.length = 0;
    const minCx = Math.floor((x - radius) / CELL_SIZE);
    const maxCx = Math.floor((x + radius) / CELL_SIZE);
    const minCy = Math.floor((y - radius) / CELL_SIZE);
    const maxCy = Math.floor((y + radius) / CELL_SIZE);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.cells.get(cellKey(cx, cy));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          out.push(bucket[i]);
        }
      }
    }
    return out;
  }

  forEachNeighbor(x: number, y: number, fn: (other: Enemy) => void): void {
    const cx0 = Math.floor(x / CELL_SIZE);
    const cy0 = Math.floor(y / CELL_SIZE);
    for (let cy = cy0 - 1; cy <= cy0 + 1; cy++) {
      for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) {
        const bucket = this.cells.get(cellKey(cx, cy));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          fn(bucket[i]);
        }
      }
    }
  }
}

export const enemyGrid = new EnemySpatialGrid();
