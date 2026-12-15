import { TILE_SIZE } from '../core/constants';
import { Camera } from '../core/camera';
import { SeasonConfig } from './seasons';
import { Decor, Terrain, WorldChunks, CHUNK_SIZE } from './worldChunks';

export interface Viewport {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Visible global tile range, padded so off-screen edges stay covered. */
export function getVisibleTileRange(camera: Camera, pad = 1): Viewport {
  const x0 = Math.floor(camera.x / TILE_SIZE) - pad;
  const y0 = Math.floor(camera.y / TILE_SIZE) - pad;
  const x1 = Math.floor((camera.x + camera.viewWidth) / TILE_SIZE) + pad;
  const y1 = Math.floor((camera.y + camera.viewHeight) / TILE_SIZE) + pad;
  return { x0, y0, x1, y1 };
}

function drawTileBase(
  ctx: CanvasRenderingContext2D,
  season: SeasonConfig,
  terrain: Terrain,
  px: number,
  py: number,
  tx: number,
  ty: number,
): void {
  const pal = season.palette;
  let color: string;
  let accent: string | null = null;
  switch (terrain) {
    case Terrain.Plain: {
      const v = (tx * 7 + ty * 13) % 3;
      color = v === 0 ? pal.plainLight : v === 1 ? pal.plainDark : pal.plainAccent;
      accent = pal.plainDark;
      break;
    }
    case Terrain.Shore:
      color = pal.shore;
      accent = pal.rockDark;
      break;
    case Terrain.Water:
      color = pal.water;
      accent = pal.waterDark;
      break;
    case Terrain.Ice:
      color = pal.ice;
      accent = pal.iceCrack;
      break;
    default:
      color = pal.plainLight;
  }
  ctx.fillStyle = color;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  if (accent) {
    const s = (tx * 31 + ty * 17) % 5;
    ctx.fillStyle = accent;
    ctx.fillRect(px + 4 + s * 4, py + 6 + ((s * 5) % 20), 2, 2);
    ctx.fillRect(px + 20 - s * 2, py + 24 - ((s * 3) % 14), 2, 2);
  }
}

function drawTree(ctx: CanvasRenderingContext2D, season: SeasonConfig, px: number, py: number): void {
  const pal = season.palette;
  ctx.fillStyle = pal.treeTrunk;
  ctx.fillRect(px + 13, py + 18, 6, 12);
  ctx.fillStyle = pal.treeLeavesDark;
  ctx.fillRect(px + 6, py + 10, 20, 10);
  ctx.fillStyle = pal.treeLeaves;
  ctx.fillRect(px + 8, py + 2, 16, 10);
  ctx.fillRect(px + 4, py + 8, 24, 6);
  if (pal.treeSnow) {
    ctx.fillStyle = pal.treeSnow;
    ctx.fillRect(px + 8, py + 2, 16, 3);
    ctx.fillRect(px + 4, py + 8, 24, 2);
  }
}

function drawRock(ctx: CanvasRenderingContext2D, season: SeasonConfig, px: number, py: number): void {
  const pal = season.palette;
  ctx.fillStyle = pal.rockDark;
  ctx.fillRect(px + 7, py + 18, 18, 10);
  ctx.fillStyle = pal.rock;
  ctx.fillRect(px + 9, py + 12, 14, 8);
  ctx.fillRect(px + 12, py + 8, 8, 5);
}

function drawSpecial(ctx: CanvasRenderingContext2D, season: SeasonConfig, px: number, py: number): void {
  const pal = season.palette;
  ctx.fillStyle = pal.specialAlt;
  ctx.fillRect(px + 10, py + 20, 12, 8);
  ctx.fillStyle = pal.special;
  ctx.fillRect(px + 8, py + 14, 16, 7);
  ctx.fillRect(px + 12, py + 10, 8, 5);
}

/**
 * Draws every visible tile across the chunks overlapping the viewport.
 * Decor is drawn per row so lower sprites overlap upper ones.
 */
export function drawWorld(
  ctx: CanvasRenderingContext2D,
  world: WorldChunks,
  season: SeasonConfig,
  camera: Camera,
): void {
  const { x0, y0, x1, y1 } = getVisibleTileRange(camera);

  // Pass 1: terrain bases (visible tiles only).
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const chunk = world.getChunk(
        Math.floor(tx / CHUNK_SIZE),
        Math.floor(ty / CHUNK_SIZE),
      );
      const lx = ((tx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      const ly = ((ty % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      const i = ly * CHUNK_SIZE + lx;
      drawTileBase(ctx, season, chunk.terrain[i] as Terrain, tx * TILE_SIZE, ty * TILE_SIZE, tx, ty);
    }
  }

  // Pass 2: decor, row by row.
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const chunk = world.getChunk(
        Math.floor(tx / CHUNK_SIZE),
        Math.floor(ty / CHUNK_SIZE),
      );
      const lx = ((tx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      const ly = ((ty % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
      const d = chunk.decor[ly * CHUNK_SIZE + lx];
      if (d === Decor.None) continue;
      const px = tx * TILE_SIZE;
      const py = ty * TILE_SIZE;
      if (d === Decor.Tree) drawTree(ctx, season, px, py - 8);
      else if (d === Decor.Rock) drawRock(ctx, season, px, py);
      else if (d === Decor.Special) drawSpecial(ctx, season, px, py);
    }
  }
}
