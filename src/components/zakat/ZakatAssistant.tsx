import { useState } from 'react';
import { BookMarked, Calculator, ChevronDown, MessageSquareText, Sparkles } from 'lucide-react';
import { ZAKAT_FIQH_QA } from '../../data/baznasData';
import { useApp } from '../../context/AppContext';
import { SpotlightCard } from '../interactions/SpotlightCard';

export function ZakatAssistant() {
  const { setZakatSubTab, setCalcMode, effectiveReducedMotion } = useApp();
  const [expandedId, setExpandedId] = useState<string>(ZAKAT_FIQH_QA[0].id);
  const [questionFilter, setQuestionFilter] = useState('');

  const visibleItems = ZAKAT_FIQH_QA.filter((item) => {
    const q = questionFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.reference.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <SpotlightCard
        variant="emerald"
        disabled={effectiveReducedMotion}
        className="rounded-[22px] border p-4"
        style={{
          backgroundColor: 'var(--bg-zakat-mint)',
          borderColor: 'var(--border-gold)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white"
            style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
          >
            <Sparkles className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Asisten Zakat BAZNAS (Panduan Fiqh)
            </h2>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Referensi cepat hukum zakat, SK Ketua BAZNAS RI No. 15 Tahun 2026, prinsip 3A, dan
              penyaluran 8 Asnaf — tersedia 100% offline.
            </p>
          </div>
        </div>

        <div className="relative mt-3.5">
          <MessageSquareText
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            aria-label="Cari pertanyaan fiqh zakat"
            value={questionFilter}
            onChange={(e) => setQuestionFilter(e.target.value)}
            placeholder="Cari topik: nishab, fitrah, 8 asnaf, 3A..."
            className="min-h-[42px] w-full rounded-full border py-2 pr-4 pl-10 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </SpotlightCard>

      {visibleItems.length === 0 ? (
        <div
          className="rounded-2xl border p-6 text-center text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          Topik fiqh tidak ditemukan. Coba kata kunci <strong>nishab</strong>,{' '}
          <strong>fitrah</strong>, atau <strong>asnaf</strong>.
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleItems.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: isOpen ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? '' : item.id)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left"
                >
                  <div className="min-w-0">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: 'var(--status-info-bg)',
                        color: 'var(--status-info-text)',
                      }}
                    >
                      {item.badge}
                    </span>
                    <h3
                      className="mt-1.5 text-xs font-bold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.question}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    style={{ color: 'var(--text-muted)' }}
                  />
                </button>

                {isOpen ? (
                  <div
                    className="border-t px-4 pt-3 pb-4 text-xs leading-relaxed"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <p>{item.answer}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <BookMarked className="h-3.5 w-3.5" />
                        {item.reference}
                      </span>

                      {item.quickCalcMode ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCalcMode(item.quickCalcMode!);
                            setZakatSubTab('kalkulator');
                          }}
                          className="noor-pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white"
                          style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          Buka Kalkulator
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
