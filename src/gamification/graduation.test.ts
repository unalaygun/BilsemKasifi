import { describe, it, expect } from 'vitest';
import { canGraduate, graduateProfile } from './graduation';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

function makeProfile(gradeLevel: 1 | 2 | 3 = 1): ExplorerProfile {
  const progress = createEmptyProgress();
  progress.matrix.rookieStars = 3;
  progress.matrix.totalAnswered = 5;
  progress.matrix.totalCorrect = 4;

  return {
    id: 'p1',
    name: 'Kerem',
    gradeLevel,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    avatar: {
      baseId: 'astronaut-gold',
      helmetId: 'helmet-star',
      suitId: 'suit-captain',
      vehicleId: 'rocket-comet',
      companionId: 'companion-robodog',
    },
    stars: 320,
    coins: 75,
    streakDays: 5,
    lastActiveDate: '2026-12-26',
    unlockedItems: ['helmet-classic', 'helmet-star', 'suit-captain'],
    badges: ['first_flight', 'star_100'],
    pendingChests: ['star'],
    progress,
    examHistory: [],
    dailyTasksDate: '2026-12-26',
    dailyTasksCompleted: 2,
  };
}

describe('graduation Sınıf Atlama / Mezuniyet Sistemi', () => {
  it('1. sınıftan 2. sınıfa geçerken puanları sıfırlar, avatar/ekipmanları korur ve mezuniyet rozeti verir', () => {
    const p1 = makeProfile(1);
    expect(canGraduate(p1)).toBe(true);

    const p2 = graduateProfile(p1);
    expect(p2.gradeLevel).toBe(2);
    expect(p2.stars).toBe(0);
    expect(p2.coins).toBe(0);
    expect(p2.progress.matrix.rookieStars).toBe(0);
    expect(p2.pendingChests).toEqual([]);
    expect(p2.badges).toContain('grad_grade_1');
    expect(p2.avatar.helmetId).toBe('helmet-star');
    expect(p2.unlockedItems).toContain('suit-captain');
  });

  it('3. sınıf profili daha fazla mezun olamaz', () => {
    const p3 = makeProfile(3);
    expect(canGraduate(p3)).toBe(false);
    expect(graduateProfile(p3).gradeLevel).toBe(3);
  });
});
