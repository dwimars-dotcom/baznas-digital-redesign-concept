import { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  enabled: boolean;
}

/**
 * Interaksi #10: Custom Cursor
 * HANYA aktif di Desktop Showcase Wrapper ketika toggle ON.
 * MATI TOTAL di mobile / layar sentuh / Android APK / reducedMotion.
 */
export function CustomCursor({ enabled }: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('noor-custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('noor-custom-cursor-active');

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;

    const animate = () => {
      ringX += (targetX - ringX) * 0.22;
      ringY += (targetY - ringY) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('button, a, input, select, textarea, [role="button"], [role="option"]')
      );
      setHoveringInteractive(interactive);
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove('noor-custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[100] rounded-full border transition-[width,height,opacity,border-color] duration-200"
        style={{
          width: hoveringInteractive ? 38 : 26,
          height: hoveringInteractive ? 38 : 26,
          opacity: visible ? 0.85 : 0,
          borderColor: hoveringInteractive ? 'var(--accent-gold)' : 'var(--brand-emerald)',
          backgroundColor: hoveringInteractive ? 'rgba(200, 155, 60, 0.10)' : 'transparent',
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[100] h-1.5 w-1.5 rounded-full transition-opacity duration-150"
        style={{
          opacity: visible ? 1 : 0,
          backgroundColor: hoveringInteractive ? 'var(--accent-gold)' : 'var(--brand-emerald)',
        }}
      />
    </>
  );
}
