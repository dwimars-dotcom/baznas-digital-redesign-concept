import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check, RefreshCw, Repeat, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { triggerHaptic } from '../../lib/haptics';
import { MagneticButton } from '../interactions/MagneticButton';
import { ArabesquePatternOverlay } from '../shell/IslamicOrnaments';

gsap.registerPlugin(useGSAP);

type JarKey = 'subhanallah' | 'alhamdulillah' | 'allahuakbar';

const JARS_META: {
  key: JarKey;
  arabic: string;
  title: string;
  meaning: string;
  target: number;
}[] = [
  {
    key: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    title: 'SubhanAllah',
    meaning: 'Maha Suci Allah — hitung 33 bersama',
    target: 33,
  },
  {
    key: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    title: 'Alhamdulillah',
    meaning: 'Segala puji bagi Allah — hitung 33 bersama',
    target: 33,
  },
  {
    key: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    title: 'Allahu Akbar',
    meaning: 'Allah Maha Besar — hitung 33 bersama',
    target: 33,
  },
];

export function TasbihModule() {
  const { tasbih, setTasbih, showToast, effectiveReducedMotion } = useApp();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fallingPearlRef = useRef<HTMLDivElement | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);

  const { contextSafe } = useGSAP({ scope: containerRef });

  useEffect(() => {
    if (!sessionActive) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [sessionActive]);

  const activeJarIndex =
    tasbih.jars.subhanallah < 33 ? 0 : tasbih.jars.alhamdulillah < 33 ? 1 : 2;
  const activeJarMeta = JARS_META[activeJarIndex];
  const totalJarsCount =
    tasbih.jars.subhanallah + tasbih.jars.alhamdulillah + tasbih.jars.allahuakbar;
  const allJarsFull = totalJarsCount >= 99;

  const animateFallingPearl = contextSafe(() => {
    if (effectiveReducedMotion || !fallingPearlRef.current) return;
    gsap.killTweensOf(fallingPearlRef.current);
    gsap.fromTo(
      fallingPearlRef.current,
      { y: -22, scale: 1.05, opacity: 1 },
      { y: 52, scale: 0.78, opacity: 0, duration: 0.34, ease: 'power2.in' }
    );
  });

  const handleTap = () => {
    setSessionActive(true);
    if (tasbih.viewMode === 'counter') {
      triggerHaptic('light');
      setTasbih((prev) => ({
        ...prev,
        freeCounter: prev.freeCounter + 1,
        totalSessionDhikr: prev.totalSessionDhikr + 1,
      }));
      return;
    }

    if (allJarsFull) {
      triggerHaptic('success');
      showToast('MasyaAllah, 99 dzikir selesai! Tekan Reset untuk memulai siklus baru.', 'success');
      return;
    }

    animateFallingPearl();

    setTasbih((prev) => {
      const nextJars = { ...prev.jars };
      if (nextJars.subhanallah < 33) {
        nextJars.subhanallah += 1;
        if (nextJars.subhanallah === 33) {
          triggerHaptic('success');
          showToast('SubhanAllah 33/33 selesai! Lanjut Alhamdulillah.', 'success');
        } else {
          triggerHaptic('light');
        }
      } else if (nextJars.alhamdulillah < 33) {
        nextJars.alhamdulillah += 1;
        if (nextJars.alhamdulillah === 33) {
          triggerHaptic('success');
          showToast('Alhamdulillah 33/33 selesai! Lanjut Allahu Akbar.', 'success');
        } else {
          triggerHaptic('light');
        }
      } else if (nextJars.allahuakbar < 33) {
        nextJars.allahuakbar += 1;
        if (nextJars.allahuakbar === 33) {
          triggerHaptic('success');
          showToast('Alhamdulillah! Siklus dzikir 99 (33/33/33) lengkap.', 'success');
        } else {
          triggerHaptic('light');
        }
      }
      return {
        ...prev,
        jars: nextJars,
        totalSessionDhikr: prev.totalSessionDhikr + 1,
      };
    });
  };

  const handleReset = () => {
    triggerHaptic('medium');
    setElapsedSec(0);
    setSessionActive(false);
    setTasbih((prev) =>
      prev.viewMode === 'jars'
        ? {
            ...prev,
            jars: { subhanallah: 0, alhamdulillah: 0, allahuakbar: 0 },
          }
        : {
            ...prev,
            freeCounter: 0,
          }
    );
    showToast('Hitungan tasbih diatur ulang ke 0.', 'info');
  };

  const toggleMode = () => {
    triggerHaptic('light');
    setTasbih((prev) => ({
      ...prev,
      viewMode: prev.viewMode === 'jars' ? 'counter' : 'jars',
    }));
  };

  const formattedTimer = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
    elapsedSec % 60
  ).padStart(2, '0')}`;

  // Offset X for the pearl chute above active jar (left 16.6%, center 50%, right 83.3%)
  const chuteLeftPct = activeJarIndex === 0 ? '16.6%' : activeJarIndex === 1 ? '50%' : '83.3%';

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Top Mode Toggle & Reset Bar */}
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
          {tasbih.viewMode === 'jars' ? 'Ganti ke Counter Emas' : 'Ganti ke Toples Mutiara'}
        </button>

        <button
          type="button"
          data-testid="tasbih-reset-btn"
          aria-label="Atur ulang hitungan tasbih"
          onClick={handleReset}
          className="noor-pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold"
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

      {/* ====================================================================
          MODE 1: TOPLES MUTIARA 33/33/33 (Ref #8)
         ==================================================================== */}
      {tasbih.viewMode === 'jars' ? (
        <div
          data-testid="tasbih-jars-view"
          className="relative overflow-hidden rounded-[26px] border px-4 pt-5 pb-5 text-white shadow-lg"
          style={{
            background: 'linear-gradient(175deg, #222B24 0%, #15211B 55%, #0D1914 100%)',
            borderColor: 'rgba(224, 179, 84, 0.28)',
          }}
        >
          <ArabesquePatternOverlay opacity={0.04} idSuffix="tasbih-jars" className="text-amber-200" />

          {/* Active Dhikr Header */}
          <div className="relative z-10 text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-0.5 text-[10px] font-semibold text-amber-200">
              <Sparkles className="h-3 w-3" />
              Dzikir Harian Ramadhan
            </span>
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic mt-2 text-center text-[36px] leading-relaxed font-bold text-white"
            >
              {activeJarMeta.arabic}
            </p>
            <h2 className="font-display text-base font-semibold text-amber-100">
              {activeJarMeta.title}
            </h2>
            <p className="mt-0.5 text-[11px] text-white/70">{activeJarMeta.meaning}</p>
            <p
              data-testid="tasbih-count-display"
              aria-live="polite"
              className="tabular-nums mt-2 text-[11px] font-bold tracking-wider text-amber-300"
            >
              DZIKIR {activeJarIndex + 1} DARI 3 · {totalJarsCount} / 99
            </p>
          </div>

          {/* Curved Hanging Pearl Strand SVG (Ref #8) */}
          <div className="relative z-10 mt-3 h-14 w-full">
            <svg viewBox="0 0 320 56" className="h-full w-full overflow-visible">
              <path
                d="M-8 16 Q160 54 328 16"
                fill="none"
                stroke="rgba(224, 179, 84, 0.45)"
                strokeWidth="1.5"
              />
              {[24, 52, 82, 114, 146, 174, 206, 238, 268, 296].map((cx, i) => {
                const t = (cx - 160) / 168;
                const cy = 35 - (1 - t * t) * -4 - t * t * 18;
                return (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r="6.2"
                    fill="url(#pearl-grad)"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="0.6"
                  />
                );
              })}
              <defs>
                <radialGradient id="pearl-grad" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="65%" stopColor="#E6E1D3" />
                  <stop offset="100%" stopColor="#A9A292" />
                </radialGradient>
              </defs>
            </svg>

            {/* Falling Pearl Drop Animation Chute */}
            <div
              className="pointer-events-none absolute top-7 -translate-x-1/2 transition-all duration-300"
              style={{ left: chuteLeftPct }}
            >
              <div className="mx-auto h-10 w-[3px] rounded-full bg-gradient-to-b from-amber-300/60 to-transparent" />
              <div
                ref={fallingPearlRef}
                className="absolute top-0 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full opacity-0 shadow"
                style={{
                  background: 'radial-gradient(circle at 35% 30%, #FFFFFF, #E5DEC9 70%, #9E9788)',
                }}
              />
            </div>
          </div>

          {/* 3 Clean Glass Jars SVG (SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 33) */}
          <div className="relative z-10 mt-2 grid grid-cols-3 gap-2.5">
            {JARS_META.map((jar, idx) => {
              const count = tasbih.jars[jar.key];
              const isCurrent = idx === activeJarIndex && !allJarsFull;
              const isDone = count >= 33;
              return (
                <div key={jar.key} className="flex flex-col items-center">
                  <div
                    className="relative flex h-[116px] w-full items-center justify-center rounded-2xl p-1 transition-all"
                    style={{
                      backgroundColor: isCurrent ? 'rgba(224, 179, 84, 0.08)' : 'transparent',
                    }}
                  >
                    <GlassPearlJar count={count} highlighted={isCurrent || isDone} />
                  </div>
                  <span
                    className="mt-1.5 text-[11px] font-bold"
                    style={{ color: isCurrent ? '#FDE68A' : 'rgba(255,255,255,0.86)' }}
                  >
                    {jar.title}
                  </span>
                  <span className="tabular-nums mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-white/70">
                    {isDone ? <Check className="h-3 w-3 text-emerald-300" /> : null}
                    {count} / 33
                  </span>
                </div>
              );
            })}
          </div>

          {/* Primary Tap Control (Interaksi #8: Magnetic Button + Haptics) */}
          <div className="relative z-10 mt-5">
            <MagneticButton
              data-testid="tasbih-tap-btn"
              disabledMotion={effectiveReducedMotion}
              hapticKind="light"
              onClick={handleTap}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full border border-amber-300/40 text-sm font-extrabold text-white shadow-lg"
              style={{
                background: allJarsFull
                  ? 'linear-gradient(135deg, #059669, #10B981)'
                  : 'linear-gradient(135deg, #064E3B, #0B7A57)',
              }}
            >
              {allJarsFull ? 'Alhamdulillah · 99/99 Lengkap' : `Ketuk Tasbih · ${activeJarMeta.title}`}
            </MagneticButton>
          </div>
        </div>
      ) : (
        /* ====================================================================
           MODE 2: DARK COUNTER EMAS (Ref #6)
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
              className="font-arabic mt-5 text-center text-[42px] font-bold text-white"
            >
              اللَّهُ أَكْبَرُ
            </p>
            <p className="mt-1 text-xs text-emerald-100/75">Tasbih Counter</p>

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
                onClick={handleTap}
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

/**
 * Clean Glass Jar SVG rendering exact stacked pearls (0..33) inside.
 */
function GlassPearlJar({ count, highlighted }: { count: number; highlighted: boolean }) {
  const clamped = Math.max(0, Math.min(33, count));
  const pearls: { cx: number; cy: number }[] = [];

  // 6 columns x 6 rows max inside jar interior (y from 94 up to 34)
  const cols = 6;
  for (let i = 0; i < clamped; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const stagger = row % 2 === 1 ? 3 : 0;
    const cx = 19 + col * 10 + stagger;
    const cy = 92 - row * 9.5;
    pearls.push({ cx: Math.min(72, cx), cy });
  }

  return (
    <svg viewBox="0 0 92 108" className="h-full w-full">
      <defs>
        <radialGradient id="jar-pearl" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#ECE6D8" />
          <stop offset="100%" stopColor="#B8B0A0" />
        </radialGradient>
      </defs>

      {/* Jar Neck & Rim */}
      <rect
        x="24"
        y="7"
        width="44"
        height="11"
        rx="4"
        fill="rgba(255,255,255,0.06)"
        stroke={highlighted ? 'rgba(253, 230, 138, 0.65)' : 'rgba(255,255,255,0.28)'}
        strokeWidth="1.5"
      />
      {/* Jar Body */}
      <rect
        x="11"
        y="18"
        width="70"
        height="84"
        rx="14"
        fill="rgba(255,255,255,0.05)"
        stroke={highlighted ? 'rgba(253, 230, 138, 0.65)' : 'rgba(255,255,255,0.28)'}
        strokeWidth="1.6"
      />
      {/* Pearls inside Jar */}
      {pearls.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r="4.6" fill="url(#jar-pearl)" />
      ))}
      {/* Glass Reflection Highlight */}
      <path
        d="M19 28 V86"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
