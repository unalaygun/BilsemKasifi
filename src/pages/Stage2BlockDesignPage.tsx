import { useState } from 'react';
import { ArrowLeft, Check, RotateCcw } from 'lucide-react';
import { type AudioSettings } from '../components/theme/AudioControls';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { randInt } from '../engine/utils/random';
import { playSfx } from '../services/audio/audioService';

interface Stage2BlockDesignPageProps {
  audioSettings: AudioSettings;
  onComplete: (pointsEarned: number, coinsEarned: number) => void;
  onExit: () => void;
}

// 0: white, 1: red, 2..5: diagonal half-red/half-white at 0, 90, 180, 270 deg
function renderBlockSvg(state: number): string {
  let inner = '';
  if (state === 0) {
    inner = '<rect width="100" height="100" fill="#FFFFFF"/>';
  } else if (state === 1) {
    inner = '<rect width="100" height="100" fill="#EF4444"/>';
  } else {
    const rot = (state - 2) * 90;
    inner = `<g transform="translate(50,50) rotate(${rot}) translate(-50,-50)">
      <rect width="100" height="100" fill="#FFFFFF"/>
      <polygon points="0,0 100,0 0,100" fill="#EF4444"/>
    </g>`;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${inner}<rect width="100" height="100" fill="none" stroke="#1A2238" stroke-width="4"/></svg>`;
}

function generateTargetGrid(size: number): number[] {
  return Array.from({ length: size * size }, () => randInt(6));
}

export function Stage2BlockDesignPage({
  audioSettings,
  onComplete,
  onExit,
}: Stage2BlockDesignPageProps) {
  const [gridSize, setGridSize] = useState<2 | 3>(2);
  const [target, setTarget] = useState<number[]>(() => generateTargetGrid(2));
  const [board, setBoard] = useState<number[]>(() => Array(4).fill(0) as number[]);
  const [checked, setChecked] = useState<'idle' | 'ok' | 'retry'>('idle');

  const startNew = (size: 2 | 3 = gridSize) => {
    setGridSize(size);
    setTarget(generateTargetGrid(size));
    setBoard(Array(size * size).fill(0) as number[]);
    setChecked('idle');
  };

  const handleTileTap = (idx: number) => {
    playSfx('click', audioSettings.sfxEnabled);
    setChecked('idle');
    setBoard((prev) => {
      const next = [...prev];
      next[idx] = (next[idx] + 1) % 6;
      return next;
    });
  };

  const handleCheck = () => {
    const ok = board.every((v, i) => v === target[i]);
    setChecked(ok ? 'ok' : 'retry');
    playSfx(ok ? 'success' : 'retry', audioSettings.sfxEnabled);
    if (ok) {
      onComplete(gridSize === 2 ? 15 : 25, gridSize === 2 ? 5 : 8);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#162044]/95 border-2 border-[#283566] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#283566] bg-[#0B1026]/80 text-[#F4F7FF] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Üsse Dön
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => startNew(2)}
            aria-pressed={gridSize === 2}
            className={`min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
              gridSize === 2
                ? 'bg-[#00B8D9] text-[#0B1026]'
                : 'bg-[#0B1026]/80 text-[#A5B4DF] border border-[#283566]'
            }`}
          >
            2×2 Küpler
          </button>
          <button
            type="button"
            onClick={() => startNew(3)}
            aria-pressed={gridSize === 3}
            className={`min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
              gridSize === 3
                ? 'bg-[#FFB800] text-[#1A2238]'
                : 'bg-[#0B1026]/80 text-[#A5B4DF] border border-[#283566]'
            }`}
          >
            3×3 Küpler (İleri)
          </button>
        </div>
      </div>

      <section className="relative isolate rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 space-y-5 shadow-xl">
        <h1 className="text-xl sm:text-2xl font-black text-center">
          Küplere Dokunarak Hedef Deseni Kur!
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Target Pattern */}
          <div className="space-y-2 text-center">
            <p className="text-sm font-extrabold text-[#475569]">Hedef Desen</p>
            <div
              className={`grid gap-1 mx-auto bg-[#1A2238] p-1.5 rounded-xl ${
                gridSize === 2 ? 'grid-cols-2 w-36' : 'grid-cols-3 w-44'
              }`}
              aria-label="Hedef Küp Deseni"
            >
              {target.map((st, i) => (
                <div
                  key={i}
                  className="aspect-square"
                  dangerouslySetInnerHTML={{ __html: renderBlockSvg(st) }}
                />
              ))}
            </div>
          </div>

          {/* Interactive Board */}
          <div className="space-y-2 text-center">
            <p className="text-sm font-extrabold text-[#00869E]">
              Senin Küplerin (Değiştirmek için dokun)
            </p>
            <div
              className={`grid gap-1.5 mx-auto bg-[#CBD5E1] p-2 rounded-2xl ${
                gridSize === 2 ? 'grid-cols-2 w-48' : 'grid-cols-3 w-56'
              }`}
            >
              {board.map((st, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleTileTap(i)}
                  aria-label={`Blok ${i + 1}`}
                  className="aspect-square rounded-lg overflow-hidden cursor-pointer active:scale-95 transition"
                >
                  <div
                    className="w-full h-full"
                    dangerouslySetInnerHTML={{ __html: renderBlockSvg(st) }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleCheck}
            className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black inline-flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-5 h-5" />
            Deseni Kontrol Et
          </button>
          <button
            type="button"
            onClick={() => startNew(gridSize)}
            className="touch-target px-5 py-3 rounded-2xl border-2 border-[#D8E2F3] bg-white font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Yeni Desen
          </button>
        </div>

        {checked !== 'idle' && (
          <CaptainPiko
            mood={checked === 'ok' ? 'celebrating' : 'thinking'}
            message={
              checked === 'ok'
                ? 'Muhteşem! Deseni birebir doğru inşa ettin.'
                : 'Çok yaklaştın! Hedef desendeki üçgenlerin yönüne tekrar bak.'
            }
          />
        )}
      </section>
    </div>
  );
}
