import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from './App';
import { storageService } from './services/storage/storageService';

describe('BİLSEM Kaşifi Uygulama Akışı', () => {
  beforeEach(() => {
    storageService.resetAll();
  });

  it('ilk açılışta profil oluşturma ekranını gösterir, kaşif oluşturulunca Galaksi Haritasına geçer', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Uzay Kaşifini Seç/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Kaşifin Adı/i), { target: { value: 'Ali' } });
    fireEvent.click(screen.getByRole('button', { name: /Uzaya Katıl/i }));

    expect(screen.getByRole('heading', { name: /Galaksi Haritası/i })).toBeInTheDocument();
    expect(screen.getByText('Ali')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Matris Marsı' })).toBeInTheDocument();
  });

  it('gezegen seçimi ile aktif soru oyununu açar ve Kaşif Değiştir akışını çalıştırır', () => {
    storageService.createProfile({ name: 'Defne' });
    render(<App />);

    expect(screen.getByText('Defne')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Matris Marsı Çaylak seviyesi' }));
    expect(screen.getByLabelText(/Aktif Soru Kartı/i)).toBeInTheDocument();
    expect(screen.getByText('1/5')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Üsse Dön/i }));
    expect(screen.getByRole('heading', { name: /Galaksi Haritası/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Kaşif Değiştir/i }));
    expect(screen.getByRole('heading', { name: /Uzay Kaşifini Seç/i })).toBeInTheDocument();
  });
});
