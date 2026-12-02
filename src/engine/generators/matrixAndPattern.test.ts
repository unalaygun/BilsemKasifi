import { describe, it, expect } from 'vitest';
import { generateMatrixQuestion } from './matrixGenerator';
import { generatePatternQuestion } from './patternGenerator';
import { type DifficultyLevel } from '../../types/profile';

const DIFFICULTIES: DifficultyLevel[] = ['rookie', 'explorer', 'captain'];

describe('Matris ve Örüntü Prosedürel Soru Üreticileri', () => {
  it('generateMatrixQuestion tüm zorluklarda 4 benzersiz şık ve doğru indeks üretir', () => {
    for (const diff of DIFFICULTIES) {
      const signatures = new Set<string>();
      for (let i = 0; i < 8; i += 1) {
        const q = generateMatrixQuestion(diff);
        expect(q.category).toBe('matrix');
        expect(q.difficulty).toBe(diff);
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(q.questionSvg).toContain('<svg');
        expect(q.solutionSvg).toContain('<svg');
        expect(q.explanation.length).toBeGreaterThan(20);
        // Distinct SVGs (ignoring unique pattern IDs by comparing labels when available)
        const labels = q.options.map((o) => o.label);
        expect(new Set(labels).size).toBe(4);
        signatures.add(q.signature);
      }
      expect(signatures.size).toBeGreaterThan(1);
    }
  });

  it('generatePatternQuestion tüm zorluklarda 4 şık ve geçerli çözüm üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 8; i += 1) {
        const q = generatePatternQuestion(diff);
        expect(q.category).toBe('pattern');
        expect(q.difficulty).toBe(diff);
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(q.questionSvg).toContain('<svg');
        expect(q.solutionSvg).toContain('<svg');
        expect(q.hint.length).toBeGreaterThan(10);
        expect(q.explanation.length).toBeGreaterThan(20);
      }
    }
  });
});
