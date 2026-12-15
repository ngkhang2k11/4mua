export interface InputState {
  /** Normalized move direction: -1..1 per axis, magnitude <= 1. */
  moveX: number;
  moveY: number;
}

const KEY_MAP: Record<string, 'up' | 'down' | 'left' | 'right'> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export class InputManager {
  private keys = new Set<string>();
  private touchVector: { x: number; y: number } | null = null;

  private readonly keyDown = (e: KeyboardEvent) => {
    const dir = KEY_MAP[e.code];
    if (dir) {
      this.keys.add(dir);
      e.preventDefault();
    }
  };

  private readonly keyUp = (e: KeyboardEvent) => {
    const dir = KEY_MAP[e.code];
    if (dir) this.keys.delete(dir);
  };

  private readonly blur = () => this.keys.clear();

  attach(): void {
    window.addEventListener('keydown', this.keyDown);
    window.addEventListener('keyup', this.keyUp);
    window.addEventListener('blur', this.blur);
  }

  detach(): void {
    window.removeEventListener('keydown', this.keyDown);
    window.removeEventListener('keyup', this.keyUp);
    window.removeEventListener('blur', this.blur);
  }

  setTouchVector(x: number, y: number): void {
    this.touchVector = { x, y };
  }

  clearTouchVector(): void {
    this.touchVector = null;
  }

  getState(): InputState {
    let x = 0;
    let y = 0;
    if (this.keys.has('left')) x -= 1;
    if (this.keys.has('right')) x += 1;
    if (this.keys.has('up')) y -= 1;
    if (this.keys.has('down')) y += 1;
    if (this.touchVector) {
      x += this.touchVector.x;
      y += this.touchVector.y;
    }
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { moveX: x, moveY: y };
  }
}
