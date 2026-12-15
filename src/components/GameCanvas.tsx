import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '@/game/GameEngine';
import { InputManager } from '@/game/core/input';
import { SeasonId } from '@/game/world/seasons';

interface GameCanvasProps {
  season: SeasonId;
  onExit: () => void;
}

export function GameCanvas({ season, onExit }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [fps, setFps] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const input = new InputManager();
    const engine = new GameEngine(canvas, input, season, { onFps: setFps });
    engineRef.current = engine;
    engine.start();

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyQ') engine.cycleSeason();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      engine.stop();
      engineRef.current = null;
    };
  }, [season]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1a1f16]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none select-none"
        style={{ imageRendering: 'pixelated' }}
      />
      <button
        onClick={onExit}
        className="absolute bottom-3 left-3 z-10 border-2 border-[#e8e2d0]/70 bg-[#141820]/80 px-3 py-1.5 font-mono text-xs text-[#f5f1e6] transition-colors hover:bg-[#141820]"
        style={{ imageRendering: 'pixelated' }}
      >
        MENU
      </button>
      <span className="pointer-events-none absolute bottom-3 right-3 z-10 font-mono text-[10px] text-[#f5f1e6]/70">
        {fps} FPS
      </span>
    </div>
  );
}
