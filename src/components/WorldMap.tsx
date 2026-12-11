import React from 'react';
import { UserProgress, WorldId } from '../types/curriculum';
import { getLevelsByWorld, isWorldUnlocked, WORLDS } from '../data/worlds';
import { getTotalStars } from '../services/storageService';
import { speak } from '../services/speechService';
import { playPop } from '../services/soundEffects';
import { WorldMascot } from './illustrations/WorldMascots';

interface WorldMapProps {
  progress: UserProgress;
  onSelectWorld: (worldId: WorldId) => void;
  onOpenAlbum: () => void;
  onOpenMascot: () => void;
  onOpenQuickMode: (mode: 'trace-name' | 'family-words' | 'read-aloud' | 'review-mission') => void;
  onOpenParents: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  progress,
  onSelectWorld,
  onOpenAlbum,
  onOpenMascot,
  onOpenQuickMode,
  onOpenParents,
}) => {
  const totalStars = getTotalStars(progress);
  const { settings, mascot } = progress;
  const struggleCount = Object.keys(progress.struggleItems).length;

  const handleGreet = () => {
    playPop(settings.soundEnabled);
    speak(`¡Hola ${settings.childName}! ¿A qué mundo quieres viajar hoy?`, {
      rate: settings.speechRate,
      voiceURI: settings.voiceURI,
    });
  };

  return (
    <div className="home-container">
      <header className="top-bar">
        <button type="button" className="brand-pill" onClick={handleGreet} aria-label="Escuchar saludo">
          <span className="brand-speaker">🔊</span>
          <span>¡Hola, {settings.childName}!</span>
        </button>

        <div className="top-actions">
          <button
            type="button"
            className="stat-pill"
            onClick={() => {
              playPop(settings.soundEnabled);
              onOpenAlbum();
            }}
          >
            <span>⭐ {totalStars}</span>
            <span className="divider-dot">·</span>
            <span>🏆 Álbum ({progress.unlockedStickers.length})</span>
          </button>

          <button
            type="button"
            className="parent-btn"
            onClick={() => {
              playPop(settings.soundEnabled);
              onOpenParents();
            }}
            aria-label="Panel de padres"
            title="Panel de padres"
          >
            ⚙️ Padres
          </button>
        </div>
      </header>

      <section className="hero-banner hero-with-mascot">
        <button
          type="button"
          className="hero-mascot-btn"
          onClick={() => {
            playPop(settings.soundEnabled);
            onOpenMascot();
          }}
          aria-label="Personalizar mi mascota"
        >
          <WorldMascot worldId={mascot.companion} accessory={mascot.accessory} size={96} />
          <span className="hero-mascot-tag">✨ Mi Mascota</span>
        </button>
        <div className="hero-text">
          <h1>Aventura Lectora</h1>
          <p>Elige un mundo o un taller rápido para jugar, escuchar y aprender a leer</p>
        </div>
      </section>

      <section className="quick-activities-bar" aria-label="Talleres rápidos">
        <button
          type="button"
          className="quick-pill quick-trace"
          onClick={() => {
            playPop(settings.soundEnabled);
            onOpenQuickMode('trace-name');
          }}
        >
          <span className="quick-icon">✍️</span>
          <span>Trazar mi Nombre</span>
        </button>

        <button
          type="button"
          className="quick-pill quick-family"
          onClick={() => {
            playPop(settings.soundEnabled);
            onOpenQuickMode('family-words');
          }}
        >
          <span className="quick-icon">👨‍👩‍👦</span>
          <span>Palabras de mi Familia</span>
        </button>

        <button
          type="button"
          className="quick-pill quick-mic"
          onClick={() => {
            playPop(settings.soundEnabled);
            onOpenQuickMode('read-aloud');
          }}
        >
          <span className="quick-icon">🎤</span>
          <span>Leer en Voz Alta</span>
        </button>

        <button
          type="button"
          className="quick-pill quick-review"
          onClick={() => {
            playPop(settings.soundEnabled);
            onOpenQuickMode('review-mission');
          }}
        >
          <span className="quick-icon">🎯</span>
          <span>
            Misión de Repaso {struggleCount > 0 ? `(${struggleCount})` : ''}
          </span>
        </button>
      </section>

      <main className="worlds-grid">
        {WORLDS.map((world) => {
          const levels = getLevelsByWorld(world.id);
          const completedCount = levels.filter((l) => Boolean(progress.completedLevels[l.id])).length;
          const worldStars = levels.reduce((sum, l) => sum + (progress.completedLevels[l.id]?.stars ?? 0), 0);
          const unlocked = isWorldUnlocked(world.id, progress.completedLevels, settings.freeMode);
          const isDarkBg = world.id === 'space';

          return (
            <button
              key={world.id}
              type="button"
              className={`world-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${isDarkBg ? 'is-dark' : ''}`}
              style={{ background: world.bgGradient, borderColor: world.primaryColor }}
              onClick={() => {
                playPop(settings.soundEnabled);
                if (unlocked) {
                  speak(world.greeting, { rate: settings.speechRate, voiceURI: settings.voiceURI });
                  onSelectWorld(world.id);
                } else {
                  speak(
                    `Completa los niveles del mundo anterior para abrir ${world.name}, o pide a papá o mamá activar el Modo Libre.`,
                    { rate: settings.speechRate, voiceURI: settings.voiceURI }
                  );
                }
              }}
            >
              <div className="world-card-top">
                <span className="world-stage-badge" style={{ backgroundColor: world.primaryColor }}>
                  {world.stageLabel}
                </span>
                {!unlocked && <span className="lock-badge">🔒</span>}
              </div>

              <div className="world-card-body">
                <WorldMascot worldId={world.id} size={92} />
                <div className="world-card-info">
                  <h2>{world.name}</h2>
                  <p>{world.description}</p>
                </div>
              </div>

              <div className="world-card-footer">
                <span>
                  {completedCount}/{levels.length} niveles
                </span>
                <span>⭐ {worldStars}/{levels.length * 3}</span>
              </div>
            </button>
          );
        })}
      </main>
    </div>
  );
};
