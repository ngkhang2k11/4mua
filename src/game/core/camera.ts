import { CAMERA_LERP } from './constants';
import { clamp, lerp } from './math';

/**
 * Camera for an unbounded world: smooth follow, no world-edge clamp.
 * Keep-safe: viewWidth/viewHeight drive culling and weather.
 */
export class Camera {
  x = 0;
  y = 0;
  viewWidth = 0;
  viewHeight = 0;

  snapTo(targetX: number, targetY: number): void {
    this.x = targetX - this.viewWidth / 2;
    this.y = targetY - this.viewHeight / 2;
  }

  follow(targetX: number, targetY: number, dt: number): void {
    const desiredX = targetX - this.viewWidth / 2;
    const desiredY = targetY - this.viewHeight / 2;
    const t = 1 - Math.pow(1 - CAMERA_LERP, dt * 60);
    this.x = lerp(this.x, desiredX, t);
    this.y = lerp(this.y, desiredY, t);
  }

  resize(viewWidth: number, viewHeight: number): void {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
  }
}
