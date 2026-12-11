import React, { useEffect, useMemo, useState } from 'react';
import { UserSettings, WordBuilderRound } from '../../types/curriculum';
import { speak } from '../../services/speechService';
import { playPop, playSuccess, playTryAgain } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface WordBuilderGameProps {
  rounds: WordBuilderRound[];
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
  onStruggle?: (item: { id: string; label: string; kind: 'vowel' | 'syllable' | 'word'; emoji?: string }) => void;
}

interface TileItem {
  id: string;
  text: string;
}

export const WordBuilderGame: React.FC<WordBuilderGameProps> = ({
  rounds,
  settings,
  accentColor,
  onComplete,
  onStruggle,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [shakeTileId, setShakeTileId] = useState<string | null>(null);
  const [completedRound, setCompletedRound] = useState(false);
  const [feedback, setFeedback] = useState('');

  const current = rounds[roundIdx];

  const tiles: TileItem[] = useMemo(() => {
    if (!current) return [];
    const all = [...current.syllables, ...current.distractors].map((text, idx) => ({
      id: `${roundIdx}-${idx}-${text}`,
      text,
    }));
    // Deterministic shuffle so tiles aren't in exact answer order
    return all.sort((a, b) => {
      const scoreA = (a.text.charCodeAt(0) * 13 + a.id.length * 7 + roundIdx * 5) % 19;
      const scoreB = (b.text.charCodeAt(0) * 13 + b.id.length * 7 + roundIdx * 5) % 19;
      return scoreA - scoreB;
    });
  }, [current, roundIdx]);

  useEffect(() => {
    if (!current) return;
    setPlacedTileIds([]);
    setCompletedRound(false);
    setShakeTileId(null);
    setFeedback('Toca las sílabas en orden para armar la palabra');

    const timer = window.setTimeout(() => {
      speak(current.hintPhrase, { rate: settings.speechRate, voiceURI: settings.voiceURI });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [roundIdx, current, settings.speechRate, settings.voiceURI]);

  if (!current) return null;

  const nextSlotIdx = placedTileIds.length;

  const handleTileTap = (tile: TileItem) => {
    if (completedRound || placedTileIds.includes(tile.id)) return;

    const expectedSyllable = current.syllables[nextSlotIdx];
    if (tile.text === expectedSyllable) {
      playPop(settings.soundEnabled);
      speak(tile.text, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      const updated = [...placedTileIds, tile.id];
      setPlacedTileIds(updated);

      if (updated.length === current.syllables.length) {
        setCompletedRound(true);
        setFeedback(`¡${formatReadingText(current.word, settings.uppercase)}! 🚀`);
        playSuccess(settings.soundEnabled);
        window.setTimeout(() => {
          speak(`¡Muy bien! ${current.word}`, { rate: settings.speechRate, voiceURI: settings.voiceURI });
        }, 280);
        window.setTimeout(() => {
          if (roundIdx + 1 >= rounds.length) {
            const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
            onComplete(stars);
          } else {
            setRoundIdx((i) => i + 1);
          }
        }, 1400);
      } else {
        setFeedback('¡Bien! ¿Cuál sílaba sigue?');
      }
    } else {
      setMistakes((m) => m + 1);
      setShakeTileId(tile.id);
      setFeedback(`Esa es ${formatReadingText(tile.text, settings.uppercase)}. Intenta con otra sílaba.`);
      playTryAgain(settings.soundEnabled);
      onStruggle?.({
        id: `syl-${expectedSyllable}`,
        label: expectedSyllable,
        kind: 'syllable',
        emoji: current.emoji,
      });
      speak(tile.text, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      window.setTimeout(() => setShakeTileId(null), 500);
    }
  };

  const progressPercent = Math.round((roundIdx / Math.max(1, rounds.length)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${progressPercent}%`, backgroundColor: accentColor }} />
      </div>

      <div className="prompt-card">
        <button
          type="button"
          className="speaker-btn pulse-soft"
          style={{ backgroundColor: accentColor }}
          aria-label="Escuchar palabra"
          onClick={() => speak(current.hintPhrase, { rate: settings.speechRate, voiceURI: settings.voiceURI })}
        >
          🔊
        </button>
        <div className="prompt-content">
          <div className="prompt-emoji">{current.emoji}</div>
          <h2 className="prompt-title">Arma la palabra</h2>
        </div>
      </div>

      <div className="word-slots" aria-label="Espacios para sílabas">
        {current.syllables.map((syl, idx) => {
          const isFilled = idx < placedTileIds.length;
          return (
            <div
              key={`${roundIdx}-slot-${idx}`}
              className={`word-slot ${isFilled ? 'is-filled' : ''} ${completedRound ? 'is-done' : ''}`}
            >
              {isFilled ? formatReadingText(syl, settings.uppercase) : '?'}
            </div>
          );
        })}
      </div>

      {feedback && <div className="feedback-pill">{feedback}</div>}

      <div className="syllable-bank">
        {tiles.map((tile) => {
          const isUsed = placedTileIds.includes(tile.id);
          const isShake = shakeTileId === tile.id;
          return (
            <button
              key={tile.id}
              type="button"
              className={`syllable-tile ${isUsed ? 'is-used' : ''} ${isShake ? 'is-shake' : ''}`}
              disabled={isUsed}
              onClick={() => handleTileTap(tile)}
            >
              {formatReadingText(tile.text, settings.uppercase)}
            </button>
          );
        })}
      </div>
    </div>
  );
};
