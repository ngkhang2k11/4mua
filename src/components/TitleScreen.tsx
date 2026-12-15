import { SeasonId, SEASONS, SEASON_IDS } from '@/game/world/seasons';

const SWATCH: Record<SeasonId, string[]> = {
  spring: ['#8fd45e', '#f2a0c0', '#5aa9e6'],
  summer: ['#58b368', '#2fa3d9', '#ffd23f'],
  autumn: ['#e0a458', '#d95f2b', '#4a7ba6'],
  winter: ['#eef3f7', '#bcd8ea', '#4a7ba6'],
};

interface TitleScreenProps {
  onStart: (season: SeasonId) => void;
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 bg-[#141820] px-6">
      <div className="text-center">
        <p className="font-mono text-xs tracking-[0.35em] text-[#8fd45e]">
          A PIXEL ADVENTURE
        </p>
        <h1 className="mt-4 text-5xl font-bold leading-[120%] tracking-tight text-[#f5f1e6] sm:text-6xl">
          FOUR SEASONS
          <span className="block text-[#e8d59b]">WORLD</span>
        </h1>
      </div>

      <div className="flex w-full max-w-md flex-col items-center gap-4">
        <p className="font-mono text-[11px] tracking-[0.25em] text-[#f5f1e6]/60">
          CHOOSE YOUR WORLD
        </p>
        <div className="grid w-full grid-cols-2 gap-3">
          {SEASON_IDS.map((id) => {
            const cfg = SEASONS[id];
            return (
              <button
                key={id}
                onClick={() => onStart(id)}
                className="group border-2 border-[#e8e2d0]/40 bg-[#1c222c] px-4 py-3 text-left transition-transform hover:-translate-y-0.5 hover:border-[#e8e2d0]"
              >
                <div className="flex items-center gap-2">
                  {SWATCH[id].map((c) => (
                    <span key={c} className="h-3 w-3" style={{ background: c }} />
                  ))}
                </div>
                <span className="mt-2 block font-mono text-sm font-bold tracking-widest text-[#f5f1e6]">
                  {cfg.label.replace(' World', '').toUpperCase()}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-center font-mono text-[11px] leading-[150%] text-[#f5f1e6]/60">
          WASD or Arrow Keys to move.
          <br />
          On mobile, touch and drag anywhere.
          <br />
          Press Q in game to switch worlds.
        </p>
      </div>
    </div>
  );
}
