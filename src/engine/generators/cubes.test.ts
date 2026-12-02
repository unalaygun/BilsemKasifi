import { describe, it, expect } from 'vitest';
import { generateCubeCountQuestion } from './cubeCountGenerator';
import { generateCubeNetQuestion } from './cubeNetGenerator';
import { type DifficultyLevel } from '../../types/profile';

const DIFFICULTIES: DifficultyLevel[] = ['rookie', 'explorer', 'captain'];

describe('3B Küp Sayma ve Küp Açınımı Soru Üreticileri', () => {
  it('generateCubeCountQuestion tüm zorluklarda geçerli izometrik küp ve 4 farklı sayı şıkkı üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 8; i += 1) {
        const q = generateCubeCountQuestion(diff);
        expect(q.category).toBe('cubeCount');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);

        const labels = q.options.map((o) => Number(o.label));
        expect(new Set(labels).size).toBe(4);
        expect(labels.every((n) => Number.isInteger(n) && n >= 3)).toBe(true);
        expect(q.questionSvg).toContain('<polygon');
        expect(q.solutionSvg).toContain('<text');
      }
    }
  });

  it('generateCubeNetQuestion tüm zorluklarda 4 benzersiz kapalı küp şıkkı üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 8; i += 1) {
        const q = generateCubeNetQuestion(diff);
        expect(q.category).toBe('cubeNet');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);

        const labels = q.options.map((o) => o.label);
        expect(new Set(labels).size).toBe(4);
        expect(q.questionSvg).toContain('<svg');
        expect(q.solutionSvg).toContain('<svg');
      }
    }
  });
});
