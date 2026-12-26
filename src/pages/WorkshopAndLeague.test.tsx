import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { WorkshopPage } from './WorkshopPage';
import { LeagueBadgesPage } from './LeagueBadgesPage';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

function makeProfile(): ExplorerProfile {
  return {
    id: 'p1',
    name: 'Mert',
    gradeLevel: 2,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    avatar: {
      baseId: 'astronaut-gold',
      helmetId: 'helmet-classic',
      suitId: 'suit-classic',
      vehicleId: 'rocket-starter',
      companionId: null,
    },
    stars: 210,
    coins: 40,
    streakDays: 3,
    lastActiveDate: '2026-12-02',
    unlockedItems: ['helmet-classic', 'suit-classic', 'rocket-starter'],
    badges: ['first_flight', 'star_100'],
    pendingChests: ['meteor'],
    progress: createEmptyProgress(),
    examHistory: [],
    dailyTasksDate: '2026-12-02',
    dailyTasksCompleted: 1,
  };
}

describe('WorkshopPage ve LeagueBadgesPage', () => {
  it('WorkshopPage bekleyen sandığı açar ve ekipman satın almayı tetikler', () => {
    const onOpenChest = vi.fn();
    const onBuyItem = vi.fn();
    render(
      <WorkshopPage
        profile={makeProfile()}
        onOpenChest={onOpenChest}
        onEquipItem={vi.fn()}
        onBuyItem={onBuyItem}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Meteor Sandığı/i }));
    expect(onOpenChest).toHaveBeenCalledWith(0, 'meteor');

    const buyButtons = screen.getAllByRole('button', { name: /Jeton ile Aç/i });
    fireEvent.click(buyButtons[0]);
    expect(onBuyItem).toHaveBeenCalledTimes(1);
  });

  it('LeagueBadgesPage haftalık lig sıralamasını ve rozet dolabını gösterir', () => {
    render(<LeagueBadgesPage profile={makeProfile()} />);
    expect(screen.getByRole('heading', { name: /Gümüş Uydu Ligi/i })).toBeInTheDocument();
    expect(screen.getByText(/Mert \(Sen\)/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Rozet Dolabı \(2\//i })).toBeInTheDocument();
  });
});
