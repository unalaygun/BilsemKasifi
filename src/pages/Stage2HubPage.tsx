import { useState } from 'react';
import { ArrowLeft, Hash, Grid3X3, ListOrdered, MessageCircleQuestion } from 'lucide-react';
import { type AudioSettings } from '../components/theme/AudioControls';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { Stage2DigitSpanPage } from './Stage2DigitSpanPage';
import { Stage2BlockDesignPage } from './Stage2BlockDesignPage';
import { Stage2StorySequencePage } from './Stage2StorySequencePage';
import { Stage2VerbalPage } from './Stage2VerbalPage';

type Stage2Module = 'hub' | 'digits' | 'blocks' | 'story' | 'verbal';

interface Stage2HubPageProps {
  audioSettings: AudioSettings;
  onReward: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

export function Stage2HubPage({
  audioSettings,
  onReward,
  onExit,
}: Stage2HubPageProps) {
  const [module, setModule] = useState<Stage2Module>('hub');

  if (module === 'digits') {
    return (
      <Stage2DigitSpanPage
        audioSettings={audioSettings}
        onComplete={onReward}
        onExit={() => setModule('hub')}
      />
    );
  }
  if (module === 'blocks') {
    return (
      <Stage2BlockDesignPage
        audioSettings={audioSettings}
        onComplete={onReward}
        onExit={() => setModule('hub')}
      />
    );
  }
  if (module === 'story') {
    return (
      <Stage2StorySequencePage
        audioSettings={audioSettings}
        onComplete={onReward}
        onExit={() => setModule('hub')}
      />
    );
  }
  if (module === 'verbal') {
    return (
      <Stage2VerbalPage
        audioSettings={audioSettings}
        onComplete={onReward}
        onExit={() => setModule('hub')}
      />
    );
  }

  const cards = [
    {
      id: 'digits' as const,
      title: 'İleri & Geri Sayı Dizisi',
      desc: 'ASİS/WISC işleyen bellek: Sayıları aynen veya tersten gir.',
      icon: Hash,
      accent: '#00B8D9',
    },
    {
      id: 'blocks' as const,
      title: 'Küplerle Desen Kurma',
      desc: 'Blok Tasarımı: Küplere dokunup çevirerek hedef deseni inşa et.',
      icon: Grid3X3,
      accent: '#FFB800',
    },
    {
      id: 'story' as const,
      title: 'Olay Sıralama',
      desc: 'Zaman ve neden-sonuç akışına göre sahneleri 1-4 sırala.',
      icon: ListOrdered,
      accent: '#10B981',
    },
    {
      id: 'verbal' as const,
      title: 'Sözel Muhakeme & Benzerlik',
      desc: 'Kavramlar arası ortak yönleri ve günlük mantığı keşfet.',
      icon: MessageCircleQuestion,
      accent: '#EC4899',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
              Bireysel Değerlendirme (ASİS / WISC Mantığı)
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
              2. Aşama: Uzman Galaksisi
            </h1>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="touch-target px-4 py-2 rounded-2xl border-2 border-[#283566] bg-[#0B1026]/85 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            1. Aşama Haritasına Dön
          </button>
        </div>

        <CaptainPiko
          mood="happy"
          message="BİLSEM 2. aşamasında bellek, küp desenleri, olay sıralama ve sözel düşünme becerileri ölçülür. İstediğin modülle pratik yap!"
        />
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setModule(c.id)}
              className="touch-target btn-3d rounded-3xl bg-[#162044]/95 border-2 border-[#283566] hover:border-[#00B8D9] p-5 text-left flex items-start gap-4 cursor-pointer transition"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-[#0B1026] shrink-0"
                style={{ backgroundColor: c.accent }}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-black text-[#F4F7FF]">{c.title}</h2>
                <p className="text-xs sm:text-sm font-bold text-[#C7D2FE]">{c.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
