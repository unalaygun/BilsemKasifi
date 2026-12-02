import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Swords, Trophy } from 'lucide-react';
import { ALL_CATEGORIES } from '../types/profile';
import { type Question } from '../types/question';
import { type AudioSettings } from '../components/theme/AudioControls';
import { QuestionCard } from '../components/question/QuestionCard';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { generateQuestion } from '../engine';
import { pickN } from '../engine/utils/random';
import { playSfx, speakTurkish, stopSpeaking } from '../services/audio/audioService';

interface DuelPageProps {
  explorerName: string;
  audioSettings: AudioSettings;
  onFinish: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

export function DuelPage({
  explorerName,
  audioSettings,
  onFinish,
  onExit,
}: DuelPageProps) {
  const questions = useMemo<Question[]>(() => {
    const cats = pickN(ALL_CATEGORIES, 5);
    return cats.map((c) => generateQuestion(c, 'explorer'));
  }, []);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];

  const handleSelect = (optIdx: number) => {
    if (submitted) return;
    setSelected(optIdx);
    setSubmitted(true);

    const playerRight = optIdx === q.correctIndex;
    const rivalRight = Math.random() < 0.65;

    if (playerRight) setPlayerScore((s) => s + 1);
    if (rivalRight) setRivalScore((s) => s + 1);
    playSfx(playerRight ? 'success' : 'retry', audioSettings.sfxEnabled);
  };

  const handleNext = () => {
    stopSpeaking();
    if (idx + 1 >= questions.length) {
      setFinished(true);
      const pts = 15 + playerScore * 6;
      const cns = 5 + playerScore * 2;
      onFinish(pts, cns);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
    setSubmitted(false);
  };

  if (finished) {
    const won = playerScore >= rivalScore;
    return (
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-6 sm:p-8 text-center space-y-5 shadow-xl">
        <Trophy className="w-12 h-12 text-[#FFB800] mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
          {won ? 'Düelloyu Kazandın!' : 'Harika Mücadeleydi!'}
        </h1>
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          <div className="rounded-2xl bg-[#00B8D9]/20 border border-[#00B8D9] p-3">
            <p className="text-xs font-bold text-[#67E8F9]">{explorerName}</p>
            <p className="text-2xl font-black text-[#F4F7FF] tabular-nums">{playerScore}</p>
          </div>
          <div className="rounded-2xl bg-[#0B1026]/80 border border-[#283566] p-3">
            <p className="text-xs font-bold text-[#A5B4DF]">Kozmik Ada</p>
            <p className="text-2xl font-black text-[#FFB800] tabular-nums">{rivalScore}</p>
          </div>
        </div>
        <CaptainPiko
          mood="celebrating"
          message="Dostça yarışta hem eğlendin hem de +Yıldız Tozu kazandın!"
        />
        <button
          type="button"
          onClick={onExit}
          className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          Galaksi Haritasına Dön
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#283566] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#283566] bg-[#0B1026]/80 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Üsse Dön
        </button>

        <div className="flex items-center gap-3 text-sm font-black tabular-nums">
          <span className="text-[#67E8F9]">{explorerName}: {playerScore}</span>
          <Swords className="w-4 h-4 text-[#FFB800]" />
          <span className="text-[#FFB800]">Kozmik Ada: {rivalScore}</span>
          <span className="px-2.5 py-1 rounded-xl bg-[#0B1026]/80 border border-[#283566] text-[#F4F7FF]">
            {idx + 1}/5
          </span>
        </div>
      </div>

      <QuestionCard
        key={q.id}
        question={q}
        selectedIndex={selected}
        hasSubmitted={submitted}
        showHint={false}
        onToggleHint={() => undefined}
        onSelectOption={handleSelect}
        onSpeakPrompt={(txt) => speakTurkish(txt, { enabled: audioSettings.narrationEnabled })}
      />

      {submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="touch-target btn-3d px-7 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] text-base font-black inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{idx + 1 >= questions.length ? 'Düelloyu Bitir' : 'Sonraki Tur'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
