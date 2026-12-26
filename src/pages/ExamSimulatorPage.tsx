import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Clock,
  ArrowRight,
  BookOpen,
  RotateCcw,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  type ExamRecord,
  type GradeLevel,
  type QuestionCategory,
} from '../types/profile';
import { CATEGORY_META, type Question } from '../types/question';
import { type AudioSettings } from '../components/theme/AudioControls';
import { QuestionCard } from '../components/question/QuestionCard';
import {
  SolutionReviewPanel,
  type ReviewRecord,
} from '../components/question/SolutionReviewPanel';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { generateExamQuestions, generateQuestion } from '../engine';
import { playSfx, speakTurkish, stopSpeaking } from '../services/audio/audioService';

interface ExamSimulatorPageProps {
  explorerName: string;
  gradeLevel?: GradeLevel;
  audioSettings: AudioSettings;
  onSaveExamRecord: (record: ExamRecord) => void;
  onPracticeCategory: (category: QuestionCategory) => void;
}

type ExamPhase = 'intro' | 'warmup' | 'running' | 'finished' | 'review';

const SECONDS_PER_QUESTION = 45;

export function ExamSimulatorPage({
  explorerName,
  gradeLevel = 2,
  audioSettings,
  onSaveExamRecord,
  onPracticeCategory,
}: ExamSimulatorPageProps) {
  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [perCategoryCount, setPerCategoryCount] = useState<1 | 2>(1);
  const [warmupQuestions, setWarmupQuestions] = useState<Question[]>([]);
  const [warmupIdx, setWarmupIdx] = useState(0);
  const [warmupSelected, setWarmupSelected] = useState<number | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_QUESTION);
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [finishedRecord, setFinishedRecord] = useState<ExamRecord | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          handleAdvanceExam(true);
          return SECONDS_PER_QUESTION;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentIdx, questions.length]);

  const startWarmup = () => {
    const w1 = generateQuestion('matrix', 'rookie');
    const w2 = generateQuestion('pattern', 'rookie');
    setWarmupQuestions([w1, w2]);
    setWarmupIdx(0);
    setWarmupSelected(null);
    setPhase('warmup');
    speakTurkish(
      `Merhaba ${explorerName}! Gerçek sınava geçmeden önce 2 alıştırma sorusu çözelim. Yanlış cevaplar doğruyu götürmez.`,
      { enabled: audioSettings.narrationEnabled }
    );
  };

  const startRealExam = () => {
    stopSpeaking();
    const qs = generateExamQuestions(perCategoryCount, gradeLevel);
    setQuestions(qs);
    setAnswers(Array(qs.length).fill(null) as Array<number | null>);
    setCurrentIdx(0);
    setSecondsLeft(SECONDS_PER_QUESTION);
    setStartedAtMs(Date.now());
    setPhase('running');
    playSfx('click', audioSettings.sfxEnabled);
  };

  const handleAdvanceExam = (fromTimer = false) => {
    if (!fromTimer) {
      playSfx('click', audioSettings.sfxEnabled);
    }
    if (currentIdx + 1 >= questions.length) {
      finishExam();
      return;
    }
    setCurrentIdx((prev) => prev + 1);
    setSecondsLeft(SECONDS_PER_QUESTION);
  };

  const finishExam = () => {
    stopSpeaking();
    const categoryScores = {} as Record<QuestionCategory, { correct: number; total: number }>;
    for (const cat of ALL_CATEGORIES) {
      categoryScores[cat] = { correct: 0, total: 0 };
    }

    let correctCount = 0;
    questions.forEach((q, idx) => {
      categoryScores[q.category].total += 1;
      if (answers[idx] === q.correctIndex) {
        correctCount += 1;
        categoryScores[q.category].correct += 1;
      }
    });

    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
    const record: ExamRecord = {
      id: `exam_${Date.now()}`,
      completedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      correctCount,
      durationSeconds,
      categoryScores,
    };

    setFinishedRecord(record);
    setPhase('finished');
    playSfx('badge', audioSettings.sfxEnabled);
    onSaveExamRecord(record);
  };

  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-8 space-y-5 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FFB800] text-[#1A2238] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
                MEB {gradeLevel}. Sınıf Ön Değerlendirme Provası
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
                Tablet Sınav Simülatörü
              </h1>
            </div>
          </div>

          <CaptainPiko
            mood="happy"
            message="Bu simülasyon gerçek BİLSEM tablet sınavı gibidir! Başlamadan önce 2 soruluk sesli alıştırma yapacağız."
          />

          <ul className="rounded-2xl bg-[#0B1026]/75 border border-[#283566] p-4 sm:p-5 space-y-2 text-sm sm:text-base font-bold text-[#C7D2FE]">
            <li>• Yanlış cevaplar doğruyu götürmez; emin olmasan da işaretle!</li>
            <li>• Her soru için 45 saniye süren vardır, süre bitene kadar cevabını değiştirebilirsin.</li>
            <li>• Sınav sonunda 10 alanda Bilişsel Gelişim Karnesi ve sesli çözüm anlatımı açılır.</li>
          </ul>

          <div className="space-y-2">
            <p className="text-sm font-extrabold text-[#F4F7FF]">Sınav Uzunluğunu Seç:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPerCategoryCount(1)}
                aria-pressed={perCategoryCount === 1}
                className={`touch-target rounded-2xl border-2 p-4 text-left cursor-pointer transition ${
                  perCategoryCount === 1
                    ? 'bg-[#00B8D9]/20 border-[#00B8D9] text-[#F4F7FF]'
                    : 'bg-[#0B1026]/70 border-[#283566] text-[#A5B4DF]'
                }`}
              >
                <p className="text-base font-black">Hızlı Prova (10 Soru)</p>
                <p className="text-xs font-bold">Her kategoriden 1 soru • ~5 dakika</p>
              </button>

              <button
                type="button"
                onClick={() => setPerCategoryCount(2)}
                aria-pressed={perCategoryCount === 2}
                className={`touch-target rounded-2xl border-2 p-4 text-left cursor-pointer transition ${
                  perCategoryCount === 2
                    ? 'bg-[#00B8D9]/20 border-[#00B8D9] text-[#F4F7FF]'
                    : 'bg-[#0B1026]/70 border-[#283566] text-[#A5B4DF]'
                }`}
              >
                <p className="text-base font-black">Tam BİLSEM Provası (20 Soru)</p>
                <p className="text-xs font-bold">Her kategoriden 2 soru • ~10 dakika</p>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={startWarmup}
            className="touch-target btn-3d w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            Alıştırma ve Sınava Başla
          </button>
        </section>
      </div>
    );
  }

  if (phase === 'warmup') {
    const wq = warmupQuestions[warmupIdx];
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#00B8D9] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm sm:text-base font-black text-[#67E8F9]">
            Örnekleri İzleyelim / Alıştırma ({warmupIdx + 1}/2)
          </span>
          <button
            type="button"
            onClick={startRealExam}
            className="min-h-[44px] px-4 py-1.5 rounded-xl bg-[#FFB800] text-[#1A2238] text-sm font-black cursor-pointer"
          >
            Alıştırmayı Atla &amp; Sınava Geç
          </button>
        </div>

        <QuestionCard
          key={wq.id}
          question={wq}
          selectedIndex={warmupSelected}
          hasSubmitted={false}
          showHint={false}
          onToggleHint={() => undefined}
          onSelectOption={(idx) => {
            setWarmupSelected(idx);
            playSfx('click', audioSettings.sfxEnabled);
          }}
          onSpeakPrompt={(txt) => speakTurkish(txt, { enabled: audioSettings.narrationEnabled })}
          examMode
        />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (warmupIdx === 0) {
                setWarmupIdx(1);
                setWarmupSelected(null);
              } else {
                startRealExam();
              }
            }}
            className="touch-target btn-3d px-7 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] text-base font-black inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{warmupIdx === 0 ? '2. Alıştırma Sorusu' : 'Gerçek Sınava Başla'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'running') {
    const q = questions[currentIdx];
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#283566] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm sm:text-base font-black text-[#F4F7FF] tabular-nums">
            Soru {currentIdx + 1} / {questions.length}
          </span>

          <span
            aria-label="Kalan Süre"
            className={`px-3.5 py-1.5 rounded-xl border text-sm font-black inline-flex items-center gap-1.5 tabular-nums ${
              secondsLeft <= 10
                ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                : 'bg-[#0B1026]/80 border-[#283566] text-[#67E8F9]'
            }`}
          >
            <Clock className="w-4 h-4" />
            {secondsLeft} sn
          </span>
        </div>

        <QuestionCard
          key={q.id}
          question={q}
          selectedIndex={answers[currentIdx]}
          hasSubmitted={false}
          showHint={false}
          onToggleHint={() => undefined}
          onSelectOption={(idx) => {
            playSfx('click', audioSettings.sfxEnabled);
            setAnswers((prev) => {
              const next = [...prev];
              next[currentIdx] = idx;
              return next;
            });
          }}
          onSpeakPrompt={(txt) => speakTurkish(txt, { enabled: audioSettings.narrationEnabled })}
          examMode
        />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleAdvanceExam(false)}
            className="touch-target btn-3d w-full sm:w-auto min-w-[220px] px-7 py-3.5 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{currentIdx + 1 >= questions.length ? 'Sınavı Bitir' : 'Sonraki Soru'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  const reviewRecords: ReviewRecord[] = questions.map((q, idx) => ({
    question: q,
    selectedIndex: answers[idx],
    isCorrect: answers[idx] === q.correctIndex,
  }));

  if (phase === 'review') {
    return (
      <SolutionReviewPanel
        records={reviewRecords}
        audioSettings={audioSettings}
        title="Sınav Çözümleri & Sesli Anlatım"
        onBack={() => setPhase('finished')}
      />
    );
  }

  // phase === 'finished'
  const rec = finishedRecord!;
  const pct = Math.round((rec.correctCount / rec.totalQuestions) * 100);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-8 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
              BİLSEM Sınav Sonucu
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
              Bilişsel Gelişim Karnesi
            </h1>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[#DCFCE7] text-[#14532D] font-black text-lg tabular-nums inline-flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
            {rec.correctCount}/{rec.totalQuestions} (%{pct})
          </div>
        </div>

        <CaptainPiko
          mood="celebrating"
          message="Sınavı tamamladın! Aşağıdan hangi alanlarda çok güçlü olduğunu görebilir, yanlışlarını sesli dinleyebilirsin."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ALL_CATEGORIES.map((cat) => {
            const score = rec.categoryScores[cat];
            if (!score || score.total === 0) return null;
            const catPct = Math.round((score.correct / score.total) * 100);
            const meta = CATEGORY_META[cat];
            return (
              <div
                key={cat}
                className="rounded-2xl bg-[#0B1026]/80 border border-[#283566] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-black text-[#F4F7FF] truncate">{meta.title}</p>
                  <p className="text-xs font-bold text-[#A5B4DF] tabular-nums">
                    {score.correct}/{score.total} Doğru (%{catPct})
                  </p>
                </div>
                {catPct < 100 && (
                  <button
                    type="button"
                    onClick={() => onPracticeCategory(cat)}
                    className="px-3 py-1.5 rounded-xl bg-[#00B8D9]/20 border border-[#00B8D9] text-xs font-extrabold text-[#67E8F9] cursor-pointer shrink-0"
                  >
                    Pratik Yap
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPhase('review')}
            className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#00B8D9] text-[#0B1026] font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-5 h-5" />
            Yanlışlarımı &amp; Çözümleri Sesli Anlat
          </button>

          <button
            type="button"
            onClick={() => setPhase('intro')}
            className="touch-target px-6 py-3 rounded-2xl border-2 border-[#283566] bg-[#0B1026]/85 text-[#F4F7FF] font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Yeni Deneme Başlat
          </button>
        </div>
      </section>
    </div>
  );
}
