import { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Flame, Zap, RotateCcw } from 'lucide-react';
import { drawShape, SVG_PALETTE, wrapOptionSvg, type ShapeKind } from '../engine/svg/primitives';
import { pick, pickN, randInt } from '../engine/utils/random';
import { type AudioSettings } from '../components/theme/AudioControls';
import { playSfx } from '../services/audio/audioService';

interface SpeedArenaPageProps {
  audioSettings: AudioSettings;
  onFinish: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

interface ArenaRound {
  tiles: string[];
  oddIndex: number;
}

const ARENA_SHAPES: readonly ShapeKind[] = [
  'circle',
  'triangle',
  'square',
  'star',
  'hexagon',
  'diamond',
];

function createArenaRound(): ArenaRound {
  const [baseShape, oddShape] = pickN(ARENA_SHAPES, 2);
  const [baseColor, oddColor] = pickN(SVG_PALETTE, 2);
  const diffMode = pick(['color', 'shape', 'fill'] as const);

  const baseSvg = wrapOptionSvg(
    drawShape({ shape: baseShape, color: baseColor, fill: 'solid' })
  );
  const oddSvg = wrapOptionSvg(
    drawShape({
      shape: diffMode === 'shape' ? oddShape : baseShape,
      color: diffMode === 'color' ? oddColor : baseColor,
      fill: diffMode === 'fill' ? 'outline' : 'solid',
    })
  );

  const oddIndex = randInt(9);
  const tiles = Array.from({ length: 9 }, (_, i) => (i === oddIndex ? oddSvg : baseSvg));
  return { tiles, oddIndex };
}

export function SpeedArenaPage({
  audioSettings,
  onFinish,
  onExit,
}: SpeedArenaPageProps) {
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [round, setRound] = useState<ArenaRound>(() => createArenaRound());
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished]);

  useEffect(() => {
    if (finished && correctCount > 0) {
      onFinish(correctCount * 4, correctCount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const handleTap = (idx: number) => {
    if (finished) return;
    if (idx === round.oddIndex) {
      playSfx('success', audioSettings.sfxEnabled);
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      setRound(createArenaRound());
    } else {
      playSfx('retry', audioSettings.sfxEnabled);
      setStreak(0);
    }
  };

  if (finished) {
    return (
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-6 sm:p-8 text-center space-y-5 shadow-xl">
        <Zap className="w-12 h-12 text-[#FFB800] mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
          Meteor Yağmuru Tamamlandı!
        </h1>
        <p className="text-base sm:text-lg font-bold text-[#C7D2FE] tabular-nums">
          60 saniyede <span className="text-[#FFB800] font-black">{correctCount}</span> farklı şekil yakaladın!
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(60);
              setCorrectCount(0);
              setStreak(0);
              setRound(createArenaRound());
              setFinished(false);
            }}
            className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Tekrar Yarış
          </button>
          <button
            type="button"
            onClick={onExit}
            className="touch-target px-6 py-3 rounded-2xl border-2 border-[#283566] bg-[#0B1026]/85 text-[#F4F7FF] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            Haritaya Dön
          </button>
        </div>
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

        <div className="flex items-center gap-2 text-sm font-black tabular-nums">
          {streak >= 3 && (
            <span className="px-2.5 py-1 rounded-xl bg-[#F59E0B]/20 text-[#FFB800] inline-flex items-center gap-1">
              <Flame className="w-4 h-4 fill-current" />
              {streak}x
            </span>
          )}
          <span className="px-3 py-1.5 rounded-xl bg-[#0B1026]/80 border border-[#283566] text-[#67E8F9] inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {secondsLeft} sn
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#FFB800] text-[#1A2238]">
            Skor: {correctCount}
          </span>
        </div>
      </div>

      <section className="relative isolate rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-4 sm:p-6 space-y-4 shadow-xl">
        <h1 className="text-lg sm:text-xl font-black text-center">
          Farklı Olan Şekli Hemen Yakala!
        </h1>

        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
          {round.tiles.map((svg, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleTap(idx)}
              aria-label={`Kutu ${idx + 1}`}
              className="btn-3d aspect-square rounded-2xl border-2 border-[#D8E2F3] bg-white hover:border-[#00B8D9] p-2 cursor-pointer"
            >
              <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: svg }} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
