import { describe, it, expect } from 'vitest';
import { generatePaperFoldQuestion } from './paperFoldGenerator';
import { type DifficultyLevel } from '../../types/profile';

const DIFFICULTIES: DifficultyLevel[] = ['rookie', 'explorer', 'captain'];

describe('Kağıt Katlama & Kesme Soru Üreticisi', () => {
  it('tüm zorluklarda 4 benzersiz kağıt açılımı şıkkı ve çözüm SVG üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generatePaperFoldQuestion(diff);
        expect(q.category).toBe('paperFold');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(new Set(q.options.map((o) => o.svg)).size).toBe(4);
        expect(q.solutionSvg).toContain('<line');
      }
    }
  });
});
