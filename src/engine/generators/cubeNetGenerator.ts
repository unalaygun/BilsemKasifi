import {
  drawSpaceIcon,
  SPACE_ICON_LABELS_TR,
  SVG_PALETTE,
  wrapOptionSvg,
  type PaletteColor,
  type SpaceIconKind,
} from '../svg/primitives';
import { nextSvgUid, pick, pickN, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

interface FaceSpec {
  icon: SpaceIconKind;
  color: PaletteColor;
  label: string;
}

const ALL_SPACE_ICONS: readonly SpaceIconKind[] = [
  'rocket',
  'planet',
  'star',
  'moon',
  'ufo',
  'comet',
];

function drawFaceContent(face: FaceSpec, cx: number, cy: number, scale: number, colorOnly: boolean): string {
  if (colorOnly) {
    return `<circle cx="${cx}" cy="${cy}" r="${18 * scale}" fill="${face.color.hex}" stroke="${face.color.dark}" stroke-width="2.5"/>`;
  }
  return drawSpaceIcon(face.icon, cx, cy, scale);
}

export function generateCubeNetQuestion(difficulty: DifficultyLevel): Question {
  const colorOnly = difficulty === 'rookie';
  const icons = pickN(ALL_SPACE_ICONS, 6);
  const colors = pickN(SVG_PALETTE, 5);

  const faces: FaceSpec[] = icons.map((icon, idx) => {
    const color = colors[idx % colors.length];
    return {
      icon,
      color,
      label: colorOnly
        ? `${color.name}${idx === 5 ? ' Halka' : ''}`
        : SPACE_ICON_LABELS_TR[icon],
    };
  });

  // For rookie colorOnly mode, ensure 6 distinct visual labels/colors
  if (colorOnly) {
    const rookieColors = [
      ...SVG_PALETTE,
      { id: 'slate', name: 'Lacivert', hex: '#1E293B', dark: '#0F172A', light: '#CBD5E1' },
    ];
    const picked6 = shuffle(rookieColors).slice(0, 6);
    faces.forEach((f, i) => {
      f.color = picked6[i];
      f.label = picked6[i].name;
    });
  }

  // Standard cross net:
  // 0: Top (0,1), 1: Left (1,0), 2: Front (1,1), 3: Right (1,2), 4: Bottom (2,1), 5: Back (3,1)
  // Opposites: (0,4), (1,3), (2,5)
  const [Top, Left, Front, Right, Bottom, Back] = faces;
  const netCells = [
    { r: 0, c: 1, face: Top, pairId: 0 },
    { r: 1, c: 0, face: Left, pairId: 1 },
    { r: 1, c: 1, face: Front, pairId: 2 },
    { r: 1, c: 2, face: Right, pairId: 1 },
    { r: 2, c: 1, face: Bottom, pairId: 0 },
    { r: 3, c: 1, face: Back, pairId: 2 },
  ];

  const pairStroke = ['#00B8D9', '#FFB800', '#EC4899'];

  const renderNet = (highlightOpposites: boolean): string => {
    let inner = '';
    for (const cell of netCells) {
      const x = 68 + cell.c * 54;
      const y = 12 + cell.r * 54;
      const borderCol = highlightOpposites ? pairStroke[cell.pairId] : '#64748B';
      const borderW = highlightOpposites ? 3.5 : 2;
      const bg = difficulty === 'captain' ? cell.face.color.light : '#FFFFFF';

      inner += `<rect x="${x}" y="${y}" width="52" height="52" rx="6" fill="${bg}" stroke="${borderCol}" stroke-width="${borderW}"/>`;
      inner += drawFaceContent(cell.face, x + 26, y + 26, 0.55, colorOnly);

      if (highlightOpposites) {
        inner += `<circle cx="${x + 10}" cy="${y + 10}" r="6" fill="${borderCol}"/>`;
        inner += `<text x="${x + 10}" y="${y + 13.5}" text-anchor="middle" font-size="9" font-weight="900" fill="#FFFFFF">${cell.pairId + 1}</text>`;
      }
    }
    return `<svg viewBox="0 0 300 240" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="240" rx="16" fill="#F1F5F9"/>${inner}</svg>`;
  };

  const drawIsoOption = (fTop: FaceSpec, fLeft: FaceSpec, fRight: FaceSpec): string => {
    const cx = 50;
    const cy = 50;
    const rx = 30;
    const ry = 16;
    const h = 34;

    const pTop = `${cx},${cy - ry - 12} ${cx + rx},${cy - 12} ${cx},${cy + ry - 12} ${cx - rx},${cy - 12}`;
    const pLeft = `${cx - rx},${cy - 12} ${cx},${cy + ry - 12} ${cx},${cy + ry - 12 + h} ${cx - rx},${cy - 12 + h}`;
    const pRight = `${cx},${cy + ry - 12} ${cx + rx},${cy - 12} ${cx + rx},${cy - 12 + h} ${cx},${cy + ry - 12 + h}`;

    const topBg = difficulty === 'captain' ? fTop.color.light : '#FFFFFF';
    const leftBg = difficulty === 'captain' ? fLeft.color.light : '#F8FAFC';
    const rightBg = difficulty === 'captain' ? fRight.color.light : '#E2E8F0';

    return wrapOptionSvg(`
      <polygon points="${pTop}" fill="${topBg}" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${pLeft}" fill="${leftBg}" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${pRight}" fill="${rightBg}" stroke="#475569" stroke-width="2" stroke-linejoin="round"/>
      ${drawFaceContent(fTop, cx, cy - 12, 0.34, colorOnly)}
      ${drawFaceContent(fLeft, cx - 15, cy + 14, 0.32, colorOnly)}
      ${drawFaceContent(fRight, cx + 15, cy + 14, 0.32, colorOnly)}
    `);
  };

  const validTriples: Array<[FaceSpec, FaceSpec, FaceSpec]> = [
    [Top, Front, Right],
    [Top, Left, Front],
    [Top, Right, Back],
    [Bottom, Right, Front],
  ];

  const invalidTriples: Array<[FaceSpec, FaceSpec, FaceSpec]> = [
    [Top, Bottom, Front],
    [Front, Left, Right],
    [Top, Front, Back],
    [Bottom, Left, Right],
  ];

  const findValidMode = difficulty === 'captain' && Math.random() > 0.5;

  const rawOptions = findValidMode
    ? shuffle([
        { triple: pick(validTriples), isCorrect: true },
        ...pickN(invalidTriples, 3).map((triple) => ({ triple, isCorrect: false })),
      ])
    : shuffle([
        { triple: pick(invalidTriples), isCorrect: true },
        ...pickN(validTriples, 3).map((triple) => ({ triple, isCorrect: false })),
      ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`net_opt_${idx}`),
    svg: drawIsoOption(item.triple[0], item.triple[1], item.triple[2]),
    isCorrect: item.isCorrect,
    label: item.triple.map((t) => t.label).join('-'),
  }));

  const oppSummary = `${Top.label} ↔ ${Bottom.label}, ${Left.label} ↔ ${Right.label}, ${Front.label} ↔ ${Back.label}`;

  return {
    id: nextSvgUid('q_cubenet'),
    signature: `cubeNet:${difficulty}:${findValidMode}:${faces.map((f) => f.label).join(',')}`,
    category: 'cubeNet',
    difficulty,
    badgeLabel: 'Küp Açınımı',
    title: 'Katlanan Uzay Kutusu',
    prompt: findValidMode
      ? 'Bu açık küp katlandığında aşağıdaki şekillerden hangisi OLUŞTURULABİLİR?'
      : 'Bu açık küp katlandığında aşağıdaki şekillerden hangisi OLUŞTURULAMAZ?',
    questionSvg: renderNet(false),
    solutionSvg: renderNet(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'Aralarında bir kare boşluk olan yüzler karşılıklıdır; kapalı küpte yan yana gelemezler!',
    explanation: findValidMode
      ? `Küp açınımında karşılıklı yüzler (${oppSummary}) asla yan yana gelemez. Diğer 3 şıkta karşılıklı yüzler yan yana konulduğu için hatalıdır; sadece doğru şıkta her yüzey birbirine komşudur.`
      : `Aralarında bir kare boşluk bulunan yüzler karşılıklıdır (${oppSummary}). Karşılıklı yüzler kapalı küpte aynı anda yan yana görünemez! Doğru şıkta karşılıklı iki yüz yan yana geldiği için oluşturulamaz.`,
  };
}
