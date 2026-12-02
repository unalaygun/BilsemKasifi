import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SpaceBackdrop } from './SpaceBackdrop';
import { CaptainPiko } from './CaptainPiko';
import { AudioControls } from './AudioControls';

describe('Uzay Kaşifleri Görsel Tema Bileşenleri', () => {
  it('SpaceBackdrop dekoratif arka planı aria-hidden olarak render eder', () => {
    const { container } = render(<SpaceBackdrop />);
    const backdrop = container.firstElementChild;
    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
  });

  it('CaptainPiko maskotu farklı ruh hallerinde ve mesajla görünür', () => {
    const { rerender } = render(
      <CaptainPiko mood="happy" message="Harika keşif, Kaşif!" />
    );
    expect(screen.getByRole('img', { name: /Kaptan Piko/i })).toBeInTheDocument();
    expect(screen.getByText(/Harika keşif, Kaşif!/i)).toBeInTheDocument();

    rerender(<CaptainPiko mood="celebrating" message="Yıldız kazandın!" />);
    expect(screen.getByText(/Yıldız kazandın!/i)).toBeInTheDocument();
  });

  it('AudioControls iki ses kanalını bağımsız yönetir', () => {
    const onSfx = vi.fn();
    const onNar = vi.fn();
    render(
      <AudioControls
        settings={{ sfxEnabled: true, narrationEnabled: false }}
        onToggleSfx={onSfx}
        onToggleNarration={onNar}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Efekt Seslerini Kapat/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sesli Anlatımı Aç/i }));
    expect(onSfx).toHaveBeenCalledTimes(1);
    expect(onNar).toHaveBeenCalledTimes(1);
  });
});
