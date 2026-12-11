import React from 'react';
import { MascotAccessoryId, MascotConfig, UserProgress } from '../types/curriculum';
import { getTotalStars } from '../services/storageService';
import { playPop, playSuccess } from '../services/soundEffects';
import { speak } from '../services/speechService';
import { WorldMascot } from './illustrations/WorldMascots';

interface MascotWorkshopProps {
  progress: UserProgress;
  onUpdateMascot: (patch: Partial<MascotConfig>) => void;
  onBack: () => void;
}

const COMPANIONS: { id: MascotConfig['companion']; name: string; phrase: string }[] = [
  { id: 'jungle', name: 'León Lector', phrase: '¡Roooar! ¡Soy tu amigo el León!' },
  { id: 'dinosaurs', name: 'Dino Explorador', phrase: '¡Hola! ¡Vamos a leer juntos!' },
  { id: 'space', name: 'Cohete Veloz', phrase: '¡Tres, dos, uno, a leer!' },
  { id: 'magic', name: 'Dragón Mágico', phrase: '¡Abracadabra! ¡Qué bien te ves!' },
];

const ACCESSORIES: { id: MascotAccessoryId; name: string; emoji: string; starsNeeded: number }[] = [
  { id: 'none', name: 'Sin accesorio', emoji: '✨', starsNeeded: 0 },
  { id: 'sunglasses', name: 'Gafas Cool', emoji: '🕶️', starsNeeded: 0 },
  { id: 'bow', name: 'Moño Festivo', emoji: '🎀', starsNeeded: 3 },
  { id: 'crown', name: 'Corona Real', emoji: '👑', starsNeeded: 6 },
  { id: 'wizard-hat', name: 'Sombrero Mágico', emoji: '🎩', starsNeeded: 9 },
  { id: 'cape', name: 'Capa de Héroe', emoji: '🦸', starsNeeded: 12 },
  { id: 'grad-cap', name: 'Birrete Lector', emoji: '🎓', starsNeeded: 18 },
];

export const MascotWorkshop: React.FC<MascotWorkshopProps> = ({
  progress,
  onUpdateMascot,
  onBack,
}) => {
  const totalStars = getTotalStars(progress);
  const { mascot, settings } = progress;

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
          <h1>✨ Mascota de {settings.childName}</h1>
          <p>Tienes ⭐ {totalStars} estrellas para vestir a tu compañero lector</p>
        </div>
      </header>

      <div className="workshop-layout">
        <div className="workshop-preview-card">
          <WorldMascot worldId={mascot.companion} accessory={mascot.accessory} size={170} />
          <h2>{COMPANIONS.find((c) => c.id === mascot.companion)?.name}</h2>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              playSuccess(settings.soundEnabled);
              speak(`¡Hola ${settings.childName}! Me encanta cómo me veo. ¡Vamos a leer!`, {
                rate: settings.speechRate,
                voiceURI: settings.voiceURI,
              });
            }}
          >
            🔊 Escuchar a mi mascota
          </button>
        </div>

        <section className="album-world-section">
          <h2>1. Elige tu compañero</h2>
          <div className="companion-grid">
            {COMPANIONS.map((c) => {
              const selected = mascot.companion === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`companion-card ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    playPop(settings.soundEnabled);
                    onUpdateMascot({ companion: c.id });
                    speak(c.phrase, { rate: settings.speechRate, voiceURI: settings.voiceURI });
                  }}
                >
                  <WorldMascot worldId={c.id} size={72} />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="album-world-section">
          <h2>2. Elige un accesorio</h2>
          <div className="stickers-grid">
            {ACCESSORIES.map((acc) => {
              const unlocked = settings.freeMode || totalStars >= acc.starsNeeded;
              const selected = mascot.accessory === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  className={`sticker-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${selected ? 'is-selected-acc' : ''}`}
                  onClick={() => {
                    if (unlocked) {
                      playSuccess(settings.soundEnabled);
                      onUpdateMascot({ accessory: acc.id });
                      speak(`¡${acc.name}!`, { rate: settings.speechRate, voiceURI: settings.voiceURI });
                    } else {
                      playPop(settings.soundEnabled);
                      speak(`Necesitas ${acc.starsNeeded} estrellas para desbloquear ${acc.name}.`, {
                        rate: settings.speechRate,
                        voiceURI: settings.voiceURI,
                      });
                    }
                  }}
                >
                  <span className="sticker-emoji">{unlocked ? acc.emoji : '🔒'}</span>
                  <span className="sticker-name">{acc.name}</span>
                  {!unlocked && <small className="acc-cost">⭐ {acc.starsNeeded}</small>}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
