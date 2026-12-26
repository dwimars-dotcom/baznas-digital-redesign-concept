import { useMemo, useState } from 'react';
import { Bookmark, Copy, Filter, Search, SearchX } from 'lucide-react';
import { HADIS_DOA_LIST, type HadisTheme } from '../../data/ibadahData';
import { useApp } from '../../context/AppContext';
import { DropdownMenu } from '../interactions/DropdownMenu';
import { ScrollReveal } from '../interactions/ScrollReveal';

const THEME_OPTIONS: { value: HadisTheme; label: string }[] = [
  { value: 'Semua', label: 'Semua Tema' },
  { value: 'Niat Zakat & Puasa', label: 'Niat Zakat & Puasa' },
  { value: 'Doa Ramadhan', label: 'Doa Ramadhan' },
  { value: 'Hadis Zakat & Sedekah', label: 'Hadis Zakat & Sedekah' },
];

export function HadisDoaModule() {
  const { mutabaah, toggleBookmarkHadith, showToast, effectiveReducedMotion } = useApp();
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState<HadisTheme>('Semua');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HADIS_DOA_LIST.filter((item) => {
      if (theme !== 'Semua' && item.theme !== theme) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
      );
    });
  }, [query, theme]);

  const handleCopy = async (title: string, arabic: string, translation: string, source: string) => {
    try {
      await navigator.clipboard.writeText(`${title}\n${arabic}\n"${translation}" (${source})`);
      showToast(`${title} disalin ke papan klip.`, 'success');
    } catch {
      showToast(`${title} siap dibagikan.`, 'info');
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Sticky Filter & Search Header */}
      <div
        className="sticky top-[54px] z-20 -mx-4 space-y-2.5 border-b px-4 py-3 backdrop-blur-md"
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
            data-testid="hadis-search-input"
            aria-label="Cari hadis atau doa harian"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari doa puasa, niat zakat, hadis sedekah..."
            className="min-h-[42px] w-full rounded-full border py-2 pr-4 pl-10 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <DropdownMenu<HadisTheme>
            label="Filter tema hadis dan doa"
            testId="hadis-theme-dropdown"
            value={theme}
            onChange={setTheme}
            icon={<Filter className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />}
            triggerClassName="border"
            options={THEME_OPTIONS}
          />
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            {filtered.length} bacaan
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center rounded-[22px] border px-6 py-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <SearchX className="h-7 w-7" style={{ color: 'var(--text-muted)' }} />
          <h3 className="mt-3 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Bacaan tidak ditemukan
          </h3>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTheme('Semua');
            }}
            className="noor-pressable mt-3 min-h-[40px] rounded-full px-4 text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
          >
            Atur Ulang Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const bookmarked = mutabaah.bookmarkedHadiths.includes(item.id);
            return (
              <ScrollReveal
                key={item.id}
                delayMs={Math.min(idx * 40, 160)}
                disabled={effectiveReducedMotion}
              >
                <article
                  className="noor-hover-card rounded-[20px] border p-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--status-info-bg)',
                          color: 'var(--status-info-text)',
                        }}
                      >
                        {item.theme}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Simpan ${item.title}`}
                        onClick={() => toggleBookmarkHadith(item.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: bookmarked
                            ? 'var(--bg-zakat-mint)'
                            : 'var(--bg-surface-subtle)',
                          color: bookmarked ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                        }}
                      >
                        <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Salin ${item.title}`}
                        onClick={() =>
                          handleCopy(item.title, item.arabic, item.translation, item.source)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: 'var(--bg-surface-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic mt-3 text-right text-[23px]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.arabic}
                  </p>
                  <p className="mt-2 text-xs italic" style={{ color: 'var(--brand-emerald)' }}>
                    {item.transliteration}
                  </p>
                  <p
                    className="mt-1.5 text-xs leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    &ldquo;{item.translation}&rdquo;
                  </p>
                  <p className="mt-2.5 text-[10.5px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Sumber: {item.source}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
