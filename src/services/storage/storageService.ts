import {
  ALL_CATEGORIES,
  type AppPreferences,
  type AvatarBaseId,
  type CategoryProgress,
  type ExplorerProfile,
  type GradeLevel,
  type QuestionCategory,
  type StorageSnapshot,
} from '../../types/profile';

export const STORAGE_KEY = 'bilsem_kasifi_state_v1';
export const STORAGE_VERSION = 1;

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function createMemoryFallbackAdapter(): StorageAdapter {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function getDefaultAdapter(): StorageAdapter {
  if (typeof window !== 'undefined') {
    try {
      const testKey = '__bilsem_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    } catch {
      return createMemoryFallbackAdapter();
    }
  }
  return createMemoryFallbackAdapter();
}

export function createEmptyProgress(): Record<QuestionCategory, CategoryProgress> {
  const progress = {} as Record<QuestionCategory, CategoryProgress>;
  for (const cat of ALL_CATEGORIES) {
    progress[cat] = {
      rookieStars: 0,
      explorerStars: 0,
      captainStars: 0,
      totalAnswered: 0,
      totalCorrect: 0,
    };
  }
  return progress;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  sfxEnabled: true,
  narrationEnabled: true,
};

function createDefaultSnapshot(): StorageSnapshot {
  return {
    version: STORAGE_VERSION,
    activeProfileId: null,
    profiles: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeProfile(raw: Partial<ExplorerProfile>): ExplorerProfile {
  const now = new Date().toISOString();
  const baseProgress = createEmptyProgress();
  if (raw.progress) {
    for (const cat of ALL_CATEGORIES) {
      if (raw.progress[cat]) {
        baseProgress[cat] = { ...baseProgress[cat], ...raw.progress[cat] };
      }
    }
  }

  return {
    id: raw.id || generateId(),
    name: (raw.name || 'Kaşif').trim().slice(0, 24) || 'Kaşif',
    gradeLevel: raw.gradeLevel === 1 || raw.gradeLevel === 2 || raw.gradeLevel === 3 ? raw.gradeLevel : 2,
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
    avatar: {
      baseId: raw.avatar?.baseId || 'astronaut-cyan',
      helmetId: raw.avatar?.helmetId || 'helmet-classic',
      suitId: raw.avatar?.suitId || 'suit-classic',
      vehicleId: raw.avatar?.vehicleId || 'rocket-starter',
      companionId: raw.avatar?.companionId ?? null,
    },
    stars: typeof raw.stars === 'number' ? raw.stars : 0,
    coins: typeof raw.coins === 'number' ? raw.coins : 0,
    streakDays: typeof raw.streakDays === 'number' ? raw.streakDays : 0,
    lastActiveDate: raw.lastActiveDate ?? null,
    unlockedItems: Array.isArray(raw.unlockedItems)
      ? raw.unlockedItems
      : ['helmet-classic', 'suit-classic', 'rocket-starter'],
    badges: Array.isArray(raw.badges) ? raw.badges : [],
    pendingChests: Array.isArray(raw.pendingChests) ? raw.pendingChests : [],
    progress: baseProgress,
    examHistory: Array.isArray(raw.examHistory) ? raw.examHistory : [],
    dailyTasksDate: raw.dailyTasksDate ?? null,
    dailyTasksCompleted: typeof raw.dailyTasksCompleted === 'number' ? raw.dailyTasksCompleted : 0,
  };
}

export interface CreateProfileInput {
  name: string;
  avatarBaseId?: AvatarBaseId;
  gradeLevel?: GradeLevel;
}

export function createStorageService(adapter: StorageAdapter = getDefaultAdapter()) {
  const loadSnapshot = (): StorageSnapshot => {
    try {
      const raw = adapter.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSnapshot();
      const parsed = JSON.parse(raw) as Partial<StorageSnapshot>;
      if (!parsed || typeof parsed !== 'object') return createDefaultSnapshot();

      const profiles = Array.isArray(parsed.profiles)
        ? parsed.profiles.map((p) => normalizeProfile(p))
        : [];
      const activeExists = profiles.some((p) => p.id === parsed.activeProfileId);

      return {
        version: STORAGE_VERSION,
        activeProfileId: activeExists
          ? (parsed.activeProfileId ?? null)
          : (profiles[0]?.id ?? null),
        profiles,
        preferences: {
          sfxEnabled:
            typeof parsed.preferences?.sfxEnabled === 'boolean'
              ? parsed.preferences.sfxEnabled
              : DEFAULT_PREFERENCES.sfxEnabled,
          narrationEnabled:
            typeof parsed.preferences?.narrationEnabled === 'boolean'
              ? parsed.preferences.narrationEnabled
              : DEFAULT_PREFERENCES.narrationEnabled,
        },
      };
    } catch {
      return createDefaultSnapshot();
    }
  };

  const saveSnapshot = (snapshot: StorageSnapshot): void => {
    adapter.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  };

  const listProfiles = (): ExplorerProfile[] => loadSnapshot().profiles;

  const getActiveProfile = (): ExplorerProfile | null => {
    const snap = loadSnapshot();
    if (!snap.activeProfileId) return null;
    return snap.profiles.find((p) => p.id === snap.activeProfileId) ?? null;
  };

  const createProfile = (input: CreateProfileInput): ExplorerProfile => {
    const cleanName = input.name.trim().slice(0, 24);
    if (!cleanName) {
      throw new Error('Kaşif adı boş olamaz.');
    }

    const snap = loadSnapshot();
    const profile = normalizeProfile({
      id: generateId(),
      name: cleanName,
      gradeLevel: input.gradeLevel ?? 2,
      avatar: {
        baseId: input.avatarBaseId ?? 'astronaut-cyan',
        helmetId: 'helmet-classic',
        suitId: 'suit-classic',
        vehicleId: 'rocket-starter',
        companionId: null,
      },
    });

    const next: StorageSnapshot = {
      ...snap,
      activeProfileId: profile.id,
      profiles: [...snap.profiles, profile],
    };
    saveSnapshot(next);
    return profile;
  };

  const selectProfile = (profileId: string): ExplorerProfile | null => {
    const snap = loadSnapshot();
    const found = snap.profiles.find((p) => p.id === profileId) ?? null;
    if (!found) return null;

    saveSnapshot({ ...snap, activeProfileId: found.id });
    return found;
  };

  const updateProfile = (
    profileId: string,
    updater: (profile: ExplorerProfile) => ExplorerProfile
  ): ExplorerProfile | null => {
    const snap = loadSnapshot();
    const idx = snap.profiles.findIndex((p) => p.id === profileId);
    if (idx === -1) return null;

    const updated = normalizeProfile({
      ...updater(snap.profiles[idx]),
      id: profileId,
      updatedAt: new Date().toISOString(),
    });
    const profiles = [...snap.profiles];
    profiles[idx] = updated;
    saveSnapshot({ ...snap, profiles });
    return updated;
  };

  const deleteProfile = (profileId: string): StorageSnapshot => {
    const snap = loadSnapshot();
    const remaining = snap.profiles.filter((p) => p.id !== profileId);
    const nextActive =
      snap.activeProfileId === profileId
        ? (remaining[0]?.id ?? null)
        : snap.activeProfileId;

    const next: StorageSnapshot = {
      ...snap,
      activeProfileId: nextActive,
      profiles: remaining,
    };
    saveSnapshot(next);
    return next;
  };

  const getPreferences = (): AppPreferences => loadSnapshot().preferences;

  const savePreferences = (preferences: AppPreferences): void => {
    const snap = loadSnapshot();
    saveSnapshot({ ...snap, preferences });
  };

  const resetAll = (): void => {
    adapter.removeItem(STORAGE_KEY);
  };

  return {
    loadSnapshot,
    listProfiles,
    getActiveProfile,
    createProfile,
    selectProfile,
    updateProfile,
    deleteProfile,
    getPreferences,
    savePreferences,
    resetAll,
  };
}

export const storageService = createStorageService();
