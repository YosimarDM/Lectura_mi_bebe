import React, { useEffect, useState } from 'react';
import {
  Level,
  ListenPickRound,
  MascotConfig,
  UserProgress,
  UserSettings,
  WordBuilderRound,
  WorldId,
} from './types/curriculum';
import { LEVELS, getWorldById } from './data/worlds';
import { getStickerById } from './data/stickers';
import {
  addCustomFamilyWord,
  clearStruggleItem,
  loadProgress,
  recordLevelCompletion,
  recordStruggleItem,
  removeCustomFamilyWord,
  resetAllProgress,
  updateMascot,
  updateSettings,
} from './services/storageService';
import { stopSpeaking } from './services/speechService';
import { playPop } from './services/soundEffects';
import { WorldMap } from './components/WorldMap';
import { LevelSelect } from './components/LevelSelect';
import { StickerAlbum } from './components/StickerAlbum';
import { MascotWorkshop } from './components/MascotWorkshop';
import { ParentPanel } from './components/ParentPanel';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { ListenAndPickGame } from './components/games/ListenAndPickGame';
import { SyllableFusionGame } from './components/games/SyllableFusionGame';
import { WordBuilderGame } from './components/games/WordBuilderGame';
import { StoryReaderGame } from './components/games/StoryReaderGame';
import { LetterTracingGame } from './components/games/LetterTracingGame';
import { ReadAloudGame } from './components/games/ReadAloudGame';
import { PhonologicalGame } from './components/games/PhonologicalGame';

type Screen = 'home' | 'world' | 'play' | 'album' | 'mascot';

function buildDynamicQuickLevel(
  mode: 'trace-name' | 'family-words' | 'read-aloud' | 'review-mission',
  progress: UserProgress
): Level {
  if (mode === 'trace-name') {
    const cleanName = (progress.settings.childName || 'GABO')
      .toLocaleUpperCase('es-CO')
      .replace(/[^A-ZÑÁÉÍÓÚ]/g, '');
    const letters = cleanName.length > 0 ? cleanName.split('') : ['G', 'A', 'B', 'O'];
    return {
      id: 'quick-trace-name',
      worldId: 'jungle',
      order: 0,
      title: `Traza tu nombre: ${cleanName || 'GABO'}`,
      subtitle: 'Practica cada letra de tu nombre',
      emoji: '✍️',
      stickerId: 'st-pencil-jungle',
      activityType: 'letter-tracing',
      tracingRounds: letters.map((letter) => ({
        letter,
        exampleWord: progress.settings.childName || 'Gabo',
        exampleEmoji: '⭐',
        speakText: `Traza la letra ${letter} de tu nombre ${progress.settings.childName}.`,
      })),
    };
  }

  if (mode === 'family-words') {
    const distractorsPool = ['MA', 'SO', 'LU', 'PE', 'TI', 'RO', 'CA'];
    const rounds: WordBuilderRound[] = progress.customWords.map((fw, idx) => ({
      word: fw.word,
      syllables: fw.syllables,
      distractors: [
        distractorsPool[idx % distractorsPool.length],
        distractorsPool[(idx + 3) % distractorsPool.length],
      ].filter((d) => !fw.syllables.includes(d)),
      emoji: fw.emoji,
      hintPhrase: `Arma la palabra de tu familia: ${fw.word}.`,
    }));

    return {
      id: 'quick-family-words',
      worldId: 'space',
      order: 0,
      title: 'Palabras de mi Familia',
      subtitle: 'Arma las palabras especiales de casa',
      emoji: '👨‍👩‍👦',
      stickerId: 'st-rocket',
      activityType: 'word-builder',
      wordBuilderRounds:
        rounds.length > 0
          ? rounds
          : [
              {
                word: 'MAMÁ',
                syllables: ['MA', 'MÁ'],
                distractors: ['SO', 'LU'],
                emoji: '👩',
                hintPhrase: 'Arma la palabra mamá.',
              },
            ],
    };
  }

  if (mode === 'read-aloud') {
    const familyRounds = progress.customWords.slice(0, 3).map((fw) => ({
      targetText: fw.word,
      emoji: fw.emoji,
      hintText: `Lee en voz alta: ${fw.word}.`,
    }));
    return {
      id: 'quick-read-aloud',
      worldId: 'island',
      order: 0,
      title: '¡Léelo en Voz Alta!',
      subtitle: 'Practica leyendo fuerte con el micrófono',
      emoji: '🎤',
      stickerId: 'st-mic-space',
      activityType: 'read-aloud',
      readAloudRounds: [
        ...familyRounds,
        { targetText: 'SOL', emoji: '☀️', hintText: 'Lee la palabra sol.' },
        { targetText: 'LUNA', emoji: '🌙', hintText: 'Lee la palabra luna.' },
      ],
    };
  }

  // review-mission
  const struggles = Object.values(progress.struggleItems).sort((a, b) => b.mistakes - a.mistakes);
  const fallbackItems = [
    { id: 'rev-a', label: 'A', emoji: '🐝' },
    { id: 'rev-ma', label: 'MA', emoji: '✋' },
    { id: 'rev-sa', label: 'SA', emoji: '🐸' },
    { id: 'rev-lu', label: 'LU', emoji: '🌙' },
  ];
  const targets = struggles.length > 0 ? struggles.slice(0, 4) : fallbackItems;
  const distractorPool = ['A', 'E', 'I', 'O', 'U', 'MA', 'PA', 'SA', 'LU', 'TO', 'DA'];

  const reviewRounds: ListenPickRound[] = targets.map((t) => {
    const d1 = distractorPool.find((d) => d !== t.label && d.length === t.label.length) ?? 'O';
    const d2 = distractorPool.find((d) => d !== t.label && d !== d1 && d.length === t.label.length) ?? 'E';
    return {
      promptText: `Misión de Repaso: toca ${t.label}`,
      speakText: `Misión de repaso. Escucha bien y toca ${t.label}.`,
      hintEmoji: t.emoji ?? '🎯',
      options: [
        { id: `${t.id}-ok`, label: t.label, speakText: t.label, isCorrect: true },
        { id: `${t.id}-d1`, label: d1, speakText: d1, isCorrect: false },
        { id: `${t.id}-d2`, label: d2, speakText: d2, isCorrect: false },
      ].sort((a, b) => a.label.localeCompare(b.label)),
    };
  });

  return {
    id: 'quick-review-mission',
    worldId: 'dinosaurs',
    order: 0,
    title: 'Misión de Repaso',
    subtitle: 'Refuerza las letras y sílabas de hoy',
    emoji: '🎯',
    stickerId: 'st-volcano',
    activityType: 'listen-pick',
    listenPickRounds: reviewRounds,
  };
}

export const App: React.FC = () => {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>('jungle');
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);
  const [isQuickSession, setIsQuickSession] = useState(false);
  const [playSessionKey, setPlaySessionKey] = useState(0);
  const [completionInfo, setCompletionInfo] = useState<{ stars: number; level: Level } | null>(null);
  const [showParents, setShowParents] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => stopSpeaking();
  }, []);

  const currentWorld = getWorldById(selectedWorldId);

  const handleSelectWorld = (worldId: WorldId) => {
    setSelectedWorldId(worldId);
    setScreen('world');
  };

  const handleStartLevel = (level: Level, quick = false) => {
    stopSpeaking();
    setSelectedWorldId(level.worldId);
    setActiveLevel(level);
    setIsQuickSession(quick);
    setCompletionInfo(null);
    setPlaySessionKey((k) => k + 1);
    setScreen('play');
  };

  const handleOpenQuickMode = (mode: 'trace-name' | 'family-words' | 'read-aloud' | 'review-mission') => {
    const dynLevel = buildDynamicQuickLevel(mode, progress);
    handleStartLevel(dynLevel, true);
  };

  const handleLevelComplete = (stars: number) => {
    if (!activeLevel) return;
    let updated = progress;

    if (activeLevel.id === 'quick-review-mission') {
      // Clear reviewed struggle items on completion!
      const topIds = Object.values(progress.struggleItems)
        .sort((a, b) => b.mistakes - a.mistakes)
        .slice(0, 4)
        .map((s) => s.id);
      topIds.forEach((id) => {
        updated = clearStruggleItem(updated, id);
      });
    } else if (!isQuickSession) {
      updated = recordLevelCompletion(updated, activeLevel.id, stars, activeLevel.stickerId);
    }

    setProgress(updated);
    setCompletionInfo({ stars, level: activeLevel });
  };

  const handleStruggle = (item: {
    id: string;
    label: string;
    kind: 'vowel' | 'syllable' | 'word';
    emoji?: string;
  }) => {
    setProgress((prev) => recordStruggleItem(prev, item));
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setProgress((prev) => updateSettings(prev, patch));
  };

  const handleUpdateMascot = (patch: Partial<MascotConfig>) => {
    setProgress((prev) => updateMascot(prev, patch));
  };

  const handleAddFamilyWord = (word: string, syllables: string[], emoji: string) => {
    setProgress((prev) => addCustomFamilyWord(prev, word, syllables, emoji));
  };

  const handleRemoveFamilyWord = (id: string) => {
    setProgress((prev) => removeCustomFamilyWord(prev, id));
  };

  const handleResetProgress = () => {
    setProgress(resetAllProgress(true));
  };

  const getNextLevel = (level: Level): Level | undefined => {
    if (isQuickSession) return undefined;
    const idx = LEVELS.findIndex((l) => l.id === level.id);
    if (idx === -1 || idx + 1 >= LEVELS.length) return undefined;
    return LEVELS[idx + 1];
  };

  const nextLevel = completionInfo ? getNextLevel(completionInfo.level) : undefined;
  const fontClass = progress.settings.fontStyle === 'cursive' ? 'font-cursive' : '';

  return (
    <div className={`app-shell ${fontClass}`}>
      {screen === 'home' && (
        <WorldMap
          progress={progress}
          onSelectWorld={handleSelectWorld}
          onOpenAlbum={() => {
            stopSpeaking();
            setScreen('album');
          }}
          onOpenMascot={() => {
            stopSpeaking();
            setScreen('mascot');
          }}
          onOpenQuickMode={handleOpenQuickMode}
          onOpenParents={() => setShowParents(true)}
        />
      )}

      {screen === 'world' && (
        <LevelSelect
          world={currentWorld}
          progress={progress}
          onBack={() => {
            stopSpeaking();
            setScreen('home');
          }}
          onStartLevel={(lvl) => handleStartLevel(lvl, false)}
        />
      )}

      {screen === 'album' && (
        <StickerAlbum
          progress={progress}
          onBack={() => {
            stopSpeaking();
            setScreen('home');
          }}
        />
      )}

      {screen === 'mascot' && (
        <MascotWorkshop
          progress={progress}
          onUpdateMascot={handleUpdateMascot}
          onBack={() => {
            stopSpeaking();
            setScreen('home');
          }}
        />
      )}

      {screen === 'play' && activeLevel && (
        <div
          className={`play-screen ${currentWorld.id === 'space' ? 'is-dark' : ''}`}
          style={{ background: currentWorld.bgGradient }}
        >
          <header className="play-header">
            <button
              type="button"
              className="back-btn"
              onClick={() => {
                playPop(progress.settings.soundEnabled);
                stopSpeaking();
                setCompletionInfo(null);
                setScreen(isQuickSession ? 'home' : 'world');
              }}
            >
              {isQuickSession ? '⬅ Inicio' : '⬅ Niveles'}
            </button>
            <div className="play-header-title">
              <span className="play-level-emoji">{activeLevel.emoji}</span>
              <div>
                <h2>{activeLevel.title}</h2>
                <small>{isQuickSession ? 'Taller Especial' : currentWorld.name}</small>
              </div>
            </div>
            <button
              type="button"
              className="parent-btn-mini"
              onClick={() => setShowParents(true)}
              aria-label="Configuración"
            >
              ⚙️
            </button>
          </header>

          <main className="play-main" key={`${activeLevel.id}-${playSessionKey}`}>
            {(activeLevel.activityType === 'listen-pick' || activeLevel.activityType === 'vowel-hunt') && (
              <ListenAndPickGame
                mode={activeLevel.activityType}
                listenRounds={activeLevel.listenPickRounds}
                vowelHuntRounds={activeLevel.vowelHuntRounds}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
                onStruggle={handleStruggle}
              />
            )}

            {activeLevel.activityType === 'syllable-fusion' && activeLevel.syllableFusionRounds && (
              <SyllableFusionGame
                rounds={activeLevel.syllableFusionRounds}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
              />
            )}

            {activeLevel.activityType === 'word-builder' && activeLevel.wordBuilderRounds && (
              <WordBuilderGame
                rounds={activeLevel.wordBuilderRounds}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
                onStruggle={handleStruggle}
              />
            )}

            {(activeLevel.activityType === 'sentence-match' || activeLevel.activityType === 'mini-story') && (
              <StoryReaderGame
                mode={activeLevel.activityType}
                sentenceRounds={activeLevel.sentenceMatchRounds}
                miniStory={activeLevel.miniStory}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
              />
            )}

            {activeLevel.activityType === 'letter-tracing' && activeLevel.tracingRounds && (
              <LetterTracingGame
                rounds={activeLevel.tracingRounds}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
              />
            )}

            {activeLevel.activityType === 'read-aloud' && activeLevel.readAloudRounds && (
              <ReadAloudGame
                rounds={activeLevel.readAloudRounds}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
              />
            )}

            {(activeLevel.activityType === 'syllable-drums' ||
              activeLevel.activityType === 'rhyme-match' ||
              activeLevel.activityType === 'memory-match') && (
              <PhonologicalGame
                mode={activeLevel.activityType}
                drumRounds={activeLevel.syllableDrumRounds}
                rhymeRounds={activeLevel.rhymeMatchRounds}
                memoryPairs={activeLevel.memoryPairs}
                settings={progress.settings}
                accentColor={currentWorld.primaryColor}
                onComplete={handleLevelComplete}
              />
            )}
          </main>

          {completionInfo && (
            <LevelCompleteModal
              level={completionInfo.level}
              stars={completionInfo.stars}
              sticker={!isQuickSession ? getStickerById(completionInfo.level.stickerId) : undefined}
              hasNextLevel={Boolean(nextLevel)}
              settings={progress.settings}
              accentColor={currentWorld.primaryColor}
              onReplay={() => handleStartLevel(completionInfo.level, isQuickSession)}
              onNext={() => {
                if (nextLevel) {
                  handleStartLevel(nextLevel, false);
                }
              }}
              onBackToWorld={() => {
                stopSpeaking();
                setCompletionInfo(null);
                setScreen(isQuickSession ? 'home' : 'world');
              }}
            />
          )}
        </div>
      )}

      {showParents && (
        <ParentPanel
          progress={progress}
          onUpdateSettings={handleUpdateSettings}
          onAddFamilyWord={handleAddFamilyWord}
          onRemoveFamilyWord={handleRemoveFamilyWord}
          onStartReviewMission={() => handleOpenQuickMode('review-mission')}
          onResetProgress={handleResetProgress}
          onClose={() => setShowParents(false)}
        />
      )}
    </div>
  );
};

export default App;
