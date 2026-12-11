import React, { useEffect, useState } from 'react';
import { MiniStoryContent, SentenceMatchRound, UserSettings } from '../../types/curriculum';
import { speak } from '../../services/speechService';
import { playPop, playSuccess, playTryAgain } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface StoryReaderGameProps {
  mode: 'sentence-match' | 'mini-story';
  sentenceRounds?: SentenceMatchRound[];
  miniStory?: MiniStoryContent;
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
}

export const StoryReaderGame: React.FC<StoryReaderGameProps> = ({
  mode,
  sentenceRounds = [],
  miniStory,
  settings,
  accentColor,
  onComplete,
}) => {
  // State for sentence-match
  const [roundIdx, setRoundIdx] = useState(0);
  // State for mini-story
  const [storyStep, setStoryStep] = useState<'reading' | 'questions'>('reading');
  const [pageIdx, setPageIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);

  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const currentSentence = mode === 'sentence-match' ? sentenceRounds[roundIdx] : undefined;
  const currentPage = mode === 'mini-story' && storyStep === 'reading' ? miniStory?.pages[pageIdx] : undefined;
  const currentQuestion = mode === 'mini-story' && storyStep === 'questions' ? miniStory?.questions[questionIdx] : undefined;

  useEffect(() => {
    setSuccessId(null);
    setShakeId(null);
    setActiveWordIdx(null);
    setFeedback('');

    const textToSpeak =
      currentSentence?.speakText ??
      currentPage?.text ??
      currentQuestion?.speakText ??
      '';

    if (textToSpeak) {
      const timer = window.setTimeout(() => {
        speak(textToSpeak, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }, 260);
      return () => window.clearTimeout(timer);
    }
  }, [
    mode,
    roundIdx,
    storyStep,
    pageIdx,
    questionIdx,
    currentSentence?.speakText,
    currentPage?.text,
    currentQuestion?.speakText,
    settings.speechRate,
    settings.voiceURI,
  ]);

  const handleWordTap = (word: string, idx: number) => {
    const clean = word.replace(/[.,¡!¿?_]/g, '');
    if (!clean) return;
    playPop(settings.soundEnabled);
    setActiveWordIdx(idx);
    speak(clean, {
      rate: Math.max(0.7, settings.speechRate - 0.05),
      voiceURI: settings.voiceURI,
      onEnd: () => setActiveWordIdx(null),
    });
  };

  const renderInteractiveWords = (text: string) => {
    const words = text.split(' ');
    return (
      <div className="interactive-sentence" aria-label={text}>
        {words.map((word, idx) => (
          <button
            key={`${idx}-${word}`}
            type="button"
            className={`word-chip ${activeWordIdx === idx ? 'is-speaking' : ''}`}
            onClick={() => handleWordTap(word, idx)}
          >
            {formatReadingText(word, settings.uppercase)}
          </button>
        ))}
      </div>
    );
  };

  const handleOptionSelect = (optionId: string, isCorrect: boolean, spoken?: string) => {
    if (successId) return;

    if (isCorrect) {
      setSuccessId(optionId);
      setFeedback('¡Fantástico! ✨');
      playSuccess(settings.soundEnabled);
      if (spoken) {
        speak(`¡Muy bien! ${spoken}`, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }
      window.setTimeout(() => {
        if (mode === 'sentence-match') {
          if (roundIdx + 1 >= sentenceRounds.length) {
            const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
            onComplete(stars);
          } else {
            setRoundIdx((i) => i + 1);
          }
        } else if (miniStory) {
          if (questionIdx + 1 >= miniStory.questions.length) {
            const stars = mistakes <= 1 ? 3 : mistakes <= 2 ? 2 : 1;
            onComplete(stars);
          } else {
            setQuestionIdx((i) => i + 1);
          }
        }
      }, 1150);
    } else {
      setMistakes((m) => m + 1);
      setShakeId(optionId);
      setFeedback('¡Casi! Escucha e intenta de nuevo 🌟');
      playTryAgain(settings.soundEnabled);
      if (spoken) {
        speak(spoken, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }
      window.setTimeout(() => setShakeId(null), 500);
    }
  };

  const totalSteps =
    mode === 'sentence-match'
      ? sentenceRounds.length
      : (miniStory?.pages.length ?? 0) + (miniStory?.questions.length ?? 0);

  const currentStepNumber =
    mode === 'sentence-match'
      ? roundIdx
      : storyStep === 'reading'
      ? pageIdx
      : (miniStory?.pages.length ?? 0) + questionIdx;

  const progressPercent = Math.round((currentStepNumber / Math.max(1, totalSteps)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progressPercent}%`, backgroundColor: accentColor }} />
      </div>

      {/* MODE 1: SENTENCE MATCH */}
      {mode === 'sentence-match' && currentSentence && (
        <>
          <div className="story-card">
            <div className="story-header-row">
              <span className="story-badge">Toca cada palabra para escucharla</span>
              <button
                type="button"
                className="speaker-btn-sm"
                style={{ backgroundColor: accentColor }}
                aria-label="Leer frase completa"
                onClick={() =>
                  speak(currentSentence.speakText, { rate: settings.speechRate, voiceURI: settings.voiceURI })
                }
              >
                🔊 Escuchar
              </button>
            </div>
            {renderInteractiveWords(currentSentence.sentence)}
          </div>

          {feedback && <div className="feedback-pill">{feedback}</div>}

          <div className="options-grid">
            {currentSentence.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`option-card ${successId === opt.id ? 'is-correct' : ''} ${shakeId === opt.id ? 'is-shake' : ''}`}
                onClick={() => handleOptionSelect(opt.id, opt.isCorrect, opt.speakText ?? opt.label)}
              >
                {opt.emoji && <span className="option-emoji">{opt.emoji}</span>}
                <span className="option-label-sm">
                  {formatReadingText(opt.label, settings.uppercase)}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* MODE 2A: MINI STORY READING PAGES */}
      {mode === 'mini-story' && miniStory && storyStep === 'reading' && currentPage && (
        <div className="story-book-card">
          <div className="story-header-row">
            <span className="story-badge">
              📖 {miniStory.title} · Página {pageIdx + 1} de {miniStory.pages.length}
            </span>
            <button
              type="button"
              className="speaker-btn-sm"
              style={{ backgroundColor: accentColor }}
              onClick={() => speak(currentPage.text, { rate: settings.speechRate, voiceURI: settings.voiceURI })}
            >
              🔊 Léeme
            </button>
          </div>

          <div className="story-scene-box">
            <div className="story-scene-emoji">{currentPage.emojiScene}</div>
            <div className="story-scene-caption">{currentPage.sceneCaption}</div>
          </div>

          {renderInteractiveWords(currentPage.text)}

          <div className="story-nav-row">
            {pageIdx > 0 && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  playPop(settings.soundEnabled);
                  setPageIdx((p) => p - 1);
                }}
              >
                ⬅ Anterior
              </button>
            )}
            <button
              type="button"
              className="primary-big-btn"
              style={{ backgroundColor: accentColor }}
              onClick={() => {
                playPop(settings.soundEnabled);
                if (pageIdx + 1 < miniStory.pages.length) {
                  setPageIdx((p) => p + 1);
                } else {
                  setStoryStep('questions');
                }
              }}
            >
              {pageIdx + 1 < miniStory.pages.length ? 'Siguiente página ➜' : '¡Responder preguntas! 🌟'}
            </button>
          </div>
        </div>
      )}

      {/* MODE 2B: MINI STORY COMPREHENSION QUESTIONS */}
      {mode === 'mini-story' && miniStory && storyStep === 'questions' && currentQuestion && (
        <>
          <div className="prompt-card">
            <button
              type="button"
              className="speaker-btn pulse-soft"
              style={{ backgroundColor: accentColor }}
              aria-label="Escuchar pregunta"
              onClick={() =>
                speak(currentQuestion.speakText, { rate: settings.speechRate, voiceURI: settings.voiceURI })
              }
            >
              🔊
            </button>
            <div className="prompt-content">
              <div className="story-badge">
                Pregunta {questionIdx + 1} de {miniStory.questions.length}
              </div>
              <h2 className="prompt-title">{currentQuestion.question}</h2>
            </div>
          </div>

          {feedback && <div className="feedback-pill">{feedback}</div>}

          <div className="options-grid">
            {currentQuestion.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`option-card ${successId === opt.id ? 'is-correct' : ''} ${shakeId === opt.id ? 'is-shake' : ''}`}
                onClick={() => handleOptionSelect(opt.id, opt.isCorrect, opt.speakText ?? opt.label)}
              >
                {opt.emoji && <span className="option-emoji">{opt.emoji}</span>}
                <span className="option-label-sm">
                  {formatReadingText(opt.label, settings.uppercase)}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
