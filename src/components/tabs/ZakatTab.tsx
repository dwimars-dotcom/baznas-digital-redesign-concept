import { Calculator, HandHeart, MessageCircleQuestion } from 'lucide-react';
import { useApp, type ZakatSubTab } from '../../context/AppContext';
import { ZakatCalculator } from '../zakat/ZakatCalculator';
import { DonationFeed } from '../zakat/DonationFeed';
import { ZakatAssistant } from '../zakat/ZakatAssistant';

const SUB_TABS: { id: ZakatSubTab; label: string; icon: typeof Calculator }[] = [
  { id: 'kalkulator', label: 'Kalkulator', icon: Calculator },
  { id: 'program', label: 'Program', icon: HandHeart },
  { id: 'asisten', label: 'Asisten', icon: MessageCircleQuestion },
];

export function ZakatTab() {
  const { zakatSubTab, setZakatSubTab } = useApp();

  return (
    <div className="pb-28">
      {/* Scrollable Page Intro with safe clearance below framed Dynamic Island */}
      <div className="safe-top frame-safe-top px-4 pb-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1
              className="font-display text-xl font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Layanan Zakat &amp; Infak
            </h1>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Aman Syar&apos;i · Aman Regulasi · Aman NKRI
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-bold"
            style={{
              backgroundColor: 'var(--bg-zakat-mint)',
              color: 'var(--brand-emerald)',
            }}
          >
            BAZNAS RI
          </span>
        </div>
      </div>

      {/* Compact Sticky 3-Way Segmented Switcher (exact height ~56px) */}
      <div
        className="sticky top-0 z-30 border-b px-4 py-2 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          role="tablist"
          aria-label="Layanan Zakat"
          className="grid grid-cols-3 gap-1 rounded-full p-1"
          style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
        >
          {SUB_TABS.map((sub) => {
            const Icon = sub.icon;
            const active = zakatSubTab === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`zakat-subtab-${sub.id}`}
                onClick={() => setZakatSubTab(sub.id)}
                className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                  boxShadow: active ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{sub.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 pt-4">
        {zakatSubTab === 'kalkulator' ? <ZakatCalculator /> : null}
        {zakatSubTab === 'program' ? <DonationFeed /> : null}
        {zakatSubTab === 'asisten' ? <ZakatAssistant /> : null}
      </div>
    </div>
  );
}
