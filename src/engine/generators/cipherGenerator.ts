import { wrapOptionSvg } from '../svg/primitives';
import { nextSvgUid, pick, pickN, randInt, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

// Each tuple: [clue1, clue2, clue3, target] where every letter of target appears in clues
const WORD_SETS_3: readonly [string, string, string, string][] = [
  ['KAR', 'VAR', 'YAR', 'KAY'],
  ['TAŞ', 'BAŞ', 'KAŞ', 'TAK'],
  ['GÖL', 'GÜL', 'YÖN', 'GÖN'],
  ['DAL', 'BAL', 'KAL', 'BAK'],
];

const WORD_SETS_4: readonly [string, string, string, string][] = [
  ['KALE', 'LALE', 'LAKA', 'KALA'],
  ['MASA', 'KASA', 'MAKA', 'SAMA'],
  ['ELMA', 'ELSA', 'ALMA', 'ASMA'],
  ['UZAY', 'OZAY', 'UZAN', 'AZAY'],
  ['YILD', 'YOLA', 'DOLA', 'YOLD'],
];

const LETTER_COLORS = ['#2563EB', '#D97706', '#7C3AED', '#059669', '#E11D48', '#0891B2'];

export function generateCipherQuestion(difficulty: DifficultyLevel): Question {
  const bank = difficulty === 'rookie' ? WORD_SETS_3 : WORD_SETS_4;
  const set = pick(bank);
  const [w1, w2, w3, targetWord] = set;

  const uniqueLetters = [...new Set(set.join('').split(''))];
  const digits = pickN(['1', '2', '3', '4', '5', '6', '7', '8', '9'], uniqueLetters.length);
  const map: Record<string, string> = {};
  const colorMap: Record<string, string> = {};

  uniqueLetters.forEach((ch, idx) => {
    map[ch] = digits[idx];
    colorMap[ch] = LETTER_COLORS[idx % LETTER_COLORS.length];
  });

  const encode = (word: string) => word.split('').map((ch) => map[ch]).join('');

  const renderBoard = (showColors: boolean): string => {
    const clues = [w1, w2, w3];
    let rows = clues
      .map((word, idx) => {
        const y = 28 + idx * 42;
        const wordMarkup = showColors
          ? word
              .split('')
              .map(
                (ch, li) =>
                  `<tspan fill="${colorMap[ch]}" dx="${li === 0 ? 0 : 3}">${ch}</tspan>`
              )
              .join('')
          : word;

        return `
          <rect x="16" y="${y - 20}" width="268" height="34" rx="8" fill="#FFFFFF" stroke="#D8E2F3" stroke-width="1.5"/>
          <text x="72" y="${y + 4}" text-anchor="middle" font-size="18" font-weight="800" letter-spacing="4" fill="#1A2238">${wordMarkup}</text>
          <text x="150" y="${y + 4}" text-anchor="middle" font-size="18" font-weight="800" fill="#00B8D9">→</text>
          <text x="228" y="${y + 4}" text-anchor="middle" font-size="18" font-weight="800" letter-spacing="4" fill="#0F766E">${encode(word)}</text>
        `;
      })
      .join('');

    const targetMarkup = showColors
      ? targetWord
          .split('')
          .map(
            (ch, li) =>
              `<tspan fill="${colorMap[ch]}" dx="${li === 0 ? 0 : 3}">${ch}</tspan>`
          )
          .join('')
      : targetWord;

    rows += `
      <rect x="16" y="142" width="268" height="40" rx="10" fill="#E6F9FC" stroke="#00B8D9" stroke-width="2.5"/>
      <text x="72" y="168" text-anchor="middle" font-size="19" font-weight="900" letter-spacing="4" fill="#1A2238">${targetMarkup}</text>
      <text x="150" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#00B8D9">→</text>
      <text x="228" y="169" text-anchor="middle" font-size="22" font-weight="900" fill="#00B8D9">${
        showColors ? encode(targetWord) : '?'.repeat(targetWord.length)
      }</text>
    `;

    return `<svg viewBox="0 0 300 196" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="196" rx="16" fill="#F1F5F9"/>${rows}</svg>`;
  };

  const ansCode = encode(targetWord);
  const fakes = new Set<string>();
  let guard = 0;
  while (fakes.size < 3 && guard < 40) {
    guard += 1;
    const chars = ansCode.split('');
    const p1 = randInt(chars.length);
    const p2 = randInt(chars.length);
    if (p1 !== p2 && chars[p1] !== chars[p2]) {
      [chars[p1], chars[p2]] = [chars[p2], chars[p1]];
    } else {
      chars[p1] = String((Number(chars[p1]) % 9) + 1);
    }
    const cand = chars.join('');
    if (cand !== ansCode) fakes.add(cand);
  }

  const codeOptSvg = (code: string) =>
    wrapOptionSvg(
      `<text x="50" y="59" text-anchor="middle" font-size="${
        code.length === 3 ? 28 : 23
      }" font-weight="900" letter-spacing="2" fill="#1A2238">${code}</text>`
    );

  const rawOptions = shuffle([
    { code: ansCode, isCorrect: true },
    ...[...fakes].map((code) => ({ code, isCorrect: false })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`cip_opt_${idx}`),
    svg: codeOptSvg(item.code),
    isCorrect: item.isCorrect,
    label: item.code,
  }));

  const uniqueTargetLetters = [...new Set(targetWord.split(''))];
  const mappingText = uniqueTargetLetters.map((ch) => `${ch}=${map[ch]}`).join(', ');

  return {
    id: nextSvgUid('q_cipher'),
    signature: `cipher:${difficulty}:${targetWord}:${ansCode}`,
    category: 'cipher',
    difficulty,
    badgeLabel: 'Şifreleme',
    title: 'Uzay Telsiz Şifresi',
    prompt: `Üstteki kelimeleri inceleyip "${targetWord}" kelimesinin şifresini bul!`,
    questionSvg: renderBoard(false),
    solutionSvg: renderBoard(true),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'Aynı sırada tekrar eden harflere bakarak her harfin rakamını tek tek bul!',
    explanation: `Kelimelerdeki ortak harflerin sütunlarını karşılaştırdığımızda: ${mappingText} olur. Harflerin rakamlarını "${targetWord}" sırasıyla yazdığımızda şifre ${ansCode} çıkar.`,
  };
}
