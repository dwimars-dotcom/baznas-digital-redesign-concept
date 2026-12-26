import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  BszTransaction,
  CheckoutDraft,
  MutabaahState,
  PrayerId,
  TabId,
  TasbihState,
  UserPreferences,
  ZakatCalcMode,
} from '../types';
import {
  clearAllDemoData,
  createDefaultMutabaah,
  DEFAULT_PREFS,
  DEFAULT_TASBIH,
  DEFAULT_TRANSACTIONS,
  isStorageAvailable,
  loadMutabaah,
  loadPrefs,
  loadTasbih,
  loadTransactions,
  saveMutabaah,
  savePrefs,
  saveTasbih,
  saveTransactions,
} from '../lib/storage';
import {
  usePointerCapabilities,
  type PointerCapabilities,
} from '../components/interactions/PointerCapabilities';
import { PRAYER_META } from '../data/baznasData';

export type ZakatSubTab = 'kalkulator' | 'program' | 'asisten';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  zakatSubTab: ZakatSubTab;
  setZakatSubTab: (sub: ZakatSubTab) => void;
  calcMode: ZakatCalcMode;
  setCalcMode: (mode: ZakatCalcMode) => void;
  prefs: UserPreferences;
  updatePrefs: (updater: (prev: UserPreferences) => UserPreferences) => void;
  toggleTheme: () => void;
  transactions: BszTransaction[];
  addTransaction: (tx: BszTransaction) => void;
  mutabaah: MutabaahState;
  togglePrayerCheckIn: (prayer: PrayerId) => void;
  togglePrayerAudio: (prayer: PrayerId) => void;
  toggleTodayFasting: () => void;
  toggleBookmarkAyah: (key: string) => void;
  toggleBookmarkHadith: (id: string) => void;
  updateQuranLastRead: (surahNumber: number, surahName: string, ayahNumber: number) => void;
  prayerDetailId: PrayerId | null;
  openPrayerDetail: (prayer: PrayerId) => void;
  closePrayerDetail: () => void;
  tasbih: TasbihState;
  setTasbih: React.Dispatch<React.SetStateAction<TasbihState>>;
  checkoutDraft: CheckoutDraft | null;
  openCheckout: (draft: CheckoutDraft) => void;
  closeCheckout: () => void;
  previewBsz: BszTransaction | null;
  setPreviewBsz: (tx: BszTransaction | null) => void;
  auditModalOpen: boolean;
  setAuditModalOpen: (open: boolean) => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  resetDemoData: () => void;
  pointer: PointerCapabilities;
  effectiveReducedMotion: boolean;
  storageAvailable: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const pointer = usePointerCapabilities();

  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [zakatSubTab, setZakatSubTab] = useState<ZakatSubTab>('kalkulator');
  const [calcMode, setCalcMode] = useState<ZakatCalcMode>('penghasilan');

  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPrefs());
  const [transactions, setTransactions] = useState<BszTransaction[]>(() => loadTransactions());
  const [mutabaah, setMutabaah] = useState<MutabaahState>(() => loadMutabaah());
  const [tasbih, setTasbih] = useState<TasbihState>(() => loadTasbih());

  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft | null>(null);
  const [previewBsz, setPreviewBsz] = useState<BszTransaction | null>(null);
  const [prayerDetailId, setPrayerDetailId] = useState<PrayerId | null>(null);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const effectiveReducedMotion = prefs.reducedMotion || pointer.osReducedMotion;
  const storageAvailable = isStorageAvailable();

  // Sync theme, font scale, and reduced motion attributes on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', prefs.theme === 'dark');
    root.setAttribute('data-font-scale', prefs.fontScale);
    root.setAttribute('data-reduced-motion', effectiveReducedMotion ? 'true' : 'false');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#071A14' : '#064E3B');
    }
  }, [prefs.theme, prefs.fontScale, effectiveReducedMotion]);

  // Persist changes to versioned localStorage
  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveMutabaah(mutabaah);
  }, [mutabaah]);

  useEffect(() => {
    saveTasbih(tasbih);
  }, [tasbih]);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const updatePrefs = useCallback((updater: (prev: UserPreferences) => UserPreferences) => {
    setPrefs((prev) => updater(prev));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const addTransaction = useCallback((tx: BszTransaction) => {
    setTransactions((prev) => [tx, ...prev]);
  }, []);

  const togglePrayerCheckIn = useCallback(
    (prayer: PrayerId) => {
      const prayerLabel = PRAYER_META[prayer].label;
      setMutabaah((prev) => {
        const nextVal = !prev.prayersCompleted[prayer];
        showToast(
          nextVal
            ? `Shalat ${prayerLabel} tercatat selesai.`
            : `Tanda shalat ${prayerLabel} dibatalkan.`,
          'info'
        );
        return {
          ...prev,
          prayersCompleted: {
            ...prev.prayersCompleted,
            [prayer]: nextVal,
          },
        };
      });
    },
    [showToast]
  );

  const toggleTodayFasting = useCallback(() => {
    setMutabaah((prev) => {
      const day = prev.ramadanDay;
      const exists = prev.fastingDays.includes(day);
      const nextDays = exists
        ? prev.fastingDays.filter((d) => d !== day)
        : [...prev.fastingDays, day].sort((a, b) => a - b);
      showToast(
        exists
          ? `Catatan puasa Ramadhan hari ke-${day} dibatalkan.`
          : `Alhamdulillah, puasa hari ke-${day} tercatat!`,
        'success'
      );
      return {
        ...prev,
        fastingDays: nextDays,
      };
    });
  }, [showToast]);

  const toggleBookmarkAyah = useCallback(
    (key: string) => {
      setMutabaah((prev) => {
        const exists = prev.bookmarkedAyahs.includes(key);
        const next = exists
          ? prev.bookmarkedAyahs.filter((k) => k !== key)
          : [...prev.bookmarkedAyahs, key];
        showToast(exists ? 'Bookmark ayat dihapus.' : 'Ayat disimpan ke bookmark.', 'info');
        return {
          ...prev,
          bookmarkedAyahs: next,
        };
      });
    },
    [showToast]
  );

  const togglePrayerAudio = useCallback((prayer: PrayerId) => {
    setPrefs((prev) => ({
      ...prev,
      prayerAudio: {
        ...prev.prayerAudio,
        [prayer]: !prev.prayerAudio[prayer],
      },
    }));
  }, []);

  const toggleBookmarkHadith = useCallback(
    (id: string) => {
      setMutabaah((prev) => {
        const exists = prev.bookmarkedHadiths.includes(id);
        const next = exists
          ? prev.bookmarkedHadiths.filter((k) => k !== id)
          : [...prev.bookmarkedHadiths, id];
        showToast(exists ? 'Bookmark doa/hadis dihapus.' : 'Disimpan ke bookmark.', 'info');
        return {
          ...prev,
          bookmarkedHadiths: next,
        };
      });
    },
    [showToast]
  );

  const updateQuranLastRead = useCallback(
    (surahNumber: number, surahName: string, ayahNumber: number) => {
      setMutabaah((prev) => ({
        ...prev,
        quranLastRead: {
          surahNumber,
          surahName,
          ayahNumber,
          progressPercent: Math.min(100, Math.max(prev.quranLastRead.progressPercent, 32)),
        },
      }));
      showToast(`Terakhir dibaca: ${surahName} ayat ${ayahNumber}.`, 'success');
    },
    [showToast]
  );

  const openPrayerDetail = useCallback((prayer: PrayerId) => {
    setPrayerDetailId(prayer);
  }, []);

  const closePrayerDetail = useCallback(() => {
    setPrayerDetailId(null);
  }, []);

  const openCheckout = useCallback((draft: CheckoutDraft) => {
    setCheckoutDraft(draft);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutDraft(null);
  }, []);

  const resetDemoData = useCallback(() => {
    clearAllDemoData();
    setPrefs(DEFAULT_PREFS);
    setTransactions(DEFAULT_TRANSACTIONS);
    setMutabaah(createDefaultMutabaah());
    setTasbih(DEFAULT_TASBIH);
    showToast('Data simulasi dikembalikan ke kondisi awal.', 'info');
  }, [showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      zakatSubTab,
      setZakatSubTab,
      calcMode,
      setCalcMode,
      prefs,
      updatePrefs,
      toggleTheme,
      transactions,
      addTransaction,
      mutabaah,
      togglePrayerCheckIn,
      togglePrayerAudio,
      toggleTodayFasting,
      toggleBookmarkAyah,
      toggleBookmarkHadith,
      updateQuranLastRead,
      prayerDetailId,
      openPrayerDetail,
      closePrayerDetail,
      tasbih,
      setTasbih,
      checkoutDraft,
      openCheckout,
      closeCheckout,
      previewBsz,
      setPreviewBsz,
      auditModalOpen,
      setAuditModalOpen,
      toast,
      showToast,
      resetDemoData,
      pointer,
      effectiveReducedMotion,
      storageAvailable,
    }),
    [
      activeTab,
      zakatSubTab,
      calcMode,
      prefs,
      updatePrefs,
      toggleTheme,
      transactions,
      addTransaction,
      mutabaah,
      togglePrayerCheckIn,
      togglePrayerAudio,
      toggleTodayFasting,
      toggleBookmarkAyah,
      toggleBookmarkHadith,
      updateQuranLastRead,
      prayerDetailId,
      openPrayerDetail,
      closePrayerDetail,
      tasbih,
      checkoutDraft,
      openCheckout,
      closeCheckout,
      previewBsz,
      auditModalOpen,
      toast,
      showToast,
      resetDemoData,
      pointer,
      effectiveReducedMotion,
      storageAvailable,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
