import React, { useCallback, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Check,
  Info,
  Minus,
  Paintbrush,
  Plus,
  RefreshCw,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { triggerHaptic } from '../../lib/haptics';
import type { CounterTargetPreset, TasbihBeadTheme } from '../../types';
import { MagneticButton } from '../interactions/MagneticButton';

gsap.registerPlugin(useGSAP);

interface DhikrEntry {
  id: string;
  arabic: string;
  latin: string;
  meaning: string;
  virtue: string;
}

const DHIKR_LIST: DhikrEntry[] = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'Subḥānallāh',
    meaning: 'Maha Suci Allah',
    virtue: 'Bertasbih menyucikan Allah dari segala kekurangan; dianjurkan 33× setiap selesai shalat.',
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    latin: 'Al-ḥamdu lillāh',
    meaning: 'Segala puji bagi Allah',
    virtue: 'Memenuhi timbangan kebaikan (HR. Muslim) dan menumbuhkan rasa syukur atas rezeki.',
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allāhu Akbar',
    meaning: 'Allah Maha Besar',
    virtue: 'Mengagungkan kebesaran Allah di atas segala urusan dunia.',
  },
  {
    id: 'hawqalah',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    latin: 'Lā ḥaula wa lā quwwata illā billāh',
    meaning: 'Tiada daya dan kekuatan melainkan dengan pertolongan Allah',
    virtue: 'Salah satu perbendaharaan dari surga (HR. Bukhari & Muslim).',
  },
  {
    id: 'tahlil',
    arabic: 'لَا إِلٰهَ إِلَّا اللَّهُ',
    latin: 'Lā ilāha illallāh',
    meaning: 'Tiada Tuhan yang berhak disembah selain Allah',
    virtue: 'Sebaik-baik dzikir untuk memperbarui iman dan menenangkan hati (HR. Tirmidzi).',
  },
];

const BEAD_THEMES: Record<
  TasbihBeadTheme,
  {
    id: TasbihBeadTheme;
    label: string;
    imageUrl: string;
    stringColorLight: string;
    stringColorDark: string;
    glowColor: string;
  }
> = {
  emerald: {
    id: 'emerald',
    label: 'Kristal Zamrud',
    imageUrl: '/images/tasbih/bead-emerald.png',
    stringColorLight: '#0E7C52',
    stringColorDark: '#34D399',
    glowColor: 'rgba(16, 185, 129, 0.30)',
  },
  agate: {
    id: 'agate',
    label: 'Batu Akik',
    imageUrl: '/images/tasbih/bead-agate.png',
    stringColorLight: '#B45309',
    stringColorDark: '#E59D5C',
    glowColor: 'rgba(217, 119, 6, 0.30)',
  },
  pearl: {
    id: 'pearl',
    label: 'Mutiara Gading',
    imageUrl: '/images/tasbih/bead-pearl.png',
    stringColorLight: '#B6934C',
    stringColorDark: '#E8CFA0',
    glowColor: 'rgba(224, 179, 84, 0.28)',
  },
};

const BEAD_THEME_ORDER: TasbihBeadTheme[] = ['emerald', 'agate', 'pearl'];
const COUNTER_PRESETS: CounterTargetPreset[] = [33, 66, 99, 100];

// Parabolic Quadratic Bezier curve across stage (width=340, height=156)
const STAGE_W = 340;
const STAGE_H = 156;
const P0 = { x: -24, y: 134 };
const P1 = { x: 170, y: 6 };
const P2 = { x: 364, y: 134 };

function curvePoint(t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// 7 rest slots along the curve + off-edge slots so p=1 matches p=0 bit-for-bit (ZERO snap-back!)
const REST_T = [-0.04, 0.09, 0.22, 0.56, 0.69, 0.82, 0.95] as const;
const REST_SCALE = [0.9, 0.96, 1.0, 1.0, 1.0, 0.96, 0.92] as const;
const REST_OPACITY = [0.72, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0] as const;

// Subtle Web Audio bead click (zero MP3 files)
let sharedAudioCtx: AudioContext | null = null;

function playBeadClickSound(completedCycle = false): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    osc.type = completedCycle ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(completedCycle ? 880 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(completedCycle ? 440 : 210, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(completedCycle ? 0.14 : 0.085, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (completedCycle ? 0.14 : 0.065));

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + (completedCycle ? 0.16 : 0.08));
  } catch {
    // Ignore autoplay restrictions silently
  }
}

export function TasbihModule() {
  const { prefs, tasbih, setTasbih, showToast, effectiveReducedMotion } = useApp();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const animProxyRef = useRef({ progress: 0 });
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startTime: number;
    moved: boolean;
    progress: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startTime: 0,
    moved: false,
    progress: 0,
  });

  const [slideProgress, setSlideProgress] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);

  const { contextSafe } = useGSAP({ scope: containerRef });

  const activeIdx = tasbih.activeDhikrIndex;
  const prevIdx = (activeIdx - 1 + DHIKR_LIST.length) % DHIKR_LIST.length;
  const nextIdx = (activeIdx + 1) % DHIKR_LIST.length;
  const activeDhikr = DHIKR_LIST[activeIdx];
  const currentCount = tasbih.dhikrCounts[activeIdx] ?? 0;
  const themeMeta = BEAD_THEMES[tasbih.beadTheme];
  const isDark = prefs.theme === 'dark';

  const commitBeadIncrement = useCallback(() => {
    setTasbih((prev) => {
      const idx = prev.activeDhikrIndex;
      const nextCounts = [...prev.dhikrCounts];
      const nextVal = (nextCounts[idx] ?? 0) + 1;
      const reachedTarget = nextVal === prev.targetCount;
      const wrappedVal = nextVal > prev.targetCount ? 1 : nextVal;
      nextCounts[idx] = wrappedVal;

      if (reachedTarget) {
        triggerHaptic('success');
        if (prev.soundEnabled) playBeadClickSound(true);
        showToast(
          `Alhamdulillah, ${DHIKR_LIST[idx].latin} mencapai ${prev.targetCount}/${prev.targetCount}!`,
          'success'
        );
      } else {
        triggerHaptic('light');
        if (prev.soundEnabled) playBeadClickSound(false);
      }

      return {
        ...prev,
        dhikrCounts: nextCounts,
        totalSessionDhikr: prev.totalSessionDhikr + 1,
      };
    });
  }, [setTasbih, showToast]);

  // Rapid-tap friendly, zero-snap-back GSAP glide
  const triggerBeadGlide = contextSafe((fromProgress = 0) => {
    commitBeadIncrement();

    if (effectiveReducedMotion) {
      setSlideProgress(0);
      return;
    }

    gsap.killTweensOf(animProxyRef.current);
    animProxyRef.current.progress = fromProgress;

    gsap.to(animProxyRef.current, {
      progress: 1,
      duration: Math.max(0.11, 0.24 * (1 - fromProgress)),
      ease: 'power2.out',
      onUpdate: () => {
        setSlideProgress(animProxyRef.current.progress);
      },
      onComplete: () => {
        // Because p=1 is visually identical to p=0, resetting to 0 produces ZERO blink or jump
        animProxyRef.current.progress = 0;
        setSlideProgress(0);
      },
    });
  });

  // Smooth non-bouncy cancel settle (power2.out 0.18s)
  const settleBackBead = contextSafe((fromProgress: number) => {
    gsap.killTweensOf(animProxyRef.current);
    animProxyRef.current.progress = fromProgress;
    gsap.to(animProxyRef.current, {
      progress: 0,
      duration: 0.18,
      ease: 'power2.out',
      onUpdate: () => {
        setSlideProgress(animProxyRef.current.progress);
      },
    });
  });

  // Never block rapid taps or swipes on pointerDown
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    gsap.killTweensOf(animProxyRef.current);
    animProxyRef.current.progress = 0;
    setSlideProgress(0);

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startTime: performance.now(),
      moved: false,
      progress: 0,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = dragRef.current.startX - e.clientX; // positive when dragging left
    if (Math.abs(dx) > 5) {
      dragRef.current.moved = true;
    }
    const clamped = Math.max(0, Math.min(1, dx / 100));
    dragRef.current.progress = clamped;
    setSlideProgress(clamped);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const { moved, progress, startX, startTime } = dragRef.current;
    const dx = startX - e.clientX;
    const elapsedMs = performance.now() - startTime;
    dragRef.current.active = false;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }

    const isFastFlickLeft = dx >= 24 && elapsedMs < 200;

    // Mode Tasbih 3D: WAJIB digeser ke kiri (sentuhan/tap saja TIDAK menambah hitungan)
    if (moved && (progress >= 0.25 || isFastFlickLeft)) {
      triggerBeadGlide(progress);
    } else {
      settleBackBead(progress);
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerBeadGlide(0);
    }
  };

  // Mode Counter actions (+, -, Reset, Preset target)
  const handleCounterIncrement = () => {
    setTasbih((prev) => {
      const nextVal = prev.freeCounter + 1;
      const reached = nextVal === prev.counterTarget;
      if (reached) {
        triggerHaptic('success');
        if (prev.soundEnabled) playBeadClickSound(true);
        showToast(
          `Alhamdulillah, target dzikir ${prev.counterTarget} tercapai!`,
          'success'
        );
      } else {
        triggerHaptic('light');
        if (prev.soundEnabled) playBeadClickSound(false);
      }
      return {
        ...prev,
        freeCounter: nextVal,
        totalSessionDhikr: prev.totalSessionDhikr + 1,
      };
    });
  };

  const handleCounterDecrement = () => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      freeCounter: Math.max(0, prev.freeCounter - 1),
    }));
  };

  const handleReset = () => {
    triggerHaptic('medium');
    setTasbih((prev) => {
      if (prev.viewMode === 'counter') {
        return { ...prev, freeCounter: 0 };
      }
      const nextCounts = [...prev.dhikrCounts];
      nextCounts[prev.activeDhikrIndex] = 0;
      return { ...prev, dhikrCounts: nextCounts };
    });
    showToast('Hitungan tasbih diatur ulang ke 0.', 'info');
  };

  const toggleMode = () => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      viewMode: prev.viewMode === 'beads' ? 'counter' : 'beads',
    }));
  };

  const toggleBeadTarget = () => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      targetCount: prev.targetCount === 33 ? 99 : 33,
    }));
  };

  const selectCounterPreset = (preset: CounterTargetPreset) => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      counterTarget: preset,
    }));
    showToast(`Target lingkaran diatur ke ${preset}.`, 'info');
  };

  const selectDhikr = (index: number) => {
    triggerHaptic('light');
    setShowInfo(false);
    setTasbih((prev) => ({ ...prev, activeDhikrIndex: index }));
  };

  const selectBeadTheme = (theme: TasbihBeadTheme) => {
    triggerHaptic('light');
    setTasbih((prev) => ({ ...prev, beadTheme: theme }));
    setShowThemePicker(false);
    showToast(`Tema tasbih: ${BEAD_THEMES[theme].label}.`, 'info');
  };

  // Seamless p=1 -> p=0 bead interpolation (NO rotation, uniform shadow & matching endpoint scales)
  const p = slideProgress;
  const renderedBeads = [
    {
      key: 'left-0',
      t: lerp(REST_T[0], -0.17, p),
      scale: lerp(REST_SCALE[0], 0.84, p),
      opacity: lerp(REST_OPACITY[0], 0, p),
      z: 1,
    },
    {
      key: 'left-1',
      t: lerp(REST_T[1], REST_T[0], p),
      scale: lerp(REST_SCALE[1], REST_SCALE[0], p),
      opacity: lerp(REST_OPACITY[1], REST_OPACITY[0], p),
      z: 2,
    },
    {
      key: 'left-2',
      t: lerp(REST_T[2], REST_T[1], p),
      scale: lerp(REST_SCALE[2], REST_SCALE[1], p),
      opacity: lerp(REST_OPACITY[2], REST_OPACITY[1], p),
      z: 3,
    },
    {
      key: 'active-bead',
      t: lerp(REST_T[3], REST_T[2], p),
      scale: lerp(REST_SCALE[3], REST_SCALE[2], p),
      opacity: lerp(REST_OPACITY[3], REST_OPACITY[2], p),
      z: 6,
    },
    {
      key: 'right-1',
      t: lerp(REST_T[4], REST_T[3], p),
      scale: lerp(REST_SCALE[4], REST_SCALE[3], p),
      opacity: lerp(REST_OPACITY[4], REST_OPACITY[3], p),
      z: 5,
    },
    {
      key: 'right-2',
      t: lerp(REST_T[5], REST_T[4], p),
      scale: lerp(REST_SCALE[5], REST_SCALE[4], p),
      opacity: lerp(REST_OPACITY[5], REST_OPACITY[4], p),
      z: 4,
    },
    {
      key: 'right-3',
      t: lerp(REST_T[6], REST_T[5], p),
      scale: lerp(REST_SCALE[6], REST_SCALE[5], p),
      opacity: lerp(REST_OPACITY[6], REST_OPACITY[5], p),
      z: 3,
    },
    {
      key: 'right-enter',
      t: lerp(1.08, REST_T[6], p),
      scale: lerp(0.88, REST_SCALE[6], p),
      opacity: lerp(0, REST_OPACITY[6], p),
      z: 2,
    },
  ];

  const uniformBeadFilter = `drop-shadow(0 8px 14px ${themeMeta.glowColor}) drop-shadow(0 4px 6px rgba(0,0,0,0.24))`;

  // Mode Counter ring geometry (208x208)
  const ringR = 88;
  const ringCirc = 2 * Math.PI * ringR;
  const counterProgress = Math.min(1, tasbih.freeCounter / Math.max(1, tasbih.counterTarget));
  const ringDashOffset = ringCirc * (1 - counterProgress);
  const knobAngleRad = (counterProgress * 360 - 90) * (Math.PI / 180);
  const knobX = 104 + ringR * Math.cos(knobAngleRad);
  const knobY = 104 + ringR * Math.sin(knobAngleRad);

  return (
    <div ref={containerRef} className="space-y-3.5">
      {/* Top Utility Row: Mode Switcher + Sound Toggle + Reset */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="tasbih-mode-toggle"
          onClick={toggleMode}
          className="noor-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <Repeat className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />
          {tasbih.viewMode === 'beads' ? 'Mode Counter Digital' : 'Mode Tasbih 3D'}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={tasbih.soundEnabled ? 'Matikan suara klik butiran' : 'Nyalakan suara klik butiran'}
            aria-pressed={tasbih.soundEnabled}
            onClick={() => {
              triggerHaptic('light');
              setTasbih((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
            }}
            className="noor-pressable flex h-10 w-10 items-center justify-center rounded-full border"
            style={{
              backgroundColor: tasbih.soundEnabled ? 'var(--bg-zakat-mint)' : 'var(--bg-surface)',
              borderColor: tasbih.soundEnabled ? 'var(--brand-emerald)' : 'var(--border-subtle)',
              color: tasbih.soundEnabled ? 'var(--brand-emerald)' : 'var(--text-muted)',
            }}
          >
            {tasbih.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            data-testid="tasbih-reset-btn"
            aria-label="Atur ulang hitungan tasbih"
            onClick={handleReset}
            className="noor-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* ====================================================================
          MODE 1: TASBIH 3D REALISTIS SEAMLESS (No Rotation, Zero Snap-Back)
         ==================================================================== */}
      {tasbih.viewMode === 'beads' ? (
        <div
          data-testid="tasbih-beads-view"
          className="relative overflow-hidden rounded-[28px] border transition-colors duration-300"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 72% 85%, rgba(16, 185, 129, 0.22) 0%, #0A2018 48%, #071611 100%)'
              : 'radial-gradient(circle at 76% 84%, rgba(16, 185, 129, 0.14) 0%, #FAFBF9 52%, #FFFFFF 100%)',
            borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'var(--border-subtle)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* Vertical Dhikr Wheel Picker */}
          <div className="relative z-20 flex flex-col items-center px-4 pt-5">
            <button
              type="button"
              onClick={() => selectDhikr(prevIdx)}
              lang="ar"
              dir="rtl"
              className="font-arabic max-w-full truncate px-4 text-center text-[17px] leading-snug opacity-40 transition-opacity hover:opacity-75"
              style={{ color: isDark ? '#D1E7DC' : '#3E554B' }}
            >
              {DHIKR_LIST[prevIdx].arabic}
            </button>

            <div
              className="mt-1.5 flex w-full max-w-[320px] items-center justify-between gap-2 rounded-full border px-4 py-2 backdrop-blur-md transition-all"
              style={{
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(255, 255, 255, 0.90)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(6, 78, 59, 0.12)',
                boxShadow: isDark
                  ? '0 8px 24px rgba(0,0,0,0.28)'
                  : '0 8px 24px rgba(6, 78, 59, 0.08)',
              }}
            >
              <button
                type="button"
                aria-label="Lihat arti dan keutamaan dzikir"
                aria-expanded={showInfo}
                onClick={() => setShowInfo((v) => !v)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: showInfo ? 'var(--brand-emerald)' : 'var(--accent-sage-soft)',
                  color: showInfo ? '#FFFFFF' : 'var(--brand-emerald)',
                }}
              >
                <Info className="h-3.5 w-3.5" />
              </button>

              <p
                lang="ar"
                dir="rtl"
                data-testid="tasbih-active-dhikr"
                className="font-arabic flex-1 text-center text-[22px] leading-relaxed font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {activeDhikr.arabic}
              </p>

              <span className="w-7 shrink-0" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={() => selectDhikr(nextIdx)}
              lang="ar"
              dir="rtl"
              className="font-arabic mt-1.5 max-w-full truncate px-4 text-center text-[17px] leading-snug opacity-40 transition-opacity hover:opacity-75"
              style={{ color: isDark ? '#D1E7DC' : '#3E554B' }}
            >
              {DHIKR_LIST[nextIdx].arabic}
            </button>

            {showInfo ? (
              <div
                className="mt-2.5 w-full rounded-2xl border p-3 text-center text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-gold)',
                }}
              >
                <p className="font-bold" style={{ color: 'var(--brand-emerald)' }}>
                  {activeDhikr.latin}
                </p>
                <p className="mt-0.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
                  &ldquo;{activeDhikr.meaning}&rdquo;
                </p>
                <p
                  className="mt-1 text-[11px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {activeDhikr.virtue}
                </p>
              </div>
            ) : null}
          </div>

          {/* Interactive Tasbih Stage (Seamless Infinite Chain, Strictly Swipe Left) */}
          <div
            role="slider"
            tabIndex={0}
            aria-valuemin={0}
            aria-valuemax={tasbih.targetCount}
            aria-valuenow={currentCount}
            data-testid="tasbih-tap-btn"
            aria-label={`Geser butiran ke kiri untuk menghitung dzikir ${activeDhikr.latin}, saat ini ${currentCount} dari ${tasbih.targetCount}`}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onKeyDown={handleStageKeyDown}
            className="relative mt-4 cursor-grab touch-none select-none active:cursor-grabbing"
          >
            {/* Clean Counter (29/33) */}
            <div className="flex items-baseline justify-end px-6 pb-1">
              <div
                data-testid="tasbih-count-display"
                aria-live="polite"
                className="tabular-nums flex items-baseline gap-0.5"
              >
                <span
                  className="text-[44px] leading-none font-light tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {currentCount}
                </span>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBeadTarget();
                  }}
                  title="Ketuk untuk ubah target 33 / 99"
                  className="rounded-md px-1 text-[20px] font-bold transition-colors"
                  style={{ color: 'var(--brand-emerald)' }}
                >
                  /{tasbih.targetCount}
                </button>
              </div>
            </div>

            {/* Curved Parabolic String + Seamless 3D Beads (Zero Rotation) */}
            <div className="relative mx-auto h-[156px] w-full max-w-[340px] overflow-hidden">
              <svg
                viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="tasbih-string-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop
                      offset="0%"
                      stopColor={isDark ? themeMeta.stringColorDark : themeMeta.stringColorLight}
                      stopOpacity="0.28"
                    />
                    <stop
                      offset="50%"
                      stopColor={isDark ? themeMeta.stringColorDark : themeMeta.stringColorLight}
                      stopOpacity="0.92"
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? themeMeta.stringColorDark : themeMeta.stringColorLight}
                      stopOpacity="0.28"
                    />
                  </linearGradient>
                </defs>
                <path
                  d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
                  fill="none"
                  stroke="url(#tasbih-string-grad)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>

              {renderedBeads.map((bead) => {
                const pos = curvePoint(bead.t);
                const leftPct = (pos.x / STAGE_W) * 100;
                const topPct = (pos.y / STAGE_H) * 100;

                return (
                  <div
                    key={bead.key}
                    aria-hidden="true"
                    className="pointer-events-none absolute will-change-transform"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      zIndex: bead.z,
                      opacity: bead.opacity,
                      width: 56,
                      height: 56,
                      transform: `translate(-50%, -50%) scale(${bead.scale})`,
                      filter: uniformBeadFilter,
                    }}
                  >
                    <img
                      src={themeMeta.imageUrl}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain select-none"
                    />
                  </div>
                );
              })}
            </div>

            {/* Subtle Instruction + Bottom-Right Bead Theme Brush Button */}
            <div className="flex items-center justify-between px-5 pt-1 pb-4">
              <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Geser butiran ke kiri untuk menghitung
              </span>

              <button
                type="button"
                data-testid="tasbih-theme-btn"
                aria-label="Ganti tema butiran tasbih"
                aria-expanded={showThemePicker}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic('light');
                  setShowThemePicker((v) => !v);
                }}
                className="noor-pressable flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"
                style={{
                  backgroundColor: 'var(--brand-emerald)',
                  boxShadow: `0 6px 16px ${themeMeta.glowColor}`,
                }}
              >
                <Paintbrush className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bead Theme Picker Drawer */}
          {showThemePicker ? (
            <div
              data-testid="tasbih-theme-picker"
              className="border-t px-4 py-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <p className="mb-2 text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                Pilih Material Butiran 3D
              </p>
              <div className="grid grid-cols-3 gap-2">
                {BEAD_THEME_ORDER.map((id) => {
                  const t = BEAD_THEMES[id];
                  const active = tasbih.beadTheme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-testid={`tasbih-bead-theme-${id}`}
                      onClick={() => selectBeadTheme(id)}
                      className="noor-pressable flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--bg-zakat-mint)' : 'var(--bg-canvas)',
                        borderColor: active ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                      }}
                    >
                      <div className="relative h-10 w-10">
                        <img
                          src={t.imageUrl}
                          alt={t.label}
                          className="h-full w-full object-contain"
                        />
                        {active ? (
                          <span
                            className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-white"
                            style={{ backgroundColor: 'var(--brand-emerald)' }}
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                        ) : null}
                      </div>
                      <span
                        className="text-[10.5px] font-bold"
                        style={{
                          color: active ? 'var(--brand-emerald)' : 'var(--text-primary)',
                        }}
                      >
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        /* ====================================================================
           MODE 2: TASBIH COUNTER DIGITAL (Noor Emerald — Matching Reference)
           - Deep Emerald Header with subtle mosque silhouette + app-icon-512
           - Curved Main Card (Warm Ivory Light / Deep Emerald Dark)
           - Large Circular Progress Ring + glowing knob + inner mosque dome
           - 3 Tactile Buttons (Reset, overlapping large +, Minus)
           - 4 Target Preset Cards (33, 66, 99, 100) with warm gold active tile
           ==================================================================== */
        <div
          data-testid="tasbih-counter-view"
          className="overflow-hidden rounded-[28px] border shadow-md"
          style={{
            backgroundColor: isDark ? '#062018' : '#065A3E',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {/* Deep Emerald Architectural Header with Mosque Silhouette + App Icon */}
          <div
            className="relative overflow-hidden px-4 pt-5 pb-11 text-center text-white"
            style={{
              background: 'linear-gradient(165deg, #04392A 0%, #076445 60%, #054F38 100%)',
            }}
          >
            {/* Subtle Architectural Mosque Silhouette behind header */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 80"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full opacity-25"
            >
              <path
                d="M0 80 L0 54 L18 54 L18 32 L22 18 L26 32 L26 52 L42 52 C46 38 60 34 68 34 C76 34 90 38 94 52 L116 52 L116 38 L120 20 L124 38 L124 50 C134 32 154 20 180 16 C206 20 226 32 236 50 L236 38 L240 20 L244 38 L244 52 L266 52 C270 38 284 34 292 34 C300 34 314 38 318 52 L334 52 L334 32 L338 18 L342 32 L342 54 L360 54 L360 80 Z"
                fill="#021E16"
              />
            </svg>

            <div className="relative z-10 flex flex-col items-center">
              <img
                src="/icons/app-icon-512.png"
                alt="Ikon BAZNAS Digital"
                className="h-12 w-12 rounded-2xl border border-amber-300/45 shadow-md"
              />
              <h2 className="font-display mt-2 text-base font-semibold tracking-tight text-white">
                Tasbih Digital · BAZNAS
              </h2>
              <p className="text-[11px] text-emerald-100/80">
                {activeDhikr.latin} · Target {tasbih.counterTarget}
              </p>
            </div>
          </div>

          {/* Main Curved Body Card overlapping Emerald Header */}
          <div
            className="relative z-10 -mt-6 rounded-[26px] px-4 pt-6 pb-5"
            style={{
              backgroundColor: isDark ? 'var(--bg-surface)' : '#FAF9F4',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
            }}
          >
            {/* Large Circular Progress Ring */}
            <div className="relative mx-auto flex h-[208px] w-[208px] items-center justify-center">
              {/* Soft inner circular surface with delicate bottom mosque dome silhouette */}
              <div
                className="relative flex h-[170px] w-[170px] flex-col items-center justify-center overflow-hidden rounded-full border"
                style={{
                  backgroundColor: isDark ? '#0B241C' : '#FFFFFF',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: isDark
                    ? 'inset 0 2px 14px rgba(0,0,0,0.4)'
                    : 'inset 0 2px 14px rgba(6,78,59,0.06)',
                }}
              >
                {/* Super-subtle Mosque Dome Silhouette inside bottom of circle (Ref image) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 170 64"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full"
                  style={{ opacity: isDark ? 0.14 : 0.10 }}
                >
                  <path
                    d="M0 64 L0 44 L20 44 L22 26 L24 44 L36 44 C42 32 54 28 62 28 C68 28 76 32 80 40 C86 24 96 14 106 10 C116 14 126 24 132 40 L144 40 L146 24 L148 44 L170 44 L170 64 Z"
                    fill={isDark ? '#6EE7B7' : '#064E3B'}
                  />
                </svg>

                <span
                  data-testid="tasbih-count-display"
                  aria-live="polite"
                  className="tabular-nums relative z-10 text-[52px] leading-none font-extrabold tracking-tight"
                  style={{ color: isDark ? '#F3F7F4' : '#064E3B' }}
                >
                  {tasbih.freeCounter}
                </span>
                <span
                  className="tabular-nums relative z-10 mt-1 text-[11px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  dari {tasbih.counterTarget}
                </span>
              </div>

              {/* SVG Progress Arc + Glowing Indicator Knob */}
              <svg
                viewBox="0 0 208 208"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="counter-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#047857" />
                    <stop offset="55%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#6EE7B7" />
                  </linearGradient>
                  <filter id="counter-knob-glow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Background Track */}
                <circle
                  cx="104"
                  cy="104"
                  r={ringR}
                  fill="none"
                  stroke={isDark ? 'rgba(255,255,255,0.10)' : 'rgba(6, 78, 59, 0.12)'}
                  strokeWidth="10"
                />
                {/* Active Emerald-to-Mint Arc */}
                <circle
                  cx="104"
                  cy="104"
                  r={ringR}
                  fill="none"
                  stroke="url(#counter-ring-grad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringDashOffset}
                  transform="rotate(-90 104 104)"
                  className="transition-all duration-300"
                />
                {/* Luminous Progress Tip Knob */}
                <circle
                  cx={knobX}
                  cy={knobY}
                  r="7.5"
                  fill="#FFFFFF"
                  stroke="#059669"
                  strokeWidth="2.5"
                  filter="url(#counter-knob-glow)"
                />
                <circle cx={knobX} cy={knobY} r="3" fill="#10B981" />
              </svg>
            </div>

            {/* 3 Tactile Controls Below Circle: Reset (left), Overlapping Large + (center), Minus (right) */}
            <div className="relative z-20 -mt-7 flex items-center justify-center gap-6">
              {/* Left: Round Reset Button */}
              <button
                type="button"
                aria-label="Reset hitungan counter"
                onClick={handleReset}
                className="noor-pressable mt-5 flex h-12 w-12 items-center justify-center rounded-full border shadow-sm"
                style={{
                  backgroundColor: isDark ? 'var(--bg-surface-elevated)' : '#FFFFFF',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                  boxShadow: isDark
                    ? '0 6px 16px rgba(0,0,0,0.38)'
                    : '0 6px 16px rgba(6,78,59,0.10)',
                }}
              >
                <RotateCcw className="h-4.5 w-4.5" />
              </button>

              {/* Center: Prominent Overlapping Emerald + Button */}
              <MagneticButton
                data-testid="tasbih-tap-btn"
                disabledMotion={effectiveReducedMotion}
                hapticKind="light"
                aria-label="Tambah hitungan dzikir"
                onClick={handleCounterIncrement}
                className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 text-white shadow-xl"
                style={{
                  borderColor: isDark ? 'var(--bg-surface)' : '#FAF9F4',
                  background: 'radial-gradient(circle at 35% 30%, #16A364 0%, #056840 72%, #044D30 100%)',
                  boxShadow: '0 10px 24px rgba(5, 104, 64, 0.36)',
                }}
              >
                <Plus className="h-9 w-9" strokeWidth={2.8} />
              </MagneticButton>

              {/* Right: Round Minus Button (never below 0) */}
              <button
                type="button"
                data-testid="tasbih-counter-minus-btn"
                aria-label="Kurangi hitungan counter"
                disabled={tasbih.freeCounter === 0}
                onClick={handleCounterDecrement}
                className="noor-pressable mt-5 flex h-12 w-12 items-center justify-center rounded-full border shadow-sm disabled:opacity-40"
                style={{
                  backgroundColor: isDark ? 'var(--bg-surface-elevated)' : '#FFFFFF',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                  boxShadow: isDark
                    ? '0 6px 16px rgba(0,0,0,0.38)'
                    : '0 6px 16px rgba(6,78,59,0.10)',
                }}
              >
                <Minus className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* 4 Target Preset Cards: 33, 66, 99, 100 (Gold-Cream Active Highlight like Ref!) */}
            <div className="mt-5 grid grid-cols-4 gap-2">
              {COUNTER_PRESETS.map((preset) => {
                const active = tasbih.counterTarget === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    data-testid={`tasbih-preset-${preset}`}
                    aria-pressed={active}
                    onClick={() => selectCounterPreset(preset)}
                    className="noor-pressable flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-2xl border py-2.5 transition-colors"
                    style={{
                      backgroundColor: active
                        ? isDark
                          ? 'rgba(224, 179, 84, 0.22)'
                          : '#F3E5C0'
                        : isDark
                          ? 'var(--bg-canvas)'
                          : '#FFFFFF',
                      borderColor: active
                        ? isDark
                          ? '#E0B354'
                          : '#D4AC53'
                        : 'var(--border-subtle)',
                      boxShadow: active ? 'var(--shadow-sm)' : 'none',
                    }}
                  >
                    <MiniTasbihIcon active={active} isDark={isDark} />
                    <span
                      className="tabular-nums text-xs font-extrabold"
                      style={{
                        color: active
                          ? isDark
                            ? '#FDE68A'
                            : '#6B4C11'
                          : 'var(--text-primary)',
                      }}
                    >
                      {preset}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniTasbihIcon({ active, isDark }: { active: boolean; isDark: boolean }) {
  const beadFill = active ? (isDark ? '#FDE68A' : '#855F18') : isDark ? '#34D399' : '#065F46';
  const count = 10;
  return (
    <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const cx = 14 + Math.cos(angle) * 9.5;
        const cy = 14 + Math.sin(angle) * 9.5;
        return <circle key={i} cx={cx} cy={cy} r={i === 0 ? 2.4 : 1.75} fill={beadFill} />;
      })}
    </svg>
  );
}
