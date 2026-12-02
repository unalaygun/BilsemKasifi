import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Stage2BlockDesignPage } from './Stage2BlockDesignPage';

describe('Stage2BlockDesignPage Küplerle Desen Kurma', () => {
  it('2x2 ve 3x3 küp bloklarını döndürür ve kontrol eder', () => {
    render(
      <Stage2BlockDesignPage
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Hedef Küp Deseni/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Blok 1' }));
    fireEvent.click(screen.getByRole('button', { name: /Deseni Kontrol Et/i }));
    expect(screen.getByRole('img', { name: /Kaptan Piko/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /3×3 Küpler/i }));
    expect(screen.getByRole('button', { name: 'Blok 9' })).toBeInTheDocument();
  });
});
