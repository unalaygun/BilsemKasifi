import {
  ALL_CATEGORIES,
  type CategoryProgress,
  type DifficultyLevel,
  type QuestionCategory,
} from '../types/profile';
import { type Question } from '../types/question';
import { generateQuestion } from '../engine';

export function getWeakestCategories(
  progress: Record<QuestionCategory, CategoryProgress>,
  count = 3
): QuestionCategory[] {
  const scored = ALL_CATEGORIES.map((cat) => {
    const p = progress[cat];
    const accuracy = p.totalAnswered > 0 ? p.totalCorrect / p.totalAnswered : -1;
    return { cat, accuracy, answered: p.totalAnswered };
  });

  scored.sort((a, b) => {
    if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
    return a.answered - b.answered;
  });

  return scored.slice(0, count).map((s) => s.cat);
}

export function generateSmartTrainingSet(
  progress: Record<QuestionCategory, CategoryProgress>,
  totalCount = 5
): Question[] {
  const weakCats = getWeakestCategories(progress, 3);
  const questions: Question[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < totalCount; i += 1) {
    const cat = weakCats[i % weakCats.length];
    const p = progress[cat];
    const difficulty: DifficultyLevel =
      p.explorerStars >= 2 ? 'captain' : p.rookieStars >= 2 ? 'explorer' : 'rookie';

    let picked: Question | null = null;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const cand = generateQuestion(cat, difficulty);
      if (!seen.has(cand.signature)) {
        seen.add(cand.signature);
        picked = cand;
        break;
      }
    }
    questions.push(picked ?? generateQuestion(cat, difficulty));
  }

  return questions;
}
