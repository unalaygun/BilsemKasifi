import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { GamePlayPage } from './GamePlayPage';

describe('GamePlayPage Oyun İçi Görev Akışı', () => {
  it('3 soruluk bir görevi tamamlar, kombo ve sonuç özetini gösterir', () => {
    const onComplete = vi.fn();
    const onExit = vi.fn();

    render(
      <GamePlayPage
        category="matrix"
        difficulty="rookie"
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        questionCount={3}
        onComplete={onComplete}
        onExit={onExit}
      />
    );

    for (let i = 0; i < 3; i += 1) {
      expect(screen.getByText(`${i + 1}/3`)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /A şıkkı/i }));
      const nextBtn = screen.getByRole('button', {
        name: i === 2 ? /Görevi Bitir/i : /Sonraki Gezegen/i,
      });
      fireEvent.click(nextBtn);
    }

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: /Tebrikler, Harika Uçuştu!/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Yeni Sorularla Tekrar Oyna/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Çözümleri İncele & Dinle/i }));
    expect(screen.getByRole('heading', { name: /Çözüm İncelemesi/i })).toBeInTheDocument();
  });

  it('soru cevaplandıktan sonra Üsse Dön için 2 adımlı onay ister', () => {
    const onExit = vi.fn();
    render(
      <GamePlayPage
        category="pattern"
        difficulty="rookie"
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        questionCount={3}
        onComplete={vi.fn()}
        onExit={onExit}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /A şıkkı/i }));
    fireEvent.click(screen.getByRole('button', { name: /Üsse Dön/i }));
    expect(onExit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Evet, Dön/i }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
