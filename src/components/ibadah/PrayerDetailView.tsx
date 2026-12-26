import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCityById, PRAYER_META, PRAYER_ORDER } from '../../data/baznasData';
import { triggerHaptic } from '../../lib/haptics';
import type { PrayerId } from '../../types';

interface PrayerDetailViewProps {
  initialPrayer?: PrayerId;
  embedded?: boolean;
  onClose?: () => void;
}

const DETAIL_ASSETS: Record<
  PrayerId,
  {
    orderLabel: string;
    bgUrl: string;
    iconUrl: string;
    scrim: string;
  }
> = {
  subuh: {
    orderLabel: 'Waktu shalat ke-1',
    bgUrl: '/images/prayer/detail/fajr.webp',
    iconUrl: '/images/prayer/icons/fajr.png',
    scrim:
      'linear-gradient(to bottom, rgba(5, 22, 34, 0.34) 0%, rgba(5, 22, 34, 0.14) 52%, rgba(5, 22, 34, 0.20) 100%)',
  },
  zuhur: {
    orderLabel: 'Waktu shalat ke-2',
    bgUrl: '/images/prayer/detail/dhuhr.webp',
    iconUrl: '/images/prayer/icons/dhuhr.png',
    scrim:
      'linear-gradient(to bottom, rgba(7, 32, 46, 0.36) 0%, rgba(7, 32, 46, 0.22) 52%, rgba(7, 32, 46, 0.16) 100%)',
  },
  asar: {
    orderLabel: 'Waktu shalat ke-3',
    bgUrl: '/images/prayer/detail/asr.webp',
    iconUrl: '/images/prayer/icons/asr.png',
    scrim:
      'linear-gradient(to bottom, rgba(46, 22, 8, 0.34) 0%, rgba(46, 22, 8, 0.20) 52%, rgba(46, 22, 8, 0.16) 100%)',
  },
  maghrib: {
    orderLabel: 'Waktu shalat ke-4',
    bgUrl: '/images/prayer/detail/maghrib.webp',
    iconUrl: '/images/prayer/icons/maghrib.png',
    scrim:
      'linear-gradient(to bottom, rgba(24, 14, 38, 0.30) 0%, rgba(24, 14, 38, 0.12) 52%, rgba(24, 14, 38, 0.18) 100%)',
  },
  isya: {
    orderLabel: 'Waktu shalat ke-5',
    bgUrl: '/images/prayer/detail/isha.webp',
    iconUrl: '/images/prayer/icons/isha.png',
    scrim:
      'linear-gradient(to bottom, rgba(6, 12, 36, 0.26) 0%, rgba(6, 12, 36, 0.10) 52%, rgba(6, 12, 36, 0.18) 100%)',
  },
};

function computeCountdownDetails(
  hhmm: string,
  now: Date
): {
  headline: string;
  subtitle: string;
  progress: number;
} {
  const [h, m] = hhmm.split(':').map(Number);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);

  const diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);

  if (diffSec > 0) {
    const hrs = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    const formatted = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
      secs
    ).padStart(2, '0')}`;
    const progress = Math.max(0.14, Math.min(0.92, 1 - diffSec / (6 * 3600)));
    return {
      headline: formatted,
      subtitle: 'Sebelum dimulai',
      progress,
    };
  }

  const elapsedSec = Math.abs(diffSec);
  if (elapsedSec < 45 * 60) {
    const mins = Math.max(1, Math.floor(elapsedSec / 60));
    return {
      headline: 'Sedang Berlangsung',
      subtitle: `Masuk ${mins} menit lalu`,
      progress: 0.98,
    };
  }

  const hrsAgo = Math.floor(elapsedSec / 3600);
  const minsAgo = Math.floor((elapsedSec % 3600) / 60);
  return {
    headline: hrsAgo > 0 ? `Lewat ${hrsAgo} jam` : `Lewat ${minsAgo} mnt`,
    subtitle: 'Waktu shalat hari ini',
    progress: 1,
  };
}

/**
 * Layar Detail Waktu Shalat — Paket 3 (detail/{waktu}.webp + icons/{waktu}.png):
 * - Crossfade halus antar 5 latar 1170x1350 WebP
 * - Circular Countdown Ring putih bersih di zona langit atas (tidak menutupi siluet masjid)
 * - Kartu mengambang dengan ikon PNG khusus per waktu shalat, toggle adzan, mutabaah, & grid info 2x2
 */
export function PrayerDetailView({
  initialPrayer = 'maghrib',
  embedded = false,
  onClose,
}: PrayerDetailViewProps) {
  const { prefs, togglePrayerAudio, mutabaah, togglePrayerCheckIn, showToast } = useApp();

  const [selectedPrayer, setSelectedPrayer] = useState<PrayerId>(initialPrayer);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    setSelectedPrayer(initialPrayer);
  }, [initialPrayer]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const city = getCityById(prefs.cityId);
  const meta = PRAYER_META[selectedPrayer];
  const asset = DETAIL_ASSETS[selectedPrayer];
  const timeStr = city.times[selectedPrayer];
  const countdown = computeCountdownDetails(timeStr, now);
  const isAudioOn = prefs.prayerAudio[selectedPrayer];
  const isCompleted = mutabaah.prayersCompleted[selectedPrayer];

  const currentIndex = PRAYER_ORDER.indexOf(selectedPrayer);
  const goPrev = () => {
    triggerHaptic('light');
    const prevIdx = (currentIndex - 1 + PRAYER_ORDER.length) % PRAYER_ORDER.length;
    setSelectedPrayer(PRAYER_ORDER[prevIdx]);
  };
  const goNext = () => {
    triggerHaptic('light');
    const nextIdx = (currentIndex + 1) % PRAYER_ORDER.length;
    setSelectedPrayer(PRAYER_ORDER[nextIdx]);
  };

  // Clean White Circular Countdown Ring Geometry positioned in upper sky
  const r = 72;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - countdown.progress);
  const angleRad = (countdown.progress * 360 - 90) * (Math.PI / 180);
  const dotX = 88 + r * Math.cos(angleRad);
  const dotY = 88 + r * Math.sin(angleRad);

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  return (
    <div
      data-testid={embedded ? 'ibadah-shalat-view' : 'prayer-detail-screen'}
      className={
        embedded
          ? 'overflow-hidden rounded-[26px] border'
          : 'noor-scroll absolute inset-0 z-40 flex flex-col overflow-y-auto'
      }
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: embedded ? 'var(--border-subtle)' : undefined,
      }}
    >
      {/* TOP ATMOSPHERIC HERO (~13:15 ratio, 5 crossfading WebP backgrounds) */}
      <div
        className={`relative overflow-hidden text-white ${
          embedded ? 'min-h-[390px] pt-4 pb-28' : 'safe-top frame-safe-hero min-h-[458px] pb-32'
        }`}
      >
        {/* Crossfading Stack of 5 Detail Backgrounds (zero flash on switch!) */}
        {PRAYER_ORDER.map((id) => (
          <img
            key={id}
            src={DETAIL_ASSETS[id].bgUrl}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none transition-opacity duration-500 ${
              id === selectedPrayer ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Adaptive Top Contrast Scrim (especially helpful for bright Dhuhr & Asr skies) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-500"
          style={{ background: asset.scrim }}
        />

        {/* Top Bar */}
        <div className="relative z-20 flex items-center justify-between px-4">
          {!embedded && onClose ? (
            <button
              type="button"
              data-testid="prayer-detail-back-btn"
              aria-label="Kembali ke Beranda"
              onClick={() => {
                triggerHaptic('light');
                onClose();
              }}
              className="noor-pressable flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-md"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <span className="rounded-full border border-white/20 bg-black/25 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
              Imsak {city.times.subuh} · Iftar {city.times.maghrib}
            </span>
          )}

          <h2 className="text-sm font-bold tracking-wide text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
            Waktu Shalat
          </h2>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Waktu shalat sebelumnya"
              data-testid="prayer-detail-prev-btn"
              onClick={goPrev}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-md"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Waktu shalat berikutnya"
              data-testid="prayer-detail-next-btn"
              onClick={goNext}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-md"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Clean White Circular Countdown Ring in Upper Sky Zone (above hills & mosque silhouette) */}
        <div className="relative z-20 mt-3 flex flex-col items-center justify-center px-4">
          <div className="relative flex h-[174px] w-[174px] items-center justify-center">
            <svg viewBox="0 0 176 176" className="h-full w-full overflow-visible">
              <defs>
                <filter id="detail-ring-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx="88"
                cy="88"
                r={r}
                fill="rgba(0, 0, 0, 0.14)"
                stroke="rgba(255, 255, 255, 0.30)"
                strokeWidth="5"
              />
              <circle
                cx="88"
                cy="88"
                r={r}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 88 88)"
                filter="url(#detail-ring-glow)"
                className="transition-all duration-500"
              />
              <circle
                cx={dotX}
                cy={dotY}
                r="5"
                fill="#FFFFFF"
                filter="url(#detail-ring-glow)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span
                data-testid="prayer-detail-countdown"
                className="tabular-nums text-[22px] leading-tight font-extrabold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
              >
                {countdown.headline}
              </span>
              <span className="mt-1 text-[11px] font-medium text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
                {countdown.subtitle}
              </span>
            </div>
          </div>

          {/* 5 Prayer Quick Switcher Pills */}
          <div className="mt-3 flex items-center gap-1 rounded-full border border-white/20 bg-black/28 p-1 backdrop-blur-md">
            {PRAYER_ORDER.map((id) => {
              const active = id === selectedPrayer;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`prayer-detail-pill-${id}`}
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedPrayer(id);
                  }}
                  className="rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-colors"
                  style={{
                    backgroundColor: active ? '#FFFFFF' : 'transparent',
                    color: active ? '#064E3B' : 'rgba(255,255,255,0.92)',
                  }}
                >
                  {PRAYER_META[id].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM FLOATING CARD WITH CUSTOM PRAYER PNG ICON + 2x2 INFO GRID */}
      <div className={`relative z-20 -mt-12 px-4 ${embedded ? 'pb-5' : 'pb-12'}`}>
        <div
          className="rounded-[24px] border p-4.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Soft Icon Container displaying custom icons/{waktu}.png cleanly in Light & Dark */}
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border p-2"
                style={{
                  backgroundColor:
                    prefs.theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'var(--bg-zakat-mint)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <img
                  src={asset.iconUrl}
                  alt={`Ikon waktu ${meta.label}`}
                  className="h-8 w-8 object-contain"
                />
              </div>

              <div>
                <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {asset.orderLabel}
                </p>
                <h3
                  data-testid="prayer-detail-title"
                  className="tabular-nums mt-0.5 text-lg font-extrabold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {meta.label} pukul {timeStr}
                </h3>
              </div>
            </div>

            {/* Bell Adzan Toggle */}
            <button
              type="button"
              data-testid={`prayer-audio-toggle-${selectedPrayer}`}
              aria-pressed={isAudioOn}
              aria-label={`Pengingat adzan ${meta.label}`}
              onClick={() => {
                triggerHaptic('light');
                togglePrayerAudio(selectedPrayer);
                showToast(
                  isAudioOn
                    ? `Pengingat adzan ${meta.label} dimatikan.`
                    : `Pengingat adzan ${meta.label} diaktifkan.`,
                  'info'
                );
              }}
              className="noor-pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors"
              style={{
                backgroundColor: isAudioOn ? 'var(--bg-zakat-mint)' : 'var(--bg-surface-subtle)',
                borderColor: isAudioOn ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                color: isAudioOn ? 'var(--brand-emerald)' : 'var(--text-muted)',
              }}
            >
              {isAudioOn ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            </button>
          </div>

          {/* Mutabaah Check-in Button */}
          <button
            type="button"
            data-testid={`prayer-detail-checkin-${selectedPrayer}`}
            onClick={() => {
              triggerHaptic('medium');
              togglePrayerCheckIn(selectedPrayer);
            }}
            className="noor-pressable mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full text-xs font-bold transition-colors"
            style={{
              backgroundColor: isCompleted
                ? 'var(--status-success-bg)'
                : 'var(--brand-emerald-deep)',
              color: isCompleted ? 'var(--status-success-text)' : '#FFFFFF',
            }}
          >
            <Check className="h-4 w-4" />
            {isCompleted
              ? `Alhamdulillah, Shalat ${meta.label} Tercatat`
              : `Tandai Sudah Shalat ${meta.label} (Mutabaah)`}
          </button>
        </div>

        {/* 2x2 Info Grid below Floating Card */}
        <div
          className="mt-4 grid grid-cols-2 overflow-hidden rounded-[22px] border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="border-r border-b p-3.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Tanggal
            </span>
            <p className="mt-1 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {todayFormatted}
            </p>
            <p
              className="mt-0.5 text-[10px] font-semibold"
              style={{ color: 'var(--brand-emerald)' }}
            >
              {mutabaah.ramadanDay} Ramadhan 1448 H
            </p>
          </div>

          <div className="border-b p-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Zona Waktu
            </span>
            <p className="mt-1 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              WIB (GMT+7)
            </p>
            <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Kemenag RI · Sihat
            </p>
          </div>

          <div className="border-r p-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <span
              className="flex items-center gap-1 text-[11px] font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              <Compass className="h-3 w-3" style={{ color: 'var(--brand-emerald)' }} />
              Arah Kiblat
            </span>
            <p
              className="tabular-nums mt-1 text-xs font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {city.qiblaBearing}° NW
            </p>
          </div>

          <div className="p-3.5">
            <span
              className="flex items-center gap-1 text-[11px] font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              <MapPin className="h-3 w-3" style={{ color: 'var(--brand-emerald)' }} />
              Lokasi Kota
            </span>
            <p className="mt-1 truncate text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {city.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
