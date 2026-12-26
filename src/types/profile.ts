export type QuestionCategory =
  | 'matrix'
  | 'pattern'
  | 'cubeCount'
  | 'cubeNet'
  | 'shadow'
  | 'mirror'
  | 'piece'
  | 'memory'
  | 'cipher'
  | 'analogy'
  | 'paperFold';

export const ALL_CATEGORIES: QuestionCategory[] = [
  'matrix',
  'pattern',
  'cubeCount',
  'cubeNet',
  'shadow',
  'mirror',
  'piece',
  'memory',
  'cipher',
  'analogy',
  'paperFold',
];

export type DifficultyLevel = 'rookie' | 'explorer' | 'captain';
export type GradeLevel = 1 | 2 | 3;

export type AvatarBaseId =
  | 'astronaut-cyan'
  | 'astronaut-gold'
  | 'astronaut-violet'
  | 'astronaut-emerald';

export type ChestTier = 'meteor' | 'star' | 'galaxy';

export interface AvatarConfig {
  baseId: AvatarBaseId;
  helmetId: string;
  suitId: string;
  vehicleId: string;
  companionId: string | null;
}

export interface CategoryProgress {
  rookieStars: number;
  explorerStars: number;
  captainStars: number;
  totalAnswered: number;
  totalCorrect: number;
}

export interface ExamRecord {
  id: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  durationSeconds: number;
  categoryScores: Record<QuestionCategory, { correct: number; total: number }>;
}

export interface ExplorerProfile {
  id: string;
  name: string;
  gradeLevel: GradeLevel;
  createdAt: string;
  updatedAt: string;
  avatar: AvatarConfig;
  stars: number;
  coins: number;
  streakDays: number;
  lastActiveDate: string | null;
  unlockedItems: string[];
  badges: string[];
  pendingChests: ChestTier[];
  progress: Record<QuestionCategory, CategoryProgress>;
  examHistory: ExamRecord[];
  dailyTasksDate: string | null;
  dailyTasksCompleted: number;
}

export interface AppPreferences {
  sfxEnabled: boolean;
  narrationEnabled: boolean;
}

export interface StorageSnapshot {
  version: number;
  activeProfileId: string | null;
  profiles: ExplorerProfile[];
  preferences: AppPreferences;
}
