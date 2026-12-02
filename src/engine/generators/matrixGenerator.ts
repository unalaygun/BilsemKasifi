import {
  drawShape,
  FILL_NAMES_TR,
  SHAPE_NAMES_TR,
  SVG_PALETTE,
  wrapOptionSvg,
  type FillKind,
  type PaletteColor,
  type ShapeKind,
} from '../svg/primitives';
import { nextSvgUid, pick, pickN, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

interface CellSpec {
  shape: ShapeKind;
  color: PaletteColor;
  fill: FillKind;
  rotation: number;
}

const MATRIX_SHAPES: readonly ShapeKind[] = [
  'circle',
  'triangle',
  'square',
  'star',
  'hexagon',
  'diamond',
];

const MATRIX_FILLS: readonly FillKind[] = ['solid', 'outline', 'striped', 'dotted'];

function cellKey(c: CellSpec): string {
  return `${c.shape}|${c.color.id}|${c.fill}|${c.rotation}`;
}

export function generateMatrixQuestion(difficulty: DifficultyLevel): Question {
  const rows = difficulty === 'rookie' ? 2 : 3;
  const cols = 3;

  const shapes = pickN(MATRIX_SHAPES, 3);
  const colors = pickN(SVG_PALETTE, 3);
  const fills = difficulty === 'rookie' ? (['solid', 'solid', 'solid'] as FillKind[]) : pickN(MATRIX_FILLS, 3);
  const useCyclicShift = difficulty === 'captain';

  const getCell = (r: number, c: number): CellSpec => {
    const shapeIdx = useCyclicShift ? (r + c) % 3 : r;
    const colorIdx = useCyclicShift ? (r + 2 * c) % 3 : c;
    const fillIdx = difficulty === 'rookie' ? 0 : r;
    return {
      shape: shapes[shapeIdx],
      color: colors[colorIdx],
      fill: fills[fillIdx],
      rotation: 0,
    };
  };

  const renderGridSvg = (withArrows: boolean): string => {
    const cellSize = 86;
    const gap = 10;
    const padLeft = withArrows ? 36 : 14;
    const padTop = withArrows ? 36 : 14;
    const width = padLeft + cols * cellSize + (cols - 1) * gap + 14;
    const height = padTop + rows * cellSize + (rows - 1) * gap + 14;

    let inner = '';

    if (withArrows) {
      for (let r = 0; r < rows; r += 1) {
        const cy = padTop + r * (cellSize + gap) + cellSize / 2;
        inner += `<text x="18" y="${cy + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#00B8D9">→</text>`;
      }
      for (let c = 0; c < cols; c += 1) {
        const cx = padLeft + c * (cellSize + gap) + cellSize / 2;
        inner += `<text x="${cx}" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#FFB800">↓</text>`;
      }
    }

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = padLeft + c * (cellSize + gap);
        const y = padTop + r * (cellSize + gap);
        const isTarget = r === rows - 1 && c === cols - 1;

        if (isTarget) {
          inner += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="12" fill="#E6F9FC" stroke="#00B8D9" stroke-width="3" stroke-dasharray="6 4"/>`;
          inner += `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 12}" text-anchor="middle" font-size="36" font-weight="900" fill="#00B8D9">?</text>`;
        } else {
          const spec = getCell(r, c);
          inner += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="12" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2.5"/>`;
          inner += `<g transform="translate(${x + 3}, ${y + 3}) scale(0.8)">${drawShape(spec)}</g>`;
        }
      }
    }

    return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg"><rect width="${width}" height="${height}" rx="16" fill="#F1F5F9"/>${inner}</svg>`;
  };

  const correct = getCell(rows - 1, cols - 1);
  const usedKeys = new Set<string>([cellKey(correct)]);
  const distractors: CellSpec[] = [];

  const candidatePool: CellSpec[] = [
    { ...correct, shape: shapes.find((s) => s !== correct.shape) ?? shapes[0] },
    { ...correct, color: colors.find((c) => c.id !== correct.color.id) ?? colors[0] },
    {
      ...correct,
      fill: fills.find((f) => f !== correct.fill) ?? (correct.fill === 'solid' ? 'outline' : 'solid'),
    },
    {
      ...correct,
      shape: shapes[(shapes.indexOf(correct.shape) + 1) % shapes.length],
      color: colors[(colors.indexOf(correct.color) + 1) % colors.length],
    },
    {
      ...correct,
      shape: shapes[(shapes.indexOf(correct.shape) + 2) % shapes.length],
      fill: correct.fill === 'solid' ? 'striped' : 'solid',
    },
  ];

  for (const cand of candidatePool) {
    const k = cellKey(cand);
    if (!usedKeys.has(k) && distractors.length < 3) {
      usedKeys.add(k);
      distractors.push(cand);
    }
  }

  while (distractors.length < 3) {
    const fallback: CellSpec = {
      shape: pick(MATRIX_SHAPES),
      color: pick(SVG_PALETTE),
      fill: pick(MATRIX_FILLS),
      rotation: 0,
    };
    const k = cellKey(fallback);
    if (!usedKeys.has(k)) {
      usedKeys.add(k);
      distractors.push(fallback);
    }
  }

  const rawOptions = shuffle([
    { spec: correct, isCorrect: true },
    ...distractors.map((spec) => ({ spec, isCorrect: false })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`mat_opt_${idx}`),
    svg: wrapOptionSvg(drawShape(item.spec)),
    isCorrect: item.isCorrect,
    label: `${item.spec.color.name} ${FILL_NAMES_TR[item.spec.fill]} ${SHAPE_NAMES_TR[item.spec.shape]}`,
  }));

  const correctIndex = options.findIndex((o) => o.isCorrect);
  const answerDesc = `${correct.color.name}, ${FILL_NAMES_TR[correct.fill]} ${SHAPE_NAMES_TR[correct.shape]}`;

  const hint =
    difficulty === 'rookie'
      ? 'Her satırda şekle, her sütunda ise renge dikkat et!'
      : useCyclicShift
        ? 'Her satırda 3 şekil ve 3 renk birer kez yer değiştiriyor!'
        : 'Satır boyunca şekil ve dolguya, sütun boyunca renge bak!';

  const explanation =
    difficulty === 'rookie'
      ? `Her satırda aynı şekil var, her sütunda ise renk aynı kalıyor. Son satırın şekli ${SHAPE_NAMES_TR[correct.shape]}, son sütunun rengi ${correct.color.name}. Doğru cevap: ${answerDesc}.`
      : useCyclicShift
        ? `Bu matriste her satırda 3 şekil (${shapes.map((s) => SHAPE_NAMES_TR[s]).join(', ')}) ve 3 renk (${colors.map((c) => c.name).join(', ')}) sırayla birer kez kullanılıyor. Ayrıca son satırdaki tüm şekiller ${FILL_NAMES_TR[correct.fill]}. Eksik olan ${answerDesc} olur.`
        : `Soldan sağa her satırda şekil ve dolgu aynı (${SHAPE_NAMES_TR[correct.shape]}, ${FILL_NAMES_TR[correct.fill]}). Yukarıdan aşağı her sütunda renk sabit (${correct.color.name}). Bu yüzden soru işaretine ${answerDesc} gelmelidir.`;

  return {
    id: nextSvgUid('q_matrix'),
    signature: `matrix:${difficulty}:${rows}x${cols}:${shapes.join(',')}:${colors.map((c) => c.id).join(',')}:${fills.join(',')}:${useCyclicShift}`,
    category: 'matrix',
    difficulty,
    badgeLabel: `Matris (${rows}×${cols})`,
    title: 'Uzay Kapısı Matrisi',
    prompt: 'Satır ve sütunlardaki kuralı çöz! "?" yerine hangi şekil gelmeli?',
    questionSvg: renderGridSvg(false),
    solutionSvg: renderGridSvg(true),
    options,
    correctIndex,
    hint,
    explanation,
  };
}
