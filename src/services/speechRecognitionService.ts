interface BrowserSpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function normalizeSpanishSpeech(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zñ0-9\s]/g, '')
    .trim();
}

export function matchesSpokenTarget(
  transcript: string,
  target: string,
  acceptedVariants: string[] = []
): boolean {
  const spoken = normalizeSpanishSpeech(transcript);
  if (!spoken) return false;

  const candidates = [target, ...acceptedVariants].map(normalizeSpanishSpeech).filter(Boolean);
  return candidates.some((cand) => spoken === cand || spoken.includes(cand));
}

export interface ListenSession {
  stop: () => void;
}

export function startSpanishListening(callbacks: {
  onTranscript: (transcript: string) => void;
  onError: (reason: string) => void;
  onEnd: () => void;
}): ListenSession | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('not-supported');
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = 'es-CO';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const first = event.results?.[0]?.[0]?.transcript ?? '';
      callbacks.onTranscript(first);
    };
    recognition.onerror = (event) => {
      callbacks.onError(event.error || 'error');
    };
    recognition.onend = () => {
      callbacks.onEnd();
    };

    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    callbacks.onError('failed-to-start');
    return null;
  }
}
