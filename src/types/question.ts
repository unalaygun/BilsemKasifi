import { type DifficultyLevel, type QuestionCategory } from './profile';

export interface QuestionOption {
  id: string;
  svg: string;
  isCorrect: boolean;
  label?: string;
}

export interface MemoryRevealSpec {
  revealedSvg: string;
  hiddenSvg: string;
  revealDurationMs: number;
}

export interface Question {
  id: string;
  signature: string;
  category: QuestionCategory;
  difficulty: DifficultyLevel;
  badgeLabel: string;
  title: string;
  prompt: string;
  questionSvg: string;
  solutionSvg?: string;
  options: QuestionOption[];
  correctIndex: number;
  hint: string;
  explanation: string;
  memorySpec?: MemoryRevealSpec;
}

export interface CategoryMeta {
  category: QuestionCategory;
  title: string;
  planetName: string;
  shortDesc: string;
  accent: string;
}

export const CATEGORY_META: Record<QuestionCategory, CategoryMeta> = {
  matrix: {
    category: 'matrix',
    title: 'Matris Tamamlama',
    planetName: 'Matris Marsı',
    shortDesc: 'Satır ve sütun kurallarını çözerek eksik şekli bul.',
    accent: '#3B82F6',
  },
  pattern: {
    category: 'pattern',
    title: 'Örüntü & Seri',
    planetName: 'Örüntü Yörüngesi',
    shortDesc: 'Dönüş, renk ve sayı dizilerindeki gizli kuralı yakala.',
    accent: '#F59E0B',
  },
  cubeCount: {
    category: 'cubeCount',
    title: '3B Küp Sayma',
    planetName: 'Küp Satürnü',
    shortDesc: 'Arkadaki gizli küpleri de zihninde say.',
    accent: '#00B8D9',
  },
  cubeNet: {
    category: 'cubeNet',
    title: 'Küp Açınımı',
    planetName: 'Kutu Kuyruklu Yıldızı',
    shortDesc: 'Açık kutunun katlandığında nasıl görüneceğini keşfet.',
    accent: '#8B5CF6',
  },
  shadow: {
    category: 'shadow',
    title: 'Gölge Bulma',
    planetName: 'Gölge Galaksisi',
    shortDesc: 'Dikkatle incele ve doğru silueti seç.',
    accent: '#10B981',
  },
  mirror: {
    category: 'mirror',
    title: 'Ayna Yansıması',
    planetName: 'Ayna Nebulası',
    shortDesc: 'Şeklin aynadaki ters yansımasını zihninde çevir.',
    accent: '#EC4899',
  },
  piece: {
    category: 'piece',
    title: 'Parça-Bütün',
    planetName: 'Panel İstasyonu',
    shortDesc: 'Büyük desenin eksik parçasını çizgilere göre bul.',
    accent: '#6366F1',
  },
  memory: {
    category: 'memory',
    title: 'Kısa Süreli Hafıza',
    planetName: 'Hafıza Şimşeği',
    shortDesc: 'Kısa süre görünen uzay sembollerini aklında tut.',
    accent: '#FFB800',
  },
  cipher: {
    category: 'cipher',
    title: 'Şifreleme',
    planetName: 'Şifre Üssü',
    shortDesc: 'Harf ve sembollerin rakam karşılıklarını çöz.',
    accent: '#14B8A6',
  },
  analogy: {
    category: 'analogy',
    title: 'Benzeşim (Analogi)',
    planetName: 'Bağlantı Gezegeni',
    shortDesc: 'İki görsel veya kavram arasındaki ilişkiyi uygula.',
    accent: '#F43F5E',
  },
  paperFold: {
    category: 'paperFold',
    title: 'Kağıt Katlama & Kesme',
    planetName: 'Katlama İstasyonu',
    shortDesc: 'Katlanıp delinen kağıdın açılınca nasıl görüneceğini bul.',
    accent: '#06B6D4',
  },
};
