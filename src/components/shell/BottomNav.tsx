import { BookOpen, Compass, HandHeart, Home, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { triggerHaptic } from '../../lib/haptics';
import type { TabId } from '../../types';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'zakat', label: 'Zakat', icon: HandHeart },
  { id: 'quran', label: "Al-Qur'an", icon: BookOpen },
  { id: 'ibadah', label: 'Ibadah', icon: Compass },
  { id: 'akun', label: 'Akun', icon: UserCheck },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = useApp();

  return (
    <nav
      aria-label="Navigasi utama"
      className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-3 pt-2"
    >
      <div
        className="pointer-events-auto flex w-full max-w-[366px] items-center justify-between rounded-full border px-2 py-1.5 backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-nav)',
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-tab-${item.id}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                triggerHaptic('light');
                setActiveTab(item.id);
              }}
              className="noor-pressable relative flex min-h-[46px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-[10px] font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--bg-zakat-mint)' : 'transparent',
                color: active ? 'var(--brand-emerald)' : 'var(--text-muted)',
              }}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.9} />
              <span className="leading-none">{item.label}</span>
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 h-1 w-4 rounded-full"
                  style={{ backgroundColor: 'var(--brand-emerald)' }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
