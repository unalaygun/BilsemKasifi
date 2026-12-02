import { describe, it, expect } from 'vitest';
import { generateShadowQuestion } from './shadowGenerator';
import { generateMirrorQuestion } from './mirrorGenerator';
import { generatePieceQuestion } from './pieceGenerator';
import { type DifficultyLevel } from '../../types/profile';

const DIFFICULTIES: DifficultyLevel[] = ['rookie', 'explorer', 'captain'];

describe('Gölge, Ayna ve Parça-Bütün Soru Üreticileri', () => {
  it('generateShadowQuestion tüm zorluklarda 4 benzersiz siluet şıkkı üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generateShadowQuestion(diff);
        expect(q.category).toBe('shadow');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
      }
    }
  });

  it('generateMirrorQuestion tüm zorluklarda 4 benzersiz yansıma şıkkı üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generateMirrorQuestion(diff);
        expect(q.category).toBe('mirror');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(new Set(q.options.map((o) => o.svg)).size).toBe(4);
      }
    }
  });

  it('generatePieceQuestion tüm zorluklarda 4 benzersiz parça şıkkı üretir', () => {
    for (const diff of DIFFICULTIES) {
      for (let i = 0; i < 6; i += 1) {
        const q = generatePieceQuestion(diff);
        expect(q.category).toBe('piece');
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(q.options[q.correctIndex]?.isCorrect).toBe(true);
        expect(new Set(q.options.map((o) => o.svg)).size).toBe(4);
      }
    }
  });
});
