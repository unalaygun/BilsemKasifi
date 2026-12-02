import { SVG_PALETTE, wrapOptionSvg } from '../svg/primitives';
import { nextSvgUid, pick, randRange, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

interface HolePoint {
  x: number;
  y: number;
}

export function generatePaperFoldQuestion(difficulty: DifficultyLevel): Question {
  const paperColor = pick(SVG_PALETTE);
  const twoFolds = difficulty !== 'rookie';

  // Folded region is right half (50..100, 0..100) for 1 fold,
  // or bottom-right quadrant (50..100, 50..100) for 2 folds.
  const hx = randRange(66, 84);
  const hy = twoFolds ? randRange(66, 84) : randRange(24, 76);

  const unfoldedHoles: HolePoint[] = twoFolds
    ? [
        { x: hx, y: hy },
        { x: 100 - hx, y: hy },
        { x: hx, y: 100 - hy },
        { x: 100 - hx, y: 100 - hy },
      ]
    : [
        { x: hx, y: hy },
        { x: 100 - hx, y: hy },
      ];

  const renderPaperOption = (holes: HolePoint[], showCrease = false): string => {
    const holeMarkup = holes
      .map(
        (h) =>
          `<circle cx="${h.x}" cy="${h.y}" r="8" fill="#FAFBFD" stroke="#1A2238" stroke-width="2.5"/>`
      )
      .join('');
    const creaseMarkup = showCrease
      ? `<line x1="50" y1="10" x2="50" y2="90" stroke="#1A2238" stroke-width="2" stroke-dasharray="4 3" opacity="0.6"/>
         ${
           twoFolds
             ? '<line x1="10" y1="50" x2="90" y2="50" stroke="#1A2238" stroke-width="2" stroke-dasharray="4 3" opacity="0.6"/>'
             : ''
         }`
      : '';

    return wrapOptionSvg(`
      <rect x="10" y="10" width="80" height="80" rx="6" fill="${paperColor.light}" stroke="${paperColor.dark}" stroke-width="3"/>
      ${creaseMarkup}
      ${holeMarkup}
    `);
  };

  // Prompt SVG: Step 1 (Square + fold arrow) -> Step 2 (Folded + hole) -> ?
  const promptSvg = `<svg viewBox="0 0 340 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="340" height="120" rx="16" fill="#F1F5F9"/>
    <!-- Step 1: Full paper with fold line -->
    <rect x="16" y="20" width="80" height="80" rx="6" fill="${paperColor.light}" stroke="${paperColor.dark}" stroke-width="2.5"/>
    <line x1="56" y1="20" x2="56" y2="100" stroke="#1A2238" stroke-width="2" stroke-dasharray="4 3"/>
    <text x="56" y="65" text-anchor="middle" font-size="16" font-weight="900" fill="#1A2238">→</text>

    <text x="112" y="65" text-anchor="middle" font-size="18" font-weight="900" fill="#00B8D9">→</text>

    <!-- Step 2: Folded & Punched -->
    ${
      twoFolds
        ? `<rect x="132" y="20" width="40" height="80" rx="4" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3 3"/>
           <rect x="132" y="60" width="40" height="40" rx="4" fill="${paperColor.light}" stroke="${paperColor.dark}" stroke-width="2.5"/>
           <circle cx="${132 + (hx - 50) * 0.8}" cy="${60 + (hy - 50) * 0.8}" r="6" fill="#FAFBFD" stroke="#1A2238" stroke-width="2"/>`
        : `<rect x="132" y="20" width="40" height="80" rx="4" fill="${paperColor.light}" stroke="${paperColor.dark}" stroke-width="2.5"/>
           <circle cx="${132 + (hx - 50) * 0.8}" cy="${20 + hy * 0.8}" r="6" fill="#FAFBFD" stroke="#1A2238" stroke-width="2"/>`
    }

    <text x="192" y="65" text-anchor="middle" font-size="18" font-weight="900" fill="#00B8D9">→</text>

    <!-- Step 3: Unfolded ? -->
    <rect x="214" y="20" width="80" height="80" rx="8" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="5 4"/>
    <text x="254" y="70" text-anchor="middle" font-size="32" font-weight="900" fill="#00B8D9">?</text>
  </svg>`;

  const wrong1: HolePoint[] = [{ x: hx, y: hy }];
  const wrong2: HolePoint[] = twoFolds
    ? [
        { x: hx, y: hy },
        { x: 100 - hx, y: hy },
      ]
    : [
        { x: hx, y: hy },
        { x: hx, y: 100 - hy },
      ];
  const wrong3: HolePoint[] = twoFolds
    ? [
        { x: 50, y: hy },
        { x: 50, y: 100 - hy },
      ]
    : [
        { x: 100 - hx, y: hy },
        { x: 100 - hx, y: 100 - hy },
      ];

  const rawOptions = shuffle([
    { holes: unfoldedHoles, isCorrect: true, key: 'correct' },
    { holes: wrong1, isCorrect: false, key: 'w1' },
    { holes: wrong2, isCorrect: false, key: 'w2' },
    { holes: wrong3, isCorrect: false, key: 'w3' },
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`pf_opt_${idx}`),
    svg: renderPaperOption(item.holes, false),
    isCorrect: item.isCorrect,
    label: item.key,
  }));

  return {
    id: nextSvgUid('q_paperfold'),
    signature: `paperFold:${difficulty}:${twoFolds}:${hx}:${hy}:${paperColor.id}`,
    category: 'paperFold',
    difficulty,
    badgeLabel: 'Kağıt Katlama',
    title: 'Katlanan Uzay Kağıdı',
    prompt: 'Kağıt katlanıp delindikten sonra tamamen açıldığında nasıl görünür?',
    questionSvg: promptSvg,
    solutionSvg: renderPaperOption(unfoldedHoles, true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: twoFolds
      ? 'Kağıt 2 kez katlandığı için açıldığında delik sayısı 4 katına çıkar!'
      : 'Kağıt ortadan 1 kez katlandığı için açıldığında karşılıklı 2 simetrik delik olur!',
    explanation: twoFolds
      ? 'Kağıt hem sağa hem aşağı katlandığı için delinen 1 nokta, kağıt tamamen açıldığında 4 köşede simetrik 4 delik oluşturur.'
      : 'Kağıt ortadan ikiye katlandığı için açıldığında katlama çizgisinin sağında ve solunda simetrik 2 delik oluşur.',
  };
}
