import { useEffect, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DesktopShowcaseWrapper } from './components/shell/DesktopShowcaseWrapper';
import { BottomNav } from './components/shell/BottomNav';
import { AuditModal } from './components/shell/AuditModal';
import { ToastBanner } from './components/shell/ToastBanner';
import { BackToTopButton } from './components/interactions/BackToTopButton';
import { BerandaTab } from './components/tabs/BerandaTab';
import { ZakatTab } from './components/tabs/ZakatTab';
import { QuranTab } from './components/tabs/QuranTab';
import { IbadahTab } from './components/tabs/IbadahTab';
import { AkunTab } from './components/tabs/AkunTab';
import { PrayerDetailView } from './components/ibadah/PrayerDetailView';
import { CheckoutModal } from './components/zakat/CheckoutModal';
import { BszPreviewModal } from './components/zakat/BszCardModal';

function AppShell() {
  const { activeTab, effectiveReducedMotion, prayerDetailId, closePrayerDetail, storageAvailable } =
    useApp();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Reset scroll smoothly to top when switching main tab
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab]);

  return (
    <DesktopShowcaseWrapper>
      <ToastBanner />

      {!storageAvailable ? (
        <div
          role="status"
          className="border-b px-4 py-2 text-center text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--status-warning-bg)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--status-warning-text)',
          }}
        >
          Penyimpanan lokal tidak tersedia; riwayat hanya bertahan selama sesi ini.
        </div>
      ) : null}

      <div
        ref={scrollContainerRef}
        className="noor-scroll relative flex-1 overflow-y-auto overflow-x-hidden"
      >
        {activeTab === 'beranda' ? <BerandaTab /> : null}
        {activeTab === 'zakat' ? <ZakatTab /> : null}
        {activeTab === 'quran' ? <QuranTab /> : null}
        {activeTab === 'ibadah' ? <IbadahTab /> : null}
        {activeTab === 'akun' ? <AkunTab /> : null}
      </div>

      <BackToTopButton
        scrollContainerRef={scrollContainerRef}
        reducedMotion={effectiveReducedMotion}
      />
      <BottomNav />

      {/* Fullscreen Prayer Detail Overlay (Ref #1 — triggered from Beranda 5 arch cards / countdown ring) */}
      {prayerDetailId ? (
        <PrayerDetailView initialPrayer={prayerDetailId} onClose={closePrayerDetail} />
      ) : null}

      {/* Modals */}
      <CheckoutModal />
      <BszPreviewModal />
      <AuditModal />
    </DesktopShowcaseWrapper>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
