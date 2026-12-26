import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delayMs?: number;
  disabled?: boolean;
}

/**
 * Interaksi #3: Scroll Reveal
 * Ringan, sekali tampil (fade-up 12px), menghormati prefers-reduced-motion.
 */
export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  disabled = false,
  style,
  ...rest
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: disabled
          ? 'none'
          : `opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 0.34s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
