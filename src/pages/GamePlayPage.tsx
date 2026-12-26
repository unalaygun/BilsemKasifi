import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Flame, Star, Coins, RotateCcw, BookOpen } from 'lucide-react';
import {
  type DifficultyLevel,
  type GradeLevel,
  type QuestionCategory,
} from '../types/profile';
import { CATEGORY_META, type Question } from '../types/question';
import { type AudioSettings } from '../components/theme/AudioControls';
import { QuestionCard } from '../components/question/QuestionCard';
import { SolutionReviewPanel } from '../components/question/SolutionReviewPanel';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { buildNarrationScript, generateUniqueSet } from '../engine';
import { calculateMissionStars, DIFFICULTY_META } from '../gamification/progression';
import { playSfx, speakTurkish, stopSpeaking } from '../services/audio/audioService';

export interface MissionAnswerRecord {
  question: Question;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface MissionResult {
  category: QuestionCategory;
  difficulty: DifficultyLevel;
  starsEarned: number;
  pointsEarned: number;
  coinsEarned: number;
  records: MissionAnswerRecord[];
}

interface GamePlayPageProps {
  category: QuestionCategory;
  difficulty: DifficultyLevel;
  gradeLevel?: GradeLevel;
  audioSettings: AudioSettings;
  questionCount?: number;
  customQuestions?: Question[];
  customTitle?: string;
  onComplete: (result: MissionResult) => void;
  onExit: () => void;
}

export function GamePlayPage({
  category,
  difficulty,
  gradeLevel = 2,
  audioSettings,
  questionCount = 5,
  customQuestions,
  customTitle,
  onComplete,
  onExit,
}: GamePlayPageProps) {
  const [runSeed, setRunSeed] = useState(0);
  const questions = useMemo(
    () =>
      customQuestions && customQuestions.length > 0
        ? customQuestions
        : generateUniqueSet(category, difficulty, questionCount, gradeLevel),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [category, difficulty, gradeLevel, questionCount, customQuestions, runSeed]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [records, setRecords] = useState<MissionAnswerRecord[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const meta = CATEGORY_META[category];
  const diffMeta = DIFFICULTY_META[difficulty];
  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedIdx(idx);
    setHasSubmitted(true);

    const isCorrect = idx === currentQuestion.correctIndex;
    const nextCombo = isCorrect ? combo + 1 : 0;
    const gainedPoints = isCorrect ? 10 + (nextCombo >= 2 ? nextCombo * 3 : 0) : 3;
    const gainedCoins = isCorrect ? 4 + (nextCombo >= 3 ? 2 : 0) : 1;

    setCombo(nextCombo);
    setMaxCombo((prev) => Math.max(prev, nextCombo));
    setPointsEarned((prev) => prev + gainedPoints);
    setCoinsEarned((prev) => prev + gainedCoins);
    setRecords((prev) => [
      ...prev,
      { question: currentQuestion, selectedIndex: idx, isCorrect },
    ]);

    playSfx(isCorrect ? 'success' : 'retry', audioSettings.sfxEnabled);
  };

  const handleNext = () => {
    stopSpeaking();
    playSfx('click', audioSettings.sfxEnabled);

    if (currentIdx + 1 >= questions.length) {
      const correctCount = records.filter((r) => r.isCorrect).length;
      const starsEarned = calculateMissionStars(correctCount, questions.length);
      setIsFinished(true);
      onComplete({
        category,
        difficulty,
        starsEarned,
        pointsEarned,
        coinsEarned,
        records,
      });
      return;
    }

    setCurrentIdx((prev) => prev + 1);
    setSelectedIdx(null);
    setHasSubmitted(false);
    setShowHint(false);
  };

  const handleReplay = () => {
    stopSpeaking();
    setRunSeed((s) => s + 1);
    setCurrentIdx(0);
    setSelectedIdx(null);
    setHasSubmitted(false);
    setShowHint(false);
    setCombo(0);
    setMaxCombo(0);
    setPointsEarned(0);
    setCoinsEarned(0);
    setRecords([]);
    setIsFinished(false);
    setIsReviewing(false);
  };

  if (isFinished) {
    if (isReviewing) {
      return (
        <SolutionReviewPanel
          records={records}
          audioSettings={audioSettings}
          title={`${meta.planetName} — Çözüm İncelemesi`}
          onBack={() => setIsReviewing(false)}
        />
      );
    }

    const correctCount = records.filter((r) => r.isCorrect).length;
    const starsEarned = calculateMissionStars(correctCount, questions.length);

    return (
      <div className="space-y-6">
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-6 sm:p-8 space-y-5 shadow-xl text-center">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#67E8F9]">
            {meta.planetName} • {diffMeta.label} Görevi Tamamlandı
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
            Tebrikler, Harika Uçuştu!
          </h1>

          <div className="flex items-center justify-center gap-3 py-2" aria-label="Kazanılan Yıldızlar">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-11 h-11 sm:w-14 sm:h-14 ${
                  s <= starsEarned ? 'text-[#FFB800] fill-current' : 'text-[#334155]'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
            <div className="rounded-2xl bg-[#0B1026]/80 border border-[#283566] p-3">
              <p className="text-xs font-bold text-[#A5B4DF]">Doğru</p>
              <p className="text-xl font-black text-[#F4F7FF] tabular-nums">
                {correctCount}/{questions.length}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0B1026]/80 border border-[#283566] p-3">
              <p className="text-xs font-bold text-[#A5B4DF]">Yıldız Tozu</p>
              <p className="text-xl font-black text-[#FFB800] tabular-nums">+{pointsEarned}</p>
            </div>
            <div className="rounded-2xl bg-[#0B1026]/80 border border-[#283566] p-3">
              <p className="text-xs font-bold text-[#A5B4DF]">En İyi Kombo</p>
              <p className="text-xl font-black text-[#67E8F9] tabular-nums">{maxCombo}x</p>
            </div>
          </div>

          <CaptainPiko
            mood="celebrating"
            message={
              starsEarned >= 2
                ? 'Muhteşem! Bu gezegenden yeni bir Keşif Sandığı ve yıldızlar kazandın!'
                : 'Çok güzel çabaladın! Bir tur daha oynayıp daha fazla yıldız toplayabilirsin.'
            }
          />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsReviewing(true)}
              className="touch-target btn-3d w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#00B8D9] hover:bg-[#00A3C0] text-[#0B1026] font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-5 h-5" />
              Çözümleri İncele &amp; Dinle
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="touch-target btn-3d w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              Yeni Sorularla Tekrar Oyna
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onExit();
              }}
              className="touch-target w-full sm:w-auto px-6 py-3 rounded-2xl border-2 border-[#283566] bg-[#0B1026]/85 text-[#F4F7FF] font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              Galaksi Haritasına Dön
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Mission HUD */}
      <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#283566] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {!confirmExit ? (
            <button
              type="button"
              onClick={() => {
                if (records.length === 0) {
                  stopSpeaking();
                  onExit();
                } else {
                  setConfirmExit(true);
                }
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#283566] bg-[#0B1026]/80 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Üsse Dön</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-[#FDE68A]">Çıkmak istiyor musun?</span>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onExit();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#F59E0B] text-[#1A2238] text-xs font-black cursor-pointer"
              >
                Evet, Dön
              </button>
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="px-3 py-1.5 rounded-xl bg-[#00B8D9] text-[#0B1026] text-xs font-black cursor-pointer"
              >
                Devam Et
              </button>
            </div>
          )}

          <span className="hidden sm:inline text-sm font-extrabold text-[#67E8F9]">
            {customTitle ?? `${meta.planetName} • ${diffMeta.label}`}
          </span>
        </div>

        {/* Planet Progress Dots */}
        <div className="flex items-center gap-1.5" aria-label="Görev İlerlemesi">
          {questions.map((q, idx) => {
            const rec = records[idx];
            let dotClass = 'bg-[#283566]';
            if (rec) dotClass = rec.isCorrect ? 'bg-[#16A34A]' : 'bg-[#F59E0B]';
            else if (idx === currentIdx) dotClass = 'bg-[#00B8D9] ring-2 ring-[#67E8F9]';
            return <span key={q.id} className={`w-3.5 h-3.5 rounded-full ${dotClass}`} />;
          })}
          <span className="ml-1.5 text-sm font-black text-[#F4F7FF] tabular-nums">
            {currentIdx + 1}/{questions.length}
          </span>
        </div>

        {/* Combo & Live Earned Pill */}
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold tabular-nums">
          {combo >= 2 && (
            <span className="px-2.5 py-1 rounded-xl bg-[#F59E0B]/20 border border-[#FFB800] text-[#FFB800] inline-flex items-center gap-1">
              <Flame className="w-4 h-4 fill-current" />
              {combo}x Kombo!
            </span>
          )}
          <span className="px-2.5 py-1 rounded-xl bg-[#0B1026]/80 border border-[#283566] text-[#FFB800] inline-flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-current" />+{pointsEarned}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-[#0B1026]/80 border border-[#283566] text-[#67E8F9] inline-flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" />+{coinsEarned}
          </span>
        </div>
      </div>

      {/* Question Card */}
      <QuestionCard
        key={currentQuestion.id}
        question={currentQuestion}
        selectedIndex={selectedIdx}
        hasSubmitted={hasSubmitted}
        showHint={showHint}
        onToggleHint={() => setShowHint((prev) => !prev)}
        onSelectOption={handleSelectOption}
        onSpeakPrompt={(txt) => speakTurkish(txt, { enabled: audioSettings.narrationEnabled })}
        onSpeakExplanation={() =>
          speakTurkish(buildNarrationScript(currentQuestion), {
            enabled: audioSettings.narrationEnabled,
          })
        }
      />

      {/* Bottom Action Bar */}
      {hasSubmitted && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="touch-target btn-3d w-full sm:w-auto min-w-[240px] px-7 py-3.5 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{currentIdx + 1 >= questions.length ? 'Görevi Bitir' : 'Sonraki Gezegen'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
