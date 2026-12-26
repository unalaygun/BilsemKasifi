import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DuelPage } from './DuelPage';
import { CertificateModal } from '../components/modals/CertificateModal';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

describe('DuelPage ve CertificateModal', () => {
  it('DuelPage 5 soruluk 1v1 uzay düellosunu tamamlar', () => {
    const onFinish = vi.fn();
    render(
      <DuelPage
        explorerName="Kerem"
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onFinish={onFinish}
        onExit={vi.fn()}
      />
    );

    for (let i = 0; i < 5; i += 1) {
      expect(screen.getByText(`${i + 1}/5`)).toBeInTheDocument();
      const hideBtn = screen.queryByRole('button', { name: /Hazırım, Gizle/i });
      if (hideBtn) fireEvent.click(hideBtn);
      fireEvent.click(screen.getByRole('button', { name: /A şıkkı/i }));
      fireEvent.click(
        screen.getByRole('button', {
          name: i === 4 ? /Düelloyu Bitir/i : /Sonraki Tur/i,
        })
      );
    }

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Kozmik Ada/i)).toBeInTheDocument();
  });

  it('CertificateModal kaşif adı ve yıldız bilgisiyle sertifikayı gösterir', () => {
    const profile: ExplorerProfile = {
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
      stars: 340,
      coins: 50,
      streakDays: 4,
      lastActiveDate: '2026-12-02',
      unlockedItems: ['helmet-classic'],
      badges: ['first_flight', 'star_100'],
      pendingChests: [],
      progress: createEmptyProgress(),
      examHistory: [],
      dailyTasksDate: null,
      dailyTasksCompleted: 0,
    };

    render(<CertificateModal profile={profile} onClose={vi.fn()} />);
    expect(screen.getByText('BİLSEM Kaşifi Başarı Belgesi')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Elif' })).toBeInTheDocument();
    expect(screen.getByText('340')).toBeInTheDocument();
  });
});
