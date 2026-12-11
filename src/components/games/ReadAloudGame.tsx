import React, { useEffect, useRef, useState } from 'react';
import { ReadAloudRound, UserSettings } from '../../types/curriculum';
import { speak } from '../../services/speechService';
import {
  isSpeechRecognitionSupported,
  ListenSession,
  matchesSpokenTarget,
  startSpanishListening,
} from '../../services/speechRecognitionService';
import { playPop, playSuccess, playTryAgain } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface ReadAloudGameProps {
  rounds: ReadAloudRound[];
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
}

export const ReadAloudGame: React.FC<ReadAloudGameProps> = ({
  rounds,
  settings,
  accentColor,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [feedback, setFeedback] = useState('Toca el micrófono y lee la palabra en voz alta');
  const [roundSuccess, setRoundSuccess] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [micUnavailable, setMicUnavailable] = useState(!isSpeechRecognitionSupported());

  const sessionRef = useRef<ListenSession | null>(null);
  const current = rounds[roundIdx];

  useEffect(() => {
    setIsListening(false);
    setHeardText('');
    setRoundSuccess(false);
    setFeedback(
      micUnavailable
        ? 'Léelo en voz alta con papá o mamá y toca "¡Ya lo leí!"'
        : 'Toca el micrófono y lee la palabra en voz alta'
    );

    if (current) {
      const timer = window.setTimeout(() => {
        speak(current.hintText, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }, 250);
      return () => {
        window.clearTimeout(timer);
        sessionRef.current?.stop();
      };
    }
  }, [roundIdx, current, micUnavailable, settings.speechRate, settings.voiceURI]);

  const advanceSuccess = () => {
    if (roundSuccess || !current) return;
    setRoundSuccess(true);
    setFeedback(`¡Increíble! Leíste ${formatReadingText(current.targetText, settings.uppercase)} 🌟`);
    playSuccess(settings.soundEnabled);
    speak(`¡Muy bien! ${current.targetText}`, {
      rate: settings.speechRate,
      voiceURI: settings.voiceURI,
    });
    window.setTimeout(() => {
      if (roundIdx + 1 >= rounds.length) {
        const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
        onComplete(stars);
      } else {
        setRoundIdx((i) => i + 1);
      }
    }, 1250);
  };

  const handleStartMic = () => {
    if (!current || isListening || roundSuccess) return;
    playPop(settings.soundEnabled);
    setHeardText('');
    setFeedback('🎙️ Te estoy escuchando... ¡Dilo fuerte!');
    setIsListening(true);

    sessionRef.current = startSpanishListening({
      onTranscript: (transcript) => {
        setHeardText(transcript);
        if (matchesSpokenTarget(transcript, current.targetText, current.acceptedVariants)) {
          advanceSuccess();
        } else {
          setMistakes((m) => m + 1);
          playTryAgain(settings.soundEnabled);
          setFeedback(`Escuché "${transcript}". ¡Intenta decir ${formatReadingText(current.targetText, settings.uppercase)}!`);
        }
      },
      onError: (reason) => {
        setIsListening(false);
        if (reason === 'not-supported' || reason === 'not-allowed' || reason === 'service-not-allowed') {
          setMicUnavailable(true);
          setFeedback('Sin micrófono activo. ¡Léelo en voz alta y toca "¡Ya lo leí!"!');
        } else {
          setFeedback('No alcancé a escucharte. Toca el micrófono e intenta otra vez.');
        }
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  };

  if (!current) return null;
  const progressPercent = Math.round((roundIdx / Math.max(1, rounds.length)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progressPercent}%`, backgroundColor: accentColor }} />
      </div>

      <div className="read-aloud-card">
        <div className="prompt-emoji">{current.emoji}</div>
        <div className="read-aloud-word">
          {formatReadingText(current.targetText, settings.uppercase)}
        </div>

        <button
          type="button"
          className="secondary-btn"
          onClick={() =>
            speak(current.targetText, { rate: settings.speechRate, voiceURI: settings.voiceURI })
          }
        >
          🔊 Escuchar cómo suena
        </button>

        {!micUnavailable && (
          <button
            type="button"
            className={`mic-big-btn ${isListening ? 'is-listening' : ''}`}
            style={{ backgroundColor: isListening ? '#EF4444' : accentColor }}
            onClick={handleStartMic}
            disabled={roundSuccess}
          >
            {isListening ? '🎙️ Escuchando...' : '🎤 ¡Toca y léelo en voz alta!'}
          </button>
        )}

        {heardText && <div className="heard-pill">Escuché: &ldquo;{heardText}&rdquo;</div>}

        <div className="feedback-pill">{feedback}</div>

        <button
          type="button"
          className="secondary-btn"
          onClick={advanceSuccess}
          disabled={roundSuccess}
        >
          ✅ ¡Ya lo leí en voz alta!
        </button>
      </div>
    </div>
  );
};
