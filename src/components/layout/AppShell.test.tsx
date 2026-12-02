import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AppShell } from './AppShell';

describe('AppShell Responsive & Dokunmatik Kabuk', () => {
  it('tüm navigasyon hedeflerini render eder ve aktif sekmeyi işaretler', () => {
    const onTabChange = vi.fn();
    render(
      <AppShell
        activeTab="galaxy"
        onTabChange={onTabChange}
        audioSettings={{ sfxEnabled: true, narrationEnabled: true }}
        onToggleSfx={vi.fn()}
        onToggleNarration={vi.fn()}
      >
        <div>İçerik</div>
      </AppShell>
    );

    const examButtons = screen.getAllByRole('button', { name: /Sınav/i });
    expect(examButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(examButtons[0]);
    expect(onTabChange).toHaveBeenCalledWith('exam');

    const activeGalaxyBtn = screen.getByRole('button', { name: 'Galaksi Haritası' });
    expect(activeGalaxyBtn).toHaveAttribute('aria-current', 'page');
  });

  it('sesli anlatım ve efekt ses kontrollerini bağımsız tetikler', () => {
    const onToggleSfx = vi.fn();
    const onToggleNarration = vi.fn();
    render(
      <AppShell
        activeTab="galaxy"
        onTabChange={vi.fn()}
        audioSettings={{ sfxEnabled: false, narrationEnabled: true }}
        onToggleSfx={onToggleSfx}
        onToggleNarration={onToggleNarration}
      >
        <div>İçerik</div>
      </AppShell>
    );

    const sfxBtn = screen.getByRole('button', { name: /Efekt Seslerini Aç/i });
    const narrationBtn = screen.getByRole('button', { name: /Sesli Anlatımı Kapat/i });
    expect(sfxBtn).toHaveAttribute('aria-pressed', 'false');
    expect(narrationBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(sfxBtn);
    fireEvent.click(narrationBtn);
    expect(onToggleSfx).toHaveBeenCalledTimes(1);
    expect(onToggleNarration).toHaveBeenCalledTimes(1);
  });
});
