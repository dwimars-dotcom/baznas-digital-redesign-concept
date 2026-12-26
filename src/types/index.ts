export type TabId = 'beranda' | 'zakat' | 'quran' | 'ibadah' | 'akun';

export type PrayerId = 'subuh' | 'zuhur' | 'asar' | 'maghrib' | 'isya';

export type CityId =
  | 'jakarta'
  | 'tangerang'
  | 'bandung'
  | 'surabaya'
  | 'yogyakarta'
  | 'makassar';

export type ZakatCategory =
  | 'zakat-penghasilan'
  | 'zakat-maal'
  | 'zakat-emas'
  | 'zakat-fitrah'
  | 'infak-program';

export type ZakatCalcMode = 'penghasilan' | 'maal' | 'emas' | 'fitrah';

export type PaymentMethod =
  | 'QRIS BAZNAS'
  | 'VA Bank Syariah Indonesia'
  | 'VA Bank Mandiri'
  | 'GoPay / OVO';

export interface MuzakiProfile {
  name: string;
  email: string;
  phone: string;
}

export interface UserPreferences {
  version: 1;
  theme: 'light' | 'dark';
  fontScale: 'normal' | 'large';
  reducedMotion: boolean;
  cityId: CityId;
  goldPricePerGram: number; // Default 1_550_000 (24K untuk Nishab 85g Maal/Emas)
  fitrahPerPerson: number; // Default 50_000 (acuan BAZNAS RI 2026)
  incomeNishabAnnual: number; // Default 91_681_728 (SK Ketua BAZNAS RI No. 15 Tahun 2026)
  prayerAudio: Record<PrayerId, boolean>;
  desktopFrameMode: 'mobile' | 'fullscreen';
  customCursorEnabled: boolean;
  muzakiProfile: MuzakiProfile;
}

export interface BszTransaction {
  id: string;
  bszNumber: string;
  category: ZakatCategory;
  title: string;
  programId?: string;
  amountIdr: number;
  muzakiName: string;
  muzakiEmail: string;
  paymentMethod: PaymentMethod;
  asnafAllocation: string;
  note?: string;
  createdAt: string;
  isSimulated: true;
}

export interface MutabaahState {
  version: 1;
  dateKey: string;
  prayersCompleted: Record<PrayerId, boolean>;
  ramadanDay: number;
  fastingDays: number[];
  quranLastRead: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number;
    progressPercent: number;
  };
  bookmarkedAyahs: string[];
  bookmarkedHadiths: string[];
}

export type TasbihBeadTheme = 'emerald' | 'agate' | 'pearl';
export type CounterTargetPreset = 33 | 66 | 99 | 100;

export interface TasbihState {
  version: 1;
  viewMode: 'beads' | 'counter';
  beadTheme: TasbihBeadTheme;
  activeDhikrIndex: number;
  targetCount: 33 | 99;
  counterTarget: CounterTargetPreset;
  dhikrCounts: number[];
  soundEnabled: boolean;
  freeCounter: number;
  totalSessionDhikr: number;
}

export interface CheckoutDraft {
  category: ZakatCategory;
  title: string;
  programId?: string;
  amountIdr: number;
  note?: string;
}

export interface CitySchedule {
  id: CityId;
  name: string;
  province: string;
  qiblaBearing: number;
  times: Record<PrayerId, string>;
}

export interface DonationProgram {
  id: string;
  title: string;
  category: 'Zakat' | 'Paket Ramadhan' | 'Pendidikan' | 'Kesehatan' | 'Kemanusiaan';
  organizer: string;
  collectedIdr: number;
  targetIdr: number;
  daysLeft: number;
  donorsCount: number;
  summary: string;
  imageUrl: string;
  badgeText: string;
}

export interface FiqhQaItem {
  id: string;
  question: string;
  badge: 'SK BAZNAS' | 'Wajib Zakat' | 'Fiqh Syariah' | 'Regulasi 3A';
  answer: string;
  reference: string;
  quickCalcMode?: ZakatCalcMode;
}
