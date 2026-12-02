import { describe, it, expect } from 'vitest';
import { createStorageService, STORAGE_KEY, type StorageAdapter } from './storageService';

function createMockAdapter(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('storageService Çoklu Yerel Profil Yönetimi', () => {
  it('yeni profil oluşturur, aktif seçer ve listeler', () => {
    const svc = createStorageService(createMockAdapter());
    expect(svc.listProfiles()).toHaveLength(0);
    expect(svc.getActiveProfile()).toBeNull();

    const p1 = svc.createProfile({ name: '  Elif  ', avatarBaseId: 'astronaut-gold' });
    expect(p1.name).toBe('Elif');
    expect(p1.avatar.baseId).toBe('astronaut-gold');
    expect(svc.getActiveProfile()?.id).toBe(p1.id);

    const p2 = svc.createProfile({ name: 'Kerem' });
    expect(svc.listProfiles()).toHaveLength(2);
    expect(svc.getActiveProfile()?.id).toBe(p2.id);
  });

  it('boş kaşif adında hata fırlatır', () => {
    const svc = createStorageService(createMockAdapter());
    expect(() => svc.createProfile({ name: '   ' })).toThrow(/boş olamaz/i);
  });

  it('profil seçer, günceller ve silerken aktif profili güvenli düşürür', () => {
    const svc = createStorageService(createMockAdapter());
    const p1 = svc.createProfile({ name: 'Deniz' });
    const p2 = svc.createProfile({ name: 'Ada' });

    svc.selectProfile(p1.id);
    expect(svc.getActiveProfile()?.id).toBe(p1.id);

    const updated = svc.updateProfile(p1.id, (prev) => ({
      ...prev,
      stars: prev.stars + 45,
      coins: prev.coins + 10,
    }));
    expect(updated?.stars).toBe(45);
    expect(updated?.coins).toBe(10);

    const afterDelete = svc.deleteProfile(p1.id);
    expect(afterDelete.profiles).toHaveLength(1);
    expect(afterDelete.activeProfileId).toBe(p2.id);
  });

  it('bozuk JSON verisinde çökmeden varsayılan duruma döner', () => {
    const adapter = createMockAdapter();
    adapter.setItem(STORAGE_KEY, '{bozuk-json');
    const svc = createStorageService(adapter);

    const snap = svc.loadSnapshot();
    expect(snap.profiles).toEqual([]);
    expect(snap.activeProfileId).toBeNull();
    expect(snap.preferences).toEqual({ sfxEnabled: true, narrationEnabled: true });
  });

  it('ses tercihlerini kalıcı olarak saklar', () => {
    const svc = createStorageService(createMockAdapter());
    svc.savePreferences({ sfxEnabled: false, narrationEnabled: true });
    expect(svc.getPreferences()).toEqual({ sfxEnabled: false, narrationEnabled: true });
  });
});
