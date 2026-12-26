import { describe, it, expect } from 'vitest';
import { applyDailyActivity, getDailyCategories } from './dailyTasks';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

function makeProfile(): ExplorerProfile {
  return {
    id: 'p1',
    name: 'Can',
    gradeLevel: 2,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    avatar: {
      baseId: 'astronaut-cyan',
      helmetId: 'helmet-classic',
      suitId: 'suit-classic',
      vehicleId: 'rocket-starter',
      companionId: null,
    },
    stars: 0,
    coins: 0,
    streakDays: 0,
    lastActiveDate: null,
    unlockedItems: ['helmet-classic'],
    badges: [],
    pendingChests: [],
    progress: createEmptyProgress(),
    examHistory: [],
    dailyTasksDate: null,
    dailyTasksCompleted: 0,
  };
}

describe('gamification/dailyTasks Günlük Görev ve Seri', () => {
  it('her gün için 3 farklı gezegen kategorisi seçer', () => {
    const cats = getDailyCategories('2026-12-02');
    expect(cats).toHaveLength(3);
    expect(new Set(cats).size).toBe(3);
  });

  it('ardışık günlerde seriyi artırır ve 3/3 olunca Yıldız Sandığı verir', () => {
    let profile = makeProfile();
    profile = applyDailyActivity(profile, '2026-12-01');
    expect(profile.streakDays).toBe(1);
    expect(profile.dailyTasksCompleted).toBe(1);

    profile = applyDailyActivity(profile, '2026-12-02');
    expect(profile.streakDays).toBe(2);
    expect(profile.dailyTasksCompleted).toBe(1);

    profile = applyDailyActivity(profile, '2026-12-02');
    profile = applyDailyActivity(profile, '2026-12-02');
    expect(profile.dailyTasksCompleted).toBe(3);
    expect(profile.stars).toBe(25);
    expect(profile.pendingChests).toContain('star');
  });
});
