import { useState } from 'react';
import { TitleScreen } from '@/components/TitleScreen';
import { GameCanvas } from '@/components/GameCanvas';
import { SeasonId } from '@/game/world/seasons';

export default function App() {
  const [screen, setScreen] = useState<{ name: 'title' | 'game'; season: SeasonId }>({
    name: 'title',
    season: 'spring',
  });

  return (
    <div className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-[#141820]">
      {screen.name === 'title' ? (
        <TitleScreen onStart={(season) => setScreen({ name: 'game', season })} />
      ) : (
        <GameCanvas
          season={screen.season}
          onExit={() => setScreen({ name: 'title', season: screen.season })}
        />
      )}
    </div>
  );
}
