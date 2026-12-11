import React, { useEffect } from 'react';
import { Level, Sticker, UserSettings } from '../types/curriculum';
import { playCelebration } from '../services/soundEffects';
import { speak } from '../services/speechService';

interface LevelCompleteModalProps {
  level: Level;
  stars: number;
  sticker?: Sticker;
  hasNextLevel: boolean;
  settings: UserSettings;
  accentColor: string;
  onReplay: () => void;
  onNext: () => void;
  onBackToWorld: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  level,
  stars,
  sticker,
  hasNextLevel,
  settings,
  accentColor,
  onReplay,
  onNext,
  onBackToWorld,
}) => {
  useEffect(() => {
    playCelebration(settings.soundEnabled);
    const msg = sticker
      ? `¡Bravo ${settings.childName}! Ganaste ${stars} estrellas y desbloqueaste el sticker ${sticker.name}.`
      : `¡Bravo ${settings.childName}! Completaste ${level.title} con ${stars} estrellas.`;
    const timer = window.setTimeout(() => {
      speak(msg, { rate: settings.speechRate, voiceURI: settings.voiceURI });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [level.title, settings.childName, settings.soundEnabled, settings.speechRate, settings.voiceURI, stars, sticker]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="¡Nivel completado!">
      <div className="celebration-modal pop-in">
        <div className="confetti-strip" aria-hidden="true">🎉 ⭐ 🎈 ✨ 🎊</div>
        <h2>¡Bravo, {settings.childName}!</h2>
        <p className="celebration-subtitle">Completaste: {level.title}</p>

        <div className="celebration-stars" aria-label={`${stars} de 3 estrellas`}>
          {[1, 2, 3].map((n) => (
            <span key={n} className={`big-star ${n <= stars ? 'star-on' : 'star-off'}`}>
              ★
            </span>
          ))}
        </div>

        {sticker && (
          <div className="sticker-reward-box">
            <span className="sticker-reward-emoji">{sticker.emoji}</span>
            <div>
              <div className="sticker-reward-label">¡Nuevo Sticker!</div>
              <div className="sticker-reward-name">{sticker.name}</div>
            </div>
          </div>
        )}

        <div className="celebration-actions">
          {hasNextLevel && (
            <button
              type="button"
              className="primary-big-btn"
              style={{ backgroundColor: accentColor }}
              onClick={onNext}
            >
              Siguiente Nivel ➜
            </button>
          )}
          <div className="celebration-secondary-row">
            <button type="button" className="secondary-btn" onClick={onReplay}>
              🔄 Jugar otra vez
            </button>
            <button type="button" className="secondary-btn" onClick={onBackToWorld}>
              🗺️ Ver niveles
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
