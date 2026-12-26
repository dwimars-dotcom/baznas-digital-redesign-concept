import { useMemo, useState } from 'react';
import { ArrowUpDown, Filter, Search, SearchX, Users } from 'lucide-react';
import { DONATION_PROGRAMS } from '../../data/baznasData';
import { useApp } from '../../context/AppContext';
import { formatIdr, formatNumberId } from '../../lib/format';
import { DropdownMenu } from '../interactions/DropdownMenu';
import { ScrollReveal } from '../interactions/ScrollReveal';

type SortKey = 'terbaru' | 'hampir-tercapai' | 'terkumpul-tertinggi';
type CategoryFilter =
  | 'Semua'
  | 'Zakat'
  | 'Paket Ramadhan'
  | 'Pendidikan'
  | 'Kesehatan'
  | 'Kemanusiaan';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'terbaru', label: 'Urutkan: Rekomendasi' },
  { value: 'hampir-tercapai', label: 'Hampir Tercapai' },
  { value: 'terkumpul-tertinggi', label: 'Dana Terkumpul Tertinggi' },
];

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: 'Semua', label: 'Semua Kategori' },
  { value: 'Paket Ramadhan', label: 'Paket Ramadhan' },
  { value: 'Zakat', label: 'Zakat' },
  { value: 'Pendidikan', label: 'Pendidikan' },
  { value: 'Kesehatan', label: 'Kesehatan' },
  { value: 'Kemanusiaan', label: 'Kemanusiaan' },
];

export function DonationFeed() {
  const { openCheckout, effectiveReducedMotion } = useApp();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('terbaru');
  const [category, setCategory] = useState<CategoryFilter>('Semua');

  const filteredPrograms = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DONATION_PROGRAMS.filter((prog) => {
      const matchCat = category === 'Semua' || prog.category === category;
      const matchQuery =
        !q ||
        prog.title.toLowerCase().includes(q) ||
        prog.summary.toLowerCase().includes(q) ||
        prog.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === 'hampir-tercapai') {
      return [...list].sort(
        (a, b) => b.collectedIdr / b.targetIdr - a.collectedIdr / a.targetIdr
      );
    }
    if (sortBy === 'terkumpul-tertinggi') {
      return [...list].sort((a, b) => b.collectedIdr - a.collectedIdr);
    }
    return list;
  }, [query, sortBy, category]);

  const resetFilters = () => {
    setQuery('');
    setSortBy('terbaru');
    setCategory('Semua');
  };

  return (
    <div className="space-y-3.5">
      {/* Interaksi #1: Sticky Header (Search + Sort + Filter Dropdowns) — Ref #5 */}
      <div
        className="sticky top-[56px] z-20 -mx-4 space-y-2.5 border-b px-4 py-3 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            data-testid="program-search-input"
            aria-label="Cari program donasi Ramadhan"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari program Ramadhan, fitrah, beasiswa..."
            className="min-h-[42px] w-full rounded-full border py-2 pr-4 pl-10 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <DropdownMenu<SortKey>
            label="Urutkan program donasi"
            testId="program-sort-dropdown"
            value={sortBy}
            onChange={setSortBy}
            icon={<ArrowUpDown className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />}
            triggerClassName="border"
            options={SORT_OPTIONS}
          />
          <DropdownMenu<CategoryFilter>
            label="Filter kategori donasi"
            testId="program-filter-dropdown"
            align="right"
            value={category}
            onChange={setCategory}
            icon={<Filter className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />}
            triggerClassName="border"
            options={CATEGORY_OPTIONS}
          />
        </div>
      </div>

      {/* Results Count */}
      <div
        aria-live="polite"
        className="flex items-center justify-between text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <span>Menampilkan {filteredPrograms.length} program resmi (simulasi)</span>
        {query || category !== 'Semua' ? (
          <button
            type="button"
            onClick={resetFilters}
            className="font-semibold"
            style={{ color: 'var(--brand-emerald)' }}
          >
            Atur ulang
          </button>
        ) : null}
      </div>

      {/* Empty State */}
      {filteredPrograms.length === 0 ? (
        <div
          data-testid="program-empty-state"
          className="flex flex-col items-center justify-center rounded-[22px] border px-6 py-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <SearchX className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Program tidak ditemukan
          </h3>
          <p className="mt-1 max-w-[240px] text-xs" style={{ color: 'var(--text-secondary)' }}>
            Tidak ada program yang cocok dengan kata kunci atau kategori yang dipilih.
          </p>
          <button
            type="button"
            data-testid="program-reset-filter-btn"
            onClick={resetFilters}
            className="noor-pressable mt-4 min-h-[42px] rounded-full px-5 text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
          >
            Atur Ulang Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPrograms.map((prog, index) => {
            const pct = Math.min(100, Math.round((prog.collectedIdr / prog.targetIdr) * 100));
            return (
              <ScrollReveal
                key={prog.id}
                delayMs={Math.min(index * 45, 180)}
                disabled={effectiveReducedMotion}
              >
                <article
                  data-testid={`program-card-${prog.id}`}
                  className="noor-hover-card overflow-hidden rounded-[20px] border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  {/* Editorial Visual Banner with Bottom Contrast Scrim (Zero plain gradient box!) */}
                  <div className="relative h-36 w-full overflow-hidden">
                    <img
                      src={prog.imageUrl}
                      alt={prog.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(4, 24, 18, 0.88) 0%, rgba(4, 24, 18, 0.25) 55%, rgba(4, 24, 18, 0.08) 100%)',
                      }}
                    />
                    <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2 text-white">
                      <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                        {prog.badgeText}
                      </span>
                      <span className="tabular-nums rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 backdrop-blur-sm">
                        {prog.daysLeft} hari tersisa
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span>{prog.organizer}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="h-3 w-3" />
                        {formatNumberId(prog.donorsCount)}
                      </span>
                    </div>

                    <h3 className="mt-1 text-sm font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {prog.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {prog.summary}
                    </p>

                    <div className="mt-3">
                      <div className="mb-1.5 flex items-baseline justify-between text-xs">
                        <span className="tabular-nums font-bold" style={{ color: 'var(--brand-emerald)' }}>
                          {formatIdr(prog.collectedIdr)}
                        </span>
                        <span className="tabular-nums text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {pct}% dari {formatIdr(prog.targetIdr)}
                        </span>
                      </div>
                      <div
                        className="h-2 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'var(--brand-emerald)',
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      <span
                        className="rounded-lg px-2.5 py-1 text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--bg-surface-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {prog.category}
                      </span>
                      <button
                        type="button"
                        data-testid={`program-donate-btn-${prog.id}`}
                        onClick={() =>
                          openCheckout({
                            category: prog.category === 'Zakat' ? 'zakat-fitrah' : 'infak-program',
                            title: prog.title,
                            programId: prog.id,
                            amountIdr: 100_000,
                          })
                        }
                        className="noor-pressable min-h-[40px] rounded-full px-4 text-xs font-bold text-white"
                        style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
                      >
                        Tunaikan Donasi
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
