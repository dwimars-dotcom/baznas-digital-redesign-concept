import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { triggerHaptic } from '../../lib/haptics';

gsap.registerPlugin(useGSAP);

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  maxOffsetPx?: number;
  disabledMotion?: boolean;
  hapticKind?: 'light' | 'medium' | 'success';
}

/**
 * Interaksi #8: Magnetic Button (maks 5px)
 * HANYA pada CTA utama: Tunaikan Zakat, Hitung Zakat, Tap Tasbih.
 * Desktop pointer:fine -> magnetic pull maks 5px.
 * Mobile / Touch -> tactile spring press + Capacitor Haptics.
 */
export function MagneticButton({
  children,
  className = '',
  maxOffsetPx = 5,
  disabledMotion = false,
  hapticKind = 'light',
  onClick,
  disabled,
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const { contextSafe } = useGSAP({ scope: btnRef });

  const handlePointerMove = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || disabledMotion || e.pointerType !== 'mouse' || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2 * maxOffsetPx;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2 * maxOffsetPx;
    gsap.to(btnRef.current, {
      x: Math.max(-maxOffsetPx, Math.min(maxOffsetPx, dx)),
      y: Math.max(-maxOffsetPx, Math.min(maxOffsetPx, dy)),
      duration: 0.22,
      ease: 'power2.out',
    });
  });

  const handlePointerLeave = contextSafe(() => {
    if (!btnRef.current) return;
    gsap.to(btnRef.current, {
      x: 0,
      y: 0,
      duration: 0.35,
      ease: 'power3.out',
    });
  });

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      triggerHaptic(hapticKind);
    }
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className={`noor-pressable ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
