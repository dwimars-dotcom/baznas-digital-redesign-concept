import type {
  BszTransaction,
  MutabaahState,
  TasbihState,
  UserPreferences,
} from '../types';
import { getTodayDateKey, sanitizePlainText } from './format';

const STORAGE_KEYS = {
  PREFS: 'baznas_v2_prefs',
  TRANSACTIONS: 'baznas_v2_transactions',
  MUTABAAH: 'baznas_v2_mutabaah',
  TASBIH: 'baznas_v2_tasbih',
} as const;

const MAX_TRANSACTIONS = 100;

export const SK_BAZNAS_15_2026 = {
  label: 'SK Ketua BAZNAS RI No. 15 Tahun 2026',
  annualNishabIdr: 91_681_728,
  monthlyNishabIdr: 7_640_144,
  rate: 0.025,
  note: 'Dapat disesuaikan secara mandiri saat SK 2027/1448 H terbit.',
} as const;

export const DEFAULT_PREFS: UserPreferences = {
  version: 1,
  theme: 'light',
  fontScale: 'normal',
  reducedMotion: false,
  cityId: 'tangerang',
  goldPricePerGram: 1_550_000,
  fitrahPerPerson: 50_000,
  incomeNishabAnnual: SK_BAZNAS_15_2026.annualNishabIdr,
  prayerAudio: {
    subuh: true,
    zuhur: false,
    asar: false,
    maghrib: true,
    isya: false,
  },
  desktopFrameMode: 'mobile',
  customCursorEnabled: false,
  muzakiProfile: {
    name: 'Agus Dwi Marsono',
    email: 'agus.muzaki@demo.id',
    phone: '0812-0000-1448',
  },
};

export const DEFAULT_TRANSACTIONS: BszTransaction[] = [
  {
    id: 'demo-seed-1',
    bszNumber: 'BSZ-1448H-DEMO-060148',
    category: 'zakat-penghasilan',
    title: 'Zakat Penghasilan — Ramadhan 1448 H',
    amountIdr: 250_000,
    muzakiName: 'Agus Dwi Marsono',
    muzakiEmail: 'agus.muzaki@demo.id',
    paymentMethod: 'QRIS BAZNAS',
    asnafAllocation: '8 Asnaf Sesuai Syariat (QS. At-Taubah: 60)',
    note: 'Zakat profesi bulanan (simulasi demo)',
    createdAt: '2026-12-26T05:15:00.000Z',
    isSimulated: true,
  },
];

export function createDefaultMutabaah(): MutabaahState {
  return {
    version: 1,
    dateKey: getTodayDateKey(),
    prayersCompleted: {
      subuh: true,
      zuhur: true,
      asar: false,
      maghrib: false,
      isya: false,
    },
    ramadanDay: 6,
    fastingDays: [1, 2, 3, 4, 5, 6],
    quranLastRead: {
      surahNumber: 2,
      surahName: 'Al-Baqarah',
      ayahNumber: 183,
      progressPercent: 24,
    },
    bookmarkedAyahs: ['2:183', '9:60'],
    bookmarkedHadiths: ['hd-01'],
  };
}

export const DEFAULT_TASBIH: TasbihState = {
  version: 1,
  viewMode: 'beads',
  beadTheme: 'emerald',
  activeDhikrIndex: 0,
  targetCount: 33,
  counterTarget: 100,
  dhikrCounts: [0, 0, 0, 0, 0],
  soundEnabled: true,
  freeCounter: 33,
  totalSessionDhikr: 0,
};

let storageAvailableCache: boolean | null = null;

export function isStorageAvailable(): boolean {
  if (storageAvailableCache !== null) return storageAvailableCache;
  try {
    const testKey = '__baznas_v2_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    storageAvailableCache = true;
  } catch {
    storageAvailableCache = false;
  }
  return storageAvailableCache;
}

function readJson<T>(key: string, fallback: T): T {
  if (!isStorageAvailable()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadPrefs(): UserPreferences {
  const saved = readJson<Partial<UserPreferences>>(STORAGE_KEYS.PREFS, {});
  if (saved.version !== 1) return DEFAULT_PREFS;
  const rawProfile = saved.muzakiProfile ?? DEFAULT_PREFS.muzakiProfile;
  return {
    ...DEFAULT_PREFS,
    ...saved,
    goldPricePerGram:
      typeof saved.goldPricePerGram === 'number' && Number.isFinite(saved.goldPricePerGram)
        ? Math.max(100_000, Math.min(50_000_000, Math.round(saved.goldPricePerGram)))
        : DEFAULT_PREFS.goldPricePerGram,
    fitrahPerPerson:
      typeof saved.fitrahPerPerson === 'number' && Number.isFinite(saved.fitrahPerPerson)
        ? Math.max(10_000, Math.min(1_000_000, Math.round(saved.fitrahPerPerson)))
        : DEFAULT_PREFS.fitrahPerPerson,
    prayerAudio: {
      ...DEFAULT_PREFS.prayerAudio,
      ...(saved.prayerAudio ?? {}),
    },
    muzakiProfile: {
      name:
        sanitizePlainText(String(rawProfile.name ?? ''), 80) || DEFAULT_PREFS.muzakiProfile.name,
      email:
        sanitizePlainText(String(rawProfile.email ?? ''), 100) || DEFAULT_PREFS.muzakiProfile.email,
      phone:
        sanitizePlainText(String(rawProfile.phone ?? ''), 30) || DEFAULT_PREFS.muzakiProfile.phone,
    },
  };
}

export function savePrefs(prefs: UserPreferences): boolean {
  return writeJson(STORAGE_KEYS.PREFS, prefs);
}

export function loadTransactions(): BszTransaction[] {
  const saved = readJson<unknown>(STORAGE_KEYS.TRANSACTIONS, DEFAULT_TRANSACTIONS);
  if (!Array.isArray(saved)) return DEFAULT_TRANSACTIONS;
  return saved
    .filter(
      (item): item is BszTransaction =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as BszTransaction).id === 'string' &&
        typeof (item as BszTransaction).bszNumber === 'string' &&
        typeof (item as BszTransaction).amountIdr === 'number' &&
        Number.isFinite((item as BszTransaction).amountIdr) &&
        (item as BszTransaction).amountIdr >= 0
    )
    .slice(0, MAX_TRANSACTIONS)
    .map((tx) => ({
      ...tx,
      id: sanitizePlainText(tx.id, 64),
      bszNumber: sanitizePlainText(tx.bszNumber, 40),
      title: sanitizePlainText(tx.title, 120),
      muzakiName: sanitizePlainText(tx.muzakiName, 80),
      muzakiEmail: sanitizePlainText(tx.muzakiEmail, 100),
      asnafAllocation: sanitizePlainText(tx.asnafAllocation, 120),
      note: tx.note ? sanitizePlainText(tx.note, 160) : undefined,
      isSimulated: true,
    }));
}

export function saveTransactions(txs: BszTransaction[]): boolean {
  return writeJson(STORAGE_KEYS.TRANSACTIONS, txs.slice(0, MAX_TRANSACTIONS));
}

export function loadMutabaah(): MutabaahState {
  const fallback = createDefaultMutabaah();
  const saved = readJson<Partial<MutabaahState>>(STORAGE_KEYS.MUTABAAH, fallback);
  if (saved.version !== 1) return fallback;
  return {
    ...fallback,
    ...saved,
    prayersCompleted: {
      ...fallback.prayersCompleted,
      ...(saved.prayersCompleted ?? {}),
    },
    quranLastRead: {
      ...fallback.quranLastRead,
      ...(saved.quranLastRead ?? {}),
    },
    fastingDays: Array.isArray(saved.fastingDays) ? saved.fastingDays : fallback.fastingDays,
    bookmarkedAyahs: Array.isArray(saved.bookmarkedAyahs)
      ? saved.bookmarkedAyahs
      : fallback.bookmarkedAyahs,
    bookmarkedHadiths: Array.isArray(saved.bookmarkedHadiths)
      ? saved.bookmarkedHadiths
      : fallback.bookmarkedHadiths,
  };
}

export function saveMutabaah(state: MutabaahState): boolean {
  return writeJson(STORAGE_KEYS.MUTABAAH, state);
}

export function loadTasbih(): TasbihState {
  const saved = readJson<Partial<TasbihState>>(STORAGE_KEYS.TASBIH, DEFAULT_TASBIH);
  if (saved.version !== 1) return DEFAULT_TASBIH;
  const viewMode = saved.viewMode === 'counter' ? 'counter' : 'beads';
  const beadTheme =
    saved.beadTheme === 'agate' || saved.beadTheme === 'pearl' ? saved.beadTheme : 'emerald';
  const targetCount = saved.targetCount === 99 ? 99 : 33;
  const counterTarget =
    saved.counterTarget === 33 ||
    saved.counterTarget === 66 ||
    saved.counterTarget === 99 ||
    saved.counterTarget === 100
      ? saved.counterTarget
      : 100;
  const dhikrCounts =
    Array.isArray(saved.dhikrCounts) && saved.dhikrCounts.length === 5
      ? saved.dhikrCounts.map((n) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0))
      : DEFAULT_TASBIH.dhikrCounts;
  const activeDhikrIndex =
    typeof saved.activeDhikrIndex === 'number' && saved.activeDhikrIndex >= 0 && saved.activeDhikrIndex < 5
      ? saved.activeDhikrIndex
      : 0;
  return {
    version: 1,
    viewMode,
    beadTheme,
    activeDhikrIndex,
    targetCount,
    counterTarget,
    dhikrCounts,
    soundEnabled: typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : true,
    freeCounter:
      typeof saved.freeCounter === 'number' && Number.isFinite(saved.freeCounter)
        ? Math.max(0, Math.round(saved.freeCounter))
        : DEFAULT_TASBIH.freeCounter,
    totalSessionDhikr:
      typeof saved.totalSessionDhikr === 'number' && Number.isFinite(saved.totalSessionDhikr)
        ? Math.max(0, Math.round(saved.totalSessionDhikr))
        : 0,
  };
}

export function saveTasbih(state: TasbihState): boolean {
  return writeJson(STORAGE_KEYS.TASBIH, state);
}

export function clearAllDemoData(): void {
  if (!isStorageAvailable()) return;
  Object.values(STORAGE_KEYS).forEach((key) => {
    window.localStorage.removeItem(key);
  });
}
