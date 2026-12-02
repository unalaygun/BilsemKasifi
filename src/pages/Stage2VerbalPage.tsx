import { useState } from 'react';
import { ArrowLeft, Volume2, ArrowRight } from 'lucide-react';
import { type AudioSettings } from '../components/theme/AudioControls';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { playSfx, speakTurkish, stopSpeaking } from '../services/audio/audioService';

interface Stage2VerbalPageProps {
  audioSettings: AudioSettings;
  onComplete: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

interface VerbalQuestion {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const VERBAL_BANK: readonly VerbalQuestion[] = [
  {
    prompt: 'Bir elma ile bir portakal birbirine nasıl benzer?',
    options: [
      'İkisi de yenilebilen sağlıklı meyvelerdir.',
      'İkisi de aynı renkte ve yer altında yetişir.',
      'İkisi de sadece kışın kar yağarken yenir.',
      'İkisi de sebze grubuna girer.',
    ],
    correctIndex: 0,
    explanation: 'Elma ve portakalın en temel ortak özelliği ikisinin de meyve olmasıdır.',
  },
  {
    prompt: 'Bir kuş ile bir uçak arasında nasıl bir ortak yön vardır?',
    options: [
      'İkisi de benzinle çalışır.',
      'İkisi de kanatları sayesinde gökyüzünde uçar.',
      'İkisi de yumurtadan çıkar.',
      'İkisi de sadece suyun altında yaşar.',
    ],
    correctIndex: 1,
    explanation: 'Biri canlı biri makine olsa da ikisinin de kanatları vardır ve gökyüzünde uçarlar.',
  },
  {
    prompt: 'İnsanlar neden hava soğuk olduğunda kalın palto giyerler?',
    options: [
      'Daha hızlı koşabilmek için.',
      'Vücut ısılarını koruyup üşümemek için.',
      'Yaz mevsimini daha çabuk getirmek için.',
      'Güneş ışığını daha iyi görebilmek için.',
    ],
    correctIndex: 1,
    explanation: 'Kalın giysiler vücudumuzdaki sıcaklığı tutarak soğuk havada üşümemizi önler.',
  },
  {
    prompt: 'Piyano ve gitar birbirine nasıl benzer?',
    options: [
      'İkisi de mutfakta yemek pişirmek için kullanılır.',
      'İkisi de müzik sesi çıkaran çalgılardır.',
      'İkisi de sadece elektrikle çalışır.',
      'İkisi de spor yaparken giyilir.',
    ],
    correctIndex: 1,
    explanation: 'Piyano ve gitar ikisi de müzik yapmak için kullanılan birer müzik aletidir.',
  },
];

export function Stage2VerbalPage({
  audioSettings,
  onComplete,
  onExit,
}: Stage2VerbalPageProps) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const q = VERBAL_BANK[idx];
  const hasAnswered = selected !== null;
  const isRight = selected === q.correctIndex;

  const handleSelect = (optIdx: number) => {
    if (hasAnswered) return;
    setSelected(optIdx);
    const ok = optIdx === q.correctIndex;
    playSfx(ok ? 'success' : 'retry', audioSettings.sfxEnabled);
    if (ok) {
      onComplete(12, 4);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#283566] px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onExit();
          }}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#283566] bg-[#0B1026]/80 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Üsse Dön
        </button>
        <span className="text-sm font-black text-[#67E8F9] tabular-nums">
          Soru {idx + 1}/{VERBAL_BANK.length}
        </span>
      </div>

      <section className="relative isolate rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#E6F9FC] text-[#00869E]">
            2. Aşama • Sözel Muhakeme
          </span>
          <button
            type="button"
            onClick={() => speakTurkish(q.prompt, { enabled: audioSettings.narrationEnabled })}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-[#D8E2F3] bg-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#00B8D9]" />
            Soruyu Dinle
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl font-black">{q.prompt}</h1>

        <div className="space-y-2.5">
          {q.options.map((opt, i) => {
            let style = 'bg-white border-[#D8E2F3] hover:border-[#00B8D9]';
            if (hasAnswered) {
              if (i === q.correctIndex) style = 'bg-[#DCFCE7] border-[#16A34A]';
              else if (i === selected) style = 'bg-[#FEF3C7] border-[#F59E0B]';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelect(i)}
                className={`btn-3d w-full min-h-[54px] rounded-2xl border-2 px-4 py-3 text-left font-bold text-sm sm:text-base cursor-pointer transition ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="space-y-4">
            <CaptainPiko
              mood={isRight ? 'celebrating' : 'thinking'}
              message={q.explanation}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIdx((prev) => (prev + 1) % VERBAL_BANK.length);
                  setSelected(null);
                }}
                className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Sonraki Soru</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
