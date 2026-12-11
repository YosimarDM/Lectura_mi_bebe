import React, { useEffect, useMemo, useState } from 'react';
import {
  MemoryPair,
  RhymeMatchRound,
  SyllableDrumRound,
  UserSettings,
} from '../../types/curriculum';
import { speak } from '../../services/speechService';
import { playDrum, playPop, playSuccess, playTryAgain } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface PhonologicalGameProps {
  mode: 'syllable-drums' | 'rhyme-match' | 'memory-match';
  drumRounds?: SyllableDrumRound[];
  rhymeRounds?: RhymeMatchRound[];
  memoryPairs?: MemoryPair[];
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
}

interface MemoryCard {
  uid: string;
  pairId: string;
  kind: 'emoji' | 'word';
  display: string;
  spoken: string;
}

export const PhonologicalGame: React.FC<PhonologicalGameProps> = ({
  mode,
  drumRounds = [],
  rhymeRounds = [],
  memoryPairs = [],
  settings,
  accentColor,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [successKey, setSuccessKey] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState<string | null>(null);

  // Memory game state
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);

  const currentDrum = mode === 'syllable-drums' ? drumRounds[roundIdx] : undefined;
  const currentRhyme = mode === 'rhyme-match' ? rhymeRounds[roundIdx] : undefined;

  const memoryCards: MemoryCard[] = useMemo(() => {
    if (mode !== 'memory-match') return [];
    const cards: MemoryCard[] = [];
    memoryPairs.forEach((p) => {
      cards.push({ uid: `${p.id}-e`, pairId: p.id, kind: 'emoji', display: p.emoji, spoken: p.word });
      cards.push({ uid: `${p.id}-w`, pairId: p.id, kind: 'word', display: p.word, spoken: p.word });
    });
    return cards.sort((a, b) => {
      const ha = (a.uid.charCodeAt(0) * 17 + a.uid.charCodeAt(a.uid.length - 1) * 11) % 23;
      const hb = (b.uid.charCodeAt(0) * 17 + b.uid.charCodeAt(b.uid.length - 1) * 11) % 23;
      return ha - hb;
    });
  }, [mode, memoryPairs]);

  useEffect(() => {
    setSuccessKey(null);
    setShakeKey(null);
    setFeedback('');

    if (mode === 'syllable-drums' && currentDrum) {
      const t = window.setTimeout(() => {
        speak(
          `${currentDrum.word}. ¿Cuántas sílabas tiene ${currentDrum.word}? Aplaude y toca el tambor correcto.`,
          { rate: settings.speechRate, voiceURI: settings.voiceURI }
        );
      }, 220);
      return () => window.clearTimeout(t);
    }

    if (mode === 'rhyme-match' && currentRhyme) {
      const t = window.setTimeout(() => {
        speak(currentRhyme.speakText, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }, 220);
      return () => window.clearTimeout(t);
    }

    if (mode === 'memory-match') {
      const t = window.setTimeout(() => {
        speak('Encuentra cada dibujo con su palabra escrita.', {
          rate: settings.speechRate,
          voiceURI: settings.voiceURI,
        });
      }, 220);
      return () => window.clearTimeout(t);
    }
  }, [mode, roundIdx, currentDrum, currentRhyme, settings.speechRate, settings.voiceURI]);

  // --- SYLLABLE DRUMS ---
  const handleClapPreview = () => {
    if (!currentDrum) return;
    currentDrum.syllables.forEach((syl, idx) => {
      window.setTimeout(() => {
        playDrum(settings.soundEnabled, idx);
        speak(syl, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }, idx * 520);
    });
  };

  const handleDrumCountPick = (count: number) => {
    if (!currentDrum || successKey) return;
    playDrum(settings.soundEnabled, count);

    if (count === currentDrum.syllables.length) {
      setSuccessKey(String(count));
      const breakdown = currentDrum.syllables.join(' - ');
      setFeedback(`¡Sí! ${formatReadingText(breakdown, settings.uppercase)} tiene ${count} ${count === 1 ? 'sílaba' : 'sílabas'} 🥁`);
      playSuccess(settings.soundEnabled);
      speak(`¡Excelente! ${currentDrum.word} tiene ${count} ${count === 1 ? 'sílaba' : 'sílabas'}.`, {
        rate: settings.speechRate,
        voiceURI: settings.voiceURI,
      });
      window.setTimeout(() => {
        if (roundIdx + 1 >= drumRounds.length) {
          const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
          onComplete(stars);
        } else {
          setRoundIdx((i) => i + 1);
        }
      }, 1350);
    } else {
      setMistakes((m) => m + 1);
      setShakeKey(String(count));
      setFeedback('¡Aplaude despacio y vuelve a contar! 🥁');
      playTryAgain(settings.soundEnabled);
      window.setTimeout(() => setShakeKey(null), 500);
    }
  };

  // --- RHYME MATCH ---
  const handleRhymePick = (optId: string, isCorrect: boolean, spoken?: string) => {
    if (successKey || !currentRhyme) return;
    if (isCorrect) {
      setSuccessKey(optId);
      setFeedback(`¡Sí! ${formatReadingText(currentRhyme.baseWord, settings.uppercase)} rima con ${formatReadingText(spoken ?? '', settings.uppercase)} 🎵`);
      playSuccess(settings.soundEnabled);
      speak(`¡Muy bien! ${currentRhyme.baseWord} y ${spoken} riman.`, {
        rate: settings.speechRate,
        voiceURI: settings.voiceURI,
      });
      window.setTimeout(() => {
        if (roundIdx + 1 >= rhymeRounds.length) {
          const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
          onComplete(stars);
        } else {
          setRoundIdx((i) => i + 1);
        }
      }, 1250);
    } else {
      setMistakes((m) => m + 1);
      setShakeKey(optId);
      setFeedback('Escucha el final de cada palabra e intenta otra vez 🎵');
      playTryAgain(settings.soundEnabled);
      if (spoken) speak(spoken, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      window.setTimeout(() => setShakeKey(null), 500);
    }
  };

  // --- MEMORY MATCH ---
  const handleMemoryCardTap = (card: MemoryCard) => {
    if (matchedPairIds.includes(card.pairId)) return;
    if (flippedUids.includes(card.uid) || flippedUids.length >= 2) return;

    playPop(settings.soundEnabled);
    speak(card.spoken, { rate: settings.speechRate, voiceURI: settings.voiceURI });

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstUid, secondUid] = nextFlipped;
      const firstCard = memoryCards.find((c) => c.uid === firstUid);
      const secondCard = memoryCards.find((c) => c.uid === secondUid);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        const nextMatched = [...matchedPairIds, firstCard.pairId];
        setMatchedPairIds(nextMatched);
        setFeedback(`¡Pareja encontrada: ${formatReadingText(firstCard.spoken, settings.uppercase)}! 🌟`);
        playSuccess(settings.soundEnabled);
        window.setTimeout(() => {
          setFlippedUids([]);
          if (nextMatched.length >= memoryPairs.length) {
            const stars = mistakes <= 2 ? 3 : mistakes <= 5 ? 2 : 1;
            onComplete(stars);
          }
        }, 700);
      } else {
        setMistakes((m) => m + 1);
        setFeedback('No son pareja, ¡recuerda dónde están! 🧠');
        playTryAgain(settings.soundEnabled);
        window.setTimeout(() => {
          setFlippedUids([]);
        }, 900);
      }
    }
  };

  const progressPercent =
    mode === 'syllable-drums'
      ? Math.round((roundIdx / Math.max(1, drumRounds.length)) * 100)
      : mode === 'rhyme-match'
      ? Math.round((roundIdx / Math.max(1, rhymeRounds.length)) * 100)
      : Math.round((matchedPairIds.length / Math.max(1, memoryPairs.length)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progressPercent}%`, backgroundColor: accentColor }} />
      </div>

      {/* MODE 1: SYLLABLE DRUMS */}
      {mode === 'syllable-drums' && currentDrum && (
        <>
          <div className="prompt-card">
            <button
              type="button"
              className="speaker-btn pulse-soft"
              style={{ backgroundColor: accentColor }}
              aria-label="Escuchar palabra por sílabas"
              onClick={handleClapPreview}
            >
              🥁
            </button>
            <div className="prompt-content">
              <div className="prompt-emoji">{currentDrum.emoji}</div>
              <div className="prompt-highlight">
                {formatReadingText(currentDrum.word, settings.uppercase)}
              </div>
              <h2 className="prompt-title">¿Cuántas sílabas tiene? Toca el tambor</h2>
            </div>
          </div>

          {feedback && <div className="feedback-pill">{feedback}</div>}

          <div className="drums-grid">
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                type="button"
                className={`drum-btn ${successKey === String(num) ? 'is-correct' : ''} ${shakeKey === String(num) ? 'is-shake' : ''}`}
                onClick={() => handleDrumCountPick(num)}
              >
                <span className="drum-icon">🥁</span>
                <span className="drum-num">{num}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* MODE 2: RHYME MATCH */}
      {mode === 'rhyme-match' && currentRhyme && (
        <>
          <div className="prompt-card">
            <button
              type="button"
              className="speaker-btn pulse-soft"
              style={{ backgroundColor: accentColor }}
              aria-label="Escuchar rima"
              onClick={() =>
                speak(currentRhyme.speakText, { rate: settings.speechRate, voiceURI: settings.voiceURI })
              }
            >
              🔊
            </button>
            <div className="prompt-content">
              <div className="prompt-emoji">{currentRhyme.baseEmoji}</div>
              <div className="prompt-highlight">
                {formatReadingText(currentRhyme.baseWord, settings.uppercase)}
              </div>
              <h2 className="prompt-title">¿Qué palabra rima con {formatReadingText(currentRhyme.baseWord, settings.uppercase)}?</h2>
            </div>
          </div>

          {feedback && <div className="feedback-pill">{feedback}</div>}

          <div className="options-grid">
            {currentRhyme.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`option-card ${successKey === opt.id ? 'is-correct' : ''} ${shakeKey === opt.id ? 'is-shake' : ''}`}
                onClick={() => handleRhymePick(opt.id, opt.isCorrect, opt.speakText ?? opt.label)}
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

      {/* MODE 3: MEMORY MATCH */}
      {mode === 'memory-match' && (
        <>
          <div className="prompt-card">
            <button
              type="button"
              className="speaker-btn"
              style={{ backgroundColor: accentColor }}
              aria-label="Escuchar instrucciones del memorama"
              onClick={() =>
                speak('Toca dos tarjetas para unir cada dibujo con su palabra.', {
                  rate: settings.speechRate,
                  voiceURI: settings.voiceURI,
                })
              }
            >
              🔊
            </button>
            <div className="prompt-content">
              <h2 className="prompt-title">Memorama Lector: une cada dibujo con su palabra</h2>
            </div>
          </div>

          {feedback && <div className="feedback-pill">{feedback}</div>}

          <div className="memory-grid">
            {memoryCards.map((card) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFlipped = isMatched || flippedUids.includes(card.uid);
              return (
                <button
                  key={card.uid}
                  type="button"
                  className={`memory-card ${isFlipped ? 'is-flipped' : ''} ${isMatched ? 'is-matched' : ''}`}
                  onClick={() => handleMemoryCardTap(card)}
                >
                  {isFlipped ? (
                    card.kind === 'emoji' ? (
                      <span className="memory-emoji">{card.display}</span>
                    ) : (
                      <span className="memory-word">
                        {formatReadingText(card.display, settings.uppercase)}
                      </span>
                    )
                  ) : (
                    <span className="memory-back">❓</span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
