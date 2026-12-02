import { useEffect, useState } from 'react';
import { ArrowLeft, Volume2, RotateCcw, Delete, Check } from 'lucide-react';
import { type AudioSettings } from '../components/theme/AudioControls';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { randRange } from '../engine/utils/random';
import { playSfx, speakTurkish, stopSpeaking } from '../services/audio/audioService';

interface Stage2DigitSpanPageProps {
  audioSettings: AudioSettings;
  onComplete: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

type SpanMode = 'forward' | 'backward';

function generateDigits(length: number): number[] {
  const digits: number[] = [];
  for (let i = 0; i < length; i += 1) {
    digits.push(randRange(1, 9));
  }
  return digits;
}

export function Stage2DigitSpanPage({
  audioSettings,
  onComplete,
  onExit,
}: Stage2DigitSpanPageProps) {
  const [mode, setMode] = useState<SpanMode>('forward');
  const [levelLen, setLevelLen] = useState(3);
  const [digits, setDigits] = useState<number[]>(() => generateDigits(3));
  const [phase, setPhase] = useState<'showing' | 'input' | 'feedback'>('showing');
  const [userDigits, setUserDigits] = useState<number[]>([]);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const targetDigits = mode === 'forward' ? digits : [...digits].reverse();

  useEffect(() => {
    if (phase !== 'showing') return;
    const timer = window.setTimeout(() => {
      setPhase('input');
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [phase, digits]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const startNewRound = (nextMode: SpanMode = mode, nextLen: number = levelLen) => {
    stopSpeaking();
    setMode(nextMode);
    setLevelLen(nextLen);
    setDigits(generateDigits(nextLen));
    setUserDigits([]);
    setIsCorrect(null);
    setPhase('showing');
  };

  const handleDigitPress = (d: number) => {
    if (phase !== 'input' || userDigits.length >= digits.length) return;
    playSfx('click', audioSettings.sfxEnabled);
    setUserDigits((prev) => [...prev, d]);
  };

  const handleCheck = () => {
    if (userDigits.length !== digits.length) return;
    const ok = userDigits.every((d, i) => d === targetDigits[i]);
    setIsCorrect(ok);
    setPhase('feedback');
    playSfx(ok ? 'success' : 'retry', audioSettings.sfxEnabled);
    if (ok) {
      onComplete(12 + levelLen * 2, 4);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#283566] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#283566] bg-[#0B1026]/80 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Üsse Dön
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => startNewRound('forward', 3)}
            aria-pressed={mode === 'forward'}
            className={`min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
              mode === 'forward'
                ? 'bg-[#00B8D9] text-[#0B1026]'
                : 'bg-[#0B1026]/80 text-[#A5B4DF] border border-[#283566]'
            }`}
          >
            İleri Tekrar
          </button>
          <button
            type="button"
            onClick={() => startNewRound('backward', 3)}
            aria-pressed={mode === 'backward'}
            className={`min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
              mode === 'backward'
                ? 'bg-[#FFB800] text-[#1A2238]'
                : 'bg-[#0B1026]/80 text-[#A5B4DF] border border-[#283566]'
            }`}
          >
            Tersten Tekrar (2. Aşama)
          </button>
        </div>
      </div>

      <section className="relative isolate rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-black">
            {mode === 'forward'
              ? 'Motor Şifresini Aynen Gir'
              : 'Motor Şifresini TERSTEN Gir!'}
          </h1>
          <button
            type="button"
            onClick={() =>
              speakTurkish(`Sayılar: ${digits.join(', ')}`, {
                enabled: audioSettings.narrationEnabled,
                rate: 0.85,
              })
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-[#D8E2F3] bg-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#00B8D9]" />
            Sayıları Dinle
          </button>
        </div>

        {/* Display Boxes */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 py-3">
          {digits.map((d, i) => (
            <div
              key={i}
              className="w-14 h-16 sm:w-16 sm:h-20 rounded-2xl border-2 border-[#00B8D9] bg-[#E6F9FC] flex items-center justify-center text-2xl sm:text-3xl font-black tabular-nums text-[#1A2238]"
            >
              {phase === 'showing' ? d : userDigits[i] ?? '?'}
            </div>
          ))}
        </div>

        {phase === 'showing' && (
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-[#475569]">
              Sayıları aklında tut, birazdan gizlenecek!
            </p>
            <button
              type="button"
              onClick={() => setPhase('input')}
              className="px-4 py-2 rounded-xl bg-[#00B8D9] text-white text-sm font-extrabold cursor-pointer"
            >
              Hazırım, Gizle
            </button>
          </div>
        )}

        {phase === 'input' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleDigitPress(n)}
                  className="btn-3d min-h-[56px] rounded-2xl border-2 border-[#D8E2F3] bg-white hover:border-[#00B8D9] text-xl font-black tabular-nums cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setUserDigits((prev) => prev.slice(0, -1))}
                className="min-h-[48px] px-4 rounded-xl border-2 border-[#D8E2F3] bg-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Delete className="w-4 h-4" />
                Sil
              </button>
              <button
                type="button"
                disabled={userDigits.length !== digits.length}
                onClick={handleCheck}
                className="btn-3d min-h-[48px] px-6 rounded-xl bg-[#FFB800] disabled:opacity-50 text-[#1A2238] text-base font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                Kontrol Et
              </button>
            </div>
          </div>
        )}

        {phase === 'feedback' && (
          <div className="space-y-4">
            <CaptainPiko
              mood={isCorrect ? 'celebrating' : 'thinking'}
              message={
                isCorrect
                  ? `Harika bellek! Doğru sıra: ${targetDigits.join(' - ')}`
                  : `Çok yaklaştın! Gösterilen: ${digits.join(' - ')} → İstenen: ${targetDigits.join(' - ')}`
              }
            />
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  startNewRound(mode, isCorrect ? Math.min(6, levelLen + 1) : levelLen)
                }
                className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                {isCorrect ? 'Daha Uzun Diziye Geç' : 'Tekrar Dene'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
