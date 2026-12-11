import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LetterTracingRound, UserSettings } from '../../types/curriculum';
import { speak } from '../../services/speechService';
import { playPop, playSuccess } from '../../services/soundEffects';
import { formatReadingText } from '../../utils/formatDisplay';

interface LetterTracingGameProps {
  rounds: LetterTracingRound[];
  settings: UserSettings;
  accentColor: string;
  onComplete: (stars: number) => void;
}

const CRAYON_COLORS = [
  { id: 'coral', hex: '#FF5252', label: 'Rojo' },
  { id: 'blue', hex: '#2979FF', label: 'Azul' },
  { id: 'green', hex: '#00C853', label: 'Verde' },
  { id: 'purple', hex: '#AA00FF', label: 'Morado' },
  { id: 'orange', hex: '#FF9100', label: 'Naranja' },
];

const CANVAS_SIZE = 300;
const TARGET_STROKE_LENGTH = 260;

export const LetterTracingGame: React.FC<LetterTracingGameProps> = ({
  rounds,
  settings,
  accentColor,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [inkColor, setInkColor] = useState(CRAYON_COLORS[0].hex);
  const [traceProgress, setTraceProgress] = useState(0);
  const [roundDone, setRoundDone] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeLengthRef = useRef(0);

  const current = rounds[roundIdx];
  const displayLetter = current ? formatReadingText(current.letter, settings.uppercase) : '';

  const drawGuide = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !displayLetter) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Soft ruled paper lines for early writing
    ctx.save();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(16, CANVAS_SIZE * 0.25);
    ctx.lineTo(CANVAS_SIZE - 16, CANVAS_SIZE * 0.25);
    ctx.moveTo(16, CANVAS_SIZE * 0.78);
    ctx.lineTo(CANVAS_SIZE - 16, CANVAS_SIZE * 0.78);
    ctx.stroke();

    // Dotted letter guide
    ctx.setLineDash([10, 8]);
    ctx.font =
      settings.fontStyle === 'cursive'
        ? '700 215px "Caveat", cursive'
        : '700 205px "Fredoka", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.32)';
    ctx.fillText(displayLetter, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#94A3B8';
    ctx.strokeText(displayLetter, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);
    ctx.restore();
  }, [displayLetter, settings.fontStyle]);

  useEffect(() => {
    strokeLengthRef.current = 0;
    setTraceProgress(0);
    setRoundDone(false);
    drawGuide();

    if (current) {
      const timer = window.setTimeout(() => {
        speak(current.speakText, { rate: settings.speechRate, voiceURI: settings.voiceURI });
      }, 240);
      return () => window.clearTimeout(timer);
    }
  }, [roundIdx, current, drawGuide, settings.speechRate, settings.voiceURI]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPointRef.current = pt;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = inkColor;
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const pt = getCanvasPoint(e);
    const prev = lastPointRef.current;
    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    const dist = Math.hypot(dx, dy);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    }

    lastPointRef.current = pt;
    strokeLengthRef.current += dist;
    const pct = Math.min(100, Math.round((strokeLengthRef.current / TARGET_STROKE_LENGTH) * 100));
    setTraceProgress(pct);

    if (pct >= 100 && !roundDone && current) {
      setRoundDone(true);
      playSuccess(settings.soundEnabled);
      speak(`¡Qué linda letra ${current.letter}! ${current.letter} de ${current.exampleWord}.`, {
        rate: settings.speechRate,
        voiceURI: settings.voiceURI,
      });
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClear = () => {
    playPop(settings.soundEnabled);
    strokeLengthRef.current = 0;
    setTraceProgress(0);
    setRoundDone(false);
    drawGuide();
  };

  const handleNext = () => {
    playPop(settings.soundEnabled);
    if (roundIdx + 1 >= rounds.length) {
      onComplete(3);
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  if (!current) return null;
  const overallProgress = Math.round((roundIdx / Math.max(1, rounds.length)) * 100);

  return (
    <div className="game-stage">
      <div className="game-progress-bar">
        <div className="game-progress-fill" style={{ width: `${overallProgress}%`, backgroundColor: accentColor }} />
      </div>

      <div className="prompt-card">
        <button
          type="button"
          className="speaker-btn pulse-soft"
          style={{ backgroundColor: accentColor }}
          aria-label="Escuchar letra"
          onClick={() => speak(current.speakText, { rate: settings.speechRate, voiceURI: settings.voiceURI })}
        >
          🔊
        </button>
        <div className="prompt-content">
          <div className="prompt-emoji">{current.exampleEmoji}</div>
          <h2 className="prompt-title">
            Traza la letra {displayLetter} ({formatReadingText(current.exampleWord, settings.uppercase)})
          </h2>
        </div>
      </div>

      <div className="tracing-card">
        <div className="crayon-bar" aria-label="Colores para dibujar">
          {CRAYON_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`crayon-dot ${inkColor === c.hex ? 'is-selected' : ''}`}
              style={{ backgroundColor: c.hex }}
              aria-label={`Color ${c.label}`}
              onClick={() => {
                playPop(settings.soundEnabled);
                setInkColor(c.hex);
              }}
            />
          ))}
        </div>

        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="tracing-canvas"
          aria-label={`Lienzo para trazar la letra ${displayLetter}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />

        <div className="tracing-meter">
          <span>Trazo: {traceProgress}%</span>
          <div className="tracing-meter-bar">
            <div className="tracing-meter-fill" style={{ width: `${traceProgress}%`, backgroundColor: accentColor }} />
          </div>
        </div>

        <div className="tracing-actions">
          <button type="button" className="secondary-btn" onClick={handleClear}>
            🧹 Borrar
          </button>
          <button
            type="button"
            className="primary-big-btn"
            style={{ backgroundColor: roundDone ? '#22C55E' : accentColor }}
            onClick={handleNext}
          >
            {roundIdx + 1 >= rounds.length ? '¡Terminar! 🌟' : roundDone ? '¡Genial! Siguiente ➜' : 'Siguiente letra ➜'}
          </button>
        </div>
      </div>
    </div>
  );
};
