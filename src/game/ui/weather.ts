import { WeatherKind } from '../world/seasons';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

const CONFIG: Record<WeatherKind, { colors: string[]; vx: number; vy: number; sway: number; size: number }> = {
  petals: { colors: ['#ffb7d0', '#ffd1e0', '#f2a0c0'], vx: -14, vy: 26, sway: 12, size: 3 },
  heat: { colors: ['#ffe08a', '#ffcf5a'], vx: 4, vy: -30, sway: 6, size: 2 },
  leaves: { colors: ['#d95f2b', '#e8a72a', '#a8441f'], vx: -18, vy: 34, sway: 16, size: 3 },
  snow: { colors: ['#ffffff', '#e4f2fa'], vx: -8, vy: 22, sway: 10, size: 2 },
};

/**
 * Screen-space weather particles. The pool is allocated once per session;
 * particles wrap around the viewport instead of being re-created.
 */
export class Weather {
  private particles: Particle[] = [];
  private kind: WeatherKind;
  private viewW = 0;
  private viewH = 0;

  constructor(kind: WeatherKind, count: number) {
    this.kind = kind;
    this.particles = [];
    // Particles get real positions on the first update, when the
    // viewport size is known.
    for (let i = 0; i < count; i++) {
      this.particles.push({ x: 0, y: 0, vx: 0, vy: 0, size: 0, phase: Math.random() * Math.PI * 2 });
    }
    this.initialized = false;
  }

  private initialized = false;

  resize(viewW: number, viewH: number): void {
    this.viewW = viewW;
    this.viewH = viewH;
  }

  private spawn(p: Particle, anywhere: boolean): void {
    const cfg = CONFIG[this.kind];
    p.x = Math.random() * this.viewW;
    p.y = anywhere ? Math.random() * this.viewH : (cfg.vy > 0 ? -4 : this.viewH + 4);
    p.vx = cfg.vx + (Math.random() - 0.5) * 10;
    p.vy = cfg.vy + (Math.random() - 0.5) * 8;
    p.size = cfg.size + (Math.random() < 0.3 ? 1 : 0);
  }

  update(dt: number, time: number): void {
    if (this.viewW === 0) return;
    const cfg = CONFIG[this.kind];
    if (!this.initialized) {
      for (const p of this.particles) this.spawn(p, true);
      this.initialized = true;
    }
    for (const p of this.particles) {
      p.phase += dt * 2;
      p.x += (p.vx + Math.sin(time / 700 + p.phase) * cfg.sway) * dt;
      p.y += p.vy * dt;
      if (p.y > this.viewH + 6 || p.y < -6 || p.x < -6 || p.x > this.viewW + 6) {
        this.spawn(p, false);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.initialized) return;
    const colors = CONFIG[this.kind].colors;
    ctx.save();
    for (const p of this.particles) {
      ctx.fillStyle = colors[Math.floor(p.phase * 7) % colors.length];
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.restore();
  }
}
