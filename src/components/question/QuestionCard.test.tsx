import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QuestionCard } from './QuestionCard';
import { generateQuestion } from '../../engine';

describe('QuestionCard Dokunmatik Soru Bileşeni', () => {
  it('soruyu, 4 şıkkı ve İpucu Işığını gösterir; cevap sonrası Türkçe açıklama açar', () => {
    const q = generateQuestion('matrix', 'rookie');
    const onSelect = vi.fn();
    const onToggleHint = vi.fn();
    const onSpeakPrompt = vi.fn();

    const { rerender } = render(
      <QuestionCard
        question={q}
        selectedIndex={null}
        hasSubmitted={false}
        showHint={false}
        onToggleHint={onToggleHint}
        onSelectOption={onSelect}
        onSpeakPrompt={onSpeakPrompt}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /İpucu Işığı/i }));
    expect(onToggleHint).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Soruyu Dinle/i }));
    expect(onSpeakPrompt).toHaveBeenCalledWith(q.prompt);

    fireEvent.click(screen.getByRole('button', { name: /A şıkkı/i }));
    expect(onSelect).toHaveBeenCalledWith(0);

    rerender(
      <QuestionCard
        question={q}
        selectedIndex={q.correctIndex}
        hasSubmitted={true}
        showHint={true}
        onToggleHint={onToggleHint}
        onSelectOption={onSelect}
        onSpeakPrompt={onSpeakPrompt}
      />
    );

    expect(screen.getByText(/Harika keşif, Kaşif!/i)).toBeInTheDocument();
    expect(screen.getByText(q.explanation)).toBeInTheDocument();
  });

  it('hafıza sorusunda Hazırım, Gizle butonuna basılana kadar şıkları kilitler', () => {
    const memQ = generateQuestion('memory', 'rookie');
    const onSelect = vi.fn();

    render(
      <QuestionCard
        question={memQ}
        selectedIndex={null}
        hasSubmitted={false}
        showHint={false}
        onToggleHint={vi.fn()}
        onSelectOption={onSelect}
        onSpeakPrompt={vi.fn()}
      />
    );

    const optA = screen.getByRole('button', { name: /A şıkkı/i });
    expect(optA).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Hazırım, Gizle/i }));
    expect(optA).not.toBeDisabled();
  });
});
