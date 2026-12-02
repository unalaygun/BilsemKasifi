import { drawIsometricCube, wrapOptionSvg } from '../svg/primitives';
import { nextSvgUid, pick, randRange, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

export function generateCubeCountQuestion(difficulty: DifficultyLevel): Question {
  const size = difficulty === 'rookie' ? 2 : 3;
  const maxHeight = difficulty === 'captain' ? 4 : 3;

  const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(0) as number[]);

  // Monotonic stepped stack: back-top (0,0) is tallest, front-bottom is shortest.
  // Ensures zero floating cubes and every non-zero column's top face is visible.
  grid[0][0] = randRange(2, maxHeight);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (r === 0 && c === 0) continue;
      const topLimit = r > 0 ? grid[r - 1][c] : maxHeight;
      const leftLimit = c > 0 ? grid[r][c - 1] : maxHeight;
      const cap = Math.min(topLimit, leftLimit);
      const minVal = r + c === 1 ? 1 : 0;
      grid[r][c] = randRange(minVal, cap);
    }
  }

  let total = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      total += grid[r][c];
    }
  }

  const dx = size === 2 ? 34 : 28;
  const dy = size === 2 ? 18 : 15;
  const dz = size === 2 ? 32 : 26;
  const ox = 150;
  const oy = size === 2 ? 132 : 126;

  const renderStack = (withColumnLabels: boolean): string => {
    let cubes = '';
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const h = grid[r][c];
        for (let z = 0; z < h; z += 1) {
          const cx = ox + (c - r) * dx;
          const cy = oy + (c + r) * dy - z * dz;
          const label = withColumnLabels && z === h - 1 ? String(h) : undefined;
          cubes += drawIsometricCube(cx, cy, dx, dy, dz, undefined, label);
        }
      }
    }
    return `<svg viewBox="0 0 300 225" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="225" rx="16" fill="#F1F5F9"/>${cubes}</svg>`;
  };

  const distractorSet = new Set<number>();
  const offsets = shuffle([-3, -2, -1, 1, 2, 3]);
  for (const off of offsets) {
    const val = total + off;
    if (val >= 3 && val !== total && distractorSet.size < 3) {
      distractorSet.add(val);
    }
  }
  while (distractorSet.size < 3) {
    const val = total + pick([4, 5, 6]);
    if (val !== total) distractorSet.add(val);
  }

  const numOptSvg = (n: number) =>
    wrapOptionSvg(
      `<text x="50" y="63" text-anchor="middle" font-size="38" font-weight="900" fill="#1A2238">${n}</text>`
    );

  const rawOptions = shuffle([
    { count: total, isCorrect: true },
    ...[...distractorSet].map((count) => ({ count, isCorrect: false })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`cube_opt_${idx}`),
    svg: numOptSvg(item.count),
    isCorrect: item.isCorrect,
    label: String(item.count),
  }));

  const rowBreakdown = grid
    .map((row, idx) => `${idx + 1}. sıra (${row.join(' + ')}) = ${row.reduce((a, b) => a + b, 0)}`)
    .join(', ');

  return {
    id: nextSvgUid('q_cubecount'),
    signature: `cubeCount:${difficulty}:${grid.map((r) => r.join('')).join('-')}`,
    category: 'cubeCount',
    difficulty,
    badgeLabel: '3B Küp Sayma',
    title: 'Uzay İstasyonu Blokları',
    prompt: 'Altta ve arkada gizli kalanlarla birlikte bu yapıda toplam kaç küp var?',
    questionSvg: renderStack(false),
    solutionSvg: renderStack(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'En yüksek kulelerin altında yere kadar gizli küpler olduğunu unutma! Sütun sütun say.',
    explanation: `Üstten her kulenin yüksekliğini sütun sütun sayalım: ${rowBreakdown}. Hepsini topladığımızda toplam ${total} küp vardır.`,
  };
}
