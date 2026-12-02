import { describe, it, expect } from 'vitest';
import {
  buildNarrationScript,
  generateExamQuestions,
  generateQuestion,
  generateUniqueSet,
} from './index';
import { ALL_CATEGORIES, type DifficultyLevel } from '../types/profile';

const DIFFICULTIES: DifficultyLevel[] = ['rookie', 'explorer', 'captain'];

describe('Birleşik Soru Motoru ve Türkçe Çözüm Anlatımı', () => {
  it('tüm 10 kategori × 3 zorluk kombinasyonunda geçerli soru ve Türkçe çözüm üretir', () => {
    for (const category of ALL_CATEGORIES) {
      for (const difficulty of DIFFICULTIES) {
        const q = generateQuestion(category, difficulty);
        expect(q.category).toBe(category);
        expect(q.difficulty).toBe(difficulty);
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(q.questionSvg).toContain('<svg');
        expect(q.solutionSvg).toContain('<svg');
        expect(q.hint.trim().length).toBeGreaterThanOrEqual(10);
        expect(q.explanation.trim().length).toBeGreaterThanOrEqual(25);

        const narration = buildNarrationScript(q);
        expect(narration).toContain('Kaptan Piko anlatıyor:');
        expect(narration).not.toContain('↔');
      }
    }
  });

  it('generateUniqueSet tekrar etmeyen sorular üretir', () => {
    const set = generateUniqueSet('matrix', 'explorer', 5);
    expect(set).toHaveLength(5);
    expect(new Set(set.map((q) => q.signature)).size).toBe(5);
  });

  it('generateExamQuestions tüm kategorilerden dengeli deneme sınavı üretir', () => {
    const exam = generateExamQuestions(2);
    expect(exam).toHaveLength(ALL_CATEGORIES.length * 2);
    for (const category of ALL_CATEGORIES) {
      expect(exam.filter((q) => q.category === category)).toHaveLength(2);
    }
  });
});
