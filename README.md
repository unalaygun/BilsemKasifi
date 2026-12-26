# 🚀 BİLSEM Kaşifi — 2. Sınıf Uzay Zeka Macerası

İlkokul 2. sınıf (7–8 yaş) öğrencileri için MEB BİLSEM 1. Aşama (Tablet Ön Değerlendirme) mantığına uygun olarak geliştirilmiş; **oyunlaştırılmış hazırlık dünyası**, **gerçekçi sınav simülatörü** ve **sesli/görsel çözüm anlatımı** sunan açık eğitim platformu.

---

## ✨ Öne Çıkan Özellikler

- **Ezberlenemez Dinamik (Prosedürel) SVG Soru Motoru:**  
  10 farklı kategoride (*Matris 2×3 & 3×3, Örüntü, 3B Küp Sayma, Küp Açınımı, Gölge Bulma, Ayna Yansıması, Parça-Bütün, Kısa Süreli Hafıza, Şifreleme, Benzeşim*) her biri 3 zorluk seviyesinde (*Çaylak, Kaşif, Kaptan*) sınırsız ve benzersiz vektör sorular üretilir.
- **"Çözümleri Oku & Sesli Dinle" (Kaptan Piko):**  
  Her sorunun çözüm kuralı adım adım Türkçe metin, görsel çözüm SVG'si (ör. küp sütun sayıları, matris okları) ve `tr-TR` Web Speech API sesli anlatımı ile sunulur.
- **Gerçekçi Tablet Sınav Simülatörü:**  
  Başta 2 soruluk sesli *"Örnekleri İzleyelim / Alıştırma"* turu, soru bazlı 45 sn süre sayacı, *"Yanlış doğruyu götürmez"* kuralı ve sınav sonunda 10 alanlı **Bilişsel Gelişim Karnesi**.
- **Oyunlaştırma (Uzay Kaşifleri):**  
  10 gezegenli **Galaksi Haritası**, **Günlük 3 Uzay Görevi & Seri**, **Meteor / Yıldız / Galaksi Sandığı** açma, **Astronot Atölyesi**, **12+ Başarı Rozeti** ve **Haftalık Uzay Ligi**.
- **Tablet, Telefon & Akıllı Tahta Uyumlu (PWA):**  
  Dokunmatik öncelikli arayüz, çoklu yerel profil (`LocalStorage`) ve çevrimdışı çalışma desteği.

---

## 🛠️ Kurulum ve Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Birim ve bileşen testlerini çalıştır
npm test

# Tip kontrolü ve üretim derlemesi
npm run build
```

## ☁️ Cloudflare Pages ile Yayınlama

Proje tamamen statik çıktı (`dist/`) üreten sunucusuz bir React + Vite + PWA uygulamasıdır:
1. Cloudflare Dashboard'dan **Workers & Pages → Create → Pages → Connect to Git** ile `BilsemKasifi` reposunu bağlayın.
2. Build komutu `npm run build`, çıkış klasörü `dist` olarak ayarlayın.
3. `public/_redirects` ile SPA yönlendirmesi sağlanır ve ücretsiz HTTPS + sınırsız bant genişliği ile yayınlanır.
