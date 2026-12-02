import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Stage2StorySequencePage } from './Stage2StorySequencePage';
import { Stage2VerbalPage } from './Stage2VerbalPage';
import { Stage2HubPage } from './Stage2HubPage';

describe('2. Aşama Olay Sıralama, Sözel Muhakeme ve Uzman Galaksisi', () => {
  it('Stage2HubPage tüm 2. aşama modüllerini listeler ve açar', () => {
    render(
      <Stage2HubPage
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onReward={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(
      screen.getByRole('heading', { name: /2\. Aşama: Uzman Galaksisi/i })
    ).toBeInTheDocument();
    expect(screen.getByText('İleri & Geri Sayı Dizisi')).toBeInTheDocument();
    expect(screen.getByText('Küplerle Desen Kurma')).toBeInTheDocument();
    expect(screen.getByText('Olay Sıralama')).toBeInTheDocument();
    expect(screen.getByText('Sözel Muhakeme & Benzerlik')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Sözel Muhakeme & Benzerlik'));
    expect(screen.getByText(/2\. Aşama • Sözel Muhakeme/i)).toBeInTheDocument();
  });

  it('Stage2StorySequencePage 4 adımı sıralar ve kontrol eder', () => {
    render(
      <Stage2StorySequencePage
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(
      screen.getByRole('heading', { name: /Olayları 1’den 4’e Doğru Sıraya Diz/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sıralamayı Kontrol Et/i })).toBeDisabled();
  });

  it('Stage2VerbalPage sözel soruyu cevaplar ve açıklama gösterir', () => {
    const onComplete = vi.fn();
    render(
      <Stage2VerbalPage
        audioSettings={{ sfxEnabled: false, narrationEnabled: false }}
        onComplete={onComplete}
        onExit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText('İkisi de yenilebilen sağlıklı meyvelerdir.'));
    expect(onComplete).toHaveBeenCalledWith(12, 4);
    expect(screen.getByRole('button', { name: /Sonraki Soru/i })).toBeInTheDocument();
  });
});
