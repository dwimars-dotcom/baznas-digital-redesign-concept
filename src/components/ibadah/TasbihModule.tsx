import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Check,
  Info,
  Paintbrush,
  RefreshCw,
  Repeat,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { triggerHaptic } from '../../lib/haptics';
import type { TasbihBeadTheme } from '../../types';
import { MagneticButton } from '../interactions/MagneticButton';
import { ArabesquePatternOverlay } from '../shell/IslamicOrnaments';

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
    swatchColor: string;
  }
> = {
  emerald: {
    id: 'emerald',
    label: 'Kristal Zamrud',
    imageUrl: '/images/tasbih/bead-emerald.png',
    stringColorLight: '#0E7C52',
    stringColorDark: '#34D399',
    glowColor: 'rgba(16, 185, 129, 0.34)',
    swatchColor: '#059669',
  },
  agate: {
    id: 'agate',
    label: 'Batu Akik',
    imageUrl: '/images/tasbih/bead-agate.png',
    stringColorLight: '#B45309',
    stringColorDark: '#E59D5C',
    glowColor: 'rgba(217, 119, 6, 0.34)',
    swatchColor: '#C2591C',
  },
  pearl: {
    id: 'pearl',
    label: 'Mutiara Gading',
    imageUrl: '/images/tasbih/bead-pearl.png',
    stringColorLight: '#B6934C',
    stringColorDark: '#E8CFA0',
    glowColor: 'rgba(224, 179, 84, 0.32)',
    swatchColor: '#DFC59B',
  },
};

const BEAD_THEME_ORDER: TasbihBeadTheme[] = ['emerald', 'agate', 'pearl'];

// Parabolic Quadratic Bezier curve across stage (width=340, height=156)
// P0=(-24, 134), P1=(170, 6), P2=(364, 134)
const STAGE_W = 340;
const STAGE_H = 156;
const P0 = { x: -24, y: 134 };
const P1 = { x: 170, y: 6 };
const P2 = { x: 364, y: 134 };

function curvePoint(t: number): { x: number; y: number } {
  const u = 1 - t;
  const x = u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x;
  const y = u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y;
  return { x, y };
}

// Rest positions along the curve:
// Slots 0..2 = counted (left), Slot 3 = active bead (right of center gap), Slots 4..6 = upcoming queue
const REST_T = [-0.04, 0.09, 0.22, 0.56, 0.69, 0.82, 0.95] as const;

// Subtle Web Audio wooden/crystal bead click (zero MP3 files!)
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
    // Ignore audio context autoplay restrictions silently
  }
}

export function TasbihModule() {
  const { prefs, tasbih, setTasbih, showToast, effectiveReducedMotion } = useApp();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const animProxyRef = useRef({ progress: 0 });
  const isAnimatingRef = useRef(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    moved: boolean;
    progress: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    moved: false,
    progress: 0,
  });

  // Render progress (0..1) drives exact positions along the Bezier curve + rolling rotation
  const [slideProgress, setSlideProgress] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);

  const { contextSafe } = useGSAP({ scope: containerRef });

  useEffect(() => {
    if (!sessionActive) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [sessionActive]);

  const activeIdx = tasbih.activeDhikrIndex;
  const prevIdx = (activeIdx - 1 + DHIKR_LIST.length) % DHIKR_LIST.length;
  const nextIdx = (activeIdx + 1) % DHIKR_LIST.length;
  const activeDhikr = DHIKR_LIST[activeIdx];
  const currentCount = tasbih.dhikrCounts[activeIdx] ?? 0;
  const themeMeta = BEAD_THEMES[tasbih.beadTheme];
  const isDark = prefs.theme === 'dark';

  const commitIncrement = useCallback(() => {
    setSessionActive(true);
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

  const triggerBeadGlide = contextSafe((fromProgress = 0) => {
    // Increment & trigger tactile haptic/audio immediately for ultra-snappy dhikr feel
    commitIncrement();

    if (effectiveReducedMotion) {
      setSlideProgress(0);
      return;
    }

    gsap.killTweensOf(animProxyRef.current);
    isAnimatingRef.current = true;
    animProxyRef.current.progress = fromProgress;

    gsap.to(animProxyRef.current, {
      progress: 1,
      duration: Math.max(0.14, 0.26 * (1 - fromProgress)),
      ease: 'power2.out',
      onUpdate: () => {
        setSlideProgress(animProxyRef.current.progress);
      },
      onComplete: () => {
        animProxyRef.current.progress = 0;
        setSlideProgress(0);
        isAnimatingRef.current = false;
      },
    });
  });

  const springBackBead = contextSafe((fromProgress: number) => {
    animProxyRef.current.progress = fromProgress;
    gsap.to(animProxyRef.current, {
      progress: 0,
      duration: 0.26,
      ease: 'elastic.out(1, 0.7)',
      onUpdate: () => {
        setSlideProgress(animProxyRef.current.progress);
      },
    });
  });

  // Pointer Gesture Handlers (Supports both Swipe/Drag Left AND Direct Tap)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAnimatingRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
      progress: 0,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = dragRef.current.startX - e.clientX; // positive when dragging left
    if (Math.abs(dx) > 6) {
      dragRef.current.moved = true;
    }
    const clamped = Math.max(0, Math.min(1, dx / 110));
    dragRef.current.progress = clamped;
    setSlideProgress(clamped);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const { moved, progress } = dragRef.current;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    if (!moved) {
      // Simple Tap -> glide 1 bead smoothly from right to left
      triggerBeadGlide(0);
    } else if (progress >= 0.3) {
      // Swiped past threshold -> complete glide & increment
      triggerBeadGlide(progress);
    } else {
      // Short cancel swipe -> spring back softly
      springBackBead(progress);
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerBeadGlide(0);
    }
  };

  const handleCounterTap = () => {
    setSessionActive(true);
    triggerHaptic('light');
    if (tasbih.soundEnabled) playBeadClickSound(false);
    setTasbih((prev) => ({
      ...prev,
      freeCounter: prev.freeCounter + 1,
      totalSessionDhikr: prev.totalSessionDhikr + 1,
    }));
  };

  const handleReset = () => {
    triggerHaptic('medium');
    setElapsedSec(0);
    setSessionActive(false);
    setTasbih((prev) => {
      if (prev.viewMode === 'counter') {
        return { ...prev, freeCounter: 0 };
      }
      const nextCounts = [...prev.dhikrCounts];
      nextCounts[prev.activeDhikrIndex] = 0;
      return { ...prev, dhikrCounts: nextCounts };
    });
    showToast('Hitungan dzikir aktif diatur ulang ke 0.', 'info');
  };

  const toggleMode = () => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      viewMode: prev.viewMode === 'beads' ? 'counter' : 'beads',
    }));
  };

  const toggleTarget = () => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      targetCount: prev.targetCount === 33 ? 99 : 33,
    }));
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

  // Compute exact interpolated bead positions along the Bezier parabola for progress p (0..1)
  const p = slideProgress;
  const renderedBeads = (() => {
    const list: { key: string; t: number; scale: number; rotate: number; opacity: number; z: number }[] = [];
    // Left counted beads shift gently further left as the active bead arrives
    // Slot 0 (-0.04 -> -0.17)
    list.push({
      key: 'left-0',
      t: REST_T[0] - p * 0.13,
      scale: 0.9,
      rotate: -p * 55,
      opacity: Math.max(0, 1 - p * 1.4),
      z: 1,
    });
    // Slot 1 (0.09 -> -0.04)
    list.push({
      key: 'left-1',
      t: REST_T[1] - p * 0.13,
      scale: 0.96,
      rotate: -p * 75,
      opacity: 1,
      z: 2,
    });
    // Slot 2 (0.22 -> 0.09)
    list.push({
      key: 'left-2',
      t: REST_T[2] - p * 0.13,
      scale: 1.0,
      rotate: -p * 85,
      opacity: 1,
      z: 3,
    });
    // Active sliding bead: crosses the center gap (0.56 -> 0.22) with smooth rolling rotation!
    list.push({
      key: 'active-bead',
      t: REST_T[3] - p * (REST_T[3] - REST_T[2]),
      scale: 1.04 + Math.sin(p * Math.PI) * 0.09,
      rotate: -p * 175,
      opacity: 1,
      z: 10,
    });
    // Right upcoming queue advances forward smoothly
    list.push({
      key: 'right-1',
      t: REST_T[4] - p * 0.13,
      scale: 1.0,
      rotate: -p * 75,
      opacity: 1,
      z: 5,
    });
    list.push({
      key: 'right-2',
      t: REST_T[5] - p * 0.13,
      scale: 0.96,
      rotate: -p * 65,
      opacity: 1,
      z: 4,
    });
    list.push({
      key: 'right-3',
      t: REST_T[6] - p * 0.13,
      scale: 0.92,
      rotate: -p * 55,
      opacity: 1,
      z: 3,
    });
    // Entering bead from far right
    list.push({
      key: 'right-enter',
      t: 1.08 - p * 0.13,
      scale: 0.88,
      rotate: -p * 50,
      opacity: Math.min(1, p * 1.4),
      z: 2,
    });
    return list;
  })();

  const formattedTimer = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
    elapsedSec % 60
  ).padStart(2, '0')}`;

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
          {tasbih.viewMode === 'beads' ? 'Mode Counter Emas' : 'Mode Tasbih 3D'}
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
          MODE 1: TASBIH 3D REALISTIS INTERAKTIF (Swipe/Drag + Tap, Ref Image)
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
          {/* Vertical Dhikr Wheel Picker (Ref Image Top Area) */}
          <div className="relative z-20 flex flex-col items-center px-4 pt-5">
            {/* Previous Dhikr (Faded) */}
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

            {/* Active Dhikr inside Frosted Glass Pill + Info Button */}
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

            {/* Next Dhikr (Faded) */}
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

            {/* Expandable Dhikr Meaning & Virtue Popover */}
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
                <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {activeDhikr.virtue}
                </p>
              </div>
            ) : null}
          </div>

          {/* Interactive Tasbih Stage (Tap OR Swipe/Drag Left anywhere on stage!) */}
          <div
            ref={stageRef}
            role="button"
            tabIndex={0}
            data-testid="tasbih-tap-btn"
            aria-label={`Ketuk atau geser kiri untuk menghitung dzikir ${activeDhikr.latin}, saat ini ${currentCount} dari ${tasbih.targetCount}`}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onKeyDown={handleStageKeyDown}
            className="relative mt-4 cursor-grab touch-none select-none active:cursor-grabbing"
          >
            {/* Clean Elegant Counter (29/33 — Right-Balanced like Reference) */}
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
                    toggleTarget();
                  }}
                  title="Ketuk untuk ubah target 33 / 99"
                  className="rounded-md px-1 text-[20px] font-bold transition-colors"
                  style={{ color: 'var(--brand-emerald)' }}
                >
                  /{tasbih.targetCount}
                </button>
              </div>
            </div>

            {/* Curved Parabolic String + 3D Realistic Rolling Beads */}
            <div className="relative mx-auto h-[156px] w-full max-w-[340px] overflow-hidden">
              {/* Parabolic String SVG */}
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
                      stopOpacity="0.9"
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

              {/* 3D Realistic PNG Beads Positioned Precisely Along the Parabola */}
              {renderedBeads.map((bead) => {
                const pos = curvePoint(bead.t);
                const leftPct = (pos.x / STAGE_W) * 100;
                const topPct = (pos.y / STAGE_H) * 100;
                const isActive = bead.key === 'active-bead';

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
                      transform: `translate(-50%, -50%) scale(${bead.scale}) rotate(${bead.rotate}deg)`,
                      filter: isActive
                        ? `drop-shadow(0 10px 16px ${themeMeta.glowColor}) drop-shadow(0 4px 6px rgba(0,0,0,0.28))`
                        : 'drop-shadow(0 6px 10px rgba(0,0,0,0.22))',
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
                Ketuk layar atau geser butiran ke kiri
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

          {/* Bead Theme Picker Drawer (Kristal Zamrud / Batu Akik / Mutiara Gading) */}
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
           MODE 2: DARK COUNTER EMAS (Ref #6 — Compatible with TC-06)
           ==================================================================== */
        <div
          data-testid="tasbih-counter-view"
          className="relative overflow-hidden rounded-[26px] border px-5 py-7 text-center text-white shadow-lg"
          style={{
            background: 'linear-gradient(175deg, #051B16 0%, #072A21 60%, #041510 100%)',
            borderColor: 'rgba(224, 179, 84, 0.30)',
          }}
        >
          <ArabesquePatternOverlay opacity={0.055} idSuffix="tasbih-gold" className="text-amber-300" />

          <div className="relative z-10">
            <div className="flex items-center justify-between text-[11px] text-emerald-100/75">
              <span>Mode Counter Bebas</span>
              <span className="tabular-nums rounded-full bg-white/10 px-2.5 py-0.5 font-mono">
                {formattedTimer}
              </span>
            </div>

            <p
              lang="ar"
              dir="rtl"
              className="font-arabic mt-5 text-center text-[40px] font-bold text-white"
            >
              {activeDhikr.arabic}
            </p>
            <p className="mt-1 text-xs text-emerald-100/75">{activeDhikr.latin}</p>

            <div
              data-testid="tasbih-count-display"
              aria-live="polite"
              className="tabular-nums mt-3 text-[64px] leading-none font-extrabold tracking-tight"
              style={{ color: '#F5B041' }}
            >
              {String(tasbih.freeCounter).padStart(3, '0')}
            </div>

            <div className="mt-7 flex justify-center">
              <MagneticButton
                data-testid="tasbih-tap-btn"
                disabledMotion={effectiveReducedMotion}
                hapticKind="light"
                onClick={handleCounterTap}
                className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-amber-300/60 text-xs font-extrabold text-white shadow-xl"
                style={{
                  background: 'radial-gradient(circle at 35% 30%, #0D805B, #064E3B 72%)',
                  boxShadow: '0 0 28px rgba(245, 176, 65, 0.22)',
                }}
              >
                <span className="text-lg">+1</span>
                <span className="mt-0.5 text-[10px] font-semibold text-amber-200">Ketuk</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
