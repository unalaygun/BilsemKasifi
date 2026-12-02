import {
  drawShape,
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

const ANALOGY_SHAPES: readonly ShapeKind[] = [
  'circle',
  'triangle',
  'square',
  'star',
  'hexagon',
  'diamond',
];

interface ConceptualAnalogy {
  a: string;
  b: string;
  c: string;
  d: string;
  wrong: [string, string, string];
  reason: string;
}

const CONCEPTUAL_BANK: readonly ConceptualAnalogy[] = [
  {
    a: 'Güneş',
    b: 'Gündüz',
    c: 'Ay',
    d: 'Gece',
    wrong: ['Sabah', 'Bulut', 'Yağmur'],
    reason: 'Güneş gündüz gökyüzünde görünür, Ay ise gece görünür.',
  },
  {
    a: 'Astronot',
    b: 'Roket',
    c: 'Kaptan',
    d: 'Gemi',
    wrong: ['Bisiklet', 'Çapa', 'Harita'],
    reason: 'Astronot uzayda roket kullanır, kaptan denizde gemi kullanır.',
  },
  {
    a: 'Makas',
    b: 'Kesmek',
    c: 'Fırça',
    d: 'Boyamak',
    wrong: ['Kağıt', 'Kalem', 'Silmek'],
    reason: 'Makas kesmek için, fırça ise boyamak için kullanılır.',
  },
  {
    a: 'Kış',
    b: 'Kar',
    c: 'Yaz',
    d: 'Güneş',
    wrong: ['Atkı', 'Eldiven', 'Buz'],
    reason: 'Kış mevsimi kar ile, yaz mevsimi sıcak güneş ile ilgilidir.',
  },
];

export function generateAnalogyQuestion(difficulty: DifficultyLevel): Question {
  const useConceptual = difficulty === 'rookie' && Math.random() > 0.5;

  if (useConceptual) {
    const item = pick(CONCEPTUAL_BANK);
    const wordCard = (word: string, bg = '#FFFFFF', col = '#1A2238') =>
      `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" rx="12" fill="${bg}"/>
        <text x="50" y="55" text-anchor="middle" font-size="16" font-weight="800" fill="${col}">${word}</text>
      </svg>`;

    const qSvg = `<svg viewBox="0 0 340 120" xmlns="http://www.w3.org/2000/svg">
      <rect width="340" height="120" rx="16" fill="#F1F5F9"/>
      <rect x="12" y="22" width="68" height="58" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
      <text x="46" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#1A2238">${item.a}</text>
      <text x="92" y="56" text-anchor="middle" font-size="18" font-weight="900" fill="#00B8D9">→</text>
      <rect x="104" y="22" width="68" height="58" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
      <text x="138" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#1A2238">${item.b}</text>

      <line x1="184" y1="16" x2="184" y2="104" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="4 4"/>

      <rect x="196" y="22" width="68" height="58" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
      <text x="230" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#1A2238">${item.c}</text>
      <text x="276" y="56" text-anchor="middle" font-size="18" font-weight="900" fill="#00B8D9">→</text>
      <rect x="288" y="22" width="42" height="58" rx="10" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="4 4"/>
      <text x="309" y="59" text-anchor="middle" font-size="24" font-weight="900" fill="#00B8D9">?</text>
    </svg>`;

    const rawOptions = shuffle([
      { word: item.d, isCorrect: true },
      ...item.wrong.map((word) => ({ word, isCorrect: false })),
    ]);

    const options: QuestionOption[] = rawOptions.map((o, idx) => ({
      id: nextSvgUid(`ana_c_opt_${idx}`),
      svg: wordCard(o.word),
      isCorrect: o.isCorrect,
      label: o.word,
    }));

    return {
      id: nextSvgUid('q_analogy'),
      signature: `analogy:concept:${item.a}:${item.c}`,
      category: 'analogy',
      difficulty,
      badgeLabel: 'Benzeşim (Kavram)',
      title: 'İlişkiyi Keşfet',
      prompt: `"${item.a}" ile "${item.b}" arasındaki ilişkiyi bul ve "${item.c}" için uygula!`,
      questionSvg: qSvg,
      solutionSvg: qSvg,
      options,
      correctIndex: options.findIndex((o) => o.isCorrect),
      hint: `"${item.a}" ve "${item.b}" nasıl bir bağlantıya sahip?`,
      explanation: `${item.reason} Bu yüzden "${item.c}" kelimesinin karşılığı "${item.d}" olmalıdır.`,
    };
  }

  // Visual procedural analogy
  const [sA, sB] = pickN(ANALOGY_SHAPES, 2);
  const [cA, cB] = pickN(SVG_PALETTE, 2);

  // Rule 0: Big solid -> Small outline
  // Rule 1: Outline -> Striped (explorer/captain)
  // Rule 2: Solid rotated 0 -> Striped rotated 180 (captain)
  const ruleMode =
    difficulty === 'rookie' ? 0 : difficulty === 'explorer' ? pick([0, 1]) : pick([1, 2]);

  const drawPairState = (
    shape: ShapeKind,
    color: PaletteColor,
    isSecond: boolean
  ): string => {
    if (ruleMode === 0) {
      return isSecond
        ? drawShape({ shape, color, fill: 'outline', scale: 0.56 })
        : drawShape({ shape, color, fill: 'solid', scale: 1.04 });
    }
    if (ruleMode === 1) {
      const fill: FillKind = isSecond ? 'striped' : 'outline';
      return drawShape({ shape, color, fill, scale: 0.94 });
    }
    const triOrArrow: ShapeKind = shape === 'circle' || shape === 'square' ? 'triangle' : shape;
    return isSecond
      ? drawShape({ shape: triOrArrow, color, fill: 'striped', rotation: 180, scale: 0.92 })
      : drawShape({ shape: triOrArrow, color, fill: 'solid', rotation: 0, scale: 0.92 });
  };

  const renderAnalogySvg = (showRuleTag: boolean): string => `<svg viewBox="0 0 340 130" xmlns="http://www.w3.org/2000/svg">
    <rect width="340" height="130" rx="16" fill="#F1F5F9"/>
    <rect x="12" y="16" width="68" height="68" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
    <g transform="translate(14,18) scale(0.64)">${drawPairState(sA, cA, false)}</g>
    <text x="92" y="56" text-anchor="middle" font-size="20" font-weight="900" fill="#00B8D9">→</text>
    <rect x="104" y="16" width="68" height="68" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
    <g transform="translate(106,18) scale(0.64)">${drawPairState(sA, cA, true)}</g>
    <text x="88" y="110" text-anchor="middle" font-size="13" font-weight="800" fill="#475569">${
      showRuleTag ? 'Kuralı Gör' : '1. İlişki'
    }</text>

    <line x1="184" y1="16" x2="184" y2="114" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="4 4"/>

    <rect x="196" y="16" width="68" height="68" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
    <g transform="translate(198,18) scale(0.64)">${drawPairState(sB, cB, false)}</g>
    <text x="276" y="56" text-anchor="middle" font-size="20" font-weight="900" fill="#00B8D9">→</text>
    <rect x="288" y="16" width="42" height="68" rx="10" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="4 4"/>
    <text x="309" y="59" text-anchor="middle" font-size="26" font-weight="900" fill="#00B8D9">?</text>
    <text x="264" y="110" text-anchor="middle" font-size="13" font-weight="800" fill="#00B8D9">Aynısını Uygula</text>
  </svg>`;

  const rawOptions = shuffle([
    { svg: wrapOptionSvg(drawPairState(sB, cB, true)), isCorrect: true, key: 'correct' },
    { svg: wrapOptionSvg(drawPairState(sB, cB, false)), isCorrect: false, key: 'unchanged' },
    { svg: wrapOptionSvg(drawPairState(sB, cA, true)), isCorrect: false, key: 'wrongColor' },
    { svg: wrapOptionSvg(drawPairState(sA, cB, true)), isCorrect: false, key: 'wrongShape' },
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`ana_opt_${idx}`),
    svg: item.svg,
    isCorrect: item.isCorrect,
    label: item.key,
  }));

  const effectiveSb =
    ruleMode === 2 && (sB === 'circle' || sB === 'square') ? 'triangle' : sB;

  const explanation =
    ruleMode === 0
      ? `İlk ilişkide büyük ve içi dolu ${SHAPE_NAMES_TR[sA]}, küçülüp içi boş hale gelmiş. Aynı kuralı ${cB.name} ${SHAPE_NAMES_TR[sB]} için uygularsak küçülmüş ve içi boş ${cB.name} ${SHAPE_NAMES_TR[sB]} buluruz.`
      : ruleMode === 1
        ? `İlk ilişkide içi boş ${SHAPE_NAMES_TR[sA]} çizgili hale dönüşmüş. Aynı dönüşümü ${cB.name} ${SHAPE_NAMES_TR[sB]} için uygularsak çizgili ${cB.name} ${SHAPE_NAMES_TR[sB]} doğru cevap olur.`
        : `İlk ilişkide şekil hem 180° ters dönmüş hem de içi çizgili olmuş. Aynı dönüşümü sağdaki ${cB.name} ${SHAPE_NAMES_TR[effectiveSb]} şekline uygulamalıyız.`;

  return {
    id: nextSvgUid('q_analogy'),
    signature: `analogy:visual:${difficulty}:${ruleMode}:${sA}:${sB}:${cA.id}:${cB.id}`,
    category: 'analogy',
    difficulty,
    badgeLabel: 'Benzeşim (Analogi)',
    title: 'Dönüşüm İlişkisi',
    prompt: 'Soldaki iki şekil arasındaki kuralı çöz ve aynısını sağdaki şekle uygula!',
    questionSvg: renderAnalogySvg(false),
    solutionSvg: renderAnalogySvg(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'İlk iki şekil arasında boyut, dolgu veya dönüş açısından ne değiştiğine bak!',
    explanation,
  };
}
