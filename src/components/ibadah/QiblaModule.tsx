import { useEffect, useState } from 'react';
import { CheckCircle2, Compass, MapPin, Navigation, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCityById } from '../../data/baznasData';
import { triggerHaptic } from '../../lib/haptics';

type QiblaMode = 'dinamis' | 'statis' | 'peta';

export function QiblaModule() {
  const { prefs } = useApp();
  const city = getCityById(prefs.cityId);
  const qiblaAngle = city.qiblaBearing; // ~295.2 deg NW for Tangerang/Jabodetabek

  const [mode, setMode] = useState<QiblaMode>('dinamis');
  // Device heading (0..360). Default 268 so user can slide/rotate onto 295 to trigger "Menghadap Kiblat"
  const [heading, setHeading] = useState<number>(272);
  const [sensorAvailable, setSensorAvailable] = useState(false);

  useEffect(() => {
    if (mode !== 'dinamis' || typeof window === 'undefined') return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      const deg =
        typeof webkitHeading === 'number'
          ? webkitHeading
          : typeof e.alpha === 'number'
            ? (360 - e.alpha) % 360
            : null;
      if (deg !== null && Number.isFinite(deg)) {
        setSensorAvailable(true);
        setHeading(Math.round(deg));
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [mode]);

  // Angular deviation between current heading and Qibla bearing
  const rawDiff = ((qiblaAngle - heading + 540) % 360) - 180;
  const absDiff = Math.abs(rawDiff);
  const isLockedOnQibla = mode === 'dinamis' && absDiff <= 3.5;

  // Dial rotation in Dynamic mode rotates north dial opposite to heading; Static mode stays North-up
  const dialRotation = mode === 'dinamis' ? -heading : 0;

  return (
    <div className="space-y-4">
      {/* 3-Mode Segmented Control: Dinamis / Statis / Peta (Ref #9) */}
      <div
        role="tablist"
        aria-label="Mode Kompas Kiblat"
        className="grid grid-cols-3 gap-1 rounded-full p-1"
        style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
      >
        {(
          [
            { id: 'dinamis', label: 'Dinamis' },
            { id: 'statis', label: 'Statis' },
            { id: 'peta', label: 'Peta' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`qibla-mode-${tab.id}`}
              onClick={() => {
                triggerHaptic('light');
                setMode(tab.id);
              }}
              className="min-h-[38px] rounded-full text-xs font-bold transition-colors"
              style={{
                backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                color: active ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                boxShadow: active ? 'var(--shadow-sm)' : 'none',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Compass / Map Card */}
      <div
        className="rounded-[26px] border p-5 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: isLockedOnQibla ? 'var(--brand-emerald)' : 'var(--border-subtle)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        {/* Header & Lock Status Indicator (Ref #8 & #9) */}
        <div className="flex flex-col items-center">
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Temukan Arah Kiblat · {city.name}
          </span>
          <div aria-live="polite" className="mt-2 min-h-[30px]">
            {isLockedOnQibla ? (
              <span
                data-testid="qibla-lock-badge"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold"
                style={{
                  backgroundColor: 'var(--status-success-bg)',
                  color: 'var(--status-success-text)',
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                Menghadap Kiblat · {qiblaAngle}° NW
              </span>
            ) : (
              <span
                className="tabular-nums inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Compass className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />
                {mode === 'dinamis'
                  ? `Putar ${rawDiff > 0 ? 'ke kanan' : 'ke kiri'} ${Math.round(absDiff)}°`
                  : `Azimuth Kiblat: ${qiblaAngle}° Barat Laut (NW)`}
              </span>
            )}
          </div>
        </div>

        {/* COMPASS DIAL (Dinamis & Statis — Ref #9) */}
        {mode !== 'peta' ? (
          <div className="my-5 flex flex-col items-center">
            <div className="relative flex h-[236px] w-[236px] items-center justify-center">
              {/* Top Fixed Pointer Triangle */}
              <div
                aria-hidden="true"
                className="absolute -top-2 left-1/2 z-20 h-0 w-0 -translate-x-1/2 border-x-[7px] border-b-[11px] border-x-transparent"
                style={{
                  borderBottomColor: isLockedOnQibla ? '#10B981' : '#DC2626',
                }}
              />

              {/* Rotating Minimalist Compass SVG */}
              <svg
                viewBox="0 0 240 240"
                className="h-full w-full transition-transform duration-150"
                style={{ transform: `rotate(${dialRotation}deg)` }}
              >
                {/* Outer Ring */}
                <circle
                  cx="120"
                  cy="120"
                  r="112"
                  fill="var(--bg-canvas)"
                  stroke={isLockedOnQibla ? '#10B981' : 'var(--border-strong)'}
                  strokeWidth={isLockedOnQibla ? '3' : '2'}
                />
                {/* Degree Ticks every 15 deg */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const deg = i * 15;
                  const major = deg % 90 === 0;
                  return (
                    <line
                      key={deg}
                      x1="120"
                      y1={major ? '12' : '16'}
                      x2="120"
                      y2={major ? '24' : '22'}
                      stroke={major ? 'var(--text-primary)' : 'var(--text-muted)'}
                      strokeWidth={major ? '2' : '1'}
                      opacity={major ? '0.85' : '0.45'}
                      transform={`rotate(${deg} 120 120)`}
                    />
                  );
                })}

                {/* Cardinal Letters */}
                <text
                  x="120"
                  y="40"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill="#DC2626"
                >
                  U
                </text>
                <text
                  x="202"
                  y="124"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--text-secondary)"
                >
                  T
                </text>
                <text
                  x="120"
                  y="208"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--text-secondary)"
                >
                  S
                </text>
                <text
                  x="38"
                  y="124"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--text-secondary)"
                >
                  B
                </text>

                {/* Qibla Direction Line & Ka'bah Marker at 295 deg NW */}
                <g transform={`rotate(${qiblaAngle} 120 120)`}>
                  <line
                    x1="120"
                    y1="120"
                    x2="120"
                    y2="46"
                    stroke="#006B3F"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Minimalist Ka'bah Icon at Rim */}
                  <rect
                    x="110"
                    y="24"
                    width="20"
                    height="20"
                    rx="4"
                    fill="#111815"
                    stroke="#E0B354"
                    strokeWidth="1.5"
                  />
                  <rect x="110" y="29" width="20" height="3.2" fill="#E0B354" />
                </g>

                {/* Classic Dual-Tone Compass Needle (North/South) */}
                <polygon points="120,68 126,120 114,120" fill="#DC2626" opacity="0.88" />
                <polygon points="120,172 126,120 114,120" fill="#334155" opacity="0.7" />
                <circle cx="120" cy="120" r="7" fill="var(--bg-surface)" stroke="var(--brand-emerald)" strokeWidth="2.5" />
              </svg>
            </div>

            {/* Interactive Desktop/Demo Rotation Slider (so Agus can demo compass live on Google Meet!) */}
            {mode === 'dinamis' ? (
              <div
                className="mt-4 w-full rounded-2xl border p-3 text-left"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {sensorAvailable
                      ? 'Sensor Kompas Aktif (atau geser manual)'
                      : 'Simulasi Putar Kompas (Demo Desktop)'}
                  </span>
                  <button
                    type="button"
                    data-testid="qibla-align-btn"
                    onClick={() => {
                      triggerHaptic('success');
                      setHeading(Math.round(qiblaAngle));
                    }}
                    className="inline-flex items-center gap-1 font-bold"
                    style={{ color: 'var(--brand-emerald)' }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Kunci {Math.round(qiblaAngle)}°
                  </button>
                </div>
                <input
                  type="range"
                  aria-label="Simulasi arah hadap kompas"
                  data-testid="qibla-simulator-slider"
                  min={0}
                  max={360}
                  value={heading}
                  onChange={(e) => setHeading(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-emerald-700"
                />
                <div
                  className="tabular-nums mt-1 flex justify-between text-[10px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span>0° U</span>
                  <span>Hadap saat ini: {heading}°</span>
                  <span>Target: {qiblaAngle}° NW</span>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          /* MODE PETA — Minimalist Great-Circle Vector Bearing Map (Indonesia -> Makkah) */
          <div data-testid="qibla-map-view" className="my-4">
            <div
              className="relative overflow-hidden rounded-2xl border p-3"
              style={{
                background: 'linear-gradient(155deg, #06281F 0%, #0C4737 100%)',
                borderColor: 'var(--border-gold)',
              }}
            >
              <svg viewBox="0 0 320 180" className="h-44 w-full">
                {/* Subtle Latitude / Longitude Grid */}
                <g stroke="rgba(255,255,255,0.09)" strokeWidth="0.8">
                  <line x1="0" y1="45" x2="320" y2="45" />
                  <line x1="0" y1="90" x2="320" y2="90" />
                  <line x1="0" y1="135" x2="320" y2="135" />
                  <line x1="80" y1="0" x2="80" y2="180" />
                  <line x1="160" y1="0" x2="160" y2="180" />
                  <line x1="240" y1="0" x2="240" y2="180" />
                </g>

                {/* Stylized Arabian Peninsula & Nusantara landmasses */}
                <path
                  d="M28 42 Q58 32 82 54 L76 86 Q48 92 32 74 Z"
                  fill="rgba(255,255,255,0.12)"
                />
                <path
                  d="M212 118 Q248 112 292 134 Q282 148 242 142 Z"
                  fill="rgba(255,255,255,0.14)"
                />

                {/* Great-Circle Bearing Arc (Indonesia -> Ka'bah Makkah) */}
                <path
                  d="M254 134 Q166 78 60 60"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />

                {/* Ka'bah Destination Pin */}
                <circle cx="60" cy="60" r="12" fill="rgba(224, 179, 84, 0.25)" />
                <rect x="53" y="53" width="14" height="14" rx="3" fill="#111815" stroke="#E0B354" strokeWidth="1.5" />
                <rect x="53" y="57" width="14" height="2.4" fill="#E0B354" />
                <text x="60" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FDE68A">
                  Ka&apos;bah · Makkah
                </text>

                {/* User City Origin Pin */}
                <circle cx="254" cy="134" r="10" fill="rgba(16, 185, 129, 0.35)" />
                <circle cx="254" cy="134" r="4.5" fill="#6EE7B7" />
                <text x="246" y="160" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                  {city.name}
                </text>
              </svg>

              <div className="mt-1 flex items-center justify-between border-t border-white/15 pt-2 text-[11px] text-emerald-100">
                <span className="inline-flex items-center gap-1">
                  <Navigation className="h-3.5 w-3.5 text-amber-300" />
                  Bearing {qiblaAngle}° NW
                </span>
                <span className="tabular-nums font-semibold">± 7.920 km ke Makkah</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-2 flex items-center justify-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />
          <span>
            Koordinat acuan: {city.name}, {city.province} · Arah Kiblat {qiblaAngle}° Barat Laut
          </span>
        </div>
      </div>
    </div>
  );
}
