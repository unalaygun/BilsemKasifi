import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ExamSimulatorPage } from './ExamSimulatorPage';
import { ParentReportPage } from './ParentReportPage';
import { createEmptyProgress } from '../services/storage/storageService';
import { type ExplorerProfile } from '../types/profile';

function makeProfile(): ExplorerProfile {
  const progress = createEmptyProgress();
  progress.matrix.totalAnswered = 5;
  progress.matrix.totalCorrect = 4;

  return {
    id: 'p1',
    name: 'Zeynep',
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
    stars: 100,
    coins: 25,
    streakDays: 2,
    lastActiveDate: '2026-12-02',
    unlockedItems: ['helmet-classic'],
    badges: [],
    pendingChests: [],
    progress,
    examHistory: [],
    dailyTasksDate: '2026-12-02',
    dailyTasksCompleted: 1,
  };
}

describe('ExamSimulatorPage ve ParentReportPage', () => {
  it('ExamSimulatorPage alıştırma turunu açar ve 10 soruluk sınavı tamamlar', () => {
    const onSave = vi.fn();
    render(
      <ExamSimulatorPage
        explorerName="Zeynep"
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onSaveExamRecord={onSave}
        onPracticeCategory={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Alıştırma ve Sınava Başla/i }));
    expect(screen.getByText(/Örnekleri İzleyelim \/ Alıştırma \(1\/2\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Alıştırmayı Atla & Sınava Geç/i }));
    expect(screen.getByText(/Soru 1 \/ 11/i)).toBeInTheDocument();

    for (let i = 0; i < 11; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /A şıkkı/i }));
      fireEvent.click(
        screen.getByRole('button', {
          name: i === 10 ? /Sınavı Bitir/i : /Sonraki Soru/i,
        })
      );
    }

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: /Bilişsel Gelişim Karnesi/i })).toBeInTheDocument();
  });

  it('ParentReportPage matematik kilidini açar, raporu ve Akıllı Tahta modunu gösterir', () => {
    render(
      <ParentReportPage
        profile={makeProfile()}
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onPracticeCategory={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/7 × 4 = \?/i), { target: { value: '28' } });
    fireEvent.click(screen.getByRole('button', { name: /Paneli Aç/i }));

    expect(
      screen.getByRole('heading', { name: /Zeynep — Bilişsel Gelişim Özeti/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Akıllı Tahta Hızlı Pratik Modu/i })
    ).toBeInTheDocument();
  });
});
