import { useState } from 'react';
import { BookHeart, Clock, Compass, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCityById, getNextPrayerInfo } from '../../data/baznasData';
import { PrayerDetailView } from '../ibadah/PrayerDetailView';
import { TasbihModule } from '../ibadah/TasbihModule';
import { QiblaModule } from '../ibadah/QiblaModule';
import { HadisDoaModule } from '../ibadah/HadisDoaModule';

type IbadahSubTab = 'shalat' | 'tasbih' | 'kiblat' | 'hadis';

const SUB_TABS: { id: IbadahSubTab; label: string; icon: typeof Clock }[] = [
  { id: 'shalat', label: 'Shalat', icon: Clock },
  { id: 'tasbih', label: 'Tasbih', icon: Sparkles },
  { id: 'kiblat', label: 'Kiblat', icon: Compass },
  { id: 'hadis', label: 'Hadis', icon: BookHeart },
];

export function IbadahTab() {
  const { prefs } = useApp();
  const [subTab, setSubTab] = useState<IbadahSubTab>('shalat');
  const city = getCityById(prefs.cityId);
  const nextPrayer = getNextPrayerInfo(city).nextPrayer;

  return (
    <div className="pb-28">
      <div className="safe-top frame-safe-top px-4 pb-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1
              className="font-display text-xl font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Pendamping Ibadah
            </h1>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Jadwal Shalat · Tasbih Mutiara · Kiblat · Hadis &amp; Doa
            </p>
          </div>
        </div>
      </div>

      {/* Compact Sticky 4-Way Segmented Switcher */}
      <div
        className="sticky top-0 z-30 border-b px-4 py-2 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          role="tablist"
          aria-label="Modul Ibadah"
          className="grid grid-cols-4 gap-1 rounded-full p-1"
          style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
        >
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`ibadah-subtab-${tab.id}`}
                onClick={() => setSubTab(tab.id)}
                className="flex min-h-[36px] items-center justify-center gap-1 rounded-full text-[11px] font-bold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                  boxShadow: active ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 pt-4">
        {subTab === 'shalat' ? <PrayerDetailView initialPrayer={nextPrayer} embedded /> : null}
        {subTab === 'tasbih' ? <TasbihModule /> : null}
        {subTab === 'kiblat' ? <QiblaModule /> : null}
        {subTab === 'hadis' ? <HadisDoaModule /> : null}
      </div>
    </div>
  );
}
