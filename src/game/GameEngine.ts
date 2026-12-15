import { COLORS, DIAGONAL_FACTOR, PLAYER_SPEED, TILE_SIZE } from './core/constants';
import { Camera } from './core/camera';
import { InputManager } from './core/input';
import { createPlayer, drawPlayer, PLAYER_RADIUS, PlayerState } from './entities/player';
import { SEASON_IDS, SeasonConfig, SeasonId, SEASONS } from './world/seasons';
import { CHUNK_SIZE, WorldChunks } from './world/worldChunks';
import { drawWorld } from './world/worldRenderer';
import { findSafeSpawn, isSolidCircle, resolveCollision } from './world/collision';
import { MINIMAP_SIZE, Minimap } from './ui/minimap';
import { Joystick } from './ui/joystick';
import { Weather } from './ui/weather';

export interface GameCallbacks {
  onFps?: (fps: number) => void;
}

/**
 * Owns the canvas, the game loop, and every world system.
 * React only mounts/unmounts it; all per-frame state stays here
 * so future systems (entities, portals, multiplayer) plug into update().
 */
export class GameEngine {
  private ctx: CanvasRenderingContext2D;
  private world: WorldChunks;
  private season: SeasonConfig;
  private player: PlayerState;
  private camera: Camera;
  private minimap: Minimap;
  private joystick: Joystick;
  private weather: Weather;

  private rafId = 0;
  private lastTime = 0;
  private running = false;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private time = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private input: InputManager,
    private seasonId: SeasonId = 'spring',
    private callbacks: GameCallbacks = {},
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;

    this.season = SEASONS[seasonId];
    this.world = new WorldChunks(this.season, 20261215);

    this.player = createPlayer(0, 0);
    const spawn = findSafeSpawn(this.world, 0, 0, PLAYER_RADIUS);
    this.player.x = spawn.x;
    this.player.y = spawn.y;

    this.camera = new Camera();
    this.minimap = new Minimap(this.world, () => this.season, this.player);
    this.joystick = new Joystick(input);
    this.weather = new Weather(this.season.weather, this.season.weatherCount);

    this.resize();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.input.attach();
    this.joystick.attach(this.canvas);
    this.camera.snapTo(this.player.x, this.player.y);
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.joystick.detach(this.canvas);
    this.input.detach();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.camera.resize(w, h);
    this.weather.resize(w, h);
    this.camera.snapTo(this.player.x, this.player.y);
  }

  /** Teleports the player to a season world; keeps everything else intact. */
  travelTo(seasonId: SeasonId): void {
    const next = SEASONS[seasonId];
    if (seasonId === this.season.id) return;
    this.season = next;
    this.world.setSeason(next);
    this.minimap.invalidateSeason();
    this.weather = new Weather(next.weather, next.weatherCount);
    this.weather.resize(this.camera.viewWidth, this.camera.viewHeight);
    const spawn = findSafeSpawn(this.world, 0, 0, PLAYER_RADIUS);
    this.player.x = spawn.x;
    this.player.y = spawn.y;
    this.camera.snapTo(this.player.x, this.player.y);
  }

  cycleSeason(): void {
    const idx = SEASON_IDS.indexOf(this.season.id);
    this.travelTo(SEASON_IDS[(idx + 1) % SEASON_IDS.length]);
  }

  private loop = (now: number): void => {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    this.time = now;

    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.5) {
      this.callbacks.onFps?.(Math.round(this.fpsFrames / this.fpsAccum));
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    this.update(dt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    const { moveX, moveY } = this.input.getState();

    let dx = moveX * PLAYER_SPEED * dt;
    let dy = moveY * PLAYER_SPEED * dt;
    // Normalize diagonals so corner movement is not faster.
    if (moveX !== 0 && moveY !== 0) {
      dx *= DIAGONAL_FACTOR;
      dy *= DIAGONAL_FACTOR;
    }

    this.player.moving = dx !== 0 || dy !== 0;
    if (this.player.moving) {
      if (Math.abs(moveX) > Math.abs(moveY)) {
        this.player.facing = moveX > 0 ? 'right' : 'left';
      } else {
        this.player.facing = moveY > 0 ? 'down' : 'up';
      }
      this.player.animTime += dt;
    }

    // Proposed movement, then collision resolution (circle vs solid tiles).
    const next = { x: this.player.x + dx, y: this.player.y + dy };
    if (dx !== 0 && isSolidCircle(this.world, next.x, this.player.y, PLAYER_RADIUS)) {
      next.x = this.player.x;
    }
    if (dy !== 0 && isSolidCircle(this.world, next.x, next.y, PLAYER_RADIUS)) {
      next.y = this.player.y;
    }
    resolveCollision(this.world, next, PLAYER_RADIUS);
    this.player.x = next.x;
    this.player.y = next.y;

    this.camera.follow(this.player.x, this.player.y, dt);
    this.weather.update(dt, this.time);

    // Unload chunks far away once per frame; log-free, cheap when idle.
    const pcx = Math.floor(this.player.x / (CHUNK_SIZE * TILE_SIZE));
    const pcy = Math.floor(this.player.y / (CHUNK_SIZE * TILE_SIZE));
    this.world.unloadFar(pcx, pcy, 2);
  }

  private render(): void {
    const { ctx, camera } = this;
    const w = camera.viewWidth;
    const h = camera.viewHeight;

    ctx.fillStyle = COLORS.hudBg;
    ctx.fillRect(0, 0, w, h);

    const camX = Math.round(camera.x);
    const camY = Math.round(camera.y);
    ctx.save();
    ctx.translate(-camX, -camY);
    drawWorld(ctx, this.world, this.season, camera);
    drawPlayer(ctx, this.player);
    ctx.restore();

    // Weather particles, screen space.
    this.weather.render(ctx);

    // HUD: minimap top-right.
    ctx.save();
    ctx.translate(w - MINIMAP_SIZE - 12, 12);
    this.minimap.render(ctx);
    ctx.restore();

    // Virtual joystick (touch devices), drawn last in screen space.
    this.joystick.render(ctx);

    // Coordinates + world label, minimal pixel HUD.
    ctx.font = '10px monospace';
    ctx.fillStyle = COLORS.hudText;
    ctx.textBaseline = 'top';
    const tileX = Math.floor(this.player.x / TILE_SIZE);
    const tileY = Math.floor(this.player.y / TILE_SIZE);
    ctx.fillText(`${this.season.label.toUpperCase()}`, 12, 12);
    ctx.fillText(`X ${tileX}  Y ${tileY}`, 12, 26);
  }
}
