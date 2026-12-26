import { describe, it, expect } from 'vitest';
import { rollChestReward } from './chests';
import { evaluateNewBadges } from './badges';
import { buildWeeklyLeague, getLeagueTier } from './league';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

function makeTestProfile(overrides: Partial<ExplorerProfile> = {}): ExplorerProfile {
  return {
    id: 'p1',
    name: 'Elif',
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
    unlockedItems: ['helmet-classic', 'suit-classic', 'rocket-starter'],
    badges: [],
    pendingChests: [],
    progress: createEmptyProgress(),
    examHistory: [],
    dailyTasksDate: null,
    dailyTasksCompleted: 0,
    ...overrides,
  };
}

describe('Faz 4 Sandık, Rozet ve Uzay Ligi Motoru', () => {
  it('rollChestReward açılmamış yeni bir ekipman ve bonus puan/jeton verir', () => {
    const reward = rollChestReward('galaxy', ['helmet-classic']);
    expect(reward.bonusStars).toBe(60);
    expect(reward.unlockedItem).not.toBeNull();
    expect(reward.unlockedItem?.id).not.toBe('helmet-classic');
  });

  it('evaluateNewBadges kazanılan yeni rozetleri tespit eder', () => {
    const progress = createEmptyProgress();
    progress.matrix.totalAnswered = 5;
    progress.matrix.rookieStars = 3;

    const p = makeTestProfile({ stars: 120, streakDays: 3, progress });
    const badges = evaluateNewBadges(p);
    expect(badges).toContain('first_flight');
    expect(badges).toContain('star_100');
    expect(badges).toContain('streak_3');
    expect(badges).toContain('matrix_master');
  });

  it('buildWeeklyLeague oyuncuyu kendi puanına yakın ligde sıralar', () => {
    expect(getLeagueTier(10)).toBe('bronze');
    expect(getLeagueTier(200)).toBe('silver');
    expect(getLeagueTier(450)).toBe('gold');
    expect(getLeagueTier(900)).toBe('supernova');

    const league = buildWeeklyLeague('Elif', 220);
    expect(league.tier).toBe('silver');
    expect(league.entries).toHaveLength(7);
    expect(league.entries.some((e) => e.isPlayer && e.name === 'Elif')).toBe(true);
  });
});
