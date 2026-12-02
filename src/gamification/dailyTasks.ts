import {
  ALL_CATEGORIES,
  type ExplorerProfile,
  type QuestionCategory,
} from '../types/profile';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyCategories(
  dateKey: string
): [QuestionCategory, QuestionCategory, QuestionCategory] {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }

  const len = ALL_CATEGORIES.length;
  const idx1 = hash % len;
  const idx2 = (idx1 + 3) % len;
  const idx3 = (idx1 + 7) % len;
  return [ALL_CATEGORIES[idx1], ALL_CATEGORIES[idx2], ALL_CATEGORIES[idx3]];
}

function dayDiff(fromKey: string, toKey: string): number {
  const from = new Date(`${fromKey}T00:00:00Z`).getTime();
  const to = new Date(`${toKey}T00:00:00Z`).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function applyDailyActivity(
  profile: ExplorerProfile,
  todayKey: string = getLocalDateKey()
): ExplorerProfile {
  const isSameDay = profile.dailyTasksDate === todayKey;
  const prevCompleted = isSameDay ? profile.dailyTasksCompleted : 0;
  const nextCompleted = Math.min(3, prevCompleted + 1);
  const justFinishedDailyGoal = prevCompleted < 3 && nextCompleted === 3;

  let nextStreak = profile.streakDays;
  if (profile.lastActiveDate !== todayKey) {
    if (profile.lastActiveDate && dayDiff(profile.lastActiveDate, todayKey) === 1) {
      nextStreak = profile.streakDays + 1;
    } else {
      nextStreak = 1;
    }
  }

  return {
    ...profile,
    streakDays: nextStreak,
    lastActiveDate: todayKey,
    dailyTasksDate: todayKey,
    dailyTasksCompleted: nextCompleted,
    stars: profile.stars + (justFinishedDailyGoal ? 25 : 0),
    pendingChests: justFinishedDailyGoal
      ? [...profile.pendingChests, 'star']
      : profile.pendingChests,
  };
}
