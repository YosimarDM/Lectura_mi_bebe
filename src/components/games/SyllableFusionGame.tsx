import React, { useEffect, useMemo, useState } from 'react';
import { SyllableFusionRound, UserSettings } from '../../types/curriculum';
import { speak, speakPhonemeOrSyllable } from '../../services/speechService';
import { playPop, playSuccess, playTryAgain } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface SyllableFusionGameProps {
  rounds: SyllableFusionRound[];
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
}

export const SyllableFusionGame: React.FC<SyllableFusionGameProps> = ({
  rounds,
  settings,
  accentColor,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<'fuse' | 'quiz'>('fuse');
  const [tappedConsonant, setTappedConsonant] = useState(false);
  const [tappedVowel, setTappedVowel] = useState(false);
  const [fused, setFused] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [shakeVal, setShakeVal] = useState<string | null>(null);
  const [correctVal, setCorrectVal] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const current = rounds[roundIdx];

  const quizOptions = useMemo(() => {
    if (!current) return [];
    const list = [current.syllable, ...current.distractorSyllables];
    // Deterministic shuffle based on roundIdx
    return [...list].sort((a, b) => ((a.charCodeAt(1) + roundIdx) % 7) - ((b.charCodeAt(1) + roundIdx) % 7));
  }, [current, roundIdx]);

  useEffect(() => {
    if (!current) return;
    setPhase('fuse');
    setTappedConsonant(false);
    setTappedVowel(false);
    setFused(false);
    setCorrectVal(null);
    setShakeVal(null);
    setFeedback('Toca las dos letras para juntarlas');

    const timer = window.setTimeout(() => {
      speak(
        `Toca la ${current.consonant} y la ${current.vowel} para juntarlas.`,
        { rate: settings.speechRate, voiceURI: settings.voiceURI }
      );
    }, 250);
    return () => window.clearTimeout(timer);
  }, [roundIdx, current, settings.speechRate, settings.voiceURI]);

  const triggerFusion = (cDone: boolean, vDone: boolean) => {
    if (cDone && vDone && !fused && current) {
      setFused(true);
      setFeedback(`¡${formatReadingText(current.syllable, settings.uppercase)} de ${current.exampleWord}!`);
      playSuccess(settings.soundEnabled);
      speak(`${current.syllable}. ${current.syllable} de ${current.exampleWord}.`, {
        rate: settings.speechRate,
        voiceURI: settings.voiceURI,
      });
    }
  };

  const handleTapConsonant = () => {
    if (!current) return;
    playPop(settings.soundEnabled);
    speak(current.consonantSoundHint, { rate: settings.speechRate, voiceURI: settings.voiceURI });
    setTappedConsonant(true);
    triggerFusion(true, tappedVowel);
  };

  const handleTapVowel = () => {
    if (!current) return;
    playPop(settings.soundEnabled);
    speakPhonemeOrSyllable(current.vowel, { rate: settings.speechRate, voiceURI: settings.voiceURI });
    setTappedVowel(true);
    triggerFusion(tappedConsonant, true);
  };

  const goToQuiz = () => {
    if (!current) return;
    playPop(settings.soundEnabled);
    setPhase('quiz');
    setFeedback(`¿Dónde dice ${formatReadingText(current.syllable, settings.uppercase)}?`);
    speak(`Ahora toca la sílaba ${current.syllable}. ${current.syllable} de ${current.exampleWord}.`, {
      rate: settings.speechRate,
      voiceURI: settings.voiceURI,
    });
  };

  const handleQuizPick = (syl: string) => {
    if (!current || correctVal) return;
    if (syl === current.syllable) {
      setCorrectVal(syl);
      setFeedback('¡Súper! ¡Lo lograste! 🦖');
      playSuccess(settings.soundEnabled);
      speak(`¡Excelente! ${syl}`, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
          onComplete(stars);
        } else {
          setRoundIdx((i) => i + 1);
        }
      }, 1000);
    } else {
      setMistakes((m) => m + 1);
      setShakeVal(syl);
      setFeedback(`Esa dice ${formatReadingText(syl, settings.uppercase)}. Busca ${formatReadingText(current.syllable, settings.uppercase)}.`);
      playTryAgain(settings.soundEnabled);
      speak(syl, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      window.setTimeout(() => setShakeVal(null), 500);
    }
  };

  if (!current) return null;
  const progressPercent = Math.round((roundIdx / Math.max(1, rounds.length)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progressPercent}%`, backgroundColor: accentColor }} />
      </div>

      {phase === 'fuse' ? (
        <div className="fusion-stage">
          <div className="prompt-card">
            <button
              type="button"
              className="speaker-btn"
              style={{ backgroundColor: accentColor }}
              aria-label="Escuchar instrucción"
              onClick={() =>
                speak(
                  fused
                    ? `${current.syllable} de ${current.exampleWord}`
                    : `Toca la ${current.consonant} y la ${current.vowel} para juntarlas.`,
                  { rate: settings.speechRate, voiceURI: settings.voiceURI }
                )
              }
            >
              🔊
            </button>
            <div className="prompt-content">
              <h2 className="prompt-title">{feedback}</h2>
            </div>
          </div>

          <div className="fusion-row">
            <button
              type="button"
              className={`fusion-tile ${tappedConsonant ? 'is-active' : ''}`}
              onClick={handleTapConsonant}
            >
              {formatReadingText(current.consonant, settings.uppercase)}
            </button>
            <span className="fusion-plus">+</span>
            <button
              type="button"
              className={`fusion-tile vowel ${tappedVowel ? 'is-active' : ''}`}
              onClick={handleTapVowel}
            >
              {formatReadingText(current.vowel, settings.uppercase)}
            </button>
          </div>

          {fused && (
            <div className="fusion-result-card pop-in">
              <div className="fusion-result-emoji">{current.exampleEmoji}</div>
              <div className="fusion-result-syllable">
                {formatReadingText(current.syllable, settings.uppercase)}
              </div>
              <div className="fusion-result-word">
                {formatReadingText(current.exampleWord, settings.uppercase)}
              </div>
              <button
                type="button"
                className="primary-big-btn"
                style={{ backgroundColor: accentColor }}
                onClick={goToQuiz}
              >
                ¡Ahora a practicar! ➜
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="fusion-stage">
          <div className="prompt-card">
            <button
              type="button"
              className="speaker-btn pulse-soft"
              style={{ backgroundColor: accentColor }}
              aria-label="Repetir sílaba"
              onClick={() =>
                speak(`Toca la sílaba ${current.syllable}. ${current.syllable} de ${current.exampleWord}.`, {
                  rate: settings.speechRate,
                  voiceURI: settings.voiceURI,
                })
              }
            >
              🔊
            </button>
            <div className="prompt-content">
              <div className="prompt-emoji">{current.exampleEmoji}</div>
              <h2 className="prompt-title">
                Toca la sílaba de {formatReadingText(current.exampleWord, settings.uppercase)}
              </h2>
            </div>
          </div>

          {feedback && <div className="feedback-pill">{feedback}</div>}

          <div className="options-grid">
            {quizOptions.map((syl) => (
              <button
                key={syl}
                type="button"
                className={`option-card ${correctVal === syl ? 'is-correct' : ''} ${shakeVal === syl ? 'is-shake' : ''}`}
                onClick={() => handleQuizPick(syl)}
              >
                <span className="option-label-lg">
                  {formatReadingText(syl, settings.uppercase)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
