import { ALL_CATEGORIES, type ExplorerProfile } from '../types/profile';
import { getCategoryTotalStars } from './progression';

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  check: (profile: ExplorerProfile) => boolean;
}

export const BADGE_CATALOG: readonly BadgeDefinition[] = [
  {
    id: 'first_flight',
    title: 'İlk Fırlatma',
    description: 'İlk sorunu çözerek uzaya adım attın.',
    icon: '🚀',
    check: (p) => ALL_CATEGORIES.some((c) => p.progress[c].totalAnswered >= 1),
  },
  {
    id: 'star_100',
    title: 'Yıldız Toplayıcı',
    description: '100 Yıldız Tozu biriktirdin.',
    icon: '⭐',
    check: (p) => p.stars >= 100,
  },
  {
    id: 'star_500',
    title: 'Süpernova Kaşifi',
    description: '500 Yıldız Tozu sınırını aştın.',
    icon: '🌟',
    check: (p) => p.stars >= 500,
  },
  {
    id: 'streak_3',
    title: '3 Günlük Seri',
    description: 'Üst üste 3 gün uzay görevi yaptın.',
    icon: '🔥',
    check: (p) => p.streakDays >= 3,
  },
  {
    id: 'streak_7',
    title: 'Haftalık Kaptan',
    description: 'Üst üste 7 gün hiç ara vermedin.',
    icon: '🛸',
    check: (p) => p.streakDays >= 7,
  },
  {
    id: 'matrix_master',
    title: 'Matris Ustası',
    description: 'Matris Marsında en az 3 yıldız topladın.',
    icon: '🧩',
    check: (p) => getCategoryTotalStars(p.progress.matrix) >= 3,
  },
  {
    id: 'cube_detective',
    title: 'Küp Dedektifi',
    description: 'Küp Satürnünde en az 3 yıldız topladın.',
    icon: '🧊',
    check: (p) => getCategoryTotalStars(p.progress.cubeCount) >= 3,
  },
  {
    id: 'memory_flash',
    title: 'Hafıza Şimşeği',
    description: 'Hafıza Şimşeğinde en az 3 yıldız topladın.',
    icon: '⚡',
    check: (p) => getCategoryTotalStars(p.progress.memory) >= 3,
  },
  {
    id: 'cipher_breaker',
    title: 'Şifre Kırıcı',
    description: 'Şifre Üssünde en az 3 yıldız topladın.',
    icon: '🔐',
    check: (p) => getCategoryTotalStars(p.progress.cipher) >= 3,
  },
  {
    id: 'mirror_eye',
    title: 'Keskin Göz',
    description: 'Ayna veya Gölge gezegeninde 3+ yıldız kazandın.',
    icon: '🔍',
    check: (p) =>
      getCategoryTotalStars(p.progress.mirror) >= 3 ||
      getCategoryTotalStars(p.progress.shadow) >= 3,
  },
  {
    id: 'collector_5',
    title: 'Atölye Koleksiyoncusu',
    description: 'En az 5 uzay ekipmanı açtın.',
    icon: '🎒',
    check: (p) => p.unlockedItems.length >= 5,
  },
  {
    id: 'exam_hero',
    title: 'Sınav Kahramanı',
    description: 'İlk BİLSEM deneme sınavını tamamladın.',
    icon: '🏆',
    check: (p) => p.examHistory.length >= 1,
  },
  {
    id: 'grad_grade_1',
    title: '1. Sınıf Mezunu',
    description: '1. sınıf uzay macerasını tamamlayıp 2. sınıfa geçtin.',
    icon: '🎓',
    check: () => false,
  },
  {
    id: 'grad_grade_2',
    title: '2. Sınıf Mezunu',
    description: '2. sınıf uzay macerasını tamamlayıp 3. sınıfa geçtin.',
    icon: '🎓',
    check: () => false,
  },
];

export function evaluateNewBadges(profile: ExplorerProfile): string[] {
  const earned = new Set(profile.badges);
  const newlyUnlocked: string[] = [];

  for (const badge of BADGE_CATALOG) {
    if (!earned.has(badge.id) && badge.check(profile)) {
      newlyUnlocked.push(badge.id);
    }
  }
  return newlyUnlocked;
}
