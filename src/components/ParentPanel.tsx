import React, { useMemo, useState } from 'react';
import { FontStyle, UserProgress, UserSettings } from '../types/curriculum';
import { LEVELS, WORLDS, getLevelsByWorld } from '../data/worlds';
import { getSpanishVoices, speak } from '../services/speechService';
import { splitSpanishSyllablesApprox } from '../utils/syllableSplitter';

interface ParentPanelProps {
  progress: UserProgress;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onAddFamilyWord: (word: string, syllables: string[], emoji: string) => void;
  onRemoveFamilyWord: (id: string) => void;
  onStartReviewMission: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const FAMILY_EMOJIS = ['👦', '👧', '👩', '👨', '👵', '👴', '🐶', '🐱', '🧸', '⚽', '🦖', '🚗', '❤️', '⭐'];

export const ParentPanel: React.FC<ParentPanelProps> = ({
  progress,
  onUpdateSettings,
  onAddFamilyWord,
  onRemoveFamilyWord,
  onStartReviewMission,
  onResetProgress,
  onClose,
}) => {
  const [unlockedGate, setUnlockedGate] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Family word form
  const [newWord, setNewWord] = useState('');
  const [newSyllables, setNewSyllables] = useState('');
  const [newEmoji, setNewEmoji] = useState('❤️');

  const challenge = useMemo(() => {
    const a = 4;
    const b = 3;
    return { a, b, answer: a + b };
  }, []);

  const spanishVoices = getSpanishVoices();
  const { settings } = progress;
  const struggles = Object.values(progress.struggleItems).sort((a, b) => b.mistakes - a.mistakes);

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(gateInput.trim()) === challenge.answer) {
      setUnlockedGate(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  const handleWordChange = (val: string) => {
    setNewWord(val);
    const auto = splitSpanishSyllablesApprox(val);
    setNewSyllables(auto.join('-'));
  };

  const handleAddWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const syls = newSyllables
      .split(/[-,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!newWord.trim() || syls.length === 0) return;
    onAddFamilyWord(newWord, syls, newEmoji);
    setNewWord('');
    setNewSyllables('');
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Panel de padres">
      <div className="parent-modal">
        <div className="parent-modal-header">
          <h2>⚙️ Panel de Padres</h2>
          <button type="button" className="close-x-btn" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>

        {!unlockedGate ? (
          <form className="parent-gate" onSubmit={handleGateSubmit}>
            <p>Para ingresar, resuelve esta suma sencilla:</p>
            <div className="gate-math">
              ¿Cuánto es {challenge.a} + {challenge.b}?
            </div>
            <input
              type="number"
              inputMode="numeric"
              className="gate-input"
              value={gateInput}
              onChange={(e) => {
                setGateInput(e.target.value);
                setGateError(false);
              }}
              placeholder="Respuesta"
              aria-label="Respuesta de la suma"
              autoFocus
            />
            {gateError && <p className="gate-error">Respuesta incorrecta, intenta nuevamente.</p>}
            <button type="submit" className="primary-big-btn" style={{ backgroundColor: '#2E9E5B' }}>
              Entrar al Panel
            </button>
          </form>
        ) : (
          <div className="parent-content">
            <section className="parent-section">
              <h3>Resumen de Avance</h3>
              <p className="parent-summary-text">
                Niveles completados: <strong>{Object.keys(progress.completedLevels).length}</strong> de {LEVELS.length} · Stickers:{' '}
                <strong>{progress.unlockedStickers.length}</strong>
              </p>
              <div className="parent-world-stats">
                {WORLDS.map((w) => {
                  const lvls = getLevelsByWorld(w.id);
                  const done = lvls.filter((l) => Boolean(progress.completedLevels[l.id])).length;
                  return (
                    <div key={w.id} className="parent-world-pill">
                      <span>{w.shortName}</span>
                      <strong>
                        {done}/{lvls.length}
                      </strong>
                    </div>
                  );
                })}
              </div>

              {struggles.length > 0 && (
                <div className="struggle-box">
                  <strong>🎯 Letras / sílabas por reforzar:</strong>
                  <div className="struggle-tags">
                    {struggles.slice(0, 8).map((s) => (
                      <span key={s.id} className="struggle-tag">
                        {s.label} ({s.mistakes})
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => {
                      onClose();
                      onStartReviewMission();
                    }}
                  >
                    🎯 Iniciar Misión de Repaso ahora
                  </button>
                </div>
              )}
            </section>

            <section className="parent-section">
              <h3>👨‍👩‍👦 Palabras de la Familia</h3>
              <p className="parent-summary-text">
                Agrega nombres de la familia, mascotas o juguetes favoritos para que {settings.childName} los arme y lea.
              </p>

              <div className="family-words-list">
                {progress.customWords.map((fw) => (
                  <div key={fw.id} className="family-word-chip">
                    <span>
                      {fw.emoji} <strong>{fw.word}</strong> ({fw.syllables.join('-')})
                    </span>
                    <button
                      type="button"
                      className="chip-remove-btn"
                      aria-label={`Eliminar ${fw.word}`}
                      onClick={() => onRemoveFamilyWord(fw.id)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <form className="family-word-form" onSubmit={handleAddWordSubmit}>
                <div className="family-form-row">
                  <input
                    type="text"
                    className="text-input"
                    placeholder="Palabra (ej. TOBY)"
                    value={newWord}
                    maxLength={16}
                    onChange={(e) => handleWordChange(e.target.value)}
                  />
                  <input
                    type="text"
                    className="text-input"
                    placeholder="Sílabas (ej. TO-BY)"
                    value={newSyllables}
                    maxLength={24}
                    onChange={(e) => setNewSyllables(e.target.value)}
                  />
                </div>

                <div className="emoji-picker-row">
                  {FAMILY_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className={`emoji-pick-btn ${newEmoji === em ? 'is-selected' : ''}`}
                      onClick={() => setNewEmoji(em)}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <button type="submit" className="secondary-btn">
                  ➕ Agregar palabra familiar
                </button>
              </form>
            </section>

            <section className="parent-section">
              <h3>Personalización y Tipografía</h3>

              <label className="setting-row">
                <span>Nombre del niño</span>
                <input
                  type="text"
                  className="text-input"
                  value={settings.childName}
                  maxLength={20}
                  onChange={(e) => onUpdateSettings({ childName: e.target.value || 'Gabo' })}
                />
              </label>

              <label className="setting-row">
                <span>Tipo de letra escolar</span>
                <select
                  className="select-input"
                  value={settings.fontStyle}
                  onChange={(e) => onUpdateSettings({ fontStyle: e.target.value as FontStyle })}
                >
                  <option value="print">Imprenta redondeada (recomendada inicial)</option>
                  <option value="cursive">Cursiva / Enlazada escolar</option>
                </select>
              </label>

              <label className="setting-toggle">
                <div>
                  <strong>Mostrar letras en MAYÚSCULAS</strong>
                  <small>Recomendado al iniciar la lectura a los 5 años</small>
                </div>
                <input
                  type="checkbox"
                  checked={settings.uppercase}
                  onChange={(e) => onUpdateSettings({ uppercase: e.target.checked })}
                />
              </label>

              <label className="setting-toggle">
                <div>
                  <strong>Modo Libre (desbloquear los 5 mundos y accesorios)</strong>
                  <small>Permite jugar cualquier mundo o nivel en cualquier orden</small>
                </div>
                <input
                  type="checkbox"
                  checked={settings.freeMode}
                  onChange={(e) => onUpdateSettings({ freeMode: e.target.checked })}
                />
              </label>

              <label className="setting-toggle">
                <div>
                  <strong>Efectos de sonido</strong>
                  <small>Sonidos suaves de acierto, tambores y celebración</small>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                />
              </label>

              <label className="setting-row">
                <span>Velocidad de la voz ({settings.speechRate.toFixed(2)}x)</span>
                <input
                  type="range"
                  min={0.65}
                  max={1.1}
                  step={0.05}
                  value={settings.speechRate}
                  onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
                />
              </label>

              {spanishVoices.length > 0 && (
                <label className="setting-row">
                  <span>Voz en español</span>
                  <select
                    className="select-input"
                    value={settings.voiceURI}
                    onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
                  >
                    <option value="">Automática (mejor español disponible)</option>
                    {spanishVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  speak(`¡Hola ${settings.childName}! Así suena mi voz para aprender a leer.`, {
                    rate: settings.speechRate,
                    voiceURI: settings.voiceURI,
                  })
                }
              >
                🔊 Probar voz en español
              </button>
            </section>

            <section className="parent-section danger-zone">
              {!confirmReset ? (
                <button type="button" className="danger-btn" onClick={() => setConfirmReset(true)}>
                  🗑️ Reiniciar progreso de estrellas
                </button>
              ) : (
                <div className="confirm-reset-row">
                  <span>¿Seguro que quieres reiniciar el progreso?</span>
                  <div>
                    <button
                      type="button"
                      className="danger-btn"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                    >
                      Sí, reiniciar
                    </button>
                    <button type="button" className="secondary-btn" onClick={() => setConfirmReset(false)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
