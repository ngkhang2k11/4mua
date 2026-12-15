import { COLORS, TILE_SIZE } from '../core/constants';
import { SeasonConfig } from '../world/seasons';
import { Decor, Terrain, WorldChunks, CHUNK_SIZE } from '../world/worldChunks';
import { PlayerState } from '../entities/player';

export const MINIMAP_SIZE = 112; // CSS pixels
const VIEW_RANGE_TILES = 28; // tiles shown around the player (total span)

/**
 * Minimap for the infinite chunked world. Bakes one 32x32 offscreen
 * canvas per chunk (cached), then samples the window around the player
 * each frame — so it updates automatically when crossing chunk borders.
 */
export class Minimap {
  private chunkBuffers = new Map<string, HTMLCanvasElement>();

  constructor(
    private world: WorldChunks,
    private season: () => SeasonConfig,
    private player: PlayerState,
  ) {}

  private bakeChunk(cx: number, cy: number): HTMLCanvasElement {
    const key = `${cx},${cy}`;
    let buf = this.chunkBuffers.get(key);
    if (buf) return buf;
    const chunk = this.world.getChunk(cx, cy);
    buf = document.createElement('canvas');
    buf.width = CHUNK_SIZE;
    buf.height = CHUNK_SIZE;
    const ctx = buf.getContext('2d')!;
    const pal = this.season().palette;
    for (let ly = 0; ly < CHUNK_SIZE; ly++) {
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const i = ly * CHUNK_SIZE + lx;
        const t = chunk.terrain[i] as Terrain;
        let color: string;
        if (t === Terrain.Water) color = pal.waterDark;
        else if (t === Terrain.Shore) color = pal.shore;
        else if (t === Terrain.Ice) color = pal.ice;
        else color = pal.plainDark;
        ctx.fillStyle = color;
        ctx.fillRect(lx, ly, 1, 1);
        const d = chunk.decor[i];
        if (d === Decor.Tree) {
          ctx.fillStyle = pal.treeLeavesDark;
          ctx.fillRect(lx, ly, 1, 1);
        } else if (d === Decor.Rock) {
          ctx.fillStyle = pal.rock;
          ctx.fillRect(lx, ly, 1, 1);
        } else if (d === Decor.Special) {
          ctx.fillStyle = pal.special;
          ctx.fillRect(lx, ly, 1, 1);
        }
      }
    }
    this.chunkBuffers.set(key, buf);
    return buf;
  }

  invalidateSeason(): void {
    this.chunkBuffers.clear();
  }

  render(ctx: CanvasRenderingContext2D): void {
    const pal = this.season().palette;
    const scale = MINIMAP_SIZE / VIEW_RANGE_TILES;
    const playerTx = this.player.x / TILE_SIZE;
    const playerTy = this.player.y / TILE_SIZE;
    const x0 = Math.floor(playerTx - VIEW_RANGE_TILES / 2);
    const y0 = Math.floor(playerTy - VIEW_RANGE_TILES / 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE);
    ctx.clip();

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = COLORS.minimapBg;
    ctx.fillRect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE);

    // Draw only the chunks intersecting the minimap window.
    const c0x = Math.floor(x0 / CHUNK_SIZE);
    const c1x = Math.floor((x0 + VIEW_RANGE_TILES) / CHUNK_SIZE);
    const c0y = Math.floor(y0 / CHUNK_SIZE);
    const c1y = Math.floor((y0 + VIEW_RANGE_TILES) / CHUNK_SIZE);
    for (let cy = c0y; cy <= c1y; cy++) {
      for (let cx = c0x; cx <= c1x; cx++) {
        const buf = this.bakeChunk(cx, cy);
        const dx = Math.round((cx * CHUNK_SIZE - x0) * scale);
        const dy = Math.round((cy * CHUNK_SIZE - y0) * scale);
        ctx.drawImage(buf, dx, dy, CHUNK_SIZE * scale, CHUNK_SIZE * scale);
      }
    }

    // Player marker (blinking dot).
    const blink = Math.sin(performance.now() / 250) > 0;
    ctx.fillStyle = blink ? '#ffffff' : '#ffe14d';
    ctx.fillRect(MINIMAP_SIZE / 2 - 2, MINIMAP_SIZE / 2 - 2, 4, 4);

    ctx.restore();

    // Frame.
    ctx.strokeStyle = COLORS.minimapBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, MINIMAP_SIZE - 2, MINIMAP_SIZE - 2);
  }
}
