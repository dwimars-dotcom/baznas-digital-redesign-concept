import { PRAYER_META, PRAYER_ORDER } from '../../data/baznasData';
import { triggerHaptic } from '../../lib/haptics';
import type { PrayerId } from '../../types';

const ARCH_ASSETS: Record<
  PrayerId,
  {
    imageUrl: string;
    glow: string;
  }
> = {
  subuh: {
    imageUrl: '/images/prayer/arch/01-fajr.webp',
    glow: 'rgba(10, 170, 75, 0.34)',
  },
  zuhur: {
    imageUrl: '/images/prayer/arch/02-dhuhr.webp',
    glow: 'rgba(252, 208, 60, 0.34)',
  },
  asar: {
    imageUrl: '/images/prayer/arch/03-asr.webp',
    glow: 'rgba(247, 173, 43, 0.34)',
  },
  maghrib: {
    imageUrl: '/images/prayer/arch/04-maghrib.webp',
    glow: 'rgba(234, 99, 37, 0.36)',
  },
  isya: {
    imageUrl: '/images/prayer/arch/05-isha.webp',
    glow: 'rgba(11, 81, 131, 0.44)',
  },
};

interface PrayerArchRowProps {
  times: Record<PrayerId, string>;
  completed: Record<PrayerId, boolean>;
  currentPrayer: PrayerId;
  onSelectPrayer: (prayer: PrayerId) => void;
}

/**
 * Barisan 5 Jendela Kubah Waktu Shalat (Full-Bleed WebP 420x748, Ref #3):
 * - Artwork full-bleed 100% dari puncak kubah hingga dasar (tanpa blok warna datar)
 * - Scrim tipis di bagian bawah agar teks nama shalat & jam tetap sangat tajam
 * - Menyatu mulus di atas dasar hijau gelap #05110F Hero Beranda
 */
export function PrayerArchRow({
  times,
  completed,
  currentPrayer,
  onSelectPrayer,
}: PrayerArchRowProps) {
  const completedCount = PRAYER_ORDER.filter((id) => completed[id]).length;

  return (
    <div data-testid="prayer-arch-panel" className="pt-1 pb-0.5">
      {/* Row Header */}
      <div className="mb-2.5 flex items-center justify-between px-0.5 text-[11px]">
        <span className="font-semibold text-white/92">Catat Waktu Shalat</span>
        <span
          className="tabular-nums rounded-full border border-white/10 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 backdrop-blur-sm"
          data-testid="home-prayer-count"
        >
          {completedCount}/5 tercatat
        </span>
      </div>

      {/* 5 Equal-Width Portrait Arch Windows (1:1.9) */}
      <div className="grid grid-cols-5 gap-2">
        {PRAYER_ORDER.map((id) => {
          const asset = ARCH_ASSETS[id];
          const meta = PRAYER_META[id];
          const isDone = completed[id];
          const isCurrent = id === currentPrayer;

          return (
            <div key={id} className="flex flex-col items-center">
              <button
                type="button"
                data-testid={`prayer-pill-${id}`}
                aria-label={`Buka detail waktu shalat ${meta.label} pukul ${times[id]}`}
                onClick={() => {
                  triggerHaptic('light');
                  onSelectPrayer(id);
                }}
                className="noor-pressable relative w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                style={{
                  aspectRatio: '100 / 190',
                  borderRadius: '999px 999px 10px 10px',
                  boxShadow: `0 8px 18px -4px ${asset.glow}, 0 0 0 1px rgba(255, 255, 255, 0.24)`,
                }}
              >
                {/* Full-Bleed 100% Arch Illustration */}
                <img
                  src={asset.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none block h-full w-full object-cover object-center"
                />

                {/* Subtle Bottom Contrast Scrim (zero solid cutoff) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(4, 16, 13, 0.64) 0%, rgba(4, 16, 13, 0.18) 28%, transparent 50%)',
                  }}
                />

                {/* Crisp White Prayer Name + Dynamic City Time */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center justify-end px-0.5 pb-2 text-center">
                  <span className="font-sans-ui text-[10px] leading-tight font-semibold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                    {meta.label}
                  </span>
                  <span className="font-sans-ui tabular-nums mt-0.5 text-[9px] leading-none font-medium text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                    {times[id]}
                  </span>
                </div>
              </button>

              {/* Fixed-Height Status Indicator Slot Below Card */}
              <div className="mt-2 flex h-2.5 items-center justify-center">
                {isDone ? (
                  <span
                    data-testid={`prayer-status-done-${id}`}
                    aria-label={`${meta.label} sudah dikerjakan`}
                    className="h-[3px] w-6 rounded-full"
                    style={{
                      backgroundColor: '#13AD48',
                      boxShadow: '0 0 8px rgba(19, 173, 72, 0.85)',
                    }}
                  />
                ) : isCurrent ? (
                  <span
                    data-testid={`prayer-status-current-${id}`}
                    aria-label={`Waktu shalat ${meta.label} sedang berlangsung`}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: '#42ACCC',
                      boxShadow: '0 0 6px rgba(66, 172, 204, 0.90)',
                    }}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
