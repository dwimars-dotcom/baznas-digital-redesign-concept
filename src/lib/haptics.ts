import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export function isNativeCapacitor(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function triggerHaptic(kind: 'light' | 'medium' | 'success' = 'light'): void {
  if (typeof window === 'undefined') return;

  if (isNativeCapacitor()) {
    if (kind === 'success') {
      void Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
    } else {
      void Haptics.impact({
        style: kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light,
      }).catch(() => undefined);
    }
    return;
  }

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(kind === 'success' ? [12, 24, 12] : kind === 'medium' ? 16 : 8);
    } catch {
      // Ignore vibration permission blocks on desktop browsers
    }
  }
}
