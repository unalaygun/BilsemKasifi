import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { SolutionReviewPanel, type ReviewRecord } from './SolutionReviewPanel';
import { generateQuestion } from '../../engine';

describe('SolutionReviewPanel Çözüm İnceleme ve Sesli Anlatım', () => {
  const originalSpeech = window.speechSynthesis;
  const originalUtterance = window.SpeechSynthesisUtterance;

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: originalSpeech,
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: originalUtterance,
    });
    vi.restoreAllMocks();
  });

  it('Tümü ve Yanlış & Boşlarım sekmeleri arasında filtreleme yapar', () => {
    const q1 = generateQuestion('matrix', 'rookie');
    const q2 = generateQuestion('pattern', 'rookie');

    const records: ReviewRecord[] = [
      { question: q1, selectedIndex: q1.correctIndex, isCorrect: true },
      {
        question: q2,
        selectedIndex: (q2.correctIndex + 1) % 4,
        isCorrect: false,
      },
    ];

    render(
      <SolutionReviewPanel
        records={records}
        audioSettings={{ sfxEnabled: true, narrationEnabled: true }}
        onBack={vi.fn()}
      />
    );

    // Defaults to 'wrong' when there is a wrong answer
    expect(screen.getByText(q2.explanation)).toBeInTheDocument();
    expect(screen.queryByText(q1.explanation)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Tümü \(2\)/i }));
    expect(screen.getByText(q1.explanation)).toBeInTheDocument();
    expect(screen.getByText(q2.explanation)).toBeInTheDocument();
  });

  it('Sırayla Anlat Türkçe TTS anlatımını başlatır ve durdurur', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      onend: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speak: speakMock, cancel: cancelMock, getVoices: () => [] },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: MockUtterance,
    });

    const q1 = generateQuestion('cubeCount', 'rookie');
    const records: ReviewRecord[] = [
      { question: q1, selectedIndex: (q1.correctIndex + 1) % 4, isCorrect: false },
    ];

    render(
      <SolutionReviewPanel
        records={records}
        audioSettings={{ sfxEnabled: true, narrationEnabled: true }}
        onBack={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Sırayla Anlat/i }));
    expect(speakMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /Anlatımı Durdur/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Anlatımı Durdur/i }));
    expect(cancelMock).toHaveBeenCalled();
  });
});
