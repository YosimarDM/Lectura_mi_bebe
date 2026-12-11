import React from 'react';
import { Level, UserProgress, WorldTheme } from '../types/curriculum';
import { getLevelsByWorld, isLevelUnlocked } from '../data/worlds';
import { playPop } from '../services/soundEffects';
import { speak } from '../services/speechService';
import { WorldMascot } from './illustrations/WorldMascots';

interface LevelSelectProps {
  world: WorldTheme;
  progress: UserProgress;
  onBack: () => void;
  onStartLevel: (level: Level) => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({
  world,
  progress,
  onBack,
  onStartLevel,
}) => {
  const levels = getLevelsByWorld(world.id);
  const { settings } = progress;
  const isDark = world.id === 'space';

  return (
    <div className={`world-screen ${isDark ? 'is-dark' : ''}`} style={{ background: world.bgGradient }}>
      <header className="world-header">
        <button
          type="button"
          className="back-btn"
          onClick={() => {
            playPop(settings.soundEnabled);
            onBack();
          }}
        >
          ⬅ Mundos
        </button>
        <div className="world-header-title">
          <span className="world-stage-badge" style={{ backgroundColor: world.primaryColor }}>
            {world.stageLabel}
          </span>
          <h1>{world.name}</h1>
        </div>
        <WorldMascot worldId={world.id} size={74} />
      </header>

      <div className="levels-path">
        {levels.map((level) => {
          const unlocked = isLevelUnlocked(level, progress.completedLevels, settings.freeMode);
          const stars = progress.completedLevels[level.id]?.stars ?? 0;

          return (
            <button
              key={level.id}
              type="button"
              className={`level-node ${unlocked ? 'is-unlocked' : 'is-locked'} ${stars > 0 ? 'is-done' : ''}`}
              style={{ borderColor: unlocked ? world.primaryColor : '#CBD5E1' }}
              onClick={() => {
                playPop(settings.soundEnabled);
                if (unlocked) {
                  onStartLevel(level);
                } else {
                  speak('Completa el nivel anterior para abrir este desafío.', {
                    rate: settings.speechRate,
                    voiceURI: settings.voiceURI,
                  });
                }
              }}
            >
              <div className="level-number" style={{ backgroundColor: unlocked ? world.primaryColor : '#94A3B8' }}>
                {unlocked ? level.order : '🔒'}
              </div>
              <div className="level-emoji">{level.emoji}</div>
              <div className="level-info">
                <h3>{level.title}</h3>
                <p>{level.subtitle}</p>
              </div>
              <div className="level-stars" aria-label={`${stars} de 3 estrellas`}>
                {[1, 2, 3].map((n) => (
                  <span key={n} className={n <= stars ? 'star-on' : 'star-off'}>
                    ★
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
