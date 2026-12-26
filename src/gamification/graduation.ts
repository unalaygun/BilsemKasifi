import { type ExplorerProfile, type GradeLevel } from '../types/profile';
import { createEmptyProgress } from '../services/storage/storageService';

export function canGraduate(profile: ExplorerProfile): boolean {
  return profile.gradeLevel < 3;
}

export function graduateProfile(profile: ExplorerProfile): ExplorerProfile {
  if (!canGraduate(profile)) return profile;

  const nextGrade = (profile.gradeLevel + 1) as GradeLevel;
  const gradBadgeId = profile.gradeLevel === 1 ? 'grad_grade_1' : 'grad_grade_2';
  const nextBadges = profile.badges.includes(gradBadgeId)
    ? profile.badges
    : [...profile.badges, gradBadgeId];

  return {
    ...profile,
    gradeLevel: nextGrade,
    stars: 0,
    coins: 0,
    streakDays: 0,
    lastActiveDate: null,
    pendingChests: [],
    progress: createEmptyProgress(),
    examHistory: [],
    dailyTasksDate: null,
    dailyTasksCompleted: 0,
    badges: nextBadges,
    // Avatar & unlockedItems are preserved across graduation
    avatar: { ...profile.avatar },
    unlockedItems: [...profile.unlockedItems],
  };
}
