import { InputManager } from '../core/input';

export interface JoystickVisual {
  active: boolean;
  baseX: number;
  baseY: number;
  knobX: number;
  knobY: number;
  radius: number;
}

const KNOB_MAX = 40;
const DEAD_ZONE = 6;

/**
 * Virtual joystick for touch devices. Renders itself onto the game canvas
 * so everything stays in one draw pass.
 */
export class Joystick {
  private visual: JoystickVisual = {
    active: false,
    baseX: 0,
    baseY: 0,
    knobX: 0,
    knobY: 0,
    radius: 56,
  };
  private pointerId: number | null = null;

  constructor(private input: InputManager) {}

  attach(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onUp);
    canvas.addEventListener('pointerleave', this.onUp);
  }

  detach(canvas?: HTMLCanvasElement): void {
    if (canvas) {
      canvas.removeEventListener('pointerdown', this.onDown);
      canvas.removeEventListener('pointermove', this.onMove);
      canvas.removeEventListener('pointerup', this.onUp);
      canvas.removeEventListener('pointercancel', this.onUp);
      canvas.removeEventListener('pointerleave', this.onUp);
    }
    this.input.clearTouchVector();
  }

  private onDown = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch') return;
    if (this.pointerId !== null) return;
    this.pointerId = e.pointerId;
    this.visual.active = true;
    this.visual.baseX = e.clientX;
    this.visual.baseY = e.clientY;
    this.visual.knobX = e.clientX;
    this.visual.knobY = e.clientY;
  };

  private onMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    let dx = e.clientX - this.visual.baseX;
    let dy = e.clientY - this.visual.baseY;
    const len = Math.hypot(dx, dy);
    if (len > KNOB_MAX) {
      dx = (dx / len) * KNOB_MAX;
      dy = (dy / len) * KNOB_MAX;
    }
    this.visual.knobX = this.visual.baseX + dx;
    this.visual.knobY = this.visual.baseY + dy;

    if (len < DEAD_ZONE) {
      this.input.setTouchVector(0, 0);
    } else {
      const norm = Math.min(1, len / KNOB_MAX);
      this.input.setTouchVector((dx / len) * norm, (dy / len) * norm);
    }
  };

  private onUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.visual.active = false;
    this.input.clearTouchVector();
  };

  /** Called at the end of the render pass; draws in screen space. */
  render(ctx: CanvasRenderingContext2D): void {
    if (!this.visual.active) return;
    const v = this.visual;
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(v.baseX, v.baseY, v.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#f5f1e6';
    ctx.beginPath();
    ctx.arc(v.knobX, v.knobY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
