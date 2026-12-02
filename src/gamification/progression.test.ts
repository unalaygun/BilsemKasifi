import { describe, it, expect } from 'vitest';
import {
  calculateMissionStars,
  getCategoryTotalStars,
  isDifficultyUnlocked,
} from './progression';

describe('gamification/progression yıldız ve kilit kuralları', () => {
  it('Çaylak her zaman açıktır; Kaşif ve Kaptan en az 2 yıldız ile açılır', () => {
    const empty = {
      rookieStars: 0,
      explorerStars: 0,
      captainStars: 0,
      totalAnswered: 0,
      totalCorrect: 0,
    };
    expect(isDifficultyUnlocked(empty, 'rookie')).toBe(true);
    expect(isDifficultyUnlocked(empty, 'explorer')).toBe(false);
    expect(isDifficultyUnlocked(empty, 'captain')).toBe(false);

    const twoRookie = { ...empty, rookieStars: 2 };
    expect(isDifficultyUnlocked(twoRookie, 'explorer')).toBe(true);
    expect(isDifficultyUnlocked(twoRookie, 'captain')).toBe(false);

    const twoExplorer = { ...twoRookie, explorerStars: 2 };
    expect(isDifficultyUnlocked(twoExplorer, 'captain')).toBe(true);
    expect(getCategoryTotalStars(twoExplorer)).toBe(4);
  });

  it('calculateMissionStars doğru oranına göre 0-3 yıldız verir', () => {
    expect(calculateMissionStars(5, 5)).toBe(3);
    expect(calculateMissionStars(4, 5)).toBe(2);
    expect(calculateMissionStars(2, 5)).toBe(1);
    expect(calculateMissionStars(0, 5)).toBe(0);
  });
});
