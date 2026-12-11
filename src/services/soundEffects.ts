let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  startOffset = 0,
  volume = 0.16
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPop(enabled = true): void {
  if (!enabled) return;
  playTone(520, 0.09, 'sine', 0, 0.14);
}

export function playSuccess(enabled = true): void {
  if (!enabled) return;
  playTone(523.25, 0.16, 'triangle', 0, 0.16); // C5
  playTone(659.25, 0.18, 'triangle', 0.1, 0.16); // E5
  playTone(783.99, 0.28, 'triangle', 0.2, 0.18); // G5
}

export function playTryAgain(enabled = true): void {
  if (!enabled) return;
  playTone(330, 0.14, 'sine', 0, 0.1);
  playTone(280, 0.18, 'sine', 0.11, 0.09);
}

export function playCelebration(enabled = true): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.28, 'triangle', idx * 0.11, 0.18);
  });
}

export function playDrum(enabled = true, pitchBoost = 0): void {
  if (!enabled) return;
  playTone(170 + pitchBoost * 32, 0.14, 'triangle', 0, 0.22);
}
