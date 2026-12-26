import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProfileSelectPage } from './ProfileSelectPage';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

function makeProfile(id: string, name: string): ExplorerProfile {
  return {
    id,
    name,
    gradeLevel: 2,
    createdAt: '2026-12-02T00:00:00.000Z',
    updatedAt: '2026-12-02T00:00:00.000Z',
    avatar: {
      baseId: 'astronaut-cyan',
      helmetId: 'helmet-classic',
      suitId: 'suit-classic',
      vehicleId: 'rocket-starter',
      companionId: null,
    },
    stars: 80,
    coins: 20,
    streakDays: 2,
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

describe('ProfileSelectPage Çoklu Profil Ekranı', () => {
  it('boş isimle oluşturma denendiğinde uyarı gösterir, geçerli isimde oluşturur', () => {
    const onCreate = vi.fn();
    render(
      <ProfileSelectPage
        profiles={[]}
        activeProfileId={null}
        onSelectProfile={vi.fn()}
        onCreateProfile={onCreate}
        onDeleteProfile={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Uzaya Katıl/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Kaşifin Adı/i), { target: { value: 'Zeynep' } });
    fireEvent.click(screen.getByRole('button', { name: '3. Sınıf' }));
    fireEvent.click(screen.getByRole('button', { name: /Yıldız Sarısı/i }));
    fireEvent.click(screen.getByRole('button', { name: /Uzaya Katıl/i }));
    expect(onCreate).toHaveBeenCalledWith('Zeynep', 'astronaut-gold', 3);
  });

  it('mevcut profili seçer ve 2 adımlı silme onayı kullanır', () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    const p1 = makeProfile('p1', 'Mert');

    render(
      <ProfileSelectPage
        profiles={[p1]}
        activeProfileId="p1"
        onSelectProfile={onSelect}
        onCreateProfile={vi.fn()}
        onDeleteProfile={onDelete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bu Kaşifle Devam Et/i }));
    expect(onSelect).toHaveBeenCalledWith('p1');

    fireEvent.click(screen.getByRole('button', { name: /Mert profilini sil/i }));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Evet, Sil/i }));
    expect(onDelete).toHaveBeenCalledWith('p1');
  });
});
