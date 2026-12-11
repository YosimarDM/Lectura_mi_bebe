export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  voiceURI?: string;
  onEnd?: () => void;
}

const PREFERRED_LOCALES = ['es-co', 'es-mx', 'es-419', 'es-us', 'es-ar', 'es-cl', 'es-pe', 'es-es', 'es'];

export function getSpanishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  return voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
}

export function pickBestSpanishVoice(
  voices: SpeechSynthesisVoice[],
  preferredURI?: string
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  if (preferredURI) {
    const exact = voices.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }

  for (const locale of PREFERRED_LOCALES) {
    const match = voices.find((v) => v.lang.toLowerCase() === locale);
    if (match) return match;
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(locale));
    if (prefix) return prefix;
  }

  return voices[0] ?? null;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted environments
    }
  }
}

export function speak(text: string, options: SpeakOptions = {}): void {
  if (!text.trim()) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-CO';
    utterance.rate = options.rate ?? 0.85;
    utterance.pitch = options.pitch ?? 1.08;

    const spanishVoices = getSpanishVoices();
    const chosen = pickBestSpanishVoice(spanishVoices, options.voiceURI);
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    }

    if (options.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    options.onEnd?.();
  }
}

/**
 * Pronuncia una letra o sílaba corta de forma más clara para el motor TTS en español.
 */
export function speakPhonemeOrSyllable(text: string, options: SpeakOptions = {}): void {
  const clean = text.trim().toLowerCase();
  const vowelStretch: Record<string, string> = {
    a: 'aaa',
    e: 'eee',
    i: 'iii',
    o: 'ooo',
    u: 'uuu',
  };
  const spoken = vowelStretch[clean] ?? clean;
  speak(spoken, { ...options, rate: Math.min(options.rate ?? 0.85, 0.85) });
}
