import {
  drawSpaceIcon,
  SPACE_ICON_LABELS_TR,
  wrapOptionSvg,
  type SpaceIconKind,
} from '../svg/primitives';
import { nextSvgUid, pickN, randInt, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

const MEMORY_ICONS: readonly SpaceIconKind[] = [
  'rocket',
  'planet',
  'star',
  'moon',
  'ufo',
  'comet',
];

export function generateMemoryQuestion(difficulty: DifficultyLevel): Question {
  const isSixCells = difficulty === 'captain';
  const cols = isSixCells ? 3 : 2;
  const rows = 2;
  const count = rows * cols;
  const revealDurationMs = difficulty === 'rookie' ? 4500 : 3500;

  const chosen = pickN(MEMORY_ICONS, count);
  const targetIdx = randInt(count);

  const cellNames = isSixCells
    ? ['Sol Üst', 'Orta Üst', 'Sağ Üst', 'Sol Alt', 'Orta Alt', 'Sağ Alt']
    : ['Sol Üst', 'Sağ Üst', 'Sol Alt', 'Sağ Alt'];

  const cellSize = 78;
  const gap = 10;
  const pad = 14;
  const width = pad * 2 + cols * cellSize + (cols - 1) * gap;
  const height = pad * 2 + rows * cellSize + (rows - 1) * gap;

  const renderGrid = (hideAll: boolean): string => {
    let cells = '';
    for (let i = 0; i < count; i += 1) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = pad + c * (cellSize + gap);
      const y = pad + r * (cellSize + gap);
      const isTarget = hideAll && i === targetIdx;

      cells += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="12" fill="${
        isTarget ? '#E6F9FC' : '#FFFFFF'
      }" stroke="${isTarget ? '#00B8D9' : '#CBD5E1'}" stroke-width="${
        isTarget ? 3.5 : 2
      }" ${isTarget ? 'stroke-dasharray="5 4"' : ''}/>`;

      if (!hideAll) {
        cells += drawSpaceIcon(chosen[i], x + cellSize / 2, y + cellSize / 2, 0.72);
      } else if (isTarget) {
        cells += `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 12}" text-anchor="middle" font-size="32" font-weight="900" fill="#00B8D9">?</text>`;
      } else {
        cells += `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 6}" text-anchor="middle" font-size="14" font-weight="800" fill="#94A3B8">•••</text>`;
      }
    }
    return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg"><rect width="${width}" height="${height}" rx="16" fill="#F1F5F9"/>${cells}</svg>`;
  };

  const wrongPool = chosen.filter((_, idx) => idx !== targetIdx).slice(0, 3);
  const rawOptions = shuffle([
    { icon: chosen[targetIdx], isCorrect: true },
    ...wrongPool.map((icon) => ({ icon, isCorrect: false })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`mem_opt_${idx}`),
    svg: wrapOptionSvg(drawSpaceIcon(item.icon, 50, 50, 1)),
    isCorrect: item.isCorrect,
    label: SPACE_ICON_LABELS_TR[item.icon],
  }));

  const revealedSvg = renderGrid(false);
  const hiddenSvg = renderGrid(true);

  return {
    id: nextSvgUid('q_memory'),
    signature: `memory:${difficulty}:${chosen.join(',')}:${targetIdx}`,
    category: 'memory',
    difficulty,
    badgeLabel: 'Kısa Süreli Hafıza',
    title: 'Hafıza Şimşeği',
    prompt: `Dikkatlice bak ve yerlerini aklında tut! "${cellNames[targetIdx]}" kutuda hangi sembol vardı?`,
    questionSvg: hiddenSvg,
    solutionSvg: revealedSvg,
    memorySpec: {
      revealedSvg,
      hiddenSvg,
      revealDurationMs,
    },
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: `Kutuları sırayla içinden sesli eşleştir: "${cellNames[0]} ${SPACE_ICON_LABELS_TR[chosen[0]]}..."`,
    explanation: `Ekrandaki kutularda ${cellNames[targetIdx]} konumunda "${SPACE_ICON_LABELS_TR[chosen[targetIdx]]}" yer alıyordu. Hafıza sorularında her kutuyu konumuyla zihninde eşleştirmek hatırlamayı kolaylaştırır.`,
  };
}
