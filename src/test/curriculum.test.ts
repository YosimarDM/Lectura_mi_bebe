import { describe, expect, it } from 'vitest';
import { LEVELS, WORLDS, getLevelsByWorld, isLevelUnlocked, isWorldUnlocked } from '../data/worlds';
import { getStickerById } from '../data/stickers';

describe('Currículo pedagógico ampliado de Aventura Lectora', () => {
  it('incluye los 5 mundos temáticos y 28 niveles progresivos', () => {
    expect(WORLDS).toHaveLength(5);
    expect(LEVELS).toHaveLength(28);
    expect(getLevelsByWorld('jungle')).toHaveLength(6);
    expect(getLevelsByWorld('dinosaurs')).toHaveLength(6);
    expect(getLevelsByWorld('space')).toHaveLength(6);
    expect(getLevelsByWorld('magic')).toHaveLength(4);
    expect(getLevelsByWorld('island')).toHaveLength(6);
  });

  it('cada nivel tiene un sticker válido y contenido bien formado', () => {
    for (const level of LEVELS) {
      expect(getStickerById(level.stickerId)).toBeDefined();

      if (level.activityType === 'listen-pick') {
        expect(level.listenPickRounds?.length).toBeGreaterThan(0);
        for (const r of level.listenPickRounds ?? []) {
          expect(r.options.filter((o) => o.isCorrect)).toHaveLength(1);
        }
      }

      if (level.activityType === 'vowel-hunt') {
        expect(level.vowelHuntRounds?.length).toBeGreaterThan(0);
        for (const r of level.vowelHuntRounds ?? []) {
          expect(r.bubbles.filter((b) => b.isTarget).length).toBeGreaterThan(0);
        }
      }

      if (level.activityType === 'syllable-fusion') {
        expect(level.syllableFusionRounds?.length).toBeGreaterThan(0);
        for (const r of level.syllableFusionRounds ?? []) {
          expect(r.syllable).toBe(`${r.consonant}${r.vowel}`);
          expect(r.distractorSyllables.length).toBeGreaterThanOrEqual(2);
        }
      }

      if (level.activityType === 'word-builder') {
        expect(level.wordBuilderRounds?.length).toBeGreaterThan(0);
        for (const r of level.wordBuilderRounds ?? []) {
          expect(r.syllables.join('')).toBe(r.word);
        }
      }

      if (level.activityType === 'sentence-match') {
        expect(level.sentenceMatchRounds?.length).toBeGreaterThan(0);
        for (const r of level.sentenceMatchRounds ?? []) {
          expect(r.options.filter((o) => o.isCorrect)).toHaveLength(1);
        }
      }

      if (level.activityType === 'mini-story') {
        expect(level.miniStory?.pages.length).toBeGreaterThanOrEqual(3);
        expect(level.miniStory?.questions.length).toBeGreaterThanOrEqual(2);
        for (const q of level.miniStory?.questions ?? []) {
          expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        }
      }

      if (level.activityType === 'letter-tracing') {
        expect(level.tracingRounds?.length).toBeGreaterThan(0);
      }

      if (level.activityType === 'read-aloud') {
        expect(level.readAloudRounds?.length).toBeGreaterThan(0);
      }

      if (level.activityType === 'syllable-drums') {
        expect(level.syllableDrumRounds?.length).toBeGreaterThan(0);
        for (const r of level.syllableDrumRounds ?? []) {
          expect(r.syllables.join('')).toBe(r.word);
        }
      }

      if (level.activityType === 'rhyme-match') {
        expect(level.rhymeMatchRounds?.length).toBeGreaterThan(0);
        for (const r of level.rhymeMatchRounds ?? []) {
          expect(r.options.filter((o) => o.isCorrect)).toHaveLength(1);
        }
      }

      if (level.activityType === 'memory-match') {
        expect(level.memoryPairs?.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('desbloquea niveles progresivamente y respeta el Modo Libre', () => {
    expect(isWorldUnlocked('jungle', {}, false)).toBe(true);
    expect(isWorldUnlocked('dinosaurs', {}, false)).toBe(false);
    expect(isWorldUnlocked('island', {}, false)).toBe(false);
    expect(isWorldUnlocked('island', {}, true)).toBe(true);

    const lvl1 = LEVELS[0];
    const lvl2 = LEVELS[1];
    expect(isLevelUnlocked(lvl1, {}, false)).toBe(true);
    expect(isLevelUnlocked(lvl2, {}, false)).toBe(false);
    expect(isLevelUnlocked(lvl2, { [lvl1.id]: { stars: 3 } }, false)).toBe(true);
  });
});
