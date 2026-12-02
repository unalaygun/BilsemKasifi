import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Stage2DigitSpanPage } from './Stage2DigitSpanPage';

describe('Stage2DigitSpanPage 2. Aşama Sayı Dizisi', () => {
  it('ileri ve tersten sayı tekrar modlarını çalıştırır', () => {
    render(
      <Stage2DigitSpanPage
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(
      screen.getByRole('heading', { name: /Motor Şifresini Aynen Gir/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tersten Tekrar/i }));
    expect(
      screen.getByRole('heading', { name: /Motor Şifresini TERSTEN Gir/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Hazırım, Gizle/i }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: /Kontrol Et/i }));

    expect(screen.getByRole('button', { name: /Tekrar Dene|Daha Uzun Diziye Geç/i })).toBeInTheDocument();
  });
});
