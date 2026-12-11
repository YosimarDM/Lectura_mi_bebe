import React, { useEffect, useState } from 'react';
import { ListenPickRound, UserSettings, VowelHuntRound } from '../../types/curriculum';
import { speak, speakPhonemeOrSyllable } from '../../services/speechService';
import { playPop, playSuccess, playTryAgain } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface ListenAndPickGameProps {
  mode: 'listen-pick' | 'vowel-hunt';
  listenRounds?: ListenPickRound[];
  vowelHuntRounds?: VowelHuntRound[];
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
  onStruggle?: (item: { id: string; label: string; kind: 'vowel' | 'syllable' | 'word'; emoji?: string }) => void;
}

export const ListenAndPickGame: React.FC<ListenAndPickGameProps> = ({
  mode,
  listenRounds = [],
  vowelHuntRounds = [],
  settings,
  accentColor,
  onComplete,
  onStruggle,
}) => {
  const totalRounds = mode === 'listen-pick' ? listenRounds.length : vowelHuntRounds.length;
  const [roundIdx, setRoundIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [foundBubbleIds, setFoundBubbleIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>('');

  const currentListen = mode === 'listen-pick' ? listenRounds[roundIdx] : undefined;
  const currentHunt = mode === 'vowel-hunt' ? vowelHuntRounds[roundIdx] : undefined;

  useEffect(() => {
    setFoundBubbleIds([]);
    setSuccessId(null);
    setShakeId(null);
    setFeedback('');

    const textToSpeak = currentListen?.speakText ?? currentHunt?.speakText ?? '';
    if (textToSpeak) {
      const timer = window.setTimeout(() => {
        speak(textToSpeak, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [roundIdx, mode, currentListen?.speakText, currentHunt?.speakText, settings.speechRate, settings.voiceURI]);

  const finishOrAdvance = (extraMistakes = 0) => {
    const nextIdx = roundIdx + 1;
    if (nextIdx >= totalRounds) {
      const totalMistakes = mistakes + extraMistakes;
      const stars = totalMistakes <= 1 ? 3 : totalMistakes <= 3 ? 2 : 1;
      onComplete(stars);
    } else {
      setRoundIdx(nextIdx);
    }
  };

  const handleRepeatVoice = () => {
    playPop(settings.soundEnabled);
    const textToSpeak = currentListen?.speakText ?? currentHunt?.speakText ?? '';
    if (textToSpeak) {
      speak(textToSpeak, { rate: settings.speechRate, voiceURI: settings.voiceURI });
    }
  };

  const handlePickOption = (optionId: string, isCorrect: boolean, speakLabel?: string) => {
    if (successId) return;

    if (isCorrect) {
      setSuccessId(optionId);
      setFeedback('¡Muy bien! 🌟');
      playSuccess(settings.soundEnabled);
      if (speakLabel) {
        speak(`¡Muy bien! ${speakLabel}`, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }
      window.setTimeout(() => finishOrAdvance(0), 1050);
    } else {
      setMistakes((m) => m + 1);
      setShakeId(optionId);
      setFeedback('¡Intenta otra vez! Tú puedes 💪');
      playTryAgain(settings.soundEnabled);
      const correctOpt = currentListen?.options.find((o) => o.isCorrect);
      if (correctOpt && onStruggle) {
        const cleanLabel = correctOpt.label.trim().toUpperCase();
        onStruggle({
          id: `lp-${cleanLabel}`,
          label: cleanLabel,
          kind: cleanLabel.length === 1 ? 'vowel' : cleanLabel.length <= 2 ? 'syllable' : 'word',
          emoji: currentListen?.hintEmoji ?? correctOpt.emoji,
        });
      }
      if (speakLabel) {
        speakPhonemeOrSyllable(speakLabel, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }
      window.setTimeout(() => setShakeId(null), 500);
    }
  };

  const handleBubbleTap = (bubble: { id: string; letter: string; isTarget: boolean }) => {
    if (foundBubbleIds.includes(bubble.id) || !currentHunt) return;

    if (bubble.isTarget) {
      playSuccess(settings.soundEnabled);
      speakPhonemeOrSyllable(bubble.letter, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      const updated = [...foundBubbleIds, bubble.id];
      setFoundBubbleIds(updated);

      const targetCount = currentHunt.bubbles.filter((b) => b.isTarget).length;
      if (updated.length >= targetCount) {
        setFeedback('¡Atrapaste todas! 🎉');
        window.setTimeout(() => finishOrAdvance(0), 950);
      } else {
        setFeedback(`¡Genial! Faltan ${targetCount - updated.length}`);
      }
    } else {
      setMistakes((m) => m + 1);
      setShakeId(bubble.id);
      setFeedback(`Esa es la ${formatReadingText(bubble.letter, settings.uppercase)}. Busca la ${formatReadingText(currentHunt.targetLetter, settings.uppercase)}.`);
      playTryAgain(settings.soundEnabled);
      speakPhonemeOrSyllable(bubble.letter, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      window.setTimeout(() => setShakeId(null), 500);
    }
  };

  const progressPercent = Math.round(((roundIdx) / Math.max(1, totalRounds)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar" aria-label={`Progreso ${roundIdx + 1} de ${totalRounds}`}>
        <div className="game-progress-fill" style={{ width: `${progressPercent}%`, backgroundColor: accentColor }} />
      </div>

      <div className="prompt-card">
        <button
          type="button"
          className="speaker-btn pulse-soft"
          onClick={handleRepeatVoice}
          aria-label="Escuchar de nuevo"
          style={{ backgroundColor: accentColor }}
        >
          🔊
        </button>

        <div className="prompt-content">
          {currentListen?.hintEmoji && <div className="prompt-emoji">{currentListen.hintEmoji}</div>}
          {currentListen?.highlightDisplay && (
            <div className="prompt-highlight">
              {formatReadingText(currentListen.highlightDisplay, settings.uppercase)}
            </div>
          )}
          {currentHunt && (
            <div className="prompt-highlight">
              {formatReadingText(currentHunt.targetLetter, settings.uppercase)}
            </div>
          )}
          <h2 className="prompt-title">
            {currentListen?.promptText ?? currentHunt?.promptText}
          </h2>
        </div>
      </div>

      {feedback && <div className="feedback-pill">{feedback}</div>}

      {mode === 'listen-pick' && currentListen && (
        <div className="options-grid">
          {currentListen.options.map((opt) => {
            const isCorrectAnim = successId === opt.id;
            const isShakeAnim = shakeId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`option-card ${isCorrectAnim ? 'is-correct' : ''} ${isShakeAnim ? 'is-shake' : ''}`}
                onClick={() => handlePickOption(opt.id, opt.isCorrect, opt.speakText ?? opt.label)}
              >
                {opt.emoji && <span className="option-emoji">{opt.emoji}</span>}
                <span className={opt.emoji ? 'option-label-sm' : 'option-label-lg'}>
                  {formatReadingText(opt.label, settings.uppercase)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {mode === 'vowel-hunt' && currentHunt && (
        <div className="bubbles-grid">
          {currentHunt.bubbles.map((bubble) => {
            const isFound = foundBubbleIds.includes(bubble.id);
            const isShake = shakeId === bubble.id;
            return (
              <button
                key={bubble.id}
                type="button"
                className={`bubble-btn ${isFound ? 'is-found' : ''} ${isShake ? 'is-shake' : ''}`}
                onClick={() => handleBubbleTap(bubble)}
                disabled={isFound}
              >
                {formatReadingText(bubble.letter, settings.uppercase)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
