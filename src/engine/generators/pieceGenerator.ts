import { SVG_PALETTE } from '../svg/primitives';
import { nextSvgUid, pick, pickN, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

export function generatePieceQuestion(difficulty: DifficultyLevel): Question {
  const [c1, c2, c3] = pickN(SVG_PALETTE, 3);
  const variant = difficulty === 'rookie' ? 0 : pick([0, 1]);

  // Cutout quadrant: bottom-right (80,80) for rookie/explorer, or any quadrant for captain
  const cutX = difficulty === 'captain' ? pick([0, 80]) : 80;
  const cutY = difficulty === 'captain' ? pick([0, 80]) : 80;

  const fullArt =
    variant === 0
      ? `
      <rect x="0" y="0" width="160" height="160" fill="#FFFFFF"/>
      <circle cx="80" cy="80" r="66" fill="${c1.light}" stroke="${c1.dark}" stroke-width="5"/>
      <circle cx="80" cy="80" r="42" fill="${c2.hex}" stroke="${c2.dark}" stroke-width="4"/>
      <polygon points="80,26 94,66 134,80 94,94 80,134 66,94 26,80 66,66" fill="${c3.hex}" stroke="#1E293B" stroke-width="3"/>
      <line x1="0" y1="80" x2="160" y2="80" stroke="#1E293B" stroke-width="3"/>
      <line x1="80" y1="0" x2="80" y2="160" stroke="#1E293B" stroke-width="3"/>`
      : `
      <rect x="0" y="0" width="160" height="160" fill="#FFFFFF"/>
      <rect x="14" y="14" width="132" height="132" rx="18" fill="${c1.light}" stroke="${c1.dark}" stroke-width="5"/>
      <polygon points="80,18 142,80 80,142 18,80" fill="${c2.hex}" stroke="${c2.dark}" stroke-width="4"/>
      <circle cx="80" cy="80" r="28" fill="${c3.hex}" stroke="#1E293B" stroke-width="4"/>
      <line x1="14" y1="14" x2="146" y2="146" stroke="#1E293B" stroke-width="3.5"/>
      <line x1="146" y1="14" x2="14" y2="146" stroke="#1E293B" stroke-width="3.5"/>`;

  const renderPanel = (showSolutionHint: boolean): string => `
    <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="180" height="180" rx="14" fill="#F1F5F9"/>
      <svg x="10" y="10" width="160" height="160" viewBox="0 0 160 160">
        ${fullArt}
        <rect x="${cutX}" y="${cutY}" width="80" height="80" fill="${showSolutionHint ? 'rgba(230,249,252,0.75)' : '#E6F9FC'}" stroke="#00B8D9" stroke-width="3" stroke-dasharray="5 4"/>
        <text x="${cutX + 40}" y="${cutY + 50}" text-anchor="middle" font-size="32" font-weight="900" fill="#00B8D9">?</text>
      </svg>
      <rect x="10" y="10" width="160" height="160" rx="6" fill="none" stroke="#475569" stroke-width="3"/>
    </svg>`;

  const renderOption = (rot: number, swapColors: boolean): string => {
    const art = swapColors
      ? fullArt.replaceAll(c2.hex, '#1E293B').replaceAll(c3.hex, c2.hex)
      : fullArt;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="12" fill="#FAFBFD"/>
      <g transform="translate(50,50) rotate(${rot}) translate(-50,-50)">
        <svg x="10" y="10" width="80" height="80" viewBox="${cutX} ${cutY} 80 80">${art}</svg>
      </g>
      <rect x="10" y="10" width="80" height="80" rx="4" fill="none" stroke="#64748B" stroke-width="2"/>
    </svg>`;
  };

  const rawOptions = shuffle([
    { rot: 0, swap: false, isCorrect: true, key: 'correct' },
    { rot: 90, swap: false, isCorrect: false, key: 'rot90' },
    { rot: 180, swap: false, isCorrect: false, key: 'rot180' },
    { rot: 0, swap: true, isCorrect: false, key: 'swap' },
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`pie_opt_${idx}`),
    svg: renderOption(item.rot, item.swap),
    isCorrect: item.isCorrect,
    label: item.key,
  }));

  const cornerName =
    cutX === 0 && cutY === 0
      ? 'sol üst'
      : cutX === 80 && cutY === 0
        ? 'sağ üst'
        : cutX === 0 && cutY === 80
          ? 'sol alt'
          : 'sağ alt';

  return {
    id: nextSvgUid('q_piece'),
    signature: `piece:${difficulty}:${variant}:${cutX}:${cutY}:${c1.id}:${c2.id}:${c3.id}`,
    category: 'piece',
    difficulty,
    badgeLabel: 'Parça-Bütün',
    title: 'Eksik Güneş Paneli',
    prompt: `Desendeki ${cornerName} boşluğunu çizgileri ve renkleri uyacak şekilde hangi parça tamamlar?`,
    questionSvg: renderPanel(false),
    solutionSvg: renderPanel(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'Büyük şeklin merkezindeki dairenin ve çizgilerin eksik parçanın hangi köşesinden başladığına bak!',
    explanation: `Eksik parça ${cornerName} köşede olduğu için merkezden gelen renkli katmanlar ve çizgiler sadece doğru parçada kesintisiz birleşir. Diğer şıklar döndürülmüş veya renkleri değiştirilmiştir.`,
  };
}
