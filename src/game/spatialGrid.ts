import RBush from "rbush";
import { Enemy } from "./entities";

interface EnemySpatialItem {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  enemy: Enemy;
}

const NEIGHBOR_RANGE = 72;

/**
 * R-Tree spatial index powered by RBush with pooled bounding-box nodes.
 * Supports unlimited world coordinates, accurate boss radii, and O(log N) queries
 * for projectiles, AoE explosions, homing targeting, and dense horde separation.
 */
export class EnemySpatialGrid {
  private tree = new RBush<EnemySpatialItem>(16);
  private pool: EnemySpatialItem[] = [];
  private activeItems: EnemySpatialItem[] = [];

  clear(): void {
    this.tree.clear();
    this.activeItems.length = 0;
  }

  build(enemies: Enemy[]): void {
    this.tree.clear();
    const active = this.activeItems;
    active.length = 0;

    let poolIdx = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.hp <= 0) continue;
      const r = e.radius;
      let item = this.pool[poolIdx];
      if (!item) {
        item = {
          minX: e.x - r,
          minY: e.y - r,
          maxX: e.x + r,
          maxY: e.y + r,
          enemy: e,
        };
        this.pool.push(item);
      } else {
        item.minX = e.x - r;
        item.minY = e.y - r;
        item.maxX = e.x + r;
        item.maxY = e.y + r;
        item.enemy = e;
      }
      poolIdx++;
      active.push(item);
    }

    if (active.length > 0) {
      this.tree.load(active);
    }
  }

  queryRadius(x: number, y: number, radius: number, out: Enemy[]): Enemy[] {
    out.length = 0;
    const hits = this.tree.search({
      minX: x - radius,
      minY: y - radius,
      maxX: x + radius,
      maxY: y + radius,
    });
    for (let i = 0; i < hits.length; i++) {
      out.push(hits[i].enemy);
    }
    return out;
  }

  forEachNeighbor(x: number, y: number, fn: (other: Enemy) => void): void {
    const hits = this.tree.search({
      minX: x - NEIGHBOR_RANGE,
      minY: y - NEIGHBOR_RANGE,
      maxX: x + NEIGHBOR_RANGE,
      maxY: y + NEIGHBOR_RANGE,
    });
    for (let i = 0; i < hits.length; i++) {
      fn(hits[i].enemy);
    }
  }
}

export const enemyGrid = new EnemySpatialGrid();
