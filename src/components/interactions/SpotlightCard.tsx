import React, { useRef } from 'react';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'emerald' | 'gold';
  disabled?: boolean;
}

/**
 * Interaksi #6: Spotlight Card
 * Desktop (hover: hover, pointer: fine): radial emerald-gold glow follows cursor via CSS vars.
 * Mobile / reducedMotion: subtle static top corner glow.
 */
export function SpotlightCard({
  children,
  className = '',
  variant = 'emerald',
  disabled = false,
  style,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mx', `${x}px`);
    cardRef.current.style.setProperty('--my', `${y}px`);
    cardRef.current.style.setProperty('--spot-opacity', '1');
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--spot-opacity', '0');
  };

  const glowColor = variant === 'gold' ? 'var(--spotlight-gold)' : 'var(--spotlight-color)';

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
      style={
        {
          '--mx': '80%',
          '--my': '12%',
          '--spot-opacity': '0',
          ...style,
        } as React.CSSProperties
      }
      {...rest}
    >
      {/* Static gentle highlight for touch/mobile */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(240px circle at 88% 8%, ${glowColor}, transparent 70%)`,
        }}
      />
      {/* Dynamic cursor-tracking spotlight for desktop fine pointer */}
      {!disabled ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: 'var(--spot-opacity, 0)',
            background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), ${glowColor}, transparent 68%)`,
          }}
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
