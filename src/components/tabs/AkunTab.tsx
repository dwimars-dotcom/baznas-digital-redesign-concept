import { useState } from 'react';
import {
  Accessibility,
  FileCheck2,
  FileDiff,
  Moon,
  PieChart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Type,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASNAF_ALLOCATION } from '../../data/ibadahData';
import { formatDateId, formatIdr } from '../../lib/format';
import { triggerHaptic } from '../../lib/haptics';
import { TiltCard } from '../interactions/TiltCard';
import { SpotlightCard } from '../interactions/SpotlightCard';
import { ScrollReveal } from '../interactions/ScrollReveal';
import { ArabesquePatternOverlay, FintechCardWatermark } from '../shell/IslamicOrnaments';

export function AkunTab() {
  const {
    prefs,
    updatePrefs,
    toggleTheme,
    transactions,
    setPreviewBsz,
    setAuditModalOpen,
    setActiveTab,
    setZakatSubTab,
    resetDemoData,
    pointer,
    effectiveReducedMotion,
  } = useApp();

  const [selectedAsnafId, setSelectedAsnafId] = useState<string>(ASNAF_ALLOCATION[1].id);
  const selectedAsnaf =
    ASNAF_ALLOCATION.find((a) => a.id === selectedAsnafId) ?? ASNAF_ALLOCATION[0];

  const totalZakat = transactions.reduce((sum, tx) => sum + tx.amountIdr, 0);
  const disableTilt = !pointer.canHoverFine || effectiveReducedMotion;

  // Donut Chart SVG geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="safe-top frame-safe-top space-y-5 px-4 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1
            className="font-display text-xl font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Transparansi &amp; Akun
          </h1>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Laporan 8 Asnaf · Arsip BSZ · Aksesibilitas
          </p>
        </div>
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold"
          style={{
            backgroundColor: 'var(--status-info-bg)',
            color: 'var(--status-info-text)',
          }}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          3A Verified
        </span>
      </div>

      {/* KARTU KEBAIKAN MUZAKI (Interaksi #7 TiltCard + #6 SpotlightCard) */}
      <TiltCard maxTiltDeg={5.5} disabled={disableTilt}>
        <SpotlightCard
          variant="gold"
          disabled={effectiveReducedMotion}
          data-testid="muzaki-goodness-card"
          className="rounded-[24px] border p-5 text-white"
          style={{
            background: 'linear-gradient(150deg, #043225 0%, #095C44 55%, #0A372A 100%)',
            borderColor: 'var(--border-gold)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.22), 0 18px 38px rgba(4, 34, 24, 0.36)',
          }}
        >
          <ArabesquePatternOverlay opacity={0.06} idSuffix="muzaki-card" className="text-amber-200" />
          <FintechCardWatermark
            className="absolute -right-6 -bottom-6 h-40 w-40 opacity-[0.12]"
            color="#FDE68A"
          />

          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-amber-300/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                <Sparkles className="h-3 w-3" />
                Kartu Kebaikan Muzaki · 1448 H
              </span>
              <h2 className="font-display mt-2 text-lg font-semibold text-white">
                {prefs.muzakiProfile.name}
              </h2>
              <p className="text-[11px] text-emerald-100/80">{prefs.muzakiProfile.email}</p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-amber-200/40 bg-white/10 text-sm font-extrabold text-amber-200">
              {prefs.muzakiProfile.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-white/15 bg-black/20 p-3">
            <div>
              <span className="text-[10px] text-emerald-100/75">Total Kebaikan (Simulasi)</span>
              <div className="tabular-nums mt-0.5 text-base font-extrabold text-amber-200">
                {formatIdr(totalZakat)}
              </div>
            </div>
            <div className="border-l border-white/15 pl-3">
              <span className="text-[10px] text-emerald-100/75">Arsip BSZ Digital</span>
              <div className="tabular-nums mt-0.5 text-base font-extrabold text-white">
                {transactions.length} Sertifikat
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px] text-emerald-100/80">
            <span>Aman Syar&apos;i · Aman Regulasi · Aman NKRI</span>
            <span className="font-bold text-amber-200">Concept Prototype</span>
          </div>
        </SpotlightCard>
      </TiltCard>

      {/* DASHBOARD TRANSPARANSI PENYALURAN 8 ASNAF (Donut + Interactive Bars) */}
      <ScrollReveal disabled={effectiveReducedMotion}>
        <section
          aria-label="Dashboard penyaluran 8 Asnaf"
          data-testid="akun-asnaf-chart"
          className="rounded-[24px] border p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <PieChart className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
                <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  Transparansi Penyaluran 8 Asnaf
                </h2>
              </div>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Proporsi ilustratif sesuai QS. At-Taubah: 60 (Prinsip 3A)
              </p>
            </div>
          </div>

          {/* Modern SVG Donut Chart + Active Focus Callout */}
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative flex h-[156px] w-[156px] shrink-0 items-center justify-center">
              <svg viewBox="0 0 156 156" className="h-full w-full -rotate-90">
                <circle
                  cx="78"
                  cy="78"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-surface-subtle)"
                  strokeWidth="18"
                />
                {ASNAF_ALLOCATION.map((asnaf) => {
                  const segLength = (asnaf.percent / 100) * circumference;
                  const dashArray = `${Math.max(1, segLength - 2)} ${circumference}`;
                  const dashOffset = -(cumulativePercent / 100) * circumference;
                  cumulativePercent += asnaf.percent;
                  const active = asnaf.id === selectedAsnaf.id;
                  return (
                    <circle
                      key={asnaf.id}
                      cx="78"
                      cy="78"
                      r={radius}
                      fill="none"
                      stroke={asnaf.color}
                      strokeWidth={active ? '22' : '17'}
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      className="cursor-pointer transition-all duration-200"
                      onClick={() => setSelectedAsnafId(asnaf.id)}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className="tabular-nums text-xl font-extrabold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {selectedAsnaf.percent}%
                </span>
                <span
                  className="max-w-[78px] truncate text-[10px] font-bold"
                  style={{ color: 'var(--brand-emerald)' }}
                >
                  {selectedAsnaf.name}
                </span>
              </div>
            </div>

            <div
              className="w-full flex-1 rounded-2xl border p-3 text-xs"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: selectedAsnaf.color }}
                />
                <strong style={{ color: 'var(--text-primary)' }}>
                  Asnaf {selectedAsnaf.name} ({selectedAsnaf.percent}%)
                </strong>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedAsnaf.description}
              </p>
            </div>
          </div>

          {/* 8 Asnaf Bar Breakdown List */}
          <div className="mt-4 space-y-2">
            {ASNAF_ALLOCATION.map((asnaf) => {
              const active = asnaf.id === selectedAsnaf.id;
              return (
                <button
                  key={asnaf.id}
                  type="button"
                  onClick={() => setSelectedAsnafId(asnaf.id)}
                  className="w-full rounded-xl px-2 py-1.5 text-left transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-zakat-mint)' : 'transparent',
                  }}
                >
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: asnaf.color }}
                      />
                      {asnaf.name}
                    </span>
                    <span className="tabular-nums font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {asnaf.percent}%
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${asnaf.percent}%`,
                        backgroundColor: asnaf.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* ARSIP RIWAYAT DONASI & BSZ DIGITAL */}
      <section aria-label="Riwayat Bukti Setor Zakat">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            Arsip Riwayat &amp; BSZ ({transactions.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setZakatSubTab('kalkulator');
              setActiveTab('zakat');
            }}
            className="text-xs font-semibold"
            style={{ color: 'var(--brand-emerald)' }}
          >
            + Tunaikan Zakat
          </button>
        </div>

        {transactions.length === 0 ? (
          <div
            className="rounded-2xl border p-6 text-center text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            Belum ada riwayat zakat tercatat.
          </div>
        ) : (
          <div data-testid="akun-bsz-history-list" className="space-y-2.5">
            {transactions.map((tx, idx) => (
              <button
                key={tx.id}
                type="button"
                data-testid={`akun-bsz-item-${idx}`}
                onClick={() => {
                  triggerHaptic('light');
                  setPreviewBsz(tx);
                }}
                className="noor-hover-card flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <FileCheck2
                      className="h-4 w-4 shrink-0"
                      style={{ color: 'var(--brand-emerald)' }}
                    />
                    <span
                      className="truncate text-xs font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {tx.title}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {tx.bszNumber} · {formatDateId(tx.createdAt)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span
                    className="tabular-nums block text-xs font-extrabold"
                    style={{ color: 'var(--brand-emerald)' }}
                  >
                    {formatIdr(tx.amountIdr)}
                  </span>
                  <span className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Lihat BSZ ›
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* PENGATURAN AKSESIBILITAS & AUDIT BEFORE/AFTER */}
      <section
        aria-label="Pengaturan aksesibilitas dan audit"
        className="space-y-2.5 rounded-[24px] border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="mb-1 flex items-center gap-1.5">
          <Accessibility className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Pengaturan &amp; Aksesibilitas
          </h2>
        </div>

        <button
          type="button"
          data-testid="akun-theme-toggle"
          onClick={toggleTheme}
          className="noor-pressable flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="flex items-center gap-2">
            {prefs.theme === 'dark' ? (
              <Sun className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
            ) : (
              <Moon className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
            )}
            Tema Aplikasi
          </span>
          <span className="font-bold" style={{ color: 'var(--brand-emerald)' }}>
            {prefs.theme === 'dark' ? 'Dark Emerald' : 'Warm Ivory'}
          </span>
        </button>

        <button
          type="button"
          data-testid="akun-fontscale-toggle"
          onClick={() =>
            updatePrefs((p) => ({
              ...p,
              fontScale: p.fontScale === 'normal' ? 'large' : 'normal',
            }))
          }
          className="noor-pressable flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="flex items-center gap-2">
            <Type className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
            Ukuran Teks UI
          </span>
          <span className="font-bold" style={{ color: 'var(--brand-emerald)' }}>
            {prefs.fontScale === 'large' ? 'Besar (+8%)' : 'Normal'}
          </span>
        </button>

        <button
          type="button"
          data-testid="akun-motion-toggle"
          onClick={() =>
            updatePrefs((p) => ({
              ...p,
              reducedMotion: !p.reducedMotion,
            }))
          }
          className="noor-pressable flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="flex items-center gap-2">
            <Accessibility className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
            Kurangi Animasi (Reduced Motion)
          </span>
          <span className="font-bold" style={{ color: 'var(--brand-emerald)' }}>
            {prefs.reducedMotion ? 'Aktif' : 'Standar'}
          </span>
        </button>

        <button
          type="button"
          data-testid="akun-audit-btn"
          onClick={() => setAuditModalOpen(true)}
          className="noor-pressable flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-bold"
          style={{
            backgroundColor: 'var(--bg-zakat-mint)',
            borderColor: 'var(--border-gold)',
            color: 'var(--brand-emerald)',
          }}
        >
          <span className="flex items-center gap-2">
            <FileDiff className="h-4 w-4" />
            Audit Before v1.1.9 vs After v2.0
          </span>
          <span>Buka</span>
        </button>

        <button
          type="button"
          data-testid="akun-reset-demo-btn"
          onClick={resetDemoData}
          className="noor-pressable flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold"
          style={{
            backgroundColor: 'transparent',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Atur Ulang Data Simulasi Demo
        </button>
      </section>
    </div>
  );
}
