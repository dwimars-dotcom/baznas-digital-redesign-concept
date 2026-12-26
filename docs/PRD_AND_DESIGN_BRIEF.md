# PRD & Full UI/UX Design Brief
## BAZNAS Digital — Edisi Ramadhan 1448 H (`v2.0 Concept`)

- **Jenis Dokumen:** Product Requirements Document (PRD) & UI/UX Design System Brief (Fase 0)
- **Disusun oleh:** Senior Product Manager & Senior Product Designer (untuk Portofolio Wawancara Relawan BAZNAS 1448 H/2027 — Direktorat Digitalisasi dan IT)
- **Target Presentasi:** Senin, 28 Desember 2026 pukul 13.30 WIB (Google Meet + Demo Android APK)
- **Status:** Disetujui (Fase 0 Approved) — Lanjut ke Fase 1 (Inisialisasi Kode)
- **Label Kepatuhan:** Seluruh transaksi, nomor BSZ, dan statistik penyaluran pada aplikasi ini adalah **Concept Prototype (Simulasi Demo)** dan tidak terhubung ke sistem produksi maupun payment gateway BAZNAS RI.

---

## 1. Problem Statement & Audit Baseline (`v1.1.9` → `v2.0`)

Hasil audit teknis terhadap berkas APK eksisting (`BAZNAS_BAZIS.apk` / `com.baznas.ishary` v1.1.9) menunjukkan empat masalah mendasar yang menghambat konversi zakat dan menurunkan kepercayaan pengguna di puncak trafik Ramadhan:

1. **Kesalahan Lokalisasi Kritis pada Kalkulator Zakat:** Modul kalkulator mengadopsi template Inggris Raya (*UK template*) — memuat istilah asing seperti *ISA, Junior ISA, Child Trust Fund*, serta input aset kripto dalam mata uang *Poundsterling (£)*. Hal ini membuat muzaki Indonesia bingung dan tidak dapat menghitung kewajiban zakat sesuai standar **BAZNAS RI** (Rupiah & Nishab 85 gram emas).
2. **Design System Tambal Sulam, Tipografi Tidak Siap Arab, & Kebocoran Teks Developer:** Aset ikon mencampur SVG berbahasa Inggris dan PNG lokal yang salah eja (`Zakaf_Fitrah.png`, `Icon_Campass.svg`), hanya memuat font Roboto tanpa font Arab khusus, terjemahan otomatis kaku (*"Doa Tambahkan Sukses"*, *"saham dan saham"*), ejaan tidak konsisten (*Shalat/Sholat*, *Dzikir/Zikir*), serta teks internal developer bocor ke UI (*"Pilih mode pembayaran (Live atau Sandbox)"*).
3. **Feature Bloat Menenggelamkan Misi Zakat:** Struktur menu yang padat dan generik membuat alur utama (menghitung dan menunaikan zakat) tersembunyi di balik navigasi berlapis.
4. **Celah Kepercayaan (3A) & Kebersihan Keamanan Android:** Prinsip **3A (Aman Syar'i • Aman Regulasi • Aman NKRI)** serta transparansi penyaluran 8 Asnaf belum divisualisasikan secara meyakinkan; konfigurasi keamanan aplikasi mobile juga memerlukan pengerasan standar (`usesCleartextTraffic="false"`, `allowBackup="false"`).

---

## 2. Target Persona

### Persona 1 — Muzaki Ramadhan (End User)
- **Profil:** Raka Pratama (29 tahun), karyawan swasta di Jabodetabek, aktif menggunakan *mobile banking*/QRIS, rutin membayar Zakat Penghasilan & Zakat Fitrah di bulan Ramadhan, sekaligus mencari pendamping ibadah harian yang tenang tanpa iklan agresif.
- **Kebutuhan Utama:**
  - Menghitung Zakat Penghasilan, Maal, Emas/Perak, dan Fitrah 1448 H dalam **Rupiah** secara cepat dengan kejelasan status *Wajib Zakat* atau *Belum Nishab*.
  - Menunaikan zakat dalam **≤ 3 langkah** dan langsung menerima **Bukti Setor Zakat (BSZ) Digital** sebagai arsip & transparansi.
  - Menggunakan jadwal shalat, Al-Qur'an, tasbih, dan kiblat dalam satu aplikasi yang ringan dan nyaman dibaca di malam hari (Dark Mode).
- **Hambatan Saat Ini:** Istilah asing/UK pada kalkulator, tampilan yang terasa tidak terawat, dan keraguan ke mana dana disalurkan.

### Persona 2 — Tim IT & Panel Wawancara Direktorat Digitalisasi dan IT BAZNAS RI
- **Profil:** Product Lead / Engineering Manager / Senior IT Staff BAZNAS RI yang menilai kandidat Relawan Digitalisasi & IT 1448 H/2027 dalam sesi wawancara daring singkat.
- **Kebutuhan Utama:**
  - Melihat bukti nyata kemampuan kandidat menerjemahkan masalah audit produk menjadi solusi UI/UX dan kode produksi yang terstruktur.
  - Memverifikasi kepekaan terhadap prinsip **3A**, lokalisasi syariah Indonesia, aksesibilitas (WCAG/RTL Arab), pengujian otomatis (Playwright E2E), dan kebersihan keamanan Android (Capacitor).
  - Menilai kemampuan presentasi teknis yang jujur (jelas membedakan *Concept Prototype* dari sistem produksi).

---

## 3. Goals, Non-Goals, & Ruang Lingkup MVP Demo 3 Menit

### Goals (Terukur)
1. **Konversi Zakat ≤ 3 Langkah:** Dari hasil Kalkulator Zakat atau Kartu Donasi hingga terbitnya **Kartu BSZ Digital** selesai dalam maksimal 3 langkah eksplisit.
2. **100% Lokalisasi Standar BAZNAS RI:** Seluruh perhitungan berbasis Rupiah (`IDR`), Nishab 85 gram emas (tahunan & bulanan/12), Zakat Fitrah 1448 H per jiwa, dan Bahasa Indonesia baku tanpa teks sandbox/typo.
3. **1 Design System Tunggal ("Noor Emerald"):** Menyatukan 10 referensi visual ke dalam Dual Mode (*Warm Ivory Editorial* & *Deep Forest Emerald*) yang harmonis di Web Showcase Desktop (`390×844`) maupun Fullscreen Native Android APK.
4. **Kualitas Engineering Siap Audit:** 100% offline-resilient saat demo wawancara, lengkap dengan atribut `data-testid`, state (*empty, loading, error, success*), WCAG AA, Playwright E2E hijau, dan Android APK dengan manifest aman.

### Non-Goals (Eksplisit di Luar Ruang Lingkup v2.0 Concept)
- **Tidak ada transaksi uang asli** atau integrasi payment gateway produksi (Midtrans/Xendit/QRIS live). Seluruh checkout adalah simulasi interaktif berlabel jelas.
- **Tidak ada backend server / autentikasi real** (seluruh persistensi memakai `localStorage` terversi di perangkat pengguna).
- **Tidak menyertakan 114 surah penuh & streaming audio eksternal:** Menggunakan **7 Surah Kunci Zakat & Ramadhan** yang dibundel *offline* + simulasi pemutar tilawah agar 0% risiko gagal jaringan saat demo.
- **Tidak mengklaim sebagai aplikasi resmi BAZNAS RI:** Menampilkan penanda jujur *"Concept Prototype (Simulasi Demo)"* secara konsisten.

### Skrip Alur Demo 3 Menit (Wawancara 28 Des 2026)
| Waktu | Fokus Demo | Aksi & Poin Nilai Tambah |
|---|---|---|
| `0:00 – 0:35` | **Konteks Audit & Beranda Ramadhan** | Buka Modal *Audit Before/After* (sorot perbaikan template UK → RI), lalu tunjukkan **Tab Beranda**: gradasi langit shalat dinamis, check-in shalat 5 waktu, *Puasa Hari Ini*, dan toggle *Light/Dark Mode*. |
| `0:35 – 1:45` | **Inti Zakat RI & Alur ≤ 3 Langkah** | Buka **Tab Zakat** → hitung Zakat Penghasilan dalam Rupiah (tunjukkan status *Wajib Zakat* & Nishab 85g emas + *Asisten Zakat*) → klik **Tunaikan Zakat** → Checkout 3 langkah → terbit **Kartu BSZ Digital** (efek Spotlight & Tilt) dan tersimpan otomatis di riwayat. |
| `1:45 – 2:30` | **Ibadah & Al-Qur'an Editorial** | Buka **Tab Al-Qur'an** (tunjukkan *Verified Mushaf* + switch **Mode Editorial ↔ Mode Mushaf Bingkai Hijau-Emas** dengan tipografi Arab RTL presisi) → buka **Tab Ibadah** (demo **Tasbih Toples Mutiara 33/33/33** + **Kompas Kiblat 3 Mode**). |
| `2:30 – 3:00` | **Transparansi 3A & APK Android** | Buka **Tab Akun** (Dashboard Penyaluran **8 Asnaf** + Arsip BSZ) → tunjukkan langsung aplikasi yang sama berjalan native di HP Android (`.apk` Capacitor 8, fullscreen, haptics, `usesCleartextTraffic="false"`). |

---

## 4. Data Model Ringkas (`localStorage` Schema v1)

Mengikuti aturan `client-localstorage-schema` (*Vercel React Best Practices*): seluruh key diberi prefix versi `baznas_v2_`, data disimpan minimal, dan setiap pembacaan melewati parser aman (*defensive validation*) agar tidak pernah *crash* bila storage kosong/korup.

```ts
// Key: "baznas_v2_prefs"
export interface UserPreferences {
  version: 1;
  theme: 'light' | 'dark';
  fontScale: 'normal' | 'large';
  reducedMotion: boolean;
  cityId: 'jakarta' | 'tangerang' | 'bandung' | 'surabaya' | 'yogyakarta' | 'makassar';
  goldPricePerGram: number;     // Default: 1_550_000 (emas 24K untuk Nishab 85g Maal/Emas, editable)
  fitrahPerPerson: number;      // Default: 50_000 (setara 2,5 kg / 3,5 L beras, acuan BAZNAS RI 2026, editable)
  incomeNishabAnnual: number;   // Default: 91_681_728 (SK Ketua BAZNAS RI No. 15 Tahun 2026, editable)
  prayerAudio: Record<'subuh' | 'zuhur' | 'asar' | 'maghrib' | 'isya', boolean>;
  desktopFrameMode: 'mobile' | 'fullscreen'; // Hanya aktif di >= 768px
  customCursorEnabled: boolean;              // Hanya aktif di Desktop Wrapper
  muzakiProfile: {
    name: string;               // Default: "Agus Dwi Marsono" (dapat diubah)
    email: string;              // Default: "agus.muzaki@demo.id"
    phone: string;              // Default: "0812-0000-1448"
  };
}

// Key: "baznas_v2_transactions"
export interface BszTransaction {
  id: string;                   // UUID/timestamp-based
  bszNumber: string;            // Format: "BSZ-1448H-DEMO-XXXXXX"
  category: 'zakat-penghasilan' | 'zakat-maal' | 'zakat-emas' | 'zakat-fitrah' | 'infak-program';
  title: string;
  programId?: string;
  amountIdr: number;
  muzakiName: string;
  muzakiEmail: string;
  paymentMethod: 'QRIS BAZNAS' | 'VA Bank Syariah Indonesia' | 'VA Bank Mandiri' | 'GoPay / OVO';
  asnafAllocation: string;      // Contoh: "8 Asnaf Sesuai Syariat (QS. At-Taubah: 60)"
  createdAt: string;            // ISO-8601
  isSimulated: true;            // Penanda keras simulasi demo
}

// Key: "baznas_v2_mutabaah"
export interface MutabaahState {
  version: 1;
  dateKey: string;              // "YYYY-MM-DD"
  prayersCompleted: Record<'subuh' | 'zuhur' | 'asar' | 'maghrib' | 'isya', boolean>;
  ramadanDay: number;           // Default demo: 6 (dari 30)
  fastingDays: number[];        // Contoh: [1, 2, 3, 4, 5, 6]
  quranLastRead: {
    surahNumber: number;        // Default: 2 (Al-Baqarah)
    ayahNumber: number;         // Default: 183
    progressPercent: number;    // Default: 24
  };
  bookmarkedAyahs: string[];    // Format: ["2:183", "9:60"]
  bookmarkedHadiths: string[];  // Format: ["hd-01"]
}

// Key: "baznas_v2_tasbih"
export interface TasbihState {
  version: 1;
  viewMode: 'jars' | 'counter';
  jars: {
    subhanallah: number;        // 0..33
    alhamdulillah: number;      // 0..33
    allahuakbar: number;        // 0..33
  };
  freeCounter: number;          // Counter bebas mode gelap emas
  totalSessionDhikr: number;
}
```

---

## 5. Design System — "Noor Emerald" (Modern Islamic Fintech Editorial)

### 5.1 Tiga Design Principles
1. **Keheningan Editorial & Ketegasan Fintech (*Sacred Editorial Clarity*):** Memadukan kehangatan kertas Mushaf (*Warm Ivory*) dan wibawa hijau zamrud BAZNAS dengan presisi angka finansial (`tabular-nums`). Setiap layar hanya memiliki **1 titik fokus utama** (hero countdown, kartu zakat mint, lembar mushaf, atau toples mutiara) — sisanya tenang dan disiplin.
2. **Kepercayaan 3A Secara Struktural (*3A Trust by Design*):** Prinsip **Aman Syar'i • Aman Regulasi • Aman NKRI** bukan sekadar stiker, melainkan terwujud dalam transparansi rumus nishab 85g emas, nomor BSZ terstruktur, lencana *Teks Terverifikasi · Mushaf Usmani*, grafik 8 Asnaf, dan pelabelan simulasi yang jujur.
3. **Gerak Bermakna & Sadar Perangkat (*Pointer-Aware Calm Motion*):** Animasi hadir untuk merespons niat pengguna (butir mutiara jatuh ke toples, putaran kompas, terbitnya kartu BSZ) dan bukan dekorasi berlebihan. Efek desktop (`Spotlight`, `Tilt`, `Magnetic`, `Custom Cursor`) otomatis nonaktif pada layar sentuh/Android APK dan digantikan oleh respons tekan taktil (*spring press* + *Capacitor Haptics*).

### 5.2 Design Critique Pass (Menghindari Pola Klise AI-Generated)
- **Hindari:** Eyebrow *ALL-CAPS* bertaburan di setiap kartu, pemisah titik tengah berlebihan di semua label, ikon panah `→` di setiap tombol, radius sudut yang seragam di semua elemen, dan shadow abu-abu identik ala template SaaS generik.
- **Pilihan Disengaja untuk BAZNAS Digital:**
  - **Hirarki Radius Berbeda:** Hero container (`28px` bottom curve), Kartu BSZ & Zakat Mint (`22px` dengan hairline border emas/emerald), Daftar Surah & Item List (`16px` tanpa shadow berat), Pill navigasi & filter (`9999px`).
  - **Permukaan Berbeda Per Konteks:** Permukaan Fintech menggunakan tint *Mint Emerald* (`#ECFDF5` / `#0D3327`), permukaan Al-Qur'an menggunakan *Warm Ivory* (`#FAF9F5`) dan bingkai geometris hijau-emas di Mode Mushaf, sedangkan Hero Ibadah menggunakan gradasi langit waktu shalat yang berubah dinamis.
  - **Mikrokopi Aktif & Konsisten:** Gunakan kalimat aktif (*"Hitung Zakat"*, *"Tunaikan Zakat"*, *"Simpan ke Riwayat"*), *sentence case*, dan ejaan baku tunggal sepanjang aplikasi: **Shalat** (bukan *Sholat*), **Dzikir** (bukan *Zikir*), **Al-Qur'an**, **Muzaki**, **Mustahik**, **Nishab**, **Subuh / Zuhur / Asar / Maghrib / Isya**.

### 5.3 Token Warna Lengkap (Light & Dark Mode)

#### A. Permukaan, Teks, & Aksen Inti
| Token | Light Mode (*Warm Ivory Editorial*) | Dark Mode (*Deep Forest Emerald*) | Peran |
|---|---|---|---|
| `--bg-canvas` | `#FAF9F5` | `#071A14` | Latar utama aplikasi |
| `--bg-surface` | `#FFFFFF` | `#0E2B22` | Permukaan kartu utama & modal |
| `--bg-surface-subtle` | `#F2F0E8` | `#12362B` | Input field, tab pasif, bar pencarian |
| `--bg-zakat-mint` | `#ECFDF5` | `#0C3326` | Kartu Zakat Terhitung & Highlight Fintech |
| `--bg-mushaf-paper` | `#FBF6E8` | `#112820` | Kertas lembar Mode Mushaf Al-Qur'an |
| `--brand-emerald` | `#006B3F` | `#10B981` | Aksi primer, indikator aktif, progress |
| `--brand-emerald-deep` | `#064E3B` | `#059669` | Header deep emerald, tombol primer kuat |
| `--accent-gold` | `#C89B3C` | `#E0B354` | Aksen sakral Ramadhan, bingkai Mushaf, angka Tasbih |
| `--accent-sage-soft` | `#D7E7DA` | `#163F32` | Lencana lingkaran nomor Surah & badge ringan |
| `--text-primary` | `#0F1F18` | `#F3F7F4` | Judul, nominal utama, teks Arab utama |
| `--text-secondary` | `#475B52` | `#A7C0B5` | Subjudul, metadata, arti surah |
| `--text-muted` | `#6B7E75` | `#749487` | Placeholder, keterangan waktu, catatan kaki |
| `--border-subtle` | `rgba(6, 78, 59, 0.10)` | `rgba(255, 255, 255, 0.08)` | Garis struktur kartu & pembatas |
| `--border-gold` | `rgba(200, 155, 60, 0.35)` | `rgba(224, 179, 84, 0.30)` | Bingkai BSZ & Mushaf |

#### B. Status Semantik (WCAG AA Compliant)
| Status | Light Text / Surface | Dark Text / Surface | Penggunaan |
|---|---|---|---|
| **Success (Wajib/Selesai)** | `#065F46` / `#D1FAE5` | `#6EE7B7` / `rgba(16,185,129,0.16)` | Status Wajib Zakat, BSZ Terbit, Shalat Tercatat |
| **Warning (Belum Nishab)** | `#92400E` / `#FEF3C7` | `#FCD34D` / `rgba(245,158,11,0.16)` | Belum Nishab (anjuran Infak), Peringatan simulasi |
| **Error (Validasi)** | `#991B1B` / `#FEE2E2` | `#FCA5A5` / `rgba(239,68,68,0.16)` | Nominal 0/negatif, form wajib kosong |
| **Info (3A / Terverifikasi)** | `#0F5132` / `#E6F4EC` | `#86EFAC` / `rgba(34,197,94,0.14)` | Badge 3A, Verified Mushaf Usmani |

#### C. Gradasi Langit Waktu Shalat (Disarikan dari Referensi #1 & #3)
| Waktu Shalat | Gradasi Langit (CSS Linear Gradient) | Aksen Ring |
|---|---|---|
| **Subuh** | `linear-gradient(160deg, #0D2B45 0%, #1C5D7A 55%, #4CA1A3 100%)` | `#A7F3D0` |
| **Zuhur** | `linear-gradient(160deg, #064E3B 0%, #0D7A56 58%, #34A876 100%)` | `#FDE68A` |
| **Asar** | `linear-gradient(160deg, #5A3A1B 0%, #B86B2B 55%, #E3A84F 100%)` | `#FFFBEB` |
| **Maghrib** | `linear-gradient(160deg, #1E1B4B 0%, #5B3768 52%, #C96A4B 100%)` | `#FDE68A` |
| **Isya** | `linear-gradient(160deg, #06131F 0%, #0F2942 55%, #1A4259 100%)` | `#93C5FD` |

### 5.4 Skala Tipografi
- **Display Serif:** `'Fraunces', Georgia, serif` (judul editorial: *"Al-Qur'an"*, *"BAZNAS Digital"*, tajuk Ramadhan & BSZ).
- **UI & Nominal Sans:** `'Plus Jakarta Sans', system-ui, sans-serif` (seluruh tombol, label, kartu donasi, serta nominal Rupiah/jam dengan `font-variant-numeric: tabular-nums`).
- **Arabic RTL:** `'Amiri', 'Scheherazade New', serif` (`dir="rtl"`, `lang="ar"`, `line-height: 2.15`, `letter-spacing: 0`).

| Role | Font Family | Size / Line-Height | Weight | Tracking |
|---|---|---|---|---|
| `Display Hero` | Fraunces | `28px / 1.18` | `600` | `-0.02em` |
| `Screen Title` | Fraunces | `22px / 1.25` | `600` | `-0.015em` |
| `Metric Nominal` | Plus Jakarta Sans | `26px / 1.15` | `700` | `-0.02em` (`tabular-nums`) |
| `Card Heading` | Plus Jakarta Sans | `16px / 1.35` | `600` | `-0.01em` |
| `Body` | Plus Jakarta Sans | `14px / 1.55` | `400` | `0` |
| `Caption / Meta` | Plus Jakarta Sans | `12px / 1.4` | `500` | `0` |
| `Arabic Ayah` | Amiri | `24px–30px / 2.15` | `400/700` | `0` |
| `Arabic Dhikr` | Amiri | `34px / 1.8` | `700` | `0` |

### 5.5 Spacing, Radius, & Elevation
- **Grid Dasar:** Kelipatan `4px` (`4, 8, 12, 16, 20, 24, 32`). Padding horizontal layar mobile konsisten `16px`; jarak vertikal antar-seksi `20px`; clearance bawah konten untuk floating bottom nav `96px`.
- **Radius:** `10px` (badge/chip), `14px` (input/button), `16px` (list item surah/hadis), `22px` (kartu fintech & BSZ), `28px` (hero bottom arc), `9999px` (pill nav, avatar, progress bar).
- **Elevation (Light / Dark):**
  - `shadow-sm`: `0 2px 8px rgba(6, 78, 59, 0.06)` / `none` + border `rgba(255,255,255,0.08)`
  - `shadow-md`: `0 10px 28px rgba(6, 78, 59, 0.10)` / `0 12px 30px rgba(0,0,0,0.40)`
  - `shadow-nav`: `0 12px 32px rgba(6, 78, 59, 0.16)` / `0 14px 36px rgba(0,0,0,0.55)`

### 5.6 Sketsa Struktur Layout (ASCII Wireframes)

```text
DESKTOP SHOWCASE (>= 768px)                    MOBILE / ANDROID APK (< 768px)
+--------------------+----------------------+  +----------------------------+
| Panel Kontrol      |  [390x844 Mobile]    |  | 100% Native Fullscreen     |
| BAZNAS Digital v2  | +------------------+ |  | (Tanpa wrapper & cursor)   |
| - Frame / Full     | | Hero Langit +    | |  | +------------------------+ |
| - Light / Dark     | | Countdown Ring   | |  | | Hero Langit + Masjid   | |
| - Custom Cursor    | | [5 Pill Shalat]  | |  | | [Check-in + Puasa 6/30]| |
| - Audit Before/    | | [Kartu Zakat     | |  | | [Kartu Zakat Mint]     | |
|   After Modal      | |  Mint + CTA]     | |  | | [Progress Khatam &     | |
|                    | | [Verse of Day]   | |  | |  Verse of the Day]     | |
| Info Demo 3 Menit  | +------------------+ |  | +------------------------+ |
| & Badge 3A         | | (Floating 5 Nav) | |  | [Beranda|Zakat|Qur'an|     |
+--------------------+----------------------+  |  Ibadah|Akun]              |
                                               +----------------------------+
```

---

## 6. Screen Inventory (5 Tab) & User Flows Utama

### 6.1 Desktop Showcase Wrapper (Responsif)
- **Layar `>= 768px`:** Menampilkan bingkai perangkat mobile proporsional (`390×844` dengan scroll internal terisolasi) + panel kontrol minimalis di sisi kiri:
  1. Toggle `Bingkai Mobile / Layar Penuh`
  2. Toggle `Mode Terang / Gelap`
  3. Toggle `Kursor Kustom (ON/OFF)`
  4. Tombol `Audit v1.1.9 vs v2.0` (membuka modal perbandingan sebelum/sesudah)
- **Layar `< 768px` & Android APK (Capacitor):** Merender aplikasi **100% fullscreen native** tanpa bingkai, tanpa panel samping, dan tanpa custom cursor.

### 6.2 Inventaris 5 Tab Bottom Navigation
Navigasi bawah mengambang (*floating glass pill*) dengan 5 tab permanen (`min-height: 56px`, touch target ≥ 44px):

1. **Tab 1 — `Beranda` (Ramadhan 1448 H Hub)**
   - *Hero Langit Dinamis:* Lokasi kota (Dropdown pilih kota) + tanggal Hijriah (`6 Ramadhan 1448 H`), siluet masjid SVG bersih, **Ring Countdown** menuju waktu shalat berikutnya, dan indikator waktu Iftar/Subuh.
   - *5-Pill Prayer Tracker:* 5 kapsul waktu shalat bergradasi langit (Subuh, Zuhur, Asar, Maghrib, Isya) yang dapat di-tap langsung untuk *check-in mutabaah* harian (`X/5 tercatat`).
   - *Ramadan Fasting Tracker:* Kartu ringkas *"Puasa Hari Ini?"* dengan progress bar `06/30` (bisa ditandai selesai/tambah hari).
   - *Kartu Zakat Terhitung (Mint Fintech — Spotlight Card):* Ringkasan estimasi Zakat Ramadhan + badge **3A** + CTA **Hitung / Tunaikan Zakat** (*Magnetic Button*) yang langsung melompat ke Tab Zakat.
   - *Progress Khatam & Verse of the Day:* Bar progress tilawah terakhir (*Al-Baqarah · Ayat 183*) + Kartu Ayat Harian (*Spotlight Card*) dengan tombol bookmark & salin.
   - *Sorotan Program Ramadhan:* 2 kartu program unggulan BAZNAS (Paket Ramadhan Bahagia, Hidangan Berkah Ramadhan) menuju Tab Zakat.

2. **Tab 2 — `Zakat` (Inti Fintech Zakat RI & Program Donasi)**
   - *Sticky Segmented Control:* 3 sub-tampilan dalam 1 layar:
     - **A. Kalkulator Zakat RI:** Dropdown/pill 4 jenis zakat:
       1. *Zakat Penghasilan/Profesi* (gaji bulanan + bonus − kebutuhan pokok opsional; merujuk resmi **SK Ketua BAZNAS RI No. 15 Tahun 2026**: Nishab tahunan **Rp91.681.728**, bulanan **Rp7.640.144**, kadar `2,5%`, dengan label referensi SK + catatan *"dapat disesuaikan saat SK 2027/1448 H terbit"*).
       2. *Zakat Maal / Simpanan* (tabungan, deposito, saham syariah, piutang lancar − utang jatuh tempo; input harga emas per gram editable default `Rp1.550.000/gram` untuk Nishab `85 gram emas 24K`; tarif `2,5%`).
       3. *Zakat Emas & Perak* (gram emas 24K kepemilikan 1 haul; input harga emas editable default `Rp1.550.000/gram`, Nishab `85 gram`; tarif `2,5%`).
       4. *Zakat Fitrah 1448 H* (jumlah jiwa × nominal acuan editable default **Rp50.000/jiwa** — setara 2,5 kg / 3,5 liter beras, acuan BAZNAS RI 2026, dapat disesuaikan dengan SK daerah/1448 H).
       - Menampilkan **Kartu Hasil Mint Emerald** (*Spotlight Card*) dengan status tegas (**Wajib Zakat** atau **Belum Nishab — Dianjurkan Infak**), rincian rumus transparan, dan 1 tombol **Tunaikan Zakat** (*Magnetic Button*).
     - **B. Program Donasi Ramadhan:** *Sticky Header* dengan pencarian real-time, Dropdown **Urutkan** (*Terbaru, Hampir Tercapai, Nominal Terkumpul*), dan Filter Kategori (*Semua, Zakat, Paket Ramadhan, Pendidikan, Kesehatan, Bencana*). Daftar kartu kampanye dengan progress bar, dana terkumpul (`tabular-nums`), sisa hari, dan tombol **Donasi**.
     - **C. Asisten Zakat (Panduan Fiqh BAZNAS):** Antarmuka tanya-jawab interaktif *offline* berbasis topik fiqh zakat terkurasi (syarat nishab & haul, zakat profesi bruto vs netto, perbedaan Zakat vs Infak/Sedekah, 8 Asnaf penerima, landasan UU No. 23/2011 & prinsip 3A) + tombol cepat ke kalkulator terkait.
   - *Modal/Sheet Checkout ≤ 3 Langkah:*
     - **Langkah 1:** Konfirmasi Jenis & Nominal (dengan chip nominal cepat + validasi error jika < Rp10.000 / kosong).
     - **Langkah 2:** Data Muzaki (Nama, Email — terisi otomatis dari profil, dapat diedit) & Pilih Metode Pembayaran Simulasi (`QRIS BAZNAS`, `VA BSI`, `VA Mandiri`, `GoPay/OVO`) + ringkasan niat zakat Arab + terjemahan Indonesia.
     - **Langkah 3 (Sukses):** **Kartu Bukti Setor Zakat (BSZ) Digital** (*Tilt Card* maks 5–6° + *Spotlight Card*) berisi nomor `BSZ-1448H-DEMO-XXXXXX`, stempel **3A**, nominal, nama muzaki, label *"Simulasi Demo"*, dan aksi **Simpan ke Riwayat** / **Salin Nomor BSZ**.

3. **Tab 3 — `Al-Qur'an` (Editorial & Mushaf Mode)**
   - *Sticky Header:* Judul serif `Al-Qur'an`, subjudul *Baca · Dengar · Tadaburi*, pill **`Teks Terverifikasi · Mushaf Usmani`**, kolom pencarian surah/arti, dan toggle filter *Tersimpan (Bookmark)*.
   - *Daftar 7 Surah Kunci Zakat & Ramadhan (Bundled Offline):*
     1. **Al-Fatihah** *(Pembukaan · 7 Ayat)*
     2. **Al-Baqarah (Ayat Pilihan Puasa & Infaq)** *(Ayat 183–185, 261, 267)*
     3. **At-Taubah (Ayat Pilihan 8 Asnaf & Zakat)** *(Ayat 60 & 103)*
     4. **Ad-Duha** *(Waktu Duha · 11 Ayat)*
     5. **Al-Qadr** *(Kemuliaan Lailatul Qadar · 5 Ayat)*
     6. **Al-Ma'un** *(Barang-Barang Berguna / Kepedulian Yatim & Miskin · 7 Ayat)*
     7. **Al-Ikhlas** *(Memurnikan Keesaan Allah · 4 Ayat)*
   - *Halaman Baca Surah (2 Mode Tampilan):*
     - **Mode Editorial:** Kartu ayat bersih dengan nomor ayat dalam lingkaran sage, teks Arab RTL (`Amiri`), transliterasi opsional, terjemahan Kemenag RI, dan tombol bookmark/tandai terakhir dibaca.
     - **Mode Mushaf (Bingkai Hijau-Emas):** Terinspirasi Referensi #2 — latar kertas parchment `#FBF6E8`, bingkai geometris/botanical hijau-emas SVG, header surah ornamental, teks Arab berurutan dengan ornamen nomor ayat tradisional.
     - **Floating Tilawah Bar:** Pemutar audio tilawah interaktif (simulasi progres & highlight ayat aktif saat diputar + kontrol Play/Pause/Kecepatan/Ukuran Huruf).

4. **Tab 4 — `Ibadah` (Jadwal Shalat, Tasbih, Kiblat, & Hadis/Doa)**
   - *Sub-tab Pill Bar (4 Modul):*
     - **A. Jadwal Shalat:** Gauge semicircular (*Referensi #7*) menampilkan waktu aktif, anchor **Subuh** & **Maghrib (Iftar)**, Dropdown 6 kota Indonesia, dan daftar 5 waktu shalat dengan timeline & toggle audio adzan/pengingat.
     - **B. Tasbih Interaktif (2 Mode Switch):**
       - *Mode Toples Mutiara (33/33/33 — Referensi #8):* Teks Arab dzikir aktif, indikator siklus (`Dzikir X dari 3 · Y/99`), untaian mutiara yang menjatuhkan butir animasi GSAP ke 3 toples kaca (**SubhanAllah 33**, **Alhamdulillah 33**, **Allahu Akbar 33**) saat tombol/area tap ditekan (*Magnetic Button* + *Haptics*).
       - *Mode Counter Emas (Referensi #6):* Permukaan deep emerald gelap, kaligrafi Arab, angka tabular emas besar, tombol tap luas, dan reset dengan konfirmasi.
     - **C. Kompas Kiblat (3 Mode — Referensi #9):** Segmented control **Dinamis** (mengikuti sensor orientasi perangkat jika tersedia + slider kalibrasi simulasi di desktop), **Statis** (dial kompas tetap dengan sudut presisi kota), dan **Peta** (visualisasi vektor garis arah kota pengguna → Ka'bah Makkah). Dilengkapi badge **`Arah Kiblat Terkunci`** saat deviasi ≤ 3° dan pembacaan derajat (`295° Barat Laut`).
     - **D. Hadis & Doa Harian:** *Sticky Header* dengan filter kitab/kategori (*Semua, Niat Zakat & Puasa, Doa Ramadhan, Hadis Zakat & Sedekah — HR. Bukhari/Muslim*), teks Arab RTL + arti + tombol bookmark & salin.

5. **Tab 5 — `Akun` (Transparansi 8 Asnaf, Arsip BSZ, & Pengaturan)**
   - **Kartu Kebaikan Muzaki (*Tilt Card*):** Nama muzaki, total zakat & infak tercatat (simulasi), jumlah BSZ terbit, dan badge status **Muzaki Aktif 1448 H**.
   - **Dashboard Transparansi Penyaluran 8 Asnaf:** Visualisasi proporsi penyaluran 8 golongan mustahik (*Fakir, Miskin, Amil, Mualaf, Riqab, Gharimin, Fisabilillah, Ibnu Sabil*) berbasis data ilustratif laporan publik BAZNAS (diberi catatan sumber/ilustrasi), dengan animasi bar *Scroll Reveal* dan penjelasan singkat tiap asnaf.
   - **Riwayat Transaksi & Arsip BSZ Digital:** Daftar transaksi dari `localStorage` yang bisa diklik kembali untuk membuka modal **Kartu BSZ Digital**.
   - **Pengaturan & Aksesibilitas:** Toggle Tema (Terang/Gelap), Ukuran Huruf (Normal/Besar), Kurangi Animasi (*Reduced Motion*), Ubah Acuan Harga Emas & Fitrah, Profil Muzaki, dan tombol **Reset Data Demo**.
   - **Banner & Modal Audit `v1.1.9 vs v2.0`:** Ringkasan 4 perbaikan utama hasil audit APK lama untuk ditunjukkan langsung kepada pewawancara.

### 6.3 Ringkasan User Flows Utama
1. **Flow A (Zakat ≤ 3 Langkah):** `Beranda / Tab Zakat` → Pilih Jenis Zakat & masukkan nominal → Lihat hasil `Wajib Zakat` → Klik **Tunaikan Zakat** → *(Step 1)* Konfirmasi nominal → *(Step 2)* Konfirmasi data muzaki & metode bayar → *(Step 3)* Terbit **Kartu BSZ Digital** & masuk Riwayat Tab Akun.
2. **Flow B (Donasi Program):** `Tab Zakat > Program Donasi` → Ketik kata kunci / pilih Filter & Sort → Pilih kampanye → Masuk Checkout 3 langkah → Terbit BSZ/Bukti Donasi.
3. **Flow C (Al-Qur'an Mushaf):** `Tab Al-Qur'an` → Cari/pilih Surah → Switch `Editorial ↔ Mushaf` → Bookmark ayat / nyalakan *Floating Tilawah Bar* → Progres tersimpan ke `Beranda`.
4. **Flow D (Ibadah Harian):** `Tab Beranda / Ibadah` → Check-in shalat & puasa → Tap Tasbih Mutiara sampai toples terisi → Cek arah Kiblat 3 mode.

---

## 7. Matriks State Lengkap (`Empty`, `Loading`, `Error`, `Success`)

| Modul | Empty State | Loading State | Error State | Success State |
|---|---|---|---|---|
| **Kalkulator Zakat** | Input kosong menampilkan panduan ringkas *"Masukkan nominal untuk melihat status nishab (85g emas)"* | Transisi angka halus (instant client calc, tanpa spinner palsu) | Input `< 0`, huruf ilegal, atau klik Tunaikan saat nominal `0`: pesan merah inline *"Masukkan nominal valid minimal Rp10.000."* | Kartu Mint tampil dengan status **Wajib Zakat (2,5%)** atau **Belum Nishab** + rincian rumus & tombol aktif |
| **Checkout Zakat (3 Langkah)** | — | State tombol *"Menerbitkan BSZ Simulasi..."* (`600ms` terkontrol + `aria-busy="true"`) | Nama kosong / format email tidak valid / nominal `< Rp10.000`: fokus otomatis ke field error + pesan spesifik | **Kartu BSZ Digital** terbit dengan nomor unik `BSZ-1448H-DEMO-...`, tersimpan ke Riwayat & toast konfirmasi |
| **Program Donasi** | Pencarian/filter nihil: ilustrasi bersih + *"Tidak ada program yang cocok dengan filter ini."* + tombol **Atur Ulang Filter** | Skeleton kartu donasi singkat saat pergantian filter/init opsional | — (data lokal terkurasi) | Daftar kampanye terurut sesuai pilihan + jumlah hasil terbaca screen reader |
| **Al-Qur'an & Bookmark** | Tab Bookmark kosong: *"Belum ada ayat tersimpan. Ketuk ikon pita pada ayat untuk menyimpannya."* + tombol **Buka Daftar Surah** | Skeleton baris surah saat pergantian mode berat | Pencarian surah tidak ditemukan: *"Surah tidak ditemukan. Coba kata kunci seperti Al-Fatihah atau At-Taubah."* | Surah terbuka di Mode Editorial / Mushaf; toast *"Ayat disimpan ke bookmark"* |
| **Kompas Kiblat** | — | Status *"Menyiapkan kalibrasi kompas..."* | Sensor orientasi tidak tersedia (Desktop / izin ditolak): banner informatif *"Sensor kompas tidak terdeteksi di perangkat ini. Gunakan penggeser kalibrasi atau Mode Statis."* (bukan crash!) | Badge hijau **`Arah Kiblat Terkunci · 295°`** saat jarum sejajar Ka'bah |
| **Riwayat BSZ (Akun)** | Belum ada transaksi: *"Belum ada riwayat zakat tercatat."* + tombol **Hitung & Tunaikan Zakat** | — | Storage diblokir browser: banner non-blocking *"Penyimpanan lokal tidak tersedia; riwayat hanya bertahan selama sesi ini."* | Daftar kartu transaksi terbaru di atas; klik kartu membuka preview BSZ |

---

## 8. Checklist Aksesibilitas (WCAG 2.1 AA / ARIA) & Kontrak `data-testid`

### 8.1 Checklist A11y & ARIA
- **Kontras Warna:** Minimal `4.5:1` untuk teks normal dan `3:1` untuk teks besar/komponen UI di **Light Mode** maupun **Dark Mode**.
- **Target Sentuh & Keyboard:** Seluruh tombol, pill, dan item navigasi minimal `44×44 px` dengan `focus-visible:outline` emerald/gold yang jelas; urutan Tab logis; tombol `Esc` menutup semua modal/dropdown.
- **Semantik Arab RTL:** Setiap blok teks Arab wajib memakai `dir="rtl"` dan `lang="ar"` dengan font `Amiri` dan `line-height: 2.15` agar harakat tidak terpotong.
- **ARIA Live Regions:**
  - Hasil Kalkulator Zakat, validasi error form, hitungan Tasbih, dan status *Arah Kiblat Terkunci* memakai `aria-live="polite"`.
  - Modal Checkout, BSZ, dan Audit memakai `role="dialog"`, `aria-modal="true"`, serta label judul via `aria-labelledby`.
- **Hormati `prefers-reduced-motion`:** Ketika OS atau tombol Pengaturan Aksesibilitas mengaktifkan *Kurangi Animasi*, seluruh durasi GSAP, *Scroll Reveal*, *Tilt*, *Magnetic*, dan *Smooth Scroll* dipangkas menjadi transisi instan/sederhana.

### 8.2 Standar Kontrak `data-testid` (Siap Playwright E2E di Fase 3)
Setiap elemen interaktif utama sejak Fase 1 wajib membawa `data-testid` terstruktur:
- **Navigasi & Shell:** `nav-tab-beranda`, `nav-tab-zakat`, `nav-tab-quran`, `nav-tab-ibadah`, `nav-tab-akun`, `theme-toggle-btn`, `wrapper-frame-toggle`, `wrapper-cursor-toggle`, `open-audit-modal-btn`, `back-to-top-btn`.
- **Tab Beranda:** `home-city-dropdown`, `prayer-pill-subuh`..`isya`, `fasting-toggle-btn`, `home-zakat-cta`.
- **Tab Zakat:** `zakat-subtab-kalkulator`, `zakat-subtab-program`, `zakat-subtab-asisten`, `zakat-type-select`, `zakat-income-input`, `zakat-result-status`, `zakat-result-amount`, `zakat-pay-cta`, `program-search-input`, `program-sort-dropdown`, `program-filter-dropdown`, `program-empty-state`, `program-reset-filter-btn`.
- **Checkout & BSZ:** `checkout-step-1`, `checkout-step-2`, `checkout-step-3`, `checkout-amount-input`, `checkout-amount-error`, `checkout-name-input`, `checkout-email-input`, `checkout-next-btn`, `checkout-submit-btn`, `bsz-card`, `bsz-number`, `bsz-close-btn`.
- **Tab Al-Qur'an:** `quran-search-input`, `quran-bookmark-filter`, `quran-surah-card-<num>`, `quran-mode-editorial`, `quran-mode-mushaf`, `quran-bookmark-btn-<num>-<ayah>`, `quran-audio-toggle`.
- **Tab Ibadah:** `ibadah-subtab-shalat`, `ibadah-subtab-tasbih`, `ibadah-subtab-kiblat`, `ibadah-subtab-hadis`, `tasbih-tap-btn`, `tasbih-reset-btn`, `tasbih-mode-toggle`, `tasbih-count-display`, `qibla-mode-dinamis`, `qibla-mode-statis`, `qibla-mode-peta`.
- **Tab Akun:** `akun-bsz-history-list`, `akun-bsz-item-<index>`, `akun-asnaf-chart`, `akun-reset-demo-btn`.

---

## 9. Matriks Penempatan 10 Interaksi (Pointer-Aware)

Aturan keras: interaksi hover/pointer-halus hanya diaktifkan di dalam `@media (hover: hover) and (pointer: fine)` (Desktop) dan **dinonaktifkan otomatis** pada layar sentuh/Android APK, diganti respons sentuh alami (*active spring press* + *Capacitor Haptics*).

| # | Interaksi | Lokasi Penempatan Tepat | Perilaku Desktop (`hover: hover, pointer: fine`) | Perilaku Mobile / Android APK | Reduced Motion |
|---|---|---|---|---|---|
| 1 | **Sticky Header** | Daftar Surah (Al-Qur'an), Program Donasi (Zakat), Hadis & Doa (Ibadah) | `position: sticky; top: 0` + `backdrop-blur-md` & border hairline saat scroll > 12px | Sama (native sticky, zero jank) | Tetap sticky tanpa transisi blur berat |
| 2 | **Smooth Scrolling** | Container scroll seluruh layar & lompatan bagian (mis. klik Zakat CTA / Back to Top) | `scroll-behavior: smooth` / GSAP scroll easing halus | Native momentum scrolling + smooth programmatic scroll | `behavior: 'auto'` (instan) |
| 3 | **Scroll Reveal** | Kartu Donasi, Daftar Surah, Daftar Hadis, Bar Grafik 8 Asnaf | GSAP / IntersectionObserver staggered fade-up ringan (sekali muncul, `y: 14 -> 0`, `0.35s`) | Sama, durasi ringkas (`0.28s`) | Langsung tampil `opacity: 1` |
| 4 | **Dropdown Menu** | Pilih Kota Shalat, Urutkan/Filter Donasi, Filter Kitab Hadis, Jenis Zakat | Custom accessible popover menu (`aria-expanded`, navigasi panah + Esc) | Sama, tinggi item ≥ 44px untuk ibu jari | Muncul instan tanpa animasi scale |
| 5 | **Back to Top Button** | Tab Al-Qur'an, Program Donasi, Hadis & Doa (layar panjang) | Pill mengambang pojok kanan bawah di atas bottom nav saat scroll > `320px` | Sama (touch target `44×44px`) | Fade sederhana, scroll instan |
| 6 | **Spotlight Card** | Kartu Zakat Terhitung (Mint), Verse of the Day, Kartu BSZ Digital | Radial emerald-gold glow mengikuti koordinat kursor via CSS var `--mx/--my` (GPU-only) | Glow statis halus di sudut atas kartu (tanpa tracking pointer) | Glow statis |
| 7 | **Tilt Card** | **HANYA** Kartu BSZ Digital & Kartu Kebaikan Muzaki (maks `5°–6°`) | 3D perspective tilt halus mengikuti pointer, kembali lembut saat leave | **Nonaktif** (flat stable card + efek kilau halus saat tap) | **Nonaktif** |
| 8 | **Magnetic Button** | **HANYA** 3 CTA utama: *Tunaikan Zakat*, *Hitung Zakat*, *Tap Tasbih* | Translasi magnetik halus maks `5px` mendekati pointer | **Nonaktif** → diganti *spring press scale(0.97)* + *Capacitor Haptics Light* | **Nonaktif** |
| 9 | **Hover Feedback** | Kartu Surah, Kartu Hadis, Kartu Donasi | Elevasi halus (`-2px`) + highlight border emerald | **Nonaktif** → diganti `active:scale-[0.99]` saat disentuh | Tanpa translasi, hanya ubah border |
| 10 | **Custom Cursor** | **HANYA** di Desktop Showcase Wrapper (dengan toggle ON/OFF di panel samping) | Ring & dot emerald-gold lembut yang membesar saat melintas elemen interaktif | **MATI TOTAL** (tidak di-render sama sekali di `< 768px` & Capacitor APK) | **MATI TOTAL** |

---

## 10. Keputusan Terkonfirmasi (Fase 0 Approved)

1. **Acuan Resmi Zakat BAZNAS RI (Editable):**
   - **Zakat Penghasilan/Profesi:** Merujuk resmi ke **SK Ketua BAZNAS RI No. 15 Tahun 2026** — Nishab tahunan **`Rp91.681.728`**, bulanan **`Rp7.640.144`**, kadar **`2,5%`**, disertai catatan *"dapat disesuaikan saat SK 2027/1448 H terbit"*.
   - **Zakat Maal & Emas:** Input harga emas 24K per gram dapat diedit (default **`Rp1.550.000 / gram`** untuk Nishab **85 gram emas** = `Rp131.750.000`).
   - **Zakat Fitrah:** Default **`Rp50.000 / jiwa`** *(setara 2,5 kg / 3,5 liter beras, acuan BAZNAS RI 2026 — dapat diedit sesuai SK daerah/1448 H)*.
2. **Identitas Default Muzaki Demo:** **`Agus Dwi Marsono`** *(tetap dapat diedit di form Checkout BSZ & Pengaturan)*.
3. **Nama & Package ID Android APK (Fase 4):** **`BAZNAS Digital (Concept)`** dengan Application ID **`id.agusdwimarsono.baznas.concept`**.
