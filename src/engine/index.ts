import {
  ALL_CATEGORIES,
  type DifficultyLevel,
  type GradeLevel,
  type QuestionCategory,
} from '../types/profile';
import { type Question } from '../types/question';
import { generateAnalogyQuestion } from './generators/analogyGenerator';
import { generateCipherQuestion } from './generators/cipherGenerator';
import { generateCubeCountQuestion } from './generators/cubeCountGenerator';
import { generateCubeNetQuestion } from './generators/cubeNetGenerator';
import { generateMatrixQuestion } from './generators/matrixGenerator';
import { generateMemoryQuestion } from './generators/memoryGenerator';
import { generateMirrorQuestion } from './generators/mirrorGenerator';
import { generatePatternQuestion } from './generators/patternGenerator';
import { generatePieceQuestion } from './generators/pieceGenerator';
import { generateShadowQuestion } from './generators/shadowGenerator';
import { generatePaperFoldQuestion } from './generators/paperFoldGenerator';
import { shuffle } from './utils/random';

const GENERATOR_MAP: Record<QuestionCategory, (difficulty: DifficultyLevel) => Question> = {
  matrix: generateMatrixQuestion,
  pattern: generatePatternQuestion,
  cubeCount: generateCubeCountQuestion,
  cubeNet: generateCubeNetQuestion,
  shadow: generateShadowQuestion,
  mirror: generateMirrorQuestion,
  piece: generatePieceQuestion,
  memory: generateMemoryQuestion,
  cipher: generateCipherQuestion,
  analogy: generateAnalogyQuestion,
  paperFold: generatePaperFoldQuestion,
};

function resolveDifficultyForGrade(
  difficulty: DifficultyLevel,
  gradeLevel: GradeLevel
): DifficultyLevel {
  if (gradeLevel === 1) {
    return difficulty === 'captain' ? 'explorer' : 'rookie';
  }
  if (gradeLevel === 3) {
    return difficulty === 'rookie' ? 'explorer' : 'captain';
  }
  return difficulty;
}

export function generateQuestion(
  category: QuestionCategory,
  difficulty: DifficultyLevel = 'explorer',
  gradeLevel: GradeLevel = 2
): Question {
  const effectiveDiff = resolveDifficultyForGrade(difficulty, gradeLevel);
  return GENERATOR_MAP[category](effectiveDiff);
}

export function generateUniqueSet(
  category: QuestionCategory,
  difficulty: DifficultyLevel,
  count: number,
  gradeLevel: GradeLevel = 2
): Question[] {
  const result: Question[] = [];
  const seenSignatures = new Set<string>();
  let attempts = 0;
  const maxAttempts = count * 12;

  while (result.length < count && attempts < maxAttempts) {
    attempts += 1;
    const candidate = generateQuestion(category, difficulty, gradeLevel);
    if (!seenSignatures.has(candidate.signature)) {
      seenSignatures.add(candidate.signature);
      result.push(candidate);
    }
  }

  // Fallback if small pool exhausted
  while (result.length < count) {
    result.push(generateQuestion(category, difficulty, gradeLevel));
  }

  return result;
}

export function generateExamQuestions(
  questionsPerCategory = 2,
  gradeLevel: GradeLevel = 2
): Question[] {
  const seenSignatures = new Set<string>();
  const collected: Question[] = [];

  for (const category of ALL_CATEGORIES) {
    for (let i = 0; i < questionsPerCategory; i += 1) {
      const difficulty: DifficultyLevel =
        i === 0 ? 'explorer' : i === questionsPerCategory - 1 ? 'captain' : 'explorer';
      let picked: Question | null = null;
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const cand = generateQuestion(category, difficulty, gradeLevel);
        if (!seenSignatures.has(cand.signature)) {
          seenSignatures.add(cand.signature);
          picked = cand;
          break;
        }
      }
      collected.push(picked ?? generateQuestion(category, difficulty, gradeLevel));
    }
  }

  return shuffle(collected);
}

export function buildNarrationScript(question: Question): string {
  const cleanExplanation = question.explanation
    .replaceAll('↔', ' ile ')
    .replaceAll('→', ' ok ')
    .replaceAll('?', 'soru işareti')
    .replace(/\s+/g, ' ')
    .trim();

  return `Kaptan Piko anlatıyor: ${cleanExplanation}`;
}
