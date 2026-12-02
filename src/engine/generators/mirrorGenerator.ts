import { SVG_PALETTE, wrapOptionSvg } from '../svg/primitives';
import { nextSvgUid, pick, pickN, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

export function generateMirrorQuestion(difficulty: DifficultyLevel): Question {
  const [c1, c2] = pickN(SVG_PALETTE, 2);
  const mode = difficulty === 'rookie' ? pick([0, 1]) : pick([0, 1, 2]);
  const axis: 'vertical' | 'horizontal' =
    difficulty === 'captain' && Math.random() > 0.5 ? 'horizontal' : 'vertical';

  const drawMotif = (flipX: boolean, flipY: boolean, rot: number): string => {
    const sx = flipX ? -1 : 1;
    const sy = flipY ? -1 : 1;
    let shapes = '';
    if (mode === 0) {
      shapes = `
        <polygon points="22,20 74,50 22,80" fill="${c1.hex}" stroke="${c1.dark}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="72" cy="26" r="11" fill="${c2.hex}" stroke="${c2.dark}" stroke-width="3"/>`;
    } else if (mode === 1) {
      shapes = `
        <path d="M24,20 L24,80 L76,80 L76,60 L44,60 L44,20 Z" fill="${c1.hex}" stroke="${c1.dark}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="68" cy="34" r="12" fill="${c2.hex}" stroke="${c2.dark}" stroke-width="3"/>`;
    } else {
      shapes = `
        <rect x="20" y="34" width="46" height="32" rx="6" fill="${c1.hex}" stroke="${c1.dark}" stroke-width="3"/>
        <polygon points="66,22 88,50 66,78" fill="${c2.hex}" stroke="${c2.dark}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="34" cy="22" r="9" fill="${c2.hex}" stroke="${c2.dark}" stroke-width="3"/>`;
    }

    return `<g transform="translate(50,50) rotate(${rot}) scale(${sx}, ${sy}) translate(-50,-50)">${shapes}</g>`;
  };

  const renderPromptSvg = (withGuides: boolean): string => {
    if (axis === 'vertical') {
      return `<svg viewBox="0 0 190 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="190" height="100" rx="14" fill="#F1F5F9"/>
        <rect x="10" y="10" width="80" height="80" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
        <g transform="translate(10,10) scale(0.8)">${drawMotif(false, false, 0)}</g>
        <line x1="104" y1="8" x2="104" y2="92" stroke="#00B8D9" stroke-width="3.5" stroke-dasharray="6 4"/>
        ${withGuides ? '<text x="104" y="55" text-anchor="middle" font-size="16" font-weight="900" fill="#FFB800">↔</text>' : ''}
        <rect x="118" y="14" width="62" height="72" rx="10" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="4 4"/>
        <text x="149" y="59" text-anchor="middle" font-size="28" font-weight="900" fill="#00B8D9">?</text>
      </svg>`;
    }

    return `<svg viewBox="0 0 120 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="120" height="180" rx="14" fill="#F1F5F9"/>
      <rect x="20" y="10" width="80" height="72" rx="10" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="2"/>
      <g transform="translate(24,10) scale(0.72)">${drawMotif(false, false, 0)}</g>
      <line x1="12" y1="92" x2="108" y2="92" stroke="#00B8D9" stroke-width="3.5" stroke-dasharray="6 4"/>
      ${withGuides ? '<text x="60" y="97" text-anchor="middle" font-size="16" font-weight="900" fill="#FFB800">↕</text>' : ''}
      <rect x="20" y="102" width="80" height="68" rx="10" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5" stroke-dasharray="4 4"/>
      <text x="60" y="145" text-anchor="middle" font-size="28" font-weight="900" fill="#00B8D9">?</text>
    </svg>`;
  };

  const correctTransform = axis === 'vertical' ? { fx: true, fy: false, r: 0 } : { fx: false, fy: true, r: 0 };
  const wrongTransforms =
    axis === 'vertical'
      ? [
          { fx: false, fy: false, r: 0 },
          { fx: false, fy: true, r: 0 },
          { fx: false, fy: false, r: 90 },
        ]
      : [
          { fx: false, fy: false, r: 0 },
          { fx: true, fy: false, r: 0 },
          { fx: false, fy: false, r: 90 },
        ];

  const rawOptions = shuffle([
    { ...correctTransform, isCorrect: true, key: 'correct' },
    ...wrongTransforms.map((t, idx) => ({ ...t, isCorrect: false, key: `wrong_${idx}` })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`mir_opt_${idx}`),
    svg: wrapOptionSvg(drawMotif(item.fx, item.fy, item.r)),
    isCorrect: item.isCorrect,
    label: item.key,
  }));

  return {
    id: nextSvgUid('q_mirror'),
    signature: `mirror:${difficulty}:${axis}:${mode}:${c1.id}:${c2.id}`,
    category: 'mirror',
    difficulty,
    badgeLabel: axis === 'vertical' ? 'Dikey Ayna' : 'Yatay Ayna',
    title: 'Ayna Yansıması',
    prompt:
      axis === 'vertical'
        ? 'Kesikli ayna çizgisinin sağındaki doğru yansıma hangisidir?'
        : 'Kesikli ayna çizgisinin altındaki doğru yansıma hangisidir?',
    questionSvg: renderPromptSvg(false),
    solutionSvg: renderPromptSvg(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint:
      axis === 'vertical'
        ? 'Aynaya yakın olan parça, yansımada da aynaya yakın (sol tarafta) kalır!'
        : 'Yatay aynada üstte olan parça aşağıda, altta olan parça yukarıda görünür!',
    explanation:
      axis === 'vertical'
        ? 'Dikey aynada sağ ve sol yönler yer değiştirir, yukarı ve aşağı aynı kalır. Şeklin aynaya bakan tarafı yansımada sola döner.'
        : 'Yatay aynada yukarı ve aşağı yönler yer değiştirir, sağ ve sol aynı kalır. Üstteki parçalar altta görünür.',
  };
}
