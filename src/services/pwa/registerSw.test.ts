import { describe, it, expect, vi } from 'vitest';
import manifestRaw from '../../../public/manifest.webmanifest?raw';
import { registerServiceWorker } from './registerSw';

describe('PWA Yapılandırması ve Service Worker', () => {
  it('geçerli manifest.webmanifest dosyasına sahiptir', () => {
    const parsed = JSON.parse(manifestRaw) as {
      name: string;
      display: string;
      lang: string;
      icons: Array<{ src: string }>;
    };

    expect(parsed.name).toContain('BİLSEM Kaşifi');
    expect(parsed.display).toBe('standalone');
    expect(parsed.lang).toBe('tr');
    expect(parsed.icons[0]?.src).toBe('/icons/icon.svg');
  });

  it('serviceWorker desteklenmediğinde hata vermeden null döner', async () => {
    const original = navigator.serviceWorker;
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: undefined,
    });

    const result = await registerServiceWorker();
    expect(result).toBeNull();

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: original,
    });
  });

  it('serviceWorker mevcutsa /sw.js kaydını yapar', async () => {
    const registerMock = vi.fn().mockResolvedValue({ scope: '/' });
    const original = navigator.serviceWorker;
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register: registerMock },
    });

    await registerServiceWorker();
    expect(registerMock).toHaveBeenCalledWith('/sw.js');

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: original,
    });
  });
});
