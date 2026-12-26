import type { CitySchedule, DonationProgram, FiqhQaItem, PrayerId } from '../types';

export const PRAYER_META: Record<
  PrayerId,
  {
    id: PrayerId;
    label: string;
  }
> = {
  subuh: { id: 'subuh', label: 'Subuh' },
  zuhur: { id: 'zuhur', label: 'Dzuhur' },
  asar: { id: 'asar', label: 'Ashar' },
  maghrib: { id: 'maghrib', label: 'Maghrib' },
  isya: { id: 'isya', label: 'Isya' },
};

export const PRAYER_ORDER: PrayerId[] = ['subuh', 'zuhur', 'asar', 'maghrib', 'isya'];

export const CITY_SCHEDULES: CitySchedule[] = [
  {
    id: 'tangerang',
    name: 'Kab. Tangerang',
    province: 'Banten',
    qiblaBearing: 295.2,
    times: {
      subuh: '04:41',
      zuhur: '12:04',
      asar: '15:15',
      maghrib: '18:08',
      isya: '19:17',
    },
  },
  {
    id: 'jakarta',
    name: 'DKI Jakarta',
    province: 'Jakarta',
    qiblaBearing: 295.1,
    times: {
      subuh: '04:40',
      zuhur: '12:03',
      asar: '15:14',
      maghrib: '18:07',
      isya: '19:16',
    },
  },
  {
    id: 'bandung',
    name: 'Kota Bandung',
    province: 'Jawa Barat',
    qiblaBearing: 295.1,
    times: {
      subuh: '04:38',
      zuhur: '12:00',
      asar: '15:12',
      maghrib: '18:05',
      isya: '19:14',
    },
  },
  {
    id: 'yogyakarta',
    name: 'DI Yogyakarta',
    province: 'Yogyakarta',
    qiblaBearing: 294.7,
    times: {
      subuh: '04:27',
      zuhur: '11:49',
      asar: '15:02',
      maghrib: '17:55',
      isya: '19:04',
    },
  },
  {
    id: 'surabaya',
    name: 'Kota Surabaya',
    province: 'Jawa Timur',
    qiblaBearing: 294.0,
    times: {
      subuh: '04:17',
      zuhur: '11:39',
      asar: '14:52',
      maghrib: '17:44',
      isya: '18:53',
    },
  },
  {
    id: 'makassar',
    name: 'Kota Makassar',
    province: 'Sulawesi Selatan',
    qiblaBearing: 292.4,
    times: {
      subuh: '04:50',
      zuhur: '12:12',
      asar: '15:25',
      maghrib: '18:16',
      isya: '19:25',
    },
  },
];

export function getCityById(id: string): CitySchedule {
  return CITY_SCHEDULES.find((c) => c.id === id) ?? CITY_SCHEDULES[0];
}

export function getNextPrayerInfo(schedule: CitySchedule): {
  nextPrayer: PrayerId;
  currentPrayer: PrayerId;
  remainingText: string;
  progressRatio: number;
} {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const parseMinutes = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };

  const slots = PRAYER_ORDER.map((id) => ({
    id,
    mins: parseMinutes(schedule.times[id]),
  }));

  for (let i = 0; i < slots.length; i++) {
    if (nowMinutes < slots[i].mins) {
      const prev = i === 0 ? { id: 'isya' as PrayerId, mins: slots[4].mins - 1440 } : slots[i - 1];
      const diff = slots[i].mins - nowMinutes;
      const span = Math.max(1, slots[i].mins - prev.mins);
      const elapsed = Math.max(0, nowMinutes - prev.mins);
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      return {
        nextPrayer: slots[i].id,
        currentPrayer: prev.id,
        remainingText: h > 0 ? `${h} jam ${m} mnt lagi` : `${m} menit lagi`,
        progressRatio: Math.min(0.96, Math.max(0.08, elapsed / span)),
      };
    }
  }

  // After Isya -> waiting for tomorrow's Subuh
  const diffToSubuh = 1440 - nowMinutes + slots[0].mins;
  const h = Math.floor(diffToSubuh / 60);
  const m = diffToSubuh % 60;
  return {
    nextPrayer: 'subuh',
    currentPrayer: 'isya',
    remainingText: `${h} jam ${m} mnt lagi`,
    progressRatio: 0.72,
  };
}

export const VERSE_OF_THE_DAY = {
  surahName: 'At-Taubah',
  surahNumber: 9,
  ayahNumber: 103,
  arabic: 'خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِمْ بِهَا',
  translation:
    'Ambillah zakat dari sebagian harta mereka, dengan zakat itu kamu membersihkan dan menyucikan mereka.',
};

export const DONATION_PROGRAMS: DonationProgram[] = [
  {
    id: 'prog-paket-ramadhan',
    title: 'Paket Logistik Keluarga Ramadhan 1448 H',
    category: 'Paket Ramadhan',
    organizer: 'BAZNAS RI · Distribusi Nasional',
    collectedIdr: 842_500_000,
    targetIdr: 1_000_000_000,
    daysLeft: 18,
    donorsCount: 4128,
    summary:
      'Bantuan paket bahan pokok bergizi bagi keluarga prasejahtera di 34 provinsi selama Ramadhan.',
    imageUrl: '/images/campaigns/01-ramadan-family-care-package.webp',
    badgeText: 'Prioritas Ramadhan',
  },
  {
    id: 'prog-hidangan-berkah',
    title: 'Hidangan Berkah Berbuka & Sahur Mustahik',
    category: 'Paket Ramadhan',
    organizer: 'BAZNAS RI · Layanan Aktif',
    collectedIdr: 418_200_000,
    targetIdr: 500_000_000,
    daysLeft: 12,
    donorsCount: 2890,
    summary:
      'Penyediaan ribuan porsi berbuka puasa dan sahur bergizi untuk pekerja informal, musafir, dan duafa.',
    imageUrl: '/images/campaigns/02-blessed-iftar-meal.webp',
    badgeText: 'Hampir Tercapai',
  },
  {
    id: 'prog-zakat-fitrah-1448',
    title: 'Penyaluran Zakat Fitrah Pelosok & 3T',
    category: 'Zakat',
    organizer: 'BAZNAS RI · Pengumpulan Zakat',
    collectedIdr: 625_000_000,
    targetIdr: 900_000_000,
    daysLeft: 24,
    donorsCount: 5412,
    summary:
      'Penyaluran beras zakat fitrah petani lokal binaan BAZNAS untuk mustahik di wilayah tertinggal dan terluar.',
    imageUrl: '/images/campaigns/03-zakat-fitrah-rice-harvest.webp',
    badgeText: 'Wajib Fitrah',
  },
  {
    id: 'prog-beasiswa-cendekia',
    title: 'Beasiswa Cendekia BAZNAS (BCB) Nusantara',
    category: 'Pendidikan',
    organizer: 'Lembaga Beasiswa BAZNAS',
    collectedIdr: 510_400_000,
    targetIdr: 750_000_000,
    daysLeft: 30,
    donorsCount: 1965,
    summary:
      'Dukungan biaya pendidikan dan pembinaan mahasiswa berprestasi dari keluarga kurang mampu.',
    imageUrl: '/images/campaigns/04-islamic-education-scholarship.webp',
    badgeText: 'Investasi Ilmu',
  },
  {
    id: 'prog-rumah-sehat',
    title: 'Layanan Kesehatan Gratis Rumah Sehat BAZNAS',
    category: 'Kesehatan',
    organizer: 'Rumah Sehat BAZNAS (RSB)',
    collectedIdr: 289_000_000,
    targetIdr: 600_000_000,
    daysLeft: 21,
    donorsCount: 1420,
    summary:
      'Operasional layanan pemeriksaan, persalinan, dan obat-obatan tanpa biaya untuk mustahik terdaftar.',
    imageUrl: '/images/campaigns/05-free-community-health-clinic.webp',
    badgeText: 'Layanan Medis',
  },
  {
    id: 'prog-tanggap-bencana',
    title: 'BAZNAS Tanggap Bencana — Siaga Kemanusiaan',
    category: 'Kemanusiaan',
    organizer: 'BAZNAS Tanggap Bencana (BTB)',
    collectedIdr: 735_800_000,
    targetIdr: 800_000_000,
    daysLeft: 9,
    donorsCount: 3670,
    summary:
      'Dana siap salur untuk evakuasi cepat, dapur umum, dan pemulihan pascabencana di wilayah terdampak.',
    imageUrl: '/images/campaigns/06-humanitarian-emergency-response.webp',
    badgeText: 'Siaga Darurat',
  },
];

export const ZAKAT_FIQH_QA: FiqhQaItem[] = [
  {
    id: 'qa-sk-15-2026',
    question: 'Berapa batas nishab Zakat Penghasilan resmi BAZNAS RI terbaru?',
    badge: 'SK BAZNAS',
    answer:
      'Merujuk SK Ketua BAZNAS RI No. 15 Tahun 2026, nishab zakat pendapatan/jasa ditetapkan sebesar Rp91.681.728 per tahun atau Rp7.640.144 per bulan dengan kadar zakat 2,5%. Angka acuan di aplikasi ini dapat disesuaikan apabila SK tahun 2027/1448 H telah terbit.',
    reference: 'SK Ketua BAZNAS RI No. 15 Tahun 2026',
    quickCalcMode: 'penghasilan',
  },
  {
    id: 'qa-fitrah',
    question: 'Berapa besaran Zakat Fitrah dan kapan waktu terbaik menunaikannya?',
    badge: 'Wajib Zakat',
    answer:
      'Zakat Fitrah setara 2,5 kg atau 3,5 liter beras makanan pokok per jiwa. Acuan BAZNAS RI 2026 sebesar Rp50.000/jiwa (dapat disesuaikan sesuai SK BAZNAS daerah). Zakat Fitrah dapat ditunaikan sejak awal Ramadhan dan paling lambat sebelum pelaksanaan Shalat Idulfitri.',
    reference: 'PMA No. 52 Tahun 2014 & Acuan BAZNAS RI',
    quickCalcMode: 'fitrah',
  },
  {
    id: 'qa-maal-emas',
    question: 'Apa syarat wajib Zakat Maal (tabungan/investasi) dan Zakat Emas?',
    badge: 'Fiqh Syariah',
    answer:
      'Harta simpanan atau emas 24K wajib dizakati sebesar 2,5% apabila kepemilikannya penuh, mencapai nishab minimal 85 gram emas (setara Rp131.750.000 pada asumsi Rp1.550.000/gram), serta telah dimiliki selama 1 tahun hijriah (haul).',
    reference: 'Fatwa MUI & Standar Kalkulator BAZNAS RI',
    quickCalcMode: 'maal',
  },
  {
    id: 'qa-8-asnaf',
    question: 'Siapa saja 8 golongan (Asnaf) yang berhak menerima Zakat?',
    badge: 'Fiqh Syariah',
    answer:
      'Sesuai QS. At-Taubah ayat 60, zakat hanya disalurkan kepada 8 Asnaf: Fakir, Miskin, Amil, Mualaf, Riqab, Gharimin (orang berutang untuk kebutuhan dasar), Fisabilillah, dan Ibnu Sabil (musafir kehabisan bekal).',
    reference: 'QS. At-Taubah (9): 60',
  },
  {
    id: 'qa-3a',
    question: 'Apa makna prinsip 3A BAZNAS dan manfaat Bukti Setor Zakat (BSZ)?',
    badge: 'Regulasi 3A',
    answer:
      'BAZNAS menerapkan tata kelola 3A: Aman Syar’i (sesuai fiqh & fatwa MUI), Aman Regulasi (UU No. 23 Tahun 2011), dan Aman NKRI (penyaluran tepat sasaran tanpa konflik). BSZ resmi dari BAZNAS juga dapat digunakan sebagai pengurang penghasilan kena pajak (PKP) sesuai regulasi perpajakan RI.',
    reference: 'UU No. 23 Tahun 2011 tentang Pengelolaan Zakat',
  },
];

export const AUDIT_BEFORE_AFTER = [
  {
    id: 'audit-1',
    area: 'Lokalisasi Kalkulator Zakat',
    before:
      'Menggunakan template UK (muncul istilah ISA, Junior ISA, Child Trust Fund, dan input kripto dalam Poundsterling £).',
    after:
      '100% Standar BAZNAS RI dalam Rupiah: Penghasilan (SK Ketua BAZNAS No. 15/2026: Rp7.640.144/bln), Maal & Emas (Nishab 85g editable), Fitrah 1448 H (Rp50.000/jiwa editable) + status Wajib/Belum Nishab.',
  },
  {
    id: 'audit-2',
    area: 'Design System, Tipografi Arab, & Kebersihan Copy',
    before:
      'Ikon campur SVG Inggris & PNG typo (Zakaf_Fitrah.png, Icon_Campass.svg), hanya font Roboto tanpa font Arab, terjemahan kaku ("Doa Tambahkan Sukses", "saham dan saham"), dan teks developer bocor ("Live atau Sandbox").',
    after:
      '1 Design System "Noor Emerald" (Dual Mode), 1 keluarga ikon Lucide + SVG bersih, tipografi Fraunces + Plus Jakarta Sans (tabular-nums) + Amiri Arab RTL (line-height 2.15), ejaan Indonesia baku tunggal tanpa teks sandbox.',
  },
  {
    id: 'audit-3',
    area: 'Arsitektur Informasi & Alur Zakat',
    before:
      'Feature bloat dan menu generik menenggelamkan misi inti pengumpulan zakat.',
    after:
      '5 Bottom Nav terfokus (Beranda, Zakat, Al-Qur’an, Ibadah, Akun) dengan alur bayar zakat ≤ 3 langkah menuju Bukti Setor Zakat (BSZ) Digital.',
  },
  {
    id: 'audit-4',
    area: 'Transparansi 3A & Keamanan Android',
    before:
      'Visualisasi 3A dan 8 Asnaf belum menonjol; konfigurasi keamanan aplikasi mobile memerlukan pengerasan.',
    after:
      'Lencana 3A (Aman Syar’i • Aman Regulasi • Aman NKRI), kartu BSZ simulasi berlabel jujur, dashboard 8 Asnaf, Playwright E2E, serta AndroidManifest bersih (usesCleartextTraffic="false", allowBackup="false").',
  },
];
