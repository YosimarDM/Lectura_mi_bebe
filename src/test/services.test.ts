import { beforeEach, describe, expect, it } from 'vitest';
import {
  addCustomFamilyWord,
  clearStruggleItem,
  createInitialProgress,
  getTotalStars,
  loadProgress,
  recordLevelCompletion,
  recordStruggleItem,
  removeCustomFamilyWord,
  resetAllProgress,
  updateMascot,
  updateSettings,
} from '../services/storageService';
import { pickBestSpanishVoice, speak } from '../services/speechService';
import { matchesSpokenTarget } from '../services/speechRecognitionService';
import { splitSpanishSyllablesApprox } from '../utils/syllableSplitter';

describe('Servicios de progreso, voz, sílabas y repaso inteligente', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('guarda estrellas, desbloquea stickers y conserva el mejor puntaje', () => {
    let progress = createInitialProgress();
    progress = recordLevelCompletion(progress, 'jungle-1', 2, 'st-bee');
    expect(getTotalStars(progress)).toBe(2);
    expect(progress.unlockedStickers).toContain('st-bee');

    progress = recordLevelCompletion(progress, 'jungle-1', 1, 'st-bee');
    expect(getTotalStars(progress)).toBe(2);

    progress = recordLevelCompletion(progress, 'jungle-1', 3, 'st-bee');
    expect(getTotalStars(progress)).toBe(3);

    const reloaded = loadProgress();
    expect(getTotalStars(reloaded)).toBe(3);
  });

  it('gestiona palabras familiares, mascota y elementos por reforzar', () => {
    let progress = createInitialProgress();
    const initialCount = progress.customWords.length;

    progress = addCustomFamilyWord(progress, 'TOBY', ['TO', 'BY'], '🐶');
    expect(progress.customWords).toHaveLength(initialCount + 1);

    const addedId = progress.customWords[progress.customWords.length - 1].id;
    progress = removeCustomFamilyWord(progress, addedId);
    expect(progress.customWords).toHaveLength(initialCount);

    progress = updateMascot(progress, { companion: 'magic', accessory: 'crown' });
    expect(progress.mascot.companion).toBe('magic');
    expect(progress.mascot.accessory).toBe('crown');

    progress = recordStruggleItem(progress, { id: 'syl-SA', label: 'SA', kind: 'syllable', emoji: '🐸' });
    progress = recordStruggleItem(progress, { id: 'syl-SA', label: 'SA', kind: 'syllable', emoji: '🐸' });
    expect(progress.struggleItems['syl-SA'].mistakes).toBe(2);

    progress = clearStruggleItem(progress, 'syl-SA');
    expect(progress.struggleItems['syl-SA']).toBeUndefined();
  });

  it('actualiza configuración parental y reinicia progreso conservando ajustes', () => {
    let progress = createInitialProgress();
    progress = updateSettings(progress, { childName: 'Mateo', freeMode: true, uppercase: false, fontStyle: 'cursive' });
    progress = recordLevelCompletion(progress, 'jungle-1', 3, 'st-bee');

    const reset = resetAllProgress(true);
    expect(getTotalStars(reset)).toBe(0);
    expect(reset.settings.childName).toBe('Mateo');
    expect(reset.settings.fontStyle).toBe('cursive');
  });

  it('prioriza voces en español, valida reconocimiento de voz y divide sílabas', () => {
    const fakeVoices = [
      { lang: 'es-ES', name: 'Spain', voiceURI: 'es-es-1' },
      { lang: 'es-CO', name: 'Colombia', voiceURI: 'es-co-1' },
      { lang: 'es-MX', name: 'Mexico', voiceURI: 'es-mx-1' },
    ] as SpeechSynthesisVoice[];

    expect(pickBestSpanishVoice(fakeVoices)?.voiceURI).toBe('es-co-1');
    expect(pickBestSpanishVoice(fakeVoices, 'es-mx-1')?.voiceURI).toBe('es-mx-1');

    let ended = false;
    speak('Hola Gabo', { onEnd: () => { ended = true; } });
    expect(ended).toBe(true);

    expect(matchesSpokenTarget('¡Mamá!', 'MAMÁ')).toBe(true);
    expect(matchesSpokenTarget('la luna', 'LUNA')).toBe(true);
    expect(matchesSpokenTarget('perro', 'GATO')).toBe(false);

    expect(splitSpanishSyllablesApprox('PELOTA')).toEqual(['PE', 'LO', 'TA']);
    expect(splitSpanishSyllablesApprox('GABO')).toEqual(['GA', 'BO']);
  });
});
