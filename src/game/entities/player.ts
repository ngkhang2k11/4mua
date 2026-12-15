import { COLORS, TILE_SIZE } from '../core/constants';

export type Facing = 'up' | 'down' | 'left' | 'right';

export interface PlayerState {
  x: number;
  y: number;
  facing: Facing;
  /** Animation phase, advanced while moving. */
  animTime: number;
  moving: boolean;
}

export function createPlayer(x: number, y: number): PlayerState {
  return { x, y, facing: 'down', animTime: 0, moving: false };
}

/**
 * Draws a 16x24 pixel-art character at (x, y) — its feet center.
 * Legs alternate using animTime for a simple 2-frame walk cycle.
 */
export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
): void {
  const px = Math.round(player.x - 8);
  const py = Math.round(player.y - 20); // 24 tall, feet at player.y

  const frame = player.moving ? Math.floor(player.animTime * 8) % 2 : 0;
  const legOffset = player.moving ? (frame === 0 ? 1 : -1) : 0;

  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y - 1, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs.
  ctx.fillStyle = COLORS.playerPants;
  if (player.facing === 'left' || player.facing === 'right') {
    ctx.fillRect(px + 4, py + 18, 3, 5 + legOffset);
    ctx.fillRect(px + 9, py + 18, 3, 5 - legOffset);
  } else {
    ctx.fillRect(px + 4, py + 18, 3, 5 + legOffset);
    ctx.fillRect(px + 9, py + 18, 3, 5 - legOffset);
  }

  // Shoes.
  ctx.fillStyle = COLORS.playerShoes;
  ctx.fillRect(px + 3, py + 23 + legOffset, 5, 2);
  ctx.fillRect(px + 8, py + 23 - legOffset, 5, 2);

  // Body.
  ctx.fillStyle = COLORS.playerShirt;
  ctx.fillRect(px + 3, py + 10, 10, 8);

  // Arms.
  ctx.fillStyle = COLORS.playerSkin;
  ctx.fillRect(px + 1, py + 11, 2, 6);
  ctx.fillRect(px + 13, py + 11, 2, 6);

  // Head.
  ctx.fillStyle = COLORS.playerSkin;
  ctx.fillRect(px + 4, py + 2, 8, 8);

  // Hair.
  ctx.fillStyle = COLORS.playerHair;
  ctx.fillRect(px + 3, py, 10, 3);
  ctx.fillRect(px + 3, py + 3, 2, 2);
  ctx.fillRect(px + 11, py + 3, 2, 2);

  // Eyes / face per direction.
  ctx.fillStyle = '#1a1a1a';
  if (player.facing === 'down') {
    ctx.fillRect(px + 5, py + 5, 2, 2);
    ctx.fillRect(px + 9, py + 5, 2, 2);
  } else if (player.facing === 'left') {
    ctx.fillRect(px + 4, py + 5, 2, 2);
  } else if (player.facing === 'right') {
    ctx.fillRect(px + 10, py + 5, 2, 2);
  } else {
    // Facing up: hair covers the face, no eyes.
    ctx.fillRect(px + 3, py + 2, 10, 3);
  }
}

export const PLAYER_RADIUS = 9; // collision radius in world pixels
export const PLAYER_TILE_HINT = TILE_SIZE; // semantic anchor: sprite fits in one tile
