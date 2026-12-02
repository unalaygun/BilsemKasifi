export type SfxKind = 'click' | 'success' | 'retry' | 'chest' | 'badge';

export interface SpeakOptions {
  enabled?: boolean;
  rate?: number;
  onEnd?: () => void;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended' && typeof sharedAudioCtx.resume === 'function') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSfx(kind: SfxKind, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (kind === 'click') {
      playTone(ctx, 520, 0, 0.07, 'sine', 0.06);
    } else if (kind === 'success') {
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.08);
      playTone(ctx, 659.25, 0.09, 0.12, 'triangle', 0.08);
      playTone(ctx, 783.99, 0.18, 0.18, 'triangle', 0.09);
    } else if (kind === 'retry') {
      // Gentle encouraging double tone (no harsh buzzer)
      playTone(ctx, 349.23, 0, 0.12, 'sine', 0.06);
      playTone(ctx, 392.0, 0.11, 0.14, 'sine', 0.06);
    } else if (kind === 'chest') {
      playTone(ctx, 440, 0, 0.1, 'triangle', 0.08);
      playTone(ctx, 554.37, 0.08, 0.1, 'triangle', 0.08);
      playTone(ctx, 659.25, 0.16, 0.12, 'triangle', 0.09);
      playTone(ctx, 880, 0.25, 0.24, 'triangle', 0.1);
    } else if (kind === 'badge') {
      playTone(ctx, 587.33, 0, 0.12, 'sine', 0.08);
      playTone(ctx, 739.99, 0.1, 0.12, 'sine', 0.08);
      playTone(ctx, 880, 0.2, 0.25, 'sine', 0.09);
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.speechSynthesis) &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function speakTurkish(text: string, options: SpeakOptions = {}): boolean {
  const { enabled = true, rate = 0.95, onEnd } = options;
  if (!enabled || !text.trim() || !isSpeechSupported()) {
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR';
  utterance.rate = rate;

  const voices =
    typeof window.speechSynthesis.getVoices === 'function'
      ? window.speechSynthesis.getVoices()
      : [];
  const trVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('tr'));
  if (trVoice) {
    utterance.voice = trVoice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return true;
}
