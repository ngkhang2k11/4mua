export const TILE_SIZE = 32;

export const CAMERA_LERP = 0.12;
export const PLAYER_SPEED = 140; // pixels per second
export const DIAGONAL_FACTOR = 1 / Math.SQRT2;

export const MAP_WIDTH = 60; // tiles
export const MAP_HEIGHT = 60; // tiles

export const CANVAS_RENDER_SCALE = 2; // integer pixel-art scale

export const COLORS = {
  grassLight: '#7ec850',
  grassDark: '#6db34a',
  grassAccent: '#8fd45e',
  dirt: '#c2a06b',
  dirtDark: '#a98254',
  sand: '#e8d59b',
  water: '#4a90d9',
  waterDark: '#3a76b5',
  treeTrunk: '#7a5230',
  treeLeaves: '#3e8948',
  treeLeavesDark: '#2f6d3a',
  rock: '#9a9a9a',
  rockDark: '#7c7c7c',
  playerSkin: '#f2c49b',
  playerHair: '#5a3a24',
  playerShirt: '#d9534f',
  playerPants: '#3b6ea5',
  playerShoes: '#4a3226',
  minimapBg: 'rgba(20, 24, 32, 0.85)',
  minimapBorder: '#e8e2d0',
  hudText: '#f5f1e6',
  hudBg: '#1a1f16',
} as const;
