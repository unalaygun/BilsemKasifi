import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { GalaxyMapPage } from './GalaxyMapPage';
import { createEmptyProgress } from '../services/storage/storageService';

describe('GalaxyMapPage 10 Gezegen Haritası', () => {
  it('tüm 10 gezegeni listeler ve yıldız kilidini uygular', () => {
    const progress = createEmptyProgress();
    progress.matrix.rookieStars = 2;
    const onStartMission = vi.fn();

    render(
      <GalaxyMapPage
        explorerName="Ece"
        progress={progress}
        onStartMission={onStartMission}
      />
    );

    expect(screen.getByText('Matris Marsı')).toBeInTheDocument();
    expect(screen.getByText('Küp Satürnü')).toBeInTheDocument();
    expect(screen.getByText('Bağlantı Gezegeni')).toBeInTheDocument();

    const matrixExplorerBtn = screen.getByRole('button', {
      name: 'Matris Marsı Kaşif seviyesi',
    });
    expect(matrixExplorerBtn).not.toBeDisabled();
    fireEvent.click(matrixExplorerBtn);
    expect(onStartMission).toHaveBeenCalledWith('matrix', 'explorer');

    const matrixCaptainBtn = screen.getByRole('button', {
      name: 'Matris Marsı Kaptan seviyesi (Kilitli)',
    });
    expect(matrixCaptainBtn).toBeDisabled();
  });
});
