import React from 'react';
import {
  BatteryFull,
  FileDiff,
  Maximize2,
  Moon,
  MousePointer2,
  ShieldCheck,
  Signal,
  Smartphone,
  Sun,
  Wifi,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomCursor } from '../interactions/CustomCursor';

interface DesktopShowcaseWrapperProps {
  children: React.ReactNode;
}

/**
 * Desktop Showcase Wrapper:
 * - >= 768px (non-native): Mobile Frame (390x844) + subtle mock status bar + side controls
 * - < 768px atau Android APK (Capacitor): 100% fullscreen native tanpa wrapper & tanpa custom cursor.
 */
export function DesktopShowcaseWrapper({ children }: DesktopShowcaseWrapperProps) {
  const {
    prefs,
    updatePrefs,
    toggleTheme,
    setAuditModalOpen,
    pointer,
    effectiveReducedMotion,
  } = useApp();

  const showDesktopWrapper = pointer.isDesktopViewport && !pointer.isNativeApp;
  const isFullscreenMode = prefs.desktopFrameMode === 'fullscreen';
  const customCursorActive =
    showDesktopWrapper &&
    pointer.canHoverFine &&
    prefs.customCursorEnabled &&
    !effectiveReducedMotion;

  // Mobile viewport (<768px) or Native Android APK -> 100% Native Fullscreen
  if (!showDesktopWrapper) {
    return (
      <div
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden p-4 lg:p-6"
      style={{ background: 'var(--stage-bg)' }}
    >
      <CustomCursor enabled={customCursorActive} />

      <div
        className={`flex w-full items-center justify-center gap-6 transition-all duration-300 ${
          isFullscreenMode ? 'max-w-[920px]' : 'max-w-[980px]'
        }`}
      >
        {/* Minimalist Side Showcase Controls */}
        <aside
          aria-label="Kontrol pratinjau desktop"
          className="hidden w-[300px] shrink-0 flex-col gap-4 rounded-[24px] border p-5 md:flex"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/icons/app-icon-512.png"
                alt="Ikon BAZNAS Digital"
                className="h-12 w-12 shrink-0 rounded-2xl border shadow-sm"
                style={{ borderColor: 'var(--border-gold)' }}
              />
              <div className="min-w-0">
                <div
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--status-info-bg)',
                    color: 'var(--status-info-text)',
                  }}
                >
                  <ShieldCheck className="h-3 w-3" />
                  Simulasi Demo
                </div>
                <h1
                  className="font-display mt-0.5 truncate text-lg leading-tight font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  BAZNAS Digital
                </h1>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Edisi Ramadhan 1448 H (v2.0 Concept). Portofolio redesain untuk{' '}
              <strong>Direktorat Digitalisasi dan IT BAZNAS RI</strong>.
            </p>
          </div>

          <div
            className="space-y-2 border-y py-3.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              data-testid="wrapper-frame-toggle"
              onClick={() =>
                updatePrefs((p) => ({
                  ...p,
                  desktopFrameMode: p.desktopFrameMode === 'mobile' ? 'fullscreen' : 'mobile',
                }))
              }
              className="noor-pressable flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="flex items-center gap-2">
                {isFullscreenMode ? (
                  <Smartphone className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
                ) : (
                  <Maximize2 className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
                )}
                {isFullscreenMode ? 'Kembali ke Bingkai 390×844' : 'Mode Layar Penuh'}
              </span>
              <span
                className="rounded-md px-2 py-0.5 text-[10px]"
                style={{
                  backgroundColor: 'var(--bg-zakat-mint)',
                  color: 'var(--brand-emerald)',
                }}
              >
                {isFullscreenMode ? 'Penuh' : '390×844'}
              </span>
            </button>

            <button
              type="button"
              data-testid="theme-toggle-btn"
              onClick={toggleTheme}
              className="noor-pressable flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="flex items-center gap-2">
                {prefs.theme === 'dark' ? (
                  <Sun className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
                ) : (
                  <Moon className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
                )}
                {prefs.theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              </span>
              <span
                className="rounded-md px-2 py-0.5 text-[10px]"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {prefs.theme === 'dark' ? 'Dark' : 'Light'}
              </span>
            </button>

            <button
              type="button"
              data-testid="wrapper-cursor-toggle"
              onClick={() =>
                updatePrefs((p) => ({
                  ...p,
                  customCursorEnabled: !p.customCursorEnabled,
                }))
              }
              className="noor-pressable flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="flex items-center gap-2">
                <MousePointer2 className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
                Kursor Kustom Desktop
              </span>
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: prefs.customCursorEnabled
                    ? 'var(--status-success-bg)'
                    : 'var(--bg-surface-subtle)',
                  color: prefs.customCursorEnabled
                    ? 'var(--status-success-text)'
                    : 'var(--text-muted)',
                }}
              >
                {prefs.customCursorEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              data-testid="open-audit-modal-btn"
              onClick={() => setAuditModalOpen(true)}
              className="noor-pressable flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-zakat-mint)',
                borderColor: 'var(--border-gold)',
                color: 'var(--brand-emerald)',
              }}
            >
              <span className="flex items-center gap-2">
                <FileDiff className="h-4 w-4" />
                Audit Before / After (v1.1.9)
              </span>
              <span className="text-[10px] font-bold">4 Poin</span>
            </button>
          </div>

          <div className="space-y-2 text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            <div className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Prinsip 3A BAZNAS RI
            </div>
            <p>Aman Syar&apos;i · Aman Regulasi · Aman NKRI</p>
            <p>
              Pada layar HP / Android APK, bingkai ini hilang otomatis dan aplikasi berjalan 100%
              fullscreen native tanpa kursor kustom.
            </p>
          </div>
        </aside>

        {/* Mobile Device Frame (390x844) or Fullscreen Web App Viewport */}
        <main
          data-framed={!isFullscreenMode ? 'true' : 'false'}
          aria-label="Pratinjau aplikasi BAZNAS Digital"
          className={`relative flex flex-col overflow-hidden transition-all duration-300 ${
            isFullscreenMode
              ? 'h-[88vh] w-full max-w-[560px] rounded-[28px] border'
              : 'h-[844px] max-h-[92vh] w-[390px] shrink-0 rounded-[44px] border-[7px]'
          }`}
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: isFullscreenMode ? 'var(--border-strong)' : '#10221C',
            boxShadow: isFullscreenMode
              ? 'var(--shadow-md)'
              : '0 28px 68px rgba(4, 24, 18, 0.38), 0 0 0 1px rgba(255,255,255,0.14)',
          }}
        >
          {/* Thin Mock Status Bar + Dynamic Island ONLY in 390x844 desktop framed mode */}
          {!isFullscreenMode ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-10 items-center justify-between px-6 pt-1 text-[11px] font-bold"
              style={{
                color: 'var(--text-primary)',
                textShadow: '0 1px 6px rgba(0,0,0,0.22)',
              }}
            >
              <span className="tabular-nums rounded-full bg-black/25 px-2 py-0.5 text-[10px] text-white backdrop-blur-md">
                09:41
              </span>
              <div className="h-[22px] w-[96px] rounded-full bg-black/90 shadow-inner" />
              <div className="flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-white backdrop-blur-md">
                <Signal className="h-3 w-3" />
                <Wifi className="h-3 w-3" />
                <BatteryFull className="h-3.5 w-3.5" />
              </div>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  );
}
