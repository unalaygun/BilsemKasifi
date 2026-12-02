import { useEffect, useState } from 'react';
import { ArrowLeft, Volume2, Square, CheckCircle2, Compass } from 'lucide-react';
import { type Question } from '../../types/question';
import { type AudioSettings } from '../theme/AudioControls';
import { buildNarrationScript } from '../../engine';
import { speakTurkish, stopSpeaking } from '../../services/audio/audioService';

export interface ReviewRecord {
  question: Question;
  selectedIndex: number | null;
  isCorrect: boolean;
}

interface SolutionReviewPanelProps {
  records: ReviewRecord[];
  audioSettings: AudioSettings;
  title?: string;
  onBack: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function SolutionReviewPanel({
  records,
  audioSettings,
  title = 'Çözümleri İncele & Sesli Dinle',
  onBack,
}: SolutionReviewPanelProps) {
  const wrongRecords = records.filter((r) => !r.isCorrect);
  const [filter, setFilter] = useState<'all' | 'wrong'>(() =>
    wrongRecords.length > 0 ? 'wrong' : 'all'
  );
  const [slowMode, setSlowMode] = useState(false);
  const [playingSeqIdx, setPlayingSeqIdx] = useState<number | null>(null);

  const visibleRecords = filter === 'wrong' ? wrongRecords : records;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const speakAt = (idx: number, sequential: boolean) => {
    const rec = visibleRecords[idx];
    if (!rec) {
      setPlayingSeqIdx(null);
      return;
    }

    setPlayingSeqIdx(idx);
    const script = `${idx + 1}. soru. ${buildNarrationScript(rec.question)}`;
    const started = speakTurkish(script, {
      enabled: audioSettings.narrationEnabled,
      rate: slowMode ? 0.8 : 0.95,
      onEnd: () => {
        if (sequential && idx + 1 < visibleRecords.length) {
          speakAt(idx + 1, true);
        } else {
          setPlayingSeqIdx(null);
        }
      },
    });

    if (!started) {
      setPlayingSeqIdx(null);
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setPlayingSeqIdx(null);
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              handleStop();
              onBack();
            }}
            className="touch-target px-4 py-2 rounded-2xl border-2 border-[#283566] bg-[#0B1026]/85 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Özete Dön</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSlowMode((prev) => !prev)}
              aria-pressed={slowMode}
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer transition ${
                slowMode
                  ? 'bg-[#00B8D9]/20 border-[#00B8D9] text-[#67E8F9]'
                  : 'bg-[#0B1026]/80 border-[#283566] text-[#A5B4DF]'
              }`}
            >
              {slowMode ? '🐢 Yavaş Okuma' : '🚀 Normal Hız'}
            </button>

            {playingSeqIdx !== null ? (
              <button
                type="button"
                onClick={handleStop}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#F59E0B] text-[#1A2238] text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Anlatımı Durdur</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={visibleRecords.length === 0 || !audioSettings.narrationEnabled}
                onClick={() => speakAt(0, true)}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] disabled:opacity-50 text-[#1A2238] text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Sırayla Anlat</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-black text-[#F4F7FF]">{title}</h1>
          {!audioSettings.narrationEnabled && (
            <p className="text-xs sm:text-sm font-bold text-[#FDE68A]">
              Sesli anlatım şu an kapalı — üst bardan &quot;Anlatım&quot; düğmesini açarak sesli dinleyebilirsin.
            </p>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Çözüm Filtresi">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => {
              handleStop();
              setFilter('all');
            }}
            className={`min-h-[48px] px-4 py-2 rounded-2xl border-2 text-sm font-extrabold cursor-pointer transition ${
              filter === 'all'
                ? 'bg-[#00B8D9] border-[#00B8D9] text-[#0B1026]'
                : 'bg-[#0B1026]/80 border-[#283566] text-[#F4F7FF]'
            }`}
          >
            Tümü ({records.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filter === 'wrong'}
            onClick={() => {
              handleStop();
              setFilter('wrong');
            }}
            className={`min-h-[48px] px-4 py-2 rounded-2xl border-2 text-sm font-extrabold cursor-pointer transition ${
              filter === 'wrong'
                ? 'bg-[#FFB800] border-[#FFB800] text-[#1A2238]'
                : 'bg-[#0B1026]/80 border-[#283566] text-[#F4F7FF]'
            }`}
          >
            Yanlış & Boşlarım ({wrongRecords.length})
          </button>
        </div>
      </section>

      {/* Filtered Cards */}
      {visibleRecords.length === 0 ? (
        <section className="rounded-3xl bg-[#DCFCE7] text-[#14532D] border-2 border-[#16A34A]/50 p-6 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 mx-auto text-[#16A34A]" />
          <p className="text-lg font-black">Harikasın, Kaşif! Tüm soruları doğru çözdün.</p>
          <p className="text-sm font-bold">
            İstersen &quot;Tümü&quot; sekmesinden soruların çözüm yöntemlerini tekrar dinleyebilirsin.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {visibleRecords.map((rec, idx) => {
            const isSpeakingThis = playingSeqIdx === idx;
            const visualSvg = rec.question.solutionSvg ?? rec.question.questionSvg;
            const userLetter =
              rec.selectedIndex !== null ? OPTION_LETTERS[rec.selectedIndex] : 'Boş';
            const correctLetter = OPTION_LETTERS[rec.question.correctIndex];

            return (
              <article
                key={rec.question.id}
                className={`rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 p-4 sm:p-6 space-y-4 shadow-lg transition ${
                  isSpeakingThis ? 'border-[#00B8D9] ring-2 ring-[#00B8D9]' : 'border-[#D8E2F3]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-black bg-[#E6F9FC] text-[#00869E]">
                      {idx + 1}. {rec.question.badgeLabel}
                    </span>
                    {rec.isCorrect ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-[#DCFCE7] text-[#14532D]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Doğru
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-[#FEF3C7] text-[#92400E]">
                        <Compass className="w-3.5 h-3.5" />
                        Tekrar İncele
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!audioSettings.narrationEnabled}
                    onClick={() => speakAt(idx, false)}
                    className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-white border-2 border-[#D8E2F3] hover:border-[#00B8D9] disabled:opacity-50 text-xs sm:text-sm font-extrabold text-[#1A2238] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#00B8D9]" />
                    <span>Bu Çözümü Dinle</span>
                  </button>
                </div>

                <h2 className="text-base sm:text-lg font-extrabold">{rec.question.prompt}</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div
                    className="w-full max-w-[300px] mx-auto"
                    dangerouslySetInnerHTML={{ __html: visualSvg }}
                  />

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2 text-xs sm:text-sm font-extrabold">
                      <span
                        className={`px-3 py-1.5 rounded-xl border ${
                          rec.isCorrect
                            ? 'bg-[#DCFCE7] border-[#16A34A]/40 text-[#14532D]'
                            : 'bg-[#FEF3C7] border-[#F59E0B]/50 text-[#92400E]'
                        }`}
                      >
                        Senin Cevabın: {userLetter}
                      </span>
                      <span className="px-3 py-1.5 rounded-xl border bg-[#DCFCE7] border-[#16A34A]/40 text-[#14532D]">
                        Doğru Cevap: {correctLetter}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#F1F5F9] border border-[#CBD5E1] p-3.5 text-sm sm:text-base font-bold leading-relaxed text-[#1A2238]">
                      <span className="block text-xs font-black uppercase tracking-wider text-[#00869E] mb-1">
                        Kaptan Piko’nun Anlatımı
                      </span>
                      {rec.question.explanation}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
