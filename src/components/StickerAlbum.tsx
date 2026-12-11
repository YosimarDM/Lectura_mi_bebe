import React from 'react';
import { UserProgress } from '../types/curriculum';
import { STICKERS } from '../data/stickers';
import { WORLDS } from '../data/worlds';
import { playPop, playSuccess } from '../services/soundEffects';
import { speak } from '../services/speechService';

interface StickerAlbumProps {
  progress: UserProgress;
  onBack: () => void;
}

export const StickerAlbum: React.FC<StickerAlbumProps> = ({ progress, onBack }) => {
  const { settings, unlockedStickers } = progress;

  return (
    <div className="album-screen">
      <header className="world-header">
        <button
          type="button"
          className="back-btn"
          onClick={() => {
            playPop(settings.soundEnabled);
            onBack();
          }}
        >
          ⬅ Inicio
        </button>
        <div className="world-header-title">
          <h1>🏆 Álbum de {settings.childName}</h1>
          <p>
            Has conseguido {unlockedStickers.length} de {STICKERS.length} stickers. ¡Toca tus stickers para escucharlos!
          </p>
        </div>
      </header>

      <div className="album-sections">
        {WORLDS.map((world) => {
          const worldStickers = STICKERS.filter((s) => s.worldId === world.id);
          return (
            <section key={world.id} className="album-world-section">
              <h2 style={{ color: world.primaryColor }}>{world.name}</h2>
              <div className="stickers-grid">
                {worldStickers.map((sticker) => {
                  const unlocked = unlockedStickers.includes(sticker.id);
                  return (
                    <button
                      key={sticker.id}
                      type="button"
                      className={`sticker-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}
                      onClick={() => {
                        if (unlocked) {
                          playSuccess(settings.soundEnabled);
                          speak(`${sticker.name}. ${sticker.phrase}`, {
                            rate: settings.speechRate,
                            voiceURI: settings.voiceURI,
                          });
                        } else {
                          playPop(settings.soundEnabled);
                          speak(`Completa un nivel en ${world.name} para ganar este sticker.`, {
                            rate: settings.speechRate,
                            voiceURI: settings.voiceURI,
                          });
                        }
                      }}
                    >
                      <span className="sticker-emoji">{unlocked ? sticker.emoji : '❓'}</span>
                      <span className="sticker-name">{unlocked ? sticker.name : 'Por descubrir'}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
