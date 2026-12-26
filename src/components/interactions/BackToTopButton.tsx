import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { triggerHaptic } from '../../lib/haptics';

interface BackToTopButtonProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  reducedMotion?: boolean;
}

/**
 * Interaksi #5: Back to Top Button
 * Muncul saat container scroll > 320px.
 */
export function BackToTopButton({
  scrollContainerRef,
  reducedMotion = false,
}: BackToTopButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleScroll = () => {
      setVisible(el.scrollTop > 320);
    };

    handleScroll();
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [scrollContainerRef]);

  if (!visible) return null;

  const scrollToTop = () => {
    triggerHaptic('light');
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      data-testid="back-to-top-btn"
      aria-label="Kembali ke atas"
      onClick={scrollToTop}
      className="noor-pressable absolute right-4 bottom-24 z-30 flex h-11 w-11 items-center justify-center rounded-full border shadow-md"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
        color: 'var(--brand-emerald)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
