import { describe, it, expect } from 'vitest';
import { generateMemoryQuestion } from './memoryGenerator';
import { generateCipherQuestion } from './cipherGenerator';
import { generateAnalogyQuestion } from './analogyGenerator';
import { type DifficultyLevel } from '../../types/profile';

const DIFFICULTIES: DifficultyLevel[] = ['rookie', 'explorer', 'captain'];

describe('Hafıza, Şifreleme ve Benzeşim Soru Üreticileri', () => {
  it('generateMemoryQuestion tüm zorluklarda memorySpec ve 4 benzersiz sembol üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generateMemoryQuestion(diff);
        expect(q.category).toBe('memory');
        expect(q.memorySpec).toBeDefined();
        expect(q.memorySpec?.revealedSvg).toContain('<svg');
        expect(q.memorySpec?.hiddenSvg).toContain('?');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
      }
    }
  });

  it('generateCipherQuestion tüm zorluklarda 4 benzersiz şifre şıkkı üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generateCipherQuestion(diff);
        expect(q.category).toBe('cipher');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.solutionSvg).toContain('<tspan');
      }
    }
  });

  it('generateAnalogyQuestion tüm zorluklarda 4 benzersiz şık ve çözüm üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generateAnalogyQuestion(diff);
        expect(q.category).toBe('analogy');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
      }
    }
  });
});
