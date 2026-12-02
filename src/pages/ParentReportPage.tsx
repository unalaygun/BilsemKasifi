import { type FormEvent, useState } from 'react';
import { Lock, BarChart3, Presentation, RefreshCw, Compass } from 'lucide-react';
import {
  ALL_CATEGORIES,
  type DifficultyLevel,
  type ExplorerProfile,
  type QuestionCategory,
} from '../types/profile';
import { CATEGORY_META, type Question } from '../types/question';
import { type AudioSettings } from '../components/theme/AudioControls';
import { QuestionCard } from '../components/question/QuestionCard';
import { buildNarrationScript, generateQuestion } from '../engine';
import { DIFFICULTY_META, DIFFICULTY_ORDER } from '../gamification/progression';
import { speakTurkish } from '../services/audio/audioService';

interface ParentReportPageProps {
  profile: ExplorerProfile;
  audioSettings: AudioSettings;
  onPracticeCategory: (category: QuestionCategory) => void;
}

export function ParentReportPage({
  profile,
  audioSettings,
  onPracticeCategory,
}: ParentReportPageProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Smartboard Quick Practice State
  const [boardCategory, setBoardCategory] = useState<QuestionCategory>('matrix');
  const [boardDifficulty, setBoardDifficulty] = useState<DifficultyLevel>('explorer');
  const [boardQuestion, setBoardQuestion] = useState<Question>(() =>
    generateQuestion('matrix', 'explorer')
  );
  const [boardSelected, setBoardSelected] = useState<number | null>(null);
  const [boardSubmitted, setBoardSubmitted] = useState(false);
  const [boardHint, setBoardHint] = useState(false);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '28') {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const regenerateBoardQuestion = (
    cat: QuestionCategory = boardCategory,
    diff: DifficultyLevel = boardDifficulty
  ) => {
    setBoardQuestion(generateQuestion(cat, diff));
    setBoardSelected(null);
    setBoardSubmitted(false);
    setBoardHint(false);
  };

  if (!unlocked) {
    return (
      <section className="max-w-lg mx-auto rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#00B8D9]/20 border border-[#00B8D9] text-[#67E8F9] flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
              Veli &amp; Öğretmen Alanı
            </p>
            <h1 className="text-2xl font-black text-[#F4F7FF]">Doğrulama Kilidi</h1>
          </div>
        </div>

        <p className="text-sm sm:text-base font-bold text-[#C7D2FE]">
          Gelişim raporunu ve Akıllı Tahta Hızlı Pratik modunu açmak için işlemi yanıtlayın:
        </p>

        <form onSubmit={handleUnlock} className="space-y-4">
          <label htmlFor="parent-pin" className="block text-xl font-black text-[#FFB800]">
            7 × 4 = ?
          </label>
          <input
            id="parent-pin"
            type="number"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              setPinError(false);
            }}
            placeholder="Yanıtı yazın..."
            className="w-full min-h-[52px] px-4 rounded-2xl bg-white text-[#1A2238] text-lg font-black border-2 border-[#D8E2F3]"
          />
          {pinError && (
            <p role="alert" className="text-sm font-bold text-[#FDE68A]">
              Yanıt doğru değil, tekrar deneyin.
            </p>
          )}
          <button
            type="submit"
            className="touch-target btn-3d w-full py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] text-base font-black cursor-pointer"
          >
            Paneli Aç
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Parent Cognitive Summary */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-7 h-7 text-[#67E8F9]" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
              Veli &amp; Öğretmen Raporu
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
              {profile.name} — Bilişsel Gelişim Özeti
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ALL_CATEGORIES.map((cat) => {
            const p = profile.progress[cat];
            const meta = CATEGORY_META[cat];
            const pct =
              p.totalAnswered > 0 ? Math.round((p.totalCorrect / p.totalAnswered) * 100) : 0;

            return (
              <div
                key={cat}
                className="rounded-2xl bg-[#0B1026]/80 border border-[#283566] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between text-sm font-black text-[#F4F7FF]">
                    <span className="truncate">{meta.title}</span>
                    <span className="tabular-nums text-[#FFB800]">%{pct}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#162044] overflow-hidden">
                    <div
                      className="h-full bg-[#00B8D9]"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                  <p className="text-xs font-bold text-[#A5B4DF] tabular-nums">
                    {p.totalCorrect}/{p.totalAnswered} doğru
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onPracticeCategory(cat)}
                  className="px-3 py-2 rounded-xl bg-[#1E2C5E] border border-[#283566] hover:border-[#00B8D9] text-xs font-extrabold text-[#67E8F9] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Çalış
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Smartboard Quick Practice Mode */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Presentation className="w-6 h-6 text-[#FFB800]" />
            <h2 className="text-xl font-black text-[#F4F7FF]">
              Akıllı Tahta Hızlı Pratik Modu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => regenerateBoardQuestion()}
            className="touch-target px-4 py-2 rounded-2xl bg-[#FFB800] text-[#1A2238] text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Yeni Örnek Üret
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Soru Kategorisi Seç"
            value={boardCategory}
            onChange={(e) => {
              const cat = e.target.value as QuestionCategory;
              setBoardCategory(cat);
              regenerateBoardQuestion(cat, boardDifficulty);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#0B1026] border border-[#283566] text-sm font-bold text-[#F4F7FF]"
          >
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_META[c].title}
              </option>
            ))}
          </select>

          <select
            aria-label="Zorluk Seç"
            value={boardDifficulty}
            onChange={(e) => {
              const diff = e.target.value as DifficultyLevel;
              setBoardDifficulty(diff);
              regenerateBoardQuestion(boardCategory, diff);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#0B1026] border border-[#283566] text-sm font-bold text-[#F4F7FF]"
          >
            {DIFFICULTY_ORDER.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_META[d].label}
              </option>
            ))}
          </select>
        </div>

        <QuestionCard
          key={boardQuestion.id}
          question={boardQuestion}
          selectedIndex={boardSelected}
          hasSubmitted={boardSubmitted}
          showHint={boardHint}
          onToggleHint={() => setBoardHint((h) => !h)}
          onSelectOption={(idx) => {
            setBoardSelected(idx);
            setBoardSubmitted(true);
          }}
          onSpeakPrompt={(txt) => speakTurkish(txt, { enabled: audioSettings.narrationEnabled })}
          onSpeakExplanation={() =>
            speakTurkish(buildNarrationScript(boardQuestion), {
              enabled: audioSettings.narrationEnabled,
            })
          }
        />
      </section>
    </div>
  );
}
