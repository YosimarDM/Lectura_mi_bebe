import {
  CustomFamilyWord,
  MascotConfig,
  StruggleItem,
  UserProgress,
  UserSettings,
} from '../types/curriculum';

export const STORAGE_KEY = 'aventura_lectora_gabo_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  childName: 'Gabo',
  uppercase: true,
  fontStyle: 'print',
  speechRate: 0.85,
  voiceURI: '',
  soundEnabled: true,
  freeMode: false,
};

export const DEFAULT_MASCOT: MascotConfig = {
  companion: 'dinosaurs',
  accessory: 'none',
};

export const DEFAULT_FAMILY_WORDS: CustomFamilyWord[] = [
  { id: 'fam-gabo', word: 'GABO', syllables: ['GA', 'BO'], emoji: '👦' },
  { id: 'fam-mama', word: 'MAMÁ', syllables: ['MA', 'MÁ'], emoji: '👩' },
  { id: 'fam-papa', word: 'PAPÁ', syllables: ['PA', 'PÁ'], emoji: '👨' },
];

export function createInitialProgress(): UserProgress {
  return {
    completedLevels: {},
    unlockedStickers: [],
    mascot: { ...DEFAULT_MASCOT },
    customWords: DEFAULT_FAMILY_WORDS.map((w) => ({ ...w, syllables: [...w.syllables] })),
    struggleItems: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedLevels: parsed.completedLevels ?? {},
      unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : [],
      mascot: {
        ...DEFAULT_MASCOT,
        ...(parsed.mascot ?? {}),
      },
      customWords: Array.isArray(parsed.customWords)
        ? parsed.customWords
        : DEFAULT_FAMILY_WORDS.map((w) => ({ ...w, syllables: [...w.syllables] })),
      struggleItems: parsed.struggleItems ?? {},
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLevelCompletion(
  progress: UserProgress,
  levelId: string,
  stars: number,
  stickerId?: string
): UserProgress {
  const prevStars = progress.completedLevels[levelId]?.stars ?? 0;
  const bestStars = Math.max(prevStars, Math.min(3, Math.max(1, stars)));

  const unlockedStickers =
    stickerId && !progress.unlockedStickers.includes(stickerId)
      ? [...progress.unlockedStickers, stickerId]
      : progress.unlockedStickers;

  const updated: UserProgress = {
    ...progress,
    completedLevels: {
      ...progress.completedLevels,
      [levelId]: {
        stars: bestStars,
        completedAt: new Date().toISOString(),
      },
    },
    unlockedStickers,
  };
  saveProgress(updated);
  return updated;
}

export function recordStruggleItem(
  progress: UserProgress,
  item: Omit<StruggleItem, 'mistakes'>
): UserProgress {
  const existing = progress.struggleItems[item.id];
  const updated: UserProgress = {
    ...progress,
    struggleItems: {
      ...progress.struggleItems,
      [item.id]: {
        ...item,
        mistakes: (existing?.mistakes ?? 0) + 1,
      },
    },
  };
  saveProgress(updated);
  return updated;
}

export function clearStruggleItem(progress: UserProgress, itemId: string): UserProgress {
  if (!progress.struggleItems[itemId]) return progress;
  const next = { ...progress.struggleItems };
  delete next[itemId];
  const updated: UserProgress = {
    ...progress,
    struggleItems: next,
  };
  saveProgress(updated);
  return updated;
}

export function updateMascot(progress: UserProgress, patch: Partial<MascotConfig>): UserProgress {
  const updated: UserProgress = {
    ...progress,
    mascot: {
      ...progress.mascot,
      ...patch,
    },
  };
  saveProgress(updated);
  return updated;
}

export function addCustomFamilyWord(
  progress: UserProgress,
  word: string,
  syllables: string[],
  emoji: string
): UserProgress {
  const cleanWord = word.trim().toLocaleUpperCase('es-CO');
  const cleanSyllables = syllables
    .map((s) => s.trim().toLocaleUpperCase('es-CO'))
    .filter(Boolean);
  if (!cleanWord || cleanSyllables.length === 0) return progress;

  const newItem: CustomFamilyWord = {
    id: `fam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    word: cleanWord,
    syllables: cleanSyllables,
    emoji: emoji || '⭐',
  };

  const updated: UserProgress = {
    ...progress,
    customWords: [...progress.customWords, newItem],
  };
  saveProgress(updated);
  return updated;
}

export function removeCustomFamilyWord(progress: UserProgress, id: string): UserProgress {
  const updated: UserProgress = {
    ...progress,
    customWords: progress.customWords.filter((w) => w.id !== id),
  };
  saveProgress(updated);
  return updated;
}

export function updateSettings(
  progress: UserProgress,
  patch: Partial<UserSettings>
): UserProgress {
  const updated: UserProgress = {
    ...progress,
    settings: {
      ...progress.settings,
      ...patch,
    },
  };
  saveProgress(updated);
  return updated;
}

export function resetAllProgress(keepSettings = true): UserProgress {
  const current = loadProgress();
  const fresh: UserProgress = {
    completedLevels: {},
    unlockedStickers: [],
    mascot: keepSettings ? { ...current.mascot } : { ...DEFAULT_MASCOT },
    customWords: keepSettings
      ? current.customWords
      : DEFAULT_FAMILY_WORDS.map((w) => ({ ...w, syllables: [...w.syllables] })),
    struggleItems: {},
    settings: keepSettings ? { ...current.settings } : { ...DEFAULT_SETTINGS },
  };
  saveProgress(fresh);
  return fresh;
}

export function getTotalStars(progress: UserProgress): number {
  return Object.values(progress.completedLevels).reduce((sum, item) => sum + item.stars, 0);
}
