import { SeasonConfig } from './seasons';
import { fbm, hash2 } from './noise';
import { TILE_SIZE } from '../core/constants';

export const CHUNK_SIZE = 32; // tiles per chunk side

export enum Terrain {
  Plain = 0,
  Shore = 1,
  Water = 2,
  Ice = 3,
}

export enum Decor {
  None = 0,
  Tree = 1,
  Rock = 2,
  Special = 3,
}

export interface ChunkData {
  cx: number;
  cy: number;
  size: number;
  terrain: Uint8Array;
  decor: Uint8Array;
  lastUsed: number;
}

export interface SolidQuery {
  solid: boolean;
}

/**
 * Infinite chunked world. Terrain is a pure function of (worldSeed, season,
 * global tile coords), so adjacent chunks always match and reloading a
 * chunk reproduces the exact same terrain.
 */
export class WorldChunks {
  private chunks = new Map<string, ChunkData>();
  private frameCounter = 0;

  constructor(
    private season: SeasonConfig,
    private worldSeed: number,
  ) {}

  setSeason(season: SeasonConfig): void {
    if (season.id === this.season.id) return;
    this.season = season;
    this.chunks.clear();
  }

  getSeed(): number {
    return this.worldSeed;
  }

  /** Global noise field in 0..1 for a tile — shared by generation and checks. */
  private elevation(tx: number, ty: number): number {
    return fbm(this.worldSeed + 1000, tx, ty, 24, 3);
  }

  private moisture(tx: number, ty: number): number {
    return fbm(this.worldSeed + 2000, tx, ty, 16, 3);
  }

  private special(tx: number, ty: number): number {
    return fbm(this.worldSeed + 3000, tx, ty, 12, 2);
  }

  getChunk(cx: number, cy: number): ChunkData {
    const key = `${cx},${cy}`;
    let chunk = this.chunks.get(key);
    if (!chunk) {
      chunk = this.generate(cx, cy);
      this.chunks.set(key, chunk);
    }
    chunk.lastUsed = this.frameCounter;
    return chunk;
  }

  /** Generates chunk terrain at (cx, cy); identical for identical keys. */
  private generate(cx: number, cy: number): ChunkData {
    const size = CHUNK_SIZE;
    const terrain = new Uint8Array(size * size);
    const decor = new Uint8Array(size * size);
    const baseX = cx * size;
    const baseY = cy * size;
    const cfg = this.season;
    const pal = cfg.palette;

    for (let ly = 0; ly < size; ly++) {
      for (let lx = 0; lx < size; lx++) {
        const tx = baseX + lx;
        const ty = baseY + ly;
        const i = ly * size + lx;

        const e = this.elevation(tx, ty);
        const m = this.moisture(tx, ty);
        const s = this.special(tx, ty);

        // Terrain bands from global noise: contiguous across chunks.
        let t: Terrain;
        if (e < cfg.waterLevel) t = Terrain.Water;
        else if (e < cfg.waterLevel + cfg.shoreWidth) t = Terrain.Shore;
        else t = Terrain.Plain;
        if (cfg.waterFreezes && t === Terrain.Water && e > cfg.waterLevel - 0.06) {
          // Edge of frozen lakes thaws into open water holes.
          t = Terrain.Water;
        } else if (cfg.waterFreezes && t === Terrain.Water) {
          t = Terrain.Ice;
        }
        terrain[i] = t;

        // Decor: forests from moisture, scattered decor elsewhere.
        const inForest = m > cfg.forestLevel;
        const r = hash2(this.worldSeed + 41, tx, ty);
        if (t === Terrain.Plain || t === Terrain.Shore) {
          if (inForest && r < cfg.forestDensity) decor[i] = Decor.Tree;
          else if (!inForest && r < cfg.decorDensity * 0.35) decor[i] = Decor.Rock;
          else if (s > cfg.specialLevel && r > 1 - cfg.specialDensity * 0.3) {
            decor[i] = Decor.Special;
          }
        }
      }
    }

    return { cx, cy, size, terrain, decor, lastUsed: this.frameCounter };
  }

  /**
   * Frees chunks far from the player. Retains a ring of `keep` chunks
   * around the player's chunk; runs at most once per frame.
   */
  unloadFar(playerCx: number, playerCy: number, keep = 2): number {
    this.frameCounter++;
    let removed = 0;
    if (this.chunks.size <= (keep * 2 + 1) ** 2) return 0;
    for (const [key, chunk] of this.chunks) {
      if (
        Math.abs(chunk.cx - playerCx) > keep ||
        Math.abs(chunk.cy - playerCy) > keep
      ) {
        this.chunks.delete(key);
        removed++;
      }
    }
    return removed;
  }

  get loadedCount(): number {
    return this.chunks.size;
  }

  get currentSeason(): SeasonConfig {
    return this.season;
  }

  /** Reads the tile at global tile coords, generating its chunk if needed. */
  getTile(tx: number, ty: number): { terrain: Terrain; decor: Decor } {
    const cx = Math.floor(tx / CHUNK_SIZE);
    const cy = Math.floor(ty / CHUNK_SIZE);
    const chunk = this.getChunk(cx, cy);
    const lx = tx - cx * CHUNK_SIZE;
    const ly = ty - cy * CHUNK_SIZE;
    const i = ly * CHUNK_SIZE + lx;
    return { terrain: chunk.terrain[i] as Terrain, decor: chunk.decor[i] as Decor };
  }

  isSolidTile(t: Terrain): boolean {
    return t === Terrain.Water;
  }

  isSolidAtWorld(worldX: number, worldY: number): boolean {
    return this.isSolidTile(this.getTile(Math.floor(worldX / TILE_SIZE), Math.floor(worldY / TILE_SIZE)).terrain);
  }
}
