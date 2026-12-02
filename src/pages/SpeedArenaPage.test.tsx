import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SpeedArenaPage } from './SpeedArenaPage';

describe('SpeedArenaPage 60 Sn Hız & Dikkat Arenası', () => {
  it('9 kutulu dikkat tahtasını gösterir ve tıklamaları kabul eder', () => {
    render(
      <SpeedArenaPage
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onFinish={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Farklı Olan Şekli Hemen Yakala/i })).toBeInTheDocument();
    expect(screen.getByText(/60 sn/i)).toBeInTheDocument();

    for (let i = 1; i <= 9; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: `Kutu ${i}` }));
    }
    expect(screen.getByText(/Skor:/i)).toBeInTheDocument();
  });
});
