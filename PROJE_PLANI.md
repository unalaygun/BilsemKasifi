# 🚀 BİLSEM Kaşifi — Proje Mimarisi ve Faz Planı

> **Hedef Kitle:** İlkokul 2. Sınıf (7–8 Yaş) Öğrencileri, Veliler ve Öğretmenler  
> **Kapsam:** MEB BİLSEM 1. Aşama (Tablet Ön Değerlendirme) Simülasyonu + Oyunlaştırılmış Hazırlık Platformu  
> **Tema:** Uzay Kaşifleri  
> **Platform Uyumluluğu:** Tablet (yatay/dikey), Telefon (dikey) ve Masaüstü / Akıllı Tahta Web (PWA Destekli)

---

## 1. Projenin Genel Mantığı

**BİLSEM Kaşifi**, 2. sınıf öğrencilerinin ezber yapmadan görsel algı, mantık yürütme, 3 boyutlu uzamsal düşünme ve kısa süreli bellek becerilerini geliştirmek için tasarlanmış, üyelik gerektirmeyen açık bir eğitim platformudur.

### Temel İlkeler
1. **Ezberlenemez Dinamik (Prosedürel) SVG Motoru:**  
   Sorular ve seçenekler sabit resim dosyaları (PNG/JPG) değil, tarayıcıda kodla anlık çizilen vektörel **SVG** bileşenleridir. Her açılışta şekil, renk, dönüş açısı, küp dizilimi, gölge detayı ve şifre anahtarı yeniden üretilir.
2. **"Çözümleri Oku ve Anlat" (Kaptan Piko Öğretmeni):**  
   Motor her soruyu üretirken kuralını da bildiği için otomatik olarak **adım adım Türkçe çözüm açıklaması**, **görsel çözüm vurgusu** (örn. küplerde sütun sayıları) ve **Türkçe sesli anlatım (Web Speech API `tr-TR`)** sunar.
3. **Gerçekçi Sınav + Oyunlaştırılmış Hazırlık Dengesi:**
   * **Galaksi Haritası (Hazırlık):** 10 kategori için 3 zorluk seviyeli (*Çaylak, Kaşif, Kaptan*) gezegen oyunları ve Günlük 3 Uzay Görevi.
   * **Resmi Sınav Simülatörü:** Başta 2 soruluk sesli alıştırma turu, soru bazlı süre sayacı, *"Yanlış doğruyu götürmez"* kuralı ve sınav sonu 10 alanlı Bilişsel Gelişim Karnesi.
4. **Sağlıklı Oyunlaştırma (7–8 Yaş Psikolojisi):**  
   * **Astronot Avatar & Atölye:** Seçilebilir karakterler ve sandıklardan/jetonlarla kazanılan kask, kıyafet, uzay aracı ve yoldaş aksesuarları.
   * **Sürpriz Sandıklar:** Meteor, Yıldız ve Galaksi sandıklarıyla konfeti/ses eşliğinde ödül açma.
   * **Rozet Dolabı:** Başarıya dayalı koleksiyon rozetleri.
   * **Haftalık Uzay Ligi (Sunucusuz / Seçenek 2.A):** Öğrencinin puanına yakın sanal kaşiflerle motivasyon koruyucu lig sıralaması.
5. **Sunucusuz Başlangıç, Geleceğe Hazır Veri Katmanı:**  
   Tüm çoklu yerel profiller ve ilerleme cihaz içi `LocalStorage` üzerinden yönetilir; ancak `storage` katmanı soyutlanmış olduğu için ileride tek noktadan bulut veritabanına (Supabase/Firebase vb.) geçirilebilir.

---

## 2. Teknoloji Yığını ve Planlanan Klasör Yapısı

* **Çekirdek:** React + TypeScript + Vite
* **Stil & Responsive:** Tailwind CSS (Touch-first `>= 48px` dokunmatik hedefler)
* **Görseller:** Sıfır dış bağımlılıklı Prosedürel SVG Üreticileri
* **Ses:** Web Speech API (`tr-TR`) + Web Audio API (kapatılabilir uzay ses efektleri)
* **Kurulum & Çevrimdışı Çalışma:** PWA (`manifest.webmanifest` + Service Worker)

```text
BilsemKasifi/
├── PROJE_PLANI.md                # Mimari dokümantasyon ve canlı faz takip listesi
├── README.md                     # Proje sonunda hazırlanacak kurulum ve kullanım kılavuzu
├── public/
│   ├── manifest.webmanifest      # Tablet/Telefon ana ekrana ekleme (PWA) ayarları
│   └── icons/                    # Uzay Kaşifi uygulama ikonları (SVG/PNG)
└── src/
    ├── types/                    # Ortak TypeScript tipleri (Question, Profile, Reward, Exam...)
    ├── services/
    │   ├── storage/              # Soyutlanmış LocalStorage / çoklu profil yönetim katmanı
    │   ├── audio/                # Türkçe sesli okuma (TTS) ve Web Audio ses efektleri
    │   └── pwa/                  # Çevrimdışı destek ve kurulum yardımcıları
    ├── engine/                   # Prosedürel SVG Soru Üretim Motoru (10 Kategori × 3 Zorluk)
    │   ├── generators/           # matrix, pattern, cubeCount, cubeNet, shadow, mirror, piece, memory, cipher, analogy
    │   ├── svg/                  # Ortak vektör şekil, izometrik küp ve maskot çizim yardımcıları
    │   └── index.ts              # Tekrar önleyici soru havuzu ve deneme sınavı üretici
    ├── gamification/             # XP, jeton, sandık açma olasılıkları, rozet kuralları, sanal lig
    ├── components/
    │   ├── layout/               # Responsive kabuk, üst bar, alt/yan navigasyon, yıldızlı arka plan
    │   ├── question/             # Ortak soru kartı, süre çubuğu, şıklar, Çözüm Oku/Dinle paneli
    │   ├── avatar/               # Özelleştirilebilir SVG Astronot & yoldaş render bileşeni
    │   └── modals/               # Sandık açma animasyonu, rozet kazanımı, PIN korumalı veli kilidi
    └── pages/
        ├── ProfileSelectPage.tsx # Çoklu yerel profil seçme / yeni kaşif oluşturma
        ├── GalaxyMapPage.tsx     # 10 gezegenli oyunlaştırılmış hazırlık haritası & günlük görevler
        ├── GamePlayPage.tsx      # Gezegen mini oyun ekranı ve görev sonu çözüm inceleme
        ├── ExamSimulatorPage.tsx # Gerçek BİLSEM tablet sınavı simülatörü & bilişsel karne
        ├── WorkshopPage.tsx      # Astronot Atölyesi & Sandık Açma alanı
        ├── LeagueBadgesPage.tsx  # Haftalık Uzay Ligi sıralaması & Rozet Dolabı
        └── ParentReportPage.tsx  # Veli/Öğretmen gelişim raporu ve Akıllı Tahta Hızlı Pratik
```

---

## 3. Fazlandırılmış İlerleme Planı

> **Çalışma ve Doğrulama Kuralı:**  
> 1. Her madde tamamlandıktan sonra ilgili birim/derleme/arayüz testleri mutlaka çalıştırılır ve tüm testler geçene kadar geliştirme sürdürülür.  
> 2. Testler başarılı olduğunda `[x]` ile işaretlenir ve bir sonraki maddeye geçmek için kullanıcı onayı beklenir.

### ✅ Faz 1: Proje İskeleti, Uzay Teması & Çekirdek Altyapı
- [x] React + TypeScript + Vite + Tailwind CSS kurulumunun yapılması
- [x] PWA temel yapılandırması ve dokunmatik öncelikli (`tablet / telefon / masaüstü`) responsive düzen kabuğunun oluşturulması
- [x] *Uzay Kaşifleri* görsel temasının (yıldızlı uzay arka planı, navigasyon, ses kontrolü) tasarlanması
- [x] Soyutlanmış `storageService` ile çoklu yerel profil (oluşturma, seçme, silme) sisteminin kurulması
- [x] Başlangıç astronot avatar seçimi, Türkçe TTS (`tr-TR`) ve kapatılabilir Web Audio efekt servisinin yazılması

### ✅ Faz 2: Prosedürel SVG Soru Üretim Motoru (10 Kategori × 3 Zorluk)
- [x] Ortak soru/çözüm tip tanımları ve vektör şekil çizim kütüphanesinin (`engine/svg`) yazılması
- [x] **Matris (2×3 ve 3×3)** ve **İki Değişkenli Örüntü** üreticilerinin 3 zorlukla yazılması
- [x] **3B İzometrik Küp Sayma** (yerçekimine uygun, sütun etiketli çözüm SVG'li) ve **Küp Açınımı** üreticilerinin yazılması
- [x] **Gölge Bulma**, **Ayna Yansıması** ve **Parça-Bütün** üreticilerinin yazılması
- [x] **Kısa Süreli Hafıza**, **Şifreleme** ve **Görsel/Kavramsal Benzeşim** üreticilerinin yazılması
- [x] Tüm kategoriler için otomatik **Adım Adım Türkçe Çözüm** + sesli okuma metinlerinin doğrulanması

### ✅ Faz 3: Galaksi Haritası (Hazırlık Oyunları) & "Çözümleri Anlat" Ekranı
- [x] 10 gezegenden oluşan etkileşimli **Galaksi Haritası** ve zorluk kilit/yıldız sisteminin kurulması
- [x] Oyun içi görev akışı (kombo çarpanı, kısa süreli hafıza zamanlayıcısı, anında *"Neden Böyle?"* ipucu)
- [x] Görev bitiminde **"Çözümleri İncele & Sesli Dinle"** ekranı (*Tümü / Yanlışlarım* filtresi + *Sırayla Anlat*)
- [x] **Günlük 3 Uzay Görevi** ve günlük seri (streak) takip mekanizmasının eklenmesi

### ✅ Faz 4: Oyunlaştırma — Sandık Açma, Avatar Atölyesi, Rozetler & Uzay Ligi
- [x] **Meteor / Yıldız / Galaksi Sandığı** açma animasyonu, konfeti ve nadir eşya düşürme sistemi
- [x] **Astronot Atölyesi:** Kask, kıyafet, pelerin, uzay aracı ve yoldaş özelleştirme ekranı
- [x] **Rozet Dolabı:** 15+ başarı rozeti ve anlık rozet kazanım bildirimi
- [x] **Haftalık Uzay Ligi:** Öğrenci puanına göre dinamik ölçeklenen sanal kaşif sıralaması (Bronz/Gümüş/Altın/Süpernova)

### ✅ Faz 5: Gerçek BİLSEM Sınav Simülatörü, Veli Raporu, PWA & Final
- [x] **Resmi Sınav Simülatörü:** Başta 2 soruluk sesli *"Örnekleri İzleyelim / Alıştırma"* turu, soru bazlı süre sayacı, *"Yanlış doğruyu götürmez"* kuralı
- [x] Sınav sonu **10 Kategorili Bilişsel Gelişim Karnesi** + tek tıkla **"Yanlışlarımı Sesli Anlat"** modu
- [x] Matematik kilidi korumalı **Veli/Öğretmen Özeti** ve **Akıllı Tahta Hızlı Pratik Modu**
- [x] Çevrimdışı PWA Service Worker kurulumu, mobil/tablet/masaüstü doğrulaması ve `npm run build` kontrolü
- [x] Git için `.gitignore` ve kapsamlı `README.md` dokümantasyonunun hazırlanması

### ✅ Faz 6: İleri BİLSEM Modülleri & Pedagojik Zenginleştirme
- [x] **Zayıf Gezegen Akıllı Tekrar Modu:** Öğrencinin en düşük başarı oranına sahip alanlarından otomatik karma antrenman üretimi
- [x] **Kağıt Katlama & Kesme Soru Üreticisi:** Prosedürel SVG katlama/kesme soruları ve çözüm anlatımı
- [x] **Meteor Yağmuru (60 Sn Hız & Dikkat Arenası):** Görsel tarama hızı ve odaklanma mini oyunu
- [x] **1v1 Dostça Uzay Düellosu:** Sanal kaşife karşı 5 soruluk heyecanlı düello modu
- [x] **İsimli Başarı Sertifikası:** Kaşifin adı, avatarı ve rozetleriyle yazdırılabilir/indirilebilir belge

### ✅ Faz 7: BİLSEM 2. Aşama (Bireysel Değerlendirme) Modülleri
- [x] **İleri ve Geri Sayı Dizisi (İşleyen Bellek):** Sesli/görsel sayı dizisini aynen veya tersten girme oyunu
- [x] **Küplerle Desen Kurma (Blok Tasarımı):** 2×2 ve 3×3 hedef deseni dokunarak 90° döndürülen bloklarla inşa etme
- [x] **Olay Sıralama (Mantıksal Zaman Akışı):** Karışık sahne kartlarını mantıklı sıraya dizme ve sesli anlatım
- [x] **Sözel Muhakeme & 2. Aşama Üssü Entegrasyonu:** Kavram benzerliği/yargılama kartları ve ana haritaya bağlama

### ✅ Faz 8: Çoklu Sınıf Desteği (1., 2. ve 3. Sınıf)
- [x] `ExplorerProfile` & `storageService` içine `gradeLevel` (`1 | 2 | 3`) eklenmesi ve `ProfileSelectPage`'de sınıf seçimi
- [x] Soru motorunun `gradeLevel` parametresine göre 1., 2. ve 3. sınıf seviyelerini üretmesi
- [x] Sınav Simülatörü, Sertifika, Veli Raporu ve HUD metinlerinin seçilen sınıfa göre dinamik güncellenmesi

### ✅ Faz 9: Sınıf Atlama / Mezuniyet Sistemi
- [x] **Mezuniyet Akışı (1→2, 2→3. Sınıf):** Eski sınıfın yıldız/karne/sandık ilerlemesini sıfırlayıp *"1./2. Sınıf Mezunu"* hatıra rozeti verilmesi
- [x] **Ekipman Koruma:** Kazanılmış astronot avatarı, kask, giysi, uzay aracı ve yoldaşların yeni sınıfa aktarılması

### ✅ Faz 10: Oyunlaştırılmış Arayüz (Frontend) Yenilemesi
- [x] **10.1 Uzay Kokpiti & Hareketli HUD:** Seviye/XP çubuğu, ışıldayan yıldız/jeton kapsülleri ve 3D kokpit menüsü
- [x] **10.2 İnteraktif Galaksi Haritası & Arcade Kartlar:** Parlayan gezegen kartları ve arcade oyun afişleri
- [x] **10.3 Oyun İçi Arcade & Kutlama Cilası:** Sallanan/parlayan sandık açılışı ve 3D dokunmatik vurgular
- [x] **10.4 Lig Podyumu & Test/Yayın:** İlk 3 sıra podyumu, tam test doğrulaması ve GitHub/Cloudflare yayını
