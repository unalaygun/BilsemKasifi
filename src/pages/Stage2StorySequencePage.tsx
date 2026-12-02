import { useState } from 'react';
import { ArrowLeft, Check, RotateCcw, Volume2 } from 'lucide-react';
import { type AudioSettings } from '../components/theme/AudioControls';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { pick, shuffle } from '../engine/utils/random';
import { playSfx, speakTurkish, stopSpeaking } from '../services/audio/audioService';

interface Stage2StorySequencePageProps {
  audioSettings: AudioSettings;
  onComplete: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

interface StorySet {
  title: string;
  steps: [string, string, string, string];
  reason: string;
}

const STORY_BANK: readonly StorySet[] = [
  {
    title: 'Roket Fırlatma Görevi',
    steps: [
      'Astronot kaskını takıp roketin içine oturdu.',
      'Kaptan geri sayımı başlattı: 3, 2, 1!',
      'Roket motorları ateşlendi ve gökyüzüne yükseldi.',
      'Uzay gemisi yıldızların arasındaki yörüngeye ulaştı.',
    ],
    reason: 'Önce hazırlık yapılır, sonra geri sayım başlar, roket kalkar ve en son yörüngeye ulaşır.',
  },
  {
    title: 'Uzay Serasında Çiçek',
    steps: [
      'Saksıya verimli toprak ve küçük bir tohum konuldu.',
      'Toprağa her gün düzenli olarak su verildi.',
      'Toprağın içinden yeşil bir filiz baş gösterdi.',
      'Filiz büyüyüp rengarenk bir uzay çiçeği açtı.',
    ],
    reason: 'Önce tohum ekilir, sulanır, ardından filiz çıkar ve en sonunda çiçek açar.',
  },
  {
    title: 'Sabah Okul Hazırlığı',
    steps: [
      'Çalar saat çalınca yataktan uyanıp yüzünü yıkadı.',
      'Güzelce kahvaltısını yapıp okul kıyafetini giydi.',
      'Çantasını sırtına takıp evden dışarı çıktı.',
      'Sınıfına girip sırasına oturdu ve dersi bekledi.',
    ],
    reason: 'Önce uyanılır, kahvaltı yapılıp giyinilir, evden çıkılır ve sınıfa varılır.',
  },
];

export function Stage2StorySequencePage({
  audioSettings,
  onComplete,
  onExit,
}: Stage2StorySequencePageProps) {
  const [story, setStory] = useState<StorySet>(() => pick(STORY_BANK));
  const [shuffledSteps, setShuffledSteps] = useState<string[]>(() => shuffle(story.steps));
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState<'idle' | 'ok' | 'retry'>('idle');

  const startNew = () => {
    stopSpeaking();
    const next = pick(STORY_BANK);
    setStory(next);
    setShuffledSteps(shuffle(next.steps));
    setPickedOrder([]);
    setChecked('idle');
  };

  const handlePickStep = (step: string) => {
    if (pickedOrder.includes(step) || checked !== 'idle') return;
    playSfx('click', audioSettings.sfxEnabled);
    setPickedOrder((prev) => [...prev, step]);
  };

  const handleCheck = () => {
    if (pickedOrder.length !== 4) return;
    const ok = pickedOrder.every((s, i) => s === story.steps[i]);
    setChecked(ok ? 'ok' : 'retry');
    playSfx(ok ? 'success' : 'retry', audioSettings.sfxEnabled);
    if (ok) {
      onComplete(18, 6);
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
        <span className="text-sm font-extrabold text-[#67E8F9]">{story.title}</span>
      </div>

      <section className="relative isolate rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-black">
            Olayları 1’den 4’e Doğru Sıraya Diz!
          </h1>
          <button
            type="button"
            onClick={() =>
              speakTurkish(story.reason, { enabled: audioSettings.narrationEnabled })
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-[#D8E2F3] bg-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#00B8D9]" />
            Mantığı Dinle
          </button>
        </div>

        <div className="space-y-2.5">
          {shuffledSteps.map((step) => {
            const orderIdx = pickedOrder.indexOf(step);
            const isPicked = orderIdx !== -1;
            return (
              <button
                key={step}
                type="button"
                disabled={isPicked}
                onClick={() => handlePickStep(step)}
                className={`w-full min-h-[56px] rounded-2xl border-2 p-3.5 text-left flex items-center gap-3 font-bold text-sm sm:text-base transition ${
                  isPicked
                    ? 'bg-[#E6F9FC] border-[#00B8D9] text-[#1A2238]'
                    : 'bg-white border-[#D8E2F3] hover:border-[#00B8D9] cursor-pointer btn-3d'
                }`}
              >
                <span className="w-8 h-8 rounded-xl bg-[#162044] text-[#FFB800] font-black flex items-center justify-center shrink-0">
                  {isPicked ? orderIdx + 1 : '?'}
                </span>
                <span>{step}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setPickedOrder([]);
              setChecked('idle');
            }}
            className="min-h-[48px] px-4 rounded-xl border-2 border-[#D8E2F3] bg-white text-sm font-extrabold cursor-pointer"
          >
            Sırayı Sıfırla
          </button>
          <button
            type="button"
            disabled={pickedOrder.length !== 4}
            onClick={handleCheck}
            className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] disabled:opacity-50 text-[#1A2238] font-black inline-flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-5 h-5" />
            Sıralamayı Kontrol Et
          </button>
          <button
            type="button"
            onClick={startNew}
            className="touch-target px-5 py-3 rounded-2xl border-2 border-[#D8E2F3] bg-white font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Yeni Hikaye
          </button>
        </div>

        {checked !== 'idle' && (
          <CaptainPiko
            mood={checked === 'ok' ? 'celebrating' : 'thinking'}
            message={
              checked === 'ok'
                ? `Harika sıralama! ${story.reason}`
                : `Tekrar düşünelim: ${story.reason}`
            }
          />
        )}
      </section>
    </div>
  );
}
