import { describe, it, expect } from 'vitest';
import { generateSmartTrainingSet, getWeakestCategories } from './smartPractice';
import { createEmptyProgress } from '../services/storage/storageService';

describe('smartPractice Zayıf Gezegen Akıllı Tekrar', () => {
  it('en düşük başarı oranına sahip kategorileri önceliklendirir', () => {
    const progress = createEmptyProgress();
    for (const key of Object.keys(progress) as Array<keyof typeof progress>) {
      progress[key].totalAnswered = 5;
      progress[key].totalCorrect = 5;
    }
    progress.cubeCount.totalCorrect = 1; // 20%
    progress.mirror.totalCorrect = 2; // 40%

    const weakest = getWeakestCategories(progress, 2);
    expect(weakest).toEqual(['cubeCount', 'mirror']);
  });

  it('generateSmartTrainingSet istenen sayıda benzersiz soru üretir', () => {
    const progress = createEmptyProgress();
    const set = generateSmartTrainingSet(progress, 5);
    expect(set).toHaveLength(5);
    expect(new Set(set.map((q) => q.signature)).size).toBe(5);
  });
});
