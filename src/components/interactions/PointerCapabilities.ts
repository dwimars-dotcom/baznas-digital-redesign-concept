import { useEffect, useState } from 'react';
import { isNativeCapacitor } from '../../lib/haptics';

export interface PointerCapabilities {
  canHoverFine: boolean;
  isDesktopViewport: boolean;
  isNativeApp: boolean;
  osReducedMotion: boolean;
}

export function usePointerCapabilities(): PointerCapabilities {
  const [caps, setCaps] = useState<PointerCapabilities>(() => {
    if (typeof window === 'undefined') {
      return {
        canHoverFine: false,
        isDesktopViewport: false,
        isNativeApp: false,
        osReducedMotion: false,
      };
    }
    const native = isNativeCapacitor();
    return {
      canHoverFine: !native && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
      isDesktopViewport: !native && window.innerWidth >= 768,
      isNativeApp: native,
      osReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const native = isNativeCapacitor();
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setCaps({
        canHoverFine: !native && hoverQuery.matches,
        isDesktopViewport: !native && window.innerWidth >= 768,
        isNativeApp: native,
        osReducedMotion: motionQuery.matches,
      });
    };

    update();
    window.addEventListener('resize', update, { passive: true });
    hoverQuery.addEventListener('change', update);
    motionQuery.addEventListener('change', update);

    return () => {
      window.removeEventListener('resize', update);
      hoverQuery.removeEventListener('change', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return caps;
}
