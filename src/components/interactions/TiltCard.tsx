import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTiltDeg?: number;
  disabled?: boolean;
}

/**
 * Interaksi #7: Tilt Card (maks 5-6 derajat)
 * HANYA aktif di desktop pointer:fine (Kartu BSZ Digital & Kartu Kebaikan Muzaki).
 * Nonaktif otomatis pada sentuh / mobile / reducedMotion.
 */
export function TiltCard({
  children,
  className = '',
  maxTiltDeg = 5.5,
  disabled = false,
  ...rest
}: TiltCardProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const { contextSafe } = useGSAP({ scope: wrapRef });

  const handlePointerMove = contextSafe((e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType !== 'mouse' || !innerRef.current || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    const rotateY = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, relX * maxTiltDeg * 2));
    const rotateX = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, -relY * maxTiltDeg * 2));

    gsap.to(innerRef.current, {
      rotateX,
      rotateY,
      duration: 0.28,
      ease: 'power2.out',
      transformPerspective: 900,
    });
  });

  const handlePointerLeave = contextSafe(() => {
    if (!innerRef.current) return;
    gsap.to(innerRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.45,
      ease: 'power3.out',
    });
  });

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
      style={{ perspective: '900px' }}
      {...rest}
    >
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
