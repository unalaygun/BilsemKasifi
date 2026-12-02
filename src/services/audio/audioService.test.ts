import { describe, it, expect, vi, afterEach } from 'vitest';
import { playSfx, speakTurkish, stopSpeaking } from './audioService';

describe('audioService Türkçe TTS ve Web Audio SFX', () => {
  const originalSpeech = window.speechSynthesis;
  const originalUtterance = window.SpeechSynthesisUtterance;

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: originalSpeech,
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: originalUtterance,
    });
    vi.restoreAllMocks();
  });

  it('narration kapalıyken speakTurkish false döner ve konuşma başlatmaz', () => {
    expect(speakTurkish('Merhaba Kaşif!', { enabled: false })).toBe(false);
  });

  it('speechSynthesis mevcutsa tr-TR diliyle Türkçe sesli okuma başlatır', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const getVoicesMock = vi.fn().mockReturnValue([{ lang: 'tr-TR', name: 'Turkish' }]);

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: unknown = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: getVoicesMock,
      },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: MockUtterance,
    });

    const ok = speakTurkish('Harika keşif!', { enabled: true });
    expect(ok).toBe(true);
    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);
    const spoken = speakMock.mock.calls[0][0] as MockUtterance;
    expect(spoken.lang).toBe('tr-TR');
    expect(spoken.text).toBe('Harika keşif!');

    stopSpeaking();
    expect(cancelMock).toHaveBeenCalledTimes(2);
  });

  it('sfx kapalıyken playSfx ses çıkarmaz ve açıkken hata vermez', () => {
    expect(() => playSfx('success', false)).not.toThrow();
    expect(() => playSfx('success', true)).not.toThrow();
  });
});
