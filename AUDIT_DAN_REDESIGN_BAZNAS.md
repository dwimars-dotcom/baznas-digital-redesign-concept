# Audit Teknis & Concept Redesign: BAZNAS Digital — Edisi Ramadhan 1448 H (`v2.0 Concept`)

> **Dokumen Portofolio Wawancara — Relawan BAZNAS 1448 H/2027 (Direktorat Digitalisasi dan IT)**
> - **Disusun oleh:** Agus Dwi Marsono
> - **Jadwal Wawancara:** Senin, 28 Desember 2026 pukul 13.30 WIB
> - **Aplikasi Konsep:** Web Prototype (Netlify-ready `dist/`) + Android APK (`id.agusdwimarsono.baznas.concept`)
> - **Disclaimer Kepatuhan:** Seluruh transaksi, nomor Bukti Setor Zakat (BSZ), dan proporsi penyaluran pada aplikasi ini adalah **Concept Prototype (Simulasi Demo)** yang tidak terhubung ke *payment gateway* maupun basis data produksi BAZNAS RI.

---

## 1. Perbandingan Ringkas: Before (`com.baznas.ishary` v1.1.9) vs After (`v2.0 Concept`)

| Aspek Audit | Before — APK Eksisting (`v1.1.9`) | After — `BAZNAS Digital v2.0 Concept` | Dampak Produk & Kepercayaan |
|---|---|---|---|
| **Lokalisasi Kalkulator Zakat** | Menggunakan *template* UK: muncul istilah asing (*ISA, Junior ISA, Child Trust Fund*) dan input kripto dalam mata uang *Poundsterling (£)*. | **100% Standar BAZNAS RI (Rupiah):** Zakat Penghasilan/Profesi merujuk resmi **SK Ketua BAZNAS RI No. 15 Tahun 2026** (*Nishab tahunan Rp91.681.728 / bulanan Rp7.640.144*, kadar `2,5%`, catatan penyesuaian SK 2027/1448 H), Maal & Emas (85g 24K editable), Fitrah (`Rp50.000/jiwa` editable) + status *Wajib / Belum Nishab*. | Menghilangkan kebingungan muzaki Indonesia dan langsung mendukung konversi 1-klik **Tunaikan Zakat**. |
| **Design System & Aset Visual** | Tambal sulam SVG Inggris & PNG Indonesia salah eja (`Zakaf_Fitrah.png`, `Icon_Campass.svg`), font tunggal Roboto tanpa font Arab. | **1 Design System "Noor Emerald"** (Dual Mode *Warm Ivory Editorial* & *Deep Forest Emerald*), 1 keluarga ikon `lucide-react`, tipografi `Fraunces` + `Plus Jakarta Sans` (`tabular-nums`) + `Amiri` RTL (`line-height: 2.15`), aset WebP teroptimasi (30× lebih ringan). | Identitas digital BAZNAS terasa modern, tenang, dan setara *Islamic Fintech* modern. |
| **Kebersihan Copy & Ejaan** | Terjemahan otomatis kaku (*"Doa Tambahkan Sukses"*, *"saham dan saham"*), inkonsistensi ejaan, dan teks internal developer bocor (*"Pilih mode pembayaran (Live atau Sandbox)"*). | Bahasa Indonesia baku, kalimat aktif (*sentence case*), bebas teks sandbox bocor, serta pelabelan jujur *"Concept Prototype (Simulasi Demo)"*. | Menjaga marwah kelembagaan resmi BAZNAS RI di mata muzaki. |
| **Arsitektur Navigasi & Konversi** | *Feature bloat* menenggelamkan misi inti pengumpulan zakat. | **5 Bottom Nav terfokus** (*Beranda, Zakat, Al-Qur'an, Ibadah, Akun*) dengan alur checkout **≤ 3 langkah** menuju terbitnya **Kartu BSZ Digital** dan arsip riwayat otomatis. | Mengurangi gesekan (*friction*) di puncak trafik Ramadhan. |
| **Transparansi 3A & Keamanan** | Visualisasi prinsip 3A & 8 Asnaf belum menonjol; konfigurasi keamanan aplikasi mobile memerlukan pengerasan. | Lencana **3A (Aman Syar'i • Aman Regulasi • Aman NKRI)**, Dashboard Donut **8 Asnaf** (QS. At-Taubah: 60), `usesCleartextTraffic="false"`, `allowBackup="false"`, `public/_headers` (CSP & anti-clickjacking), sanitasi `localStorage` + cap 100 transaksi, dan **7/7 Playwright E2E hijau**. | Siap diaudit dari sisi UX, QA otomatis, maupun keamanan aplikasi (*AppSec*). |

---

## 2. Arsitektur Teknis Ringkas
- **Frontend & Animasi:** Vite 6 + React 19 + TypeScript (*strict mode*) + Tailwind CSS v4 + GSAP (`@gsap/react` dengan `useGSAP` & `contextSafe` cleanup) + Lucide Icons.
- **Bundle Splitting:** Manual vendor chunking (`vendor-react`, `vendor-gsap`, `vendor-icons`) menghasilkan chunk utama `< 120 kB` gzip tanpa peringatan ukuran.
- **Offline-First Resilience:** Jadwal shalat 6 kota Indonesia, 7 Surah Kunci Zakat & Ramadhan (*Mushaf Utsmani*), Hadis & Doa Harian, Asisten Fiqh Zakat, dan seluruh aset visual WebP dibundel lokal — menjamin demo 3 menit berjalan 100% mulus meski koneksi tidak stabil.
- **Pointer-Aware Interaction Layer:** Efek `Spotlight`, `Tilt` (maks 5,5°), `Magnetic` (maks 5px), dan `Custom Cursor` hanya aktif pada perangkat desktop (`@media (hover: hover) and (pointer: fine)`), sementara di HP / Android APK otomatis digantikan oleh *spring press* + *Capacitor Haptics* serta menghormati `prefers-reduced-motion`.
- **Android Packaging:** Capacitor 8 (`id.agusdwimarsono.baznas.concept`, *Adaptive Launcher Icon* zamrud-emas `#064E3B`, `usesCleartextTraffic="false"`, `allowBackup="false"`).

---

## 3. Cheat-Sheet 5 Pertanyaan Teknis Wawancara Tersulit & Jawaban Siap Pakai

### Q1: *"Kenapa Anda memilih React + TypeScript + Capacitor daripada native Kotlin/Flutter untuk prototipe ini, dan apa trade-off-nya di produksi BAZNAS?"*
- **Jawaban Ringkas:** Untuk fase validasi konsep dan tim lean dengan target *time-to-market* Ramadhan, **satu basis kode TypeScript (Web + Android APK)** memangkas biaya pemeliharaan hingga setengah sekaligus memungkinkan distribusi instan via Web (Netlify/PWA) dan Play Store. **Trade-off jujur:** Untuk animasi 120fps kompleks atau akses sensor hardware berat (*background geofencing*, widget layar kunci kompleks), native Kotlin/Flutter unggul. Namun untuk aplikasi dominan *fintech form*, kalkulator, katalog program, dan konten editorial seperti BAZNAS, WebView modern (Chromium) + plugin native Capacitor (*Haptics*, biometrik, *push notification*) sudah sangat responsif — dan kami tetap menerapkan *pointer-aware UI* serta *vendor chunking* agar ringan di HP kelas menengah.

### Q2: *"Bagaimana Anda menjamin perhitungan Kalkulator Zakat tidak pernah salah hitung dan tetap relevan ketika SK Ketua BAZNAS tahun depan berubah?"*
- **Jawaban Ringkas:** Seluruh logika perhitungan dipisahkan menjadi *pure functions* deterministik di [`src/lib/zakatMath.ts`](src/lib/zakatMath.ts) — terpisah total dari komponen UI React — sehingga mudah diuji unit maupun E2E (*Playwright TC-01*). Nilai acuan **SK Ketua BAZNAS RI No. 15 Tahun 2026** (`Rp91.681.728/tahun` atau `Rp7.640.144/bulan`), harga emas 24K per gram, dan nominal Fitrah (`Rp50.000/jiwa`) disimpan sebagai konfigurasi terstruktur yang dapat diubah langsung oleh pengguna. Di lingkungan produksi BAZNAS, konfigurasi ini tinggal ditarik dari *remote config / CMS endpoint* resmi ber-cache agar seluruh pengguna langsung mendapatkan angka SK 2027/1448 H tanpa perlu rilis ulang APK.

### Q3: *"Bagaimana cara Anda memastikan aplikasi ini aman (AppSec) jika nantinya dihubungkan ke payment gateway produksi dan data muzaki asli?"*
- **Jawaban Ringkas:** Di prototipe ini saja saya sudah menerapkan *secure-by-default hygiene*: 0 `dangerouslySetInnerHTML`/`eval`, sanitasi teks (`sanitizePlainText`) + pembatasan ukuran riwayat `localStorage` (`MAX_TRANSACTIONS = 100`), header keamanan `CSP` + `X-Frame-Options: DENY` + `X-Content-Type-Options: nosniff` di `public/_headers`, serta pengerasan `AndroidManifest.xml` (`usesCleartextTraffic="false"`, `allowBackup="false"`). **Jika naik ke produksi BAZNAS:** (1) Perhitungan nominal bayar & penerbitan nomor BSZ **wajib divalidasi ulang di backend** (*never trust client-side calculation*), (2) Payment gateway menggunakan *signed webhook* (HMAC) + *idempotency key* agar tidak terjadi *double-charge*, (3) Token autentikasi disimpan di *Android Keystore / EncryptedSharedPreferences* bukan `localStorage` mentah, dan (4) PII muzaki (NPWP/email) dienkripsi *at-rest* dan *in-transit* (TLS 1.3).

### Q4: *"Kenapa Anda membangun Playwright E2E untuk sebuah prototipe wawancara? Apa saja yang Anda uji?"*
- **Jawaban Ringkas:** Karena bug paling memalukan di aplikasi zakat bukan cuma tampilan miring, melainkan **regresi alur kritis** — misalnya tombol bayar tidak merespons, validasi nominal `< Rp10.000` lolos, atau BSZ hilang setelah aplikasi dibuka ulang. Dengan menyiapkan kontrak `data-testid` sejak Fase 1, saya bisa menguji 7 *critical user journeys* secara otomatis (`TC-01` s/d `TC-07`): Kalkulator SK 15/2026 + error state, Checkout 3 langkah → BSZ → persistensi setelah `reload`, Filter Donasi & Empty State, Kubah Waktu Shalat → Layar Detail & Mutabaah, Al-Qur'an Mode Mushaf, Tasbih & Kompas Kiblat, serta Dark Mode & *zero horizontal overflow* di layar `390×844`. Di tim IT BAZNAS, test suite ini bisa langsung dijalankan di CI/CD (*GitHub Actions*) sebelum setiap rilis Ramadhan.

### Q5: *"Apa pendekatan Anda terhadap aksesibilitas (A11y) dan rendering teks Arab RTL di perangkat Android Indonesia yang beragam?"*
- **Jawaban Ringkas:** Banyak aplikasi lokal — termasuk temuan pada APK lama v1.1.9 — memaksa teks Arab memakai font Latin bawaan (*Roboto*) tanpa `dir="rtl"`, sehingga harakat saling bertabrakan atau tanda baca terbalik. Di `v2.0 Concept`, setiap ayat Al-Qur'an, niat zakat, hadis, dan dzikir memakai `dir="rtl"`, `lang="ar"`, font khusus `Amiri`, dan `line-height: 2.15` agar harakat lega. Selain itu, seluruh kontrol interaktif memakai target sentuh minimal `44×44 px`, *ARIA live regions* (`aria-live="polite"`) untuk hasil kalkulator & validasi error, toggle **Ukuran Teks (+8%)**, serta dukungan penuh **`prefers-reduced-motion`** baik dari OS maupun tombol pengaturan di Tab Akun.
