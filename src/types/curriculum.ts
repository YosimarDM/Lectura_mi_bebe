export type WorldId = 'jungle' | 'dinosaurs' | 'space' | 'magic' | 'island';

export type ActivityType =
  | 'listen-pick'
  | 'vowel-hunt'
  | 'syllable-fusion'
  | 'word-builder'
  | 'sentence-match'
  | 'mini-story'
  | 'letter-tracing'
  | 'read-aloud'
  | 'syllable-drums'
  | 'rhyme-match'
  | 'memory-match';

export type MascotAccessoryId = 'none' | 'crown' | 'sunglasses' | 'wizard-hat' | 'bow' | 'cape' | 'grad-cap';
export type FontStyle = 'print' | 'cursive';

export interface CustomFamilyWord {
  id: string;
  word: string;
  syllables: string[];
  emoji: string;
}

export interface StruggleItem {
  id: string;
  label: string;
  kind: 'vowel' | 'syllable' | 'word';
  emoji?: string;
  mistakes: number;
}

export interface PickOption {
  id: string;
  label: string;
  emoji?: string;
  speakText?: string;
  isCorrect: boolean;
}

export interface ListenPickRound {
  promptText: string;
  speakText: string;
  hintEmoji?: string;
  highlightDisplay?: string;
  options: PickOption[];
}

export interface VowelHuntRound {
  targetLetter: string;
  promptText: string;
  speakText: string;
  bubbles: { id: string; letter: string; isTarget: boolean }[];
}

export interface SyllableFusionRound {
  consonant: string;
  consonantSoundHint: string;
  vowel: string;
  syllable: string;
  exampleWord: string;
  exampleEmoji: string;
  distractorSyllables: string[];
}

export interface WordBuilderRound {
  word: string;
  syllables: string[];
  distractors: string[];
  emoji: string;
  hintPhrase: string;
}

export interface SentenceMatchRound {
  mode: 'match-scene' | 'fill-blank';
  sentence: string;
  speakText: string;
  blankAnswer?: string;
  options: PickOption[];
}

export interface StoryPage {
  text: string;
  emojiScene: string;
  sceneCaption: string;
}

export interface StoryQuestion {
  question: string;
  speakText: string;
  options: PickOption[];
}

export interface MiniStoryContent {
  title: string;
  coverEmoji: string;
  pages: StoryPage[];
  questions: StoryQuestion[];
}

export interface LetterTracingRound {
  letter: string;
  exampleWord: string;
  exampleEmoji: string;
  speakText: string;
}

export interface ReadAloudRound {
  targetText: string;
  acceptedVariants?: string[];
  emoji: string;
  hintText: string;
}

export interface SyllableDrumRound {
  word: string;
  syllables: string[];
  emoji: string;
}

export interface RhymeMatchRound {
  baseWord: string;
  baseEmoji: string;
  speakText: string;
  options: PickOption[];
}

export interface MemoryPair {
  id: string;
  word: string;
  emoji: string;
}

export interface Level {
  id: string;
  worldId: WorldId;
  order: number;
  title: string;
  subtitle: string;
  emoji: string;
  stickerId: string;
  activityType: ActivityType;
  listenPickRounds?: ListenPickRound[];
  vowelHuntRounds?: VowelHuntRound[];
  syllableFusionRounds?: SyllableFusionRound[];
  wordBuilderRounds?: WordBuilderRound[];
  sentenceMatchRounds?: SentenceMatchRound[];
  miniStory?: MiniStoryContent;
  tracingRounds?: LetterTracingRound[];
  readAloudRounds?: ReadAloudRound[];
  syllableDrumRounds?: SyllableDrumRound[];
  rhymeMatchRounds?: RhymeMatchRound[];
  memoryPairs?: MemoryPair[];
}

export interface WorldTheme {
  id: WorldId;
  name: string;
  shortName: string;
  stageLabel: string;
  description: string;
  greeting: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgGradient: string;
  cardBg: string;
  textColor: string;
}

export interface Sticker {
  id: string;
  worldId: WorldId;
  name: string;
  emoji: string;
  phrase: string;
}

export interface MascotConfig {
  companion: 'jungle' | 'dinosaurs' | 'space' | 'magic';
  accessory: MascotAccessoryId;
}

export interface UserSettings {
  childName: string;
  uppercase: boolean;
  fontStyle: FontStyle;
  speechRate: number;
  voiceURI: string;
  soundEnabled: boolean;
  freeMode: boolean;
}

export interface LevelProgress {
  stars: number; // 1 to 3
  completedAt: string;
}

export interface UserProgress {
  completedLevels: Record<string, LevelProgress>;
  unlockedStickers: string[];
  mascot: MascotConfig;
  customWords: CustomFamilyWord[];
  struggleItems: Record<string, StruggleItem>;
  settings: UserSettings;
}
