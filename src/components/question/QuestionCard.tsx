import { useEffect, useState } from 'react';
import { Lightbulb, Volume2, Eye, EyeOff, CheckCircle2, Compass } from 'lucide-react';
import { type Question } from '../../types/question';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

interface QuestionCardProps {
  question: Question;
  selectedIndex: number | null;
  hasSubmitted: boolean;
  showHint: boolean;
  onToggleHint: () => void;
  onSelectOption: (index: number) => void;
  onSpeakPrompt: (text: string) => void;
  onSpeakExplanation?: (text: string) => void;
  narrationEnabled?: boolean;
  examMode?: boolean;
}

export function QuestionCard({
  question,
  selectedIndex,
  hasSubmitted,
  showHint,
  onToggleHint,
  onSelectOption,
  onSpeakPrompt,
  onSpeakExplanation,
  examMode = false,
}: QuestionCardProps) {
  const isMemory = Boolean(question.memorySpec);
  const [memoryHidden, setMemoryHidden] = useState<boolean>(() => !isMemory);
  const [peekCount, setPeekCount] = useState(0);
  const [remainingMs, setRemainingMs] = useState<number>(
    () => question.memorySpec?.revealDurationMs ?? 0
  );

  useEffect(() => {
    if (!question.memorySpec) {
      setMemoryHidden(true);
      setRemainingMs(0);
      return;
    }
    setMemoryHidden(false);
    setRemainingMs(question.memorySpec.revealDurationMs);

    const start = Date.now();
    const total = question.memorySpec.revealDurationMs;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const left = Math.max(0, total - elapsed);
      setRemainingMs(left);
      if (left <= 0) {
        setMemoryHidden(true);
        window.clearInterval(interval);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [question, peekCount]);

  const activeSvg =
    isMemory && !memoryHidden && question.memorySpec
      ? question.memorySpec.revealedSvg
      : hasSubmitted && !examMode && question.solutionSvg
        ? question.solutionSvg
        : question.questionSvg;

  const isCorrect =
    hasSubmitted && selectedIndex !== null && selectedIndex === question.correctIndex;

  return (
    <section
      aria-label="Aktif Soru Kartı"
      className="relative isolate rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-3.5 sm:p-6 md:p-7 space-y-3.5 sm:space-y-5 shadow-xl"
    >
      {/* Question Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold bg-[#E6F9FC] text-[#00869E] border border-[#00B8D9]/30">
            {question.badgeLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSpeakPrompt(question.prompt)}
            className="min-h-[44px] px-3.5 py-2 rounded-2xl border-2 border-[#D8E2F3] bg-white hover:border-[#00B8D9] text-xs sm:text-sm font-extrabold text-[#1A2238] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#00B8D9]" />
            <span>Soruyu Dinle</span>
          </button>

          {!examMode && (
            <button
              type="button"
              onClick={onToggleHint}
              aria-pressed={showHint}
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition ${
                showHint
                  ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                  : 'bg-white border-[#D8E2F3] hover:border-[#FFB800] text-[#1A2238]'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
              <span>İpucu Işığı</span>
            </button>
          )}
        </div>
      </div>

      {/* Prompt */}
      <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold leading-snug text-[#1A2238]">
        {question.prompt}
      </h2>

      {/* Hint Box */}
      {!examMode && showHint && (
        <div
          role="note"
          className="rounded-2xl bg-[#FEF3C7] border-2 border-[#F59E0B]/60 px-4 py-3 text-sm sm:text-base font-bold text-[#92400E]"
        >
          💡 {question.hint}
        </div>
      )}

      {/* Memory Reveal Countdown */}
      {isMemory && !memoryHidden && question.memorySpec && (
        <div className="rounded-2xl bg-[#E6F9FC] border-2 border-[#00B8D9]/40 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 flex-1 min-w-[180px]">
            <p className="text-sm font-extrabold text-[#007C91] tabular-nums">
              Dikkatle Bak! ({(remainingMs / 1000).toFixed(1)} sn)
            </p>
            <div className="w-full h-2.5 rounded-full bg-white overflow-hidden">
              <div
                className="h-full bg-[#00B8D9] transition-all duration-100"
                style={{
                  width: `${Math.round(
                    (remainingMs / question.memorySpec.revealDurationMs) * 100
                  )}%`,
                }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setMemoryHidden(true);
              setRemainingMs(0);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#00B8D9] text-white font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <EyeOff className="w-4 h-4" />
            Hazırım, Gizle
          </button>
        </div>
      )}

      {/* Memory Re-peek Button (Practice Mode) */}
      {isMemory && memoryHidden && !hasSubmitted && !examMode && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setPeekCount((c) => c + 1)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E6F9FC] border-2 border-[#00B8D9]/50 text-[#007C91] font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Tekrar Bak
          </button>
        </div>
      )}

      {/* Question SVG Canvas */}
      <div
        className="w-full max-w-[360px] mx-auto"
        dangerouslySetInnerHTML={{ __html: activeSvg }}
      />

      {/* 4 Touch-First Option Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
        {question.options.map((opt, idx) => {
          const isSelected = selectedIndex === idx;
          const lockedByMemory = isMemory && !memoryHidden;

          let cardStyle =
            'bg-white border-[#D8E2F3] hover:border-[#00B8D9]';
          if (hasSubmitted && !examMode) {
            if (opt.isCorrect) {
              cardStyle = 'bg-[#DCFCE7] border-[#16A34A] ring-2 ring-[#16A34A]';
            } else if (isSelected && !opt.isCorrect) {
              cardStyle = 'bg-[#FEF3C7] border-[#F59E0B] ring-2 ring-[#F59E0B]';
            } else {
              cardStyle = 'bg-white border-[#E2E8F0] opacity-65';
            }
          } else if (isSelected) {
            cardStyle = 'bg-[#E6F9FC] border-[#00B8D9] ring-2 ring-[#00B8D9]';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={lockedByMemory || (hasSubmitted && !examMode)}
              onClick={() => onSelectOption(idx)}
              aria-label={`${OPTION_LETTERS[idx]} şıkkı`}
              aria-pressed={isSelected}
              className={`btn-3d min-h-[84px] sm:min-h-[116px] rounded-2xl border-2 p-2 sm:p-2.5 flex flex-col items-center justify-between gap-1 sm:gap-1.5 transition select-none ${cardStyle} ${
                lockedByMemory ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <span className="self-start px-2 py-0.5 rounded-lg text-xs sm:text-sm font-black bg-[#F1F5F9] text-[#1A2238]">
                {OPTION_LETTERS[idx]}
              </span>
              <div
                className="w-14 h-14 sm:w-20 sm:h-20"
                dangerouslySetInnerHTML={{ __html: opt.svg }}
              />
            </button>
          );
        })}
      </div>

      {/* Instant Friendly Feedback & Explanation (Practice Mode) */}
      {hasSubmitted && !examMode && (
        <div
          className={`rounded-2xl border-2 p-4 space-y-3 ${
            isCorrect
              ? 'bg-[#DCFCE7] border-[#16A34A]/60 text-[#14532D]'
              : 'bg-[#FEF3C7] border-[#F59E0B]/70 text-[#78350F]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-black">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                  <span>Harika keşif, Kaşif! Yıldız yakıtı kazandın.</span>
                </>
              ) : (
                <>
                  <Compass className="w-5 h-5 text-[#D97706]" />
                  <span>Çok yaklaştın! Neden böyle olduğuna birlikte bakalım.</span>
                </>
              )}
            </div>

            {onSpeakExplanation && (
              <button
                type="button"
                onClick={() => onSpeakExplanation(question.explanation)}
                className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-white border border-black/15 text-xs sm:text-sm font-extrabold text-[#1A2238] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#00B8D9]" />
                Çözümü Dinle
              </button>
            )}
          </div>

          <p className="text-sm sm:text-base font-bold leading-relaxed">
            {question.explanation}
          </p>
        </div>
      )}
    </section>
  );
}
