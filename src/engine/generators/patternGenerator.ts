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

const ROTATABLE_SHAPES: readonly ShapeKind[] = ['triangle', 'arrow'];
const QUANTITY_SHAPES: readonly ShapeKind[] = ['circle', 'star', 'square', 'triangle'];

function renderQuantityCell(
  fixedShape: ShapeKind,
  fixedColor: PaletteColor,
  growShape: ShapeKind,
  growColor: PaletteColor,
  growCount: number
): string {
  // Top row: 1 fixed anchor shape, bottom row: growCount small shapes
  const fixedFrag = `<g transform="translate(26, 4) scale(0.46)">${drawShape({
    shape: fixedShape,
    color: fixedColor,
    fill: 'solid',
  })}</g>`;

  let dots = '';
  const cols = Math.min(growCount, 3);
  const startX = 50 - (cols * 24) / 2;
  for (let i = 0; i < growCount; i += 1) {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const x = startX + c * 24;
    const y = 48 + r * 24;
    dots += `<g transform="translate(${x}, ${y}) scale(0.24)">${drawShape({
      shape: growShape,
      color: growColor,
      fill: 'solid',
    })}</g>`;
  }

  return `${fixedFrag}${dots}`;
}

export function generatePatternQuestion(difficulty: DifficultyLevel): Question {
  const useQuantityMode = difficulty === 'captain' && Math.random() > 0.5;

  if (useQuantityMode) {
    const [fixedShape, growShape] = pickN(QUANTITY_SHAPES, 2);
    const [fixedColor, growColor] = pickN(SVG_PALETTE, 2);
    const startCount = pick([1, 2]);
    const stepDelta = 1;
    const stepCountAt = (idx: number) => startCount + idx * stepDelta;

    const renderSeq = (showHints: boolean): string => {
      let inner = '';
      for (let i = 0; i < 5; i += 1) {
        const x = 8 + i * 74;
        if (i === 4) {
          inner += `<rect x="${x}" y="18" width="66" height="68" rx="12" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="5 4"/>`;
          inner += `<text x="${x + 33}" y="62" text-anchor="middle" font-size="30" font-weight="900" fill="#00B8D9">?</text>`;
        } else {
          inner += `<rect x="${x}" y="18" width="66" height="68" rx="12" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>`;
          inner += `<g transform="translate(${x + 3}, 22) scale(0.6)">${renderQuantityCell(
            fixedShape,
            fixedColor,
            growShape,
            growColor,
            stepCountAt(i)
          )}</g>`;
        }
        if (i < 4) {
          inner += `<text x="${x + 70}" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#64748B">→</text>`;
          if (showHints) {
            inner += `<text x="${x + 70}" y="14" text-anchor="middle" font-size="12" font-weight="800" fill="#00B8D9">+1</text>`;
          }
        }
      }
      return `<svg viewBox="0 0 380 102" xmlns="http://www.w3.org/2000/svg"><rect width="380" height="102" rx="14" fill="#F1F5F9"/>${inner}</svg>`;
    };

    const ansCount = stepCountAt(4);
    const wrongCounts = [ansCount - 1, ansCount + 1, Math.max(1, ansCount - 2)];
    const rawOptions = shuffle([
      { count: ansCount, swapColor: false, isCorrect: true },
      { count: wrongCounts[0], swapColor: false, isCorrect: false },
      { count: wrongCounts[1], swapColor: false, isCorrect: false },
      { count: ansCount, swapColor: true, isCorrect: false },
    ]);

    const options: QuestionOption[] = rawOptions.map((opt, idx) => ({
      id: nextSvgUid(`pat_q_opt_${idx}`),
      svg: wrapOptionSvg(
        renderQuantityCell(
          fixedShape,
          fixedColor,
          growShape,
          opt.swapColor ? fixedColor : growColor,
          opt.count
        )
      ),
      isCorrect: opt.isCorrect,
    }));

    return {
      id: nextSvgUid('q_pattern'),
      signature: `pattern:qty:${fixedShape}:${growShape}:${fixedColor.id}:${growColor.id}:${startCount}`,
      category: 'pattern',
      difficulty,
      badgeLabel: 'Örüntü (Sayı + Şekil)',
      title: 'Artan Sinyal Dizisi',
      prompt: 'Üstteki şekil ve alttaki şekil sayısına dikkat et! Sıradaki kutu hangisi?',
      questionSvg: renderSeq(false),
      solutionSvg: renderSeq(true),
      options,
      correctIndex: options.findIndex((o) => o.isCorrect),
      hint: `Üstteki ${SHAPE_NAMES_TR[fixedShape]} hep aynı kalıyor, alttaki şekillerin sayısını say!`,
      explanation: `Üstteki ${fixedColor.name} ${SHAPE_NAMES_TR[fixedShape]} her adımda sabit kalıyor. Alttaki ${growColor.name} ${SHAPE_NAMES_TR[growShape]} sayısı ise her adımda 1 artıyor (${startCount}, ${startCount + 1}, ${startCount + 2}, ${startCount + 3}). 5. adımda ${ansCount} tane olmalıdır.`,
    };
  }

  // Rotation + Color (+ Fill on captain) sequence
  const shapeType = pick(ROTATABLE_SHAPES);
  const colorCount = difficulty === 'rookie' ? 2 : 3;
  const colors = pickN(SVG_PALETTE, colorCount);
  const fills: FillKind[] =
    difficulty === 'captain' ? pickN(['solid', 'outline', 'striped'], 2) : ['solid'];
  const startAngle = pick([0, 90, 180, 270]);
  const stepAngle = pick([90, -90]);
  const dirText =
    stepAngle === 90 ? 'saat yönünde çeyrek tur (90°)' : 'saat yönünün tersine çeyrek tur (90°)';

  const stepAt = (i: number) => ({
    angle: (startAngle + i * stepAngle + 360 * 4) % 360,
    color: colors[i % colors.length],
    fill: fills[i % fills.length],
  });

  const renderSeq = (showHints: boolean): string => {
    let inner = '';
    for (let i = 0; i < 5; i += 1) {
      const x = 8 + i * 74;
      if (i === 4) {
        inner += `<rect x="${x}" y="18" width="66" height="68" rx="12" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="5 4"/>`;
        inner += `<text x="${x + 33}" y="62" text-anchor="middle" font-size="30" font-weight="900" fill="#00B8D9">?</text>`;
      } else {
        const st = stepAt(i);
        inner += `<rect x="${x}" y="18" width="66" height="68" rx="12" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>`;
        inner += `<g transform="translate(${x + 3}, 22) scale(0.6)">${drawShape({
          shape: shapeType,
          color: st.color,
          fill: st.fill,
          rotation: st.angle,
        })}</g>`;
      }
      if (i < 4) {
        inner += `<text x="${x + 70}" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#64748B">→</text>`;
        if (showHints) {
          inner += `<text x="${x + 70}" y="14" text-anchor="middle" font-size="12" font-weight="800" fill="#F59E0B">${stepAngle === 90 ? '↻' : '↺'}</text>`;
        }
      }
    }
    return `<svg viewBox="0 0 380 102" xmlns="http://www.w3.org/2000/svg"><rect width="380" height="102" rx="14" fill="#F1F5F9"/>${inner}</svg>`;
  };

  const ans = stepAt(4);
  const specKey = (s: { angle: number; color: PaletteColor; fill: FillKind }) =>
    `${s.angle}|${s.color.id}|${s.fill}`;

  const used = new Set<string>([specKey(ans)]);
  const distractors: Array<{ angle: number; color: PaletteColor; fill: FillKind }> = [];
  const candidates = [
    { angle: (ans.angle + 90) % 360, color: ans.color, fill: ans.fill },
    { angle: (ans.angle + 180) % 360, color: ans.color, fill: ans.fill },
    { angle: ans.angle, color: colors[(4 + 1) % colors.length], fill: ans.fill },
    {
      angle: ans.angle,
      color: ans.color,
      fill: fills.length > 1 ? fills[1] : ans.fill === 'solid' ? 'outline' : 'solid',
    },
  ];

  for (const c of candidates) {
    const k = specKey(c);
    if (!used.has(k) && distractors.length < 3) {
      used.add(k);
      distractors.push(c);
    }
  }

  const rawOptions = shuffle([
    { ...ans, isCorrect: true },
    ...distractors.map((d) => ({ ...d, isCorrect: false })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`pat_opt_${idx}`),
    svg: wrapOptionSvg(
      drawShape({ shape: shapeType, color: item.color, fill: item.fill, rotation: item.angle })
    ),
    isCorrect: item.isCorrect,
  }));

  const fillDesc =
    fills.length > 1 ? ` 3) Dolgular ${fills.map((f) => FILL_NAMES_TR[f]).join(' ve ')} olarak değişiyor.` : '';

  return {
    id: nextSvgUid('q_pattern'),
    signature: `pattern:rot:${difficulty}:${shapeType}:${startAngle}:${stepAngle}:${colors.map((c) => c.id).join(',')}:${fills.join(',')}`,
    category: 'pattern',
    difficulty,
    badgeLabel: 'Örüntü',
    title: 'İki Değişkenli Sinyal Dizisi',
    prompt: 'Hem dönüş yönüne hem renge dikkat et! "?" yerine hangisi gelmeli?',
    questionSvg: renderSeq(false),
    solutionSvg: renderSeq(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'Şeklin ucunun her adımda nereye döndüğüne ve renk sırasına bak!',
    explanation: `Bu dizide kurallar şöyle ilerliyor: 1) ${SHAPE_NAMES_TR[shapeType]} her adımda ${dirText} dönüyor. 2) Renkler ${colors.map((c) => c.name).join(', ')} sırasıyla tekrar ediyor.${fillDesc} 5. adımda doğru renk ${ans.color.name} olur ve bir çeyrek tur daha döner.`,
  };
}
