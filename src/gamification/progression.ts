import {
  ALL_CATEGORIES,
  type CategoryProgress,
  type DifficultyLevel,
  type QuestionCategory,
} from '../types/profile';

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; shortLabel: string; description: string }
> = {
  rookie: {
    label: 'Çaylak',
    shortLabel: '1. Seviye',
    description: 'Temel kurallarla ısınma uçuşu',
  },
  explorer: {
    label: 'Kaşif',
    shortLabel: '2. Seviye',
    description: 'İki değişkenli dikkat soruları',
  },
  captain: {
    label: 'Kaptan',
    shortLabel: '3. Seviye',
    description: 'Gerçek BİLSEM 2. sınıf seviyesi',
  },
};

export const DIFFICULTY_ORDER: readonly DifficultyLevel[] = [
  'rookie',
  'explorer',
  'captain',
];

export function isDifficultyUnlocked(
  progress: CategoryProgress,
  difficulty: DifficultyLevel
): boolean {
  if (difficulty === 'rookie') return true;
  if (difficulty === 'explorer') return progress.rookieStars >= 2;
  return progress.explorerStars >= 2;
}

export function getStarsForDifficulty(
  progress: CategoryProgress,
  difficulty: DifficultyLevel
): number {
  if (difficulty === 'rookie') return progress.rookieStars;
  if (difficulty === 'explorer') return progress.explorerStars;
  return progress.captainStars;
}

export function getCategoryTotalStars(progress: CategoryProgress): number {
  return progress.rookieStars + progress.explorerStars + progress.captainStars;
}

export function getGalaxyTotalStars(
  allProgress: Record<QuestionCategory, CategoryProgress>
): number {
  return ALL_CATEGORIES.reduce(
    (sum, cat) => sum + getCategoryTotalStars(allProgress[cat]),
    0
  );
}

export function calculateMissionStars(correctCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  const ratio = correctCount / totalCount;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.6) return 2;
  if (ratio >= 0.2) return 1;
  return 0;
}
