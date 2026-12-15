import { TILE_SIZE } from '../core/constants';
import { WorldChunks } from './worldChunks';

/** Samples corners + edge midpoints of a circle against solid tiles. */
export function isSolidCircle(
  world: WorldChunks,
  x: number,
  y: number,
  radius: number,
): boolean {
  return (
    world.isSolidAtWorld(x - radius, y - radius) ||
    world.isSolidAtWorld(x + radius, y - radius) ||
    world.isSolidAtWorld(x - radius, y + radius) ||
    world.isSolidAtWorld(x + radius, y + radius) ||
    world.isSolidAtWorld(x, y + radius) ||
    world.isSolidAtWorld(x, y - radius) ||
    world.isSolidAtWorld(x - radius, y) ||
    world.isSolidAtWorld(x + radius, y)
  );
}

/**
 * Pushes a circle out of any solid tile it overlaps, scanning the
 * 3x3 tile neighborhood. World is infinite, so no bounds clamp.
 */
export function resolveCollision(
  world: WorldChunks,
  pos: { x: number; y: number },
  radius: number,
): void {
  const minTx = Math.floor((pos.x - radius) / TILE_SIZE);
  const maxTx = Math.floor((pos.x + radius) / TILE_SIZE);
  const minTy = Math.floor((pos.y - radius) / TILE_SIZE);
  const maxTy = Math.floor((pos.y + radius) / TILE_SIZE);

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const { terrain } = world.getTile(tx, ty);
      if (!world.isSolidTile(terrain)) continue;

      const left = tx * TILE_SIZE;
      const top = ty * TILE_SIZE;
      const right = left + TILE_SIZE;
      const bottom = top + TILE_SIZE;
      const nearestX = Math.max(left, Math.min(pos.x, right));
      const nearestY = Math.max(top, Math.min(pos.y, bottom));
      const dx = pos.x - nearestX;
      const dy = pos.y - nearestY;
      const distSq = dx * dx + dy * dy;
      if (distSq >= radius * radius) continue;

      if (distSq === 0) {
        // Center inside the solid tile: push out along the shallowest edge.
        const dists = [
          { d: pos.x - left, x: -1, y: 0 },
          { d: right - pos.x, x: 1, y: 0 },
          { d: pos.y - top, x: 0, y: -1 },
          { d: bottom - pos.y, x: 0, y: 1 },
        ].sort((a, b) => a.d - b.d)[0];
        pos.x += dists.x * (dists.d + radius);
        pos.y += dists.y * (dists.d + radius);
        continue;
      }

      const dist = Math.sqrt(distSq);
      const push = radius - dist;
      pos.x += (dx / dist) * push;
      pos.y += (dy / dist) * push;
    }
  }
}

/** Finds a walkable spawn point near the requested world position. */
export function findSafeSpawn(
  world: WorldChunks,
  startX: number,
  startY: number,
  radius: number,
  maxSpiral = 40,
): { x: number; y: number } {
  const startTx = Math.floor(startX / TILE_SIZE);
  const startTy = Math.floor(startY / TILE_SIZE);
  for (let d = 0; d <= maxSpiral; d++) {
    for (let ty = startTy - d; ty <= startTy + d; ty++) {
      for (let tx = startTx - d; tx <= startTx + d; tx++) {
        if (Math.max(Math.abs(tx - startTx), Math.abs(ty - startTy)) !== d) continue;
        const wx = tx * TILE_SIZE + TILE_SIZE / 2;
        const wy = ty * TILE_SIZE + TILE_SIZE / 2;
        if (!isSolidCircle(world, wx, wy, radius)) {
          return { x: wx, y: wy };
        }
      }
    }
  }
  return { x: startX, y: startY };
}
