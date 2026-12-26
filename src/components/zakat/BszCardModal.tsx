import { CheckCircle2, Copy, ShieldCheck, X } from 'lucide-react';
import type { BszTransaction } from '../../types';
import { formatDateId, formatIdr } from '../../lib/format';
import { useApp } from '../../context/AppContext';
import { TiltCard } from '../interactions/TiltCard';
import { SpotlightCard } from '../interactions/SpotlightCard';
import { ArabesquePatternOverlay, FintechCardWatermark } from '../shell/IslamicOrnaments';

interface BszCardContentProps {
  tx: BszTransaction;
  onClose?: () => void;
}

export function BszCardContent({ tx, onClose }: BszCardContentProps) {
  const { showToast, pointer, effectiveReducedMotion } = useApp();
  const disableTilt = !pointer.canHoverFine || effectiveReducedMotion;

  const handleCopyBsz = async () => {
    try {
      await navigator.clipboard.writeText(tx.bszNumber);
      showToast(`Nomor ${tx.bszNumber} disalin.`, 'success');
    } catch {
      showToast(`Nomor BSZ: ${tx.bszNumber}`, 'info');
    }
  };

  return (
    <div className="space-y-4">
      <TiltCard maxTiltDeg={5.5} disabled={disableTilt}>
        <SpotlightCard
          variant="gold"
          disabled={effectiveReducedMotion}
          data-testid="bsz-card"
          className="rounded-[24px] border p-5 text-white"
          style={{
            background: 'linear-gradient(155deg, #043225 0%, #085943 54%, #093528 100%)',
            borderColor: 'var(--border-gold)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.22), 0 20px 44px rgba(4, 34, 24, 0.42)',
          }}
        >
          <ArabesquePatternOverlay opacity={0.055} idSuffix="bsz-card" className="text-amber-200" />
          <FintechCardWatermark
            className="absolute -right-6 -bottom-6 h-40 w-40 opacity-[0.12]"
            color="#FDE68A"
          />
          {/* Header BSZ */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                <ShieldCheck className="h-3 w-3" />
                BUKTI SETOR ZAKAT (BSZ) DIGITAL
              </div>
              <h3 className="font-display mt-2 text-lg font-semibold text-white">
                BAZNAS Digital · 1448 H
              </h3>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>

          {/* Nominal Utama */}
          <div className="mt-4 rounded-2xl border border-white/15 bg-black/20 p-3.5">
            <span className="text-[11px] text-emerald-100/80">{tx.title}</span>
            <div className="tabular-nums mt-0.5 text-2xl font-extrabold text-amber-200">
              {formatIdr(tx.amountIdr)}
            </div>
            <div
              data-testid="bsz-number"
              className="tabular-nums mt-1.5 font-mono text-[11px] font-semibold text-emerald-200"
            >
              No. {tx.bszNumber}
            </div>
          </div>

          {/* Metadata Ledger */}
          <dl className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-emerald-100/75">Nama Muzaki</dt>
              <dd className="text-right font-semibold text-white">{tx.muzakiName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-emerald-100/75">Metode</dt>
              <dd className="text-right font-semibold text-white">{tx.paymentMethod}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-emerald-100/75">Tanggal</dt>
              <dd className="tabular-nums text-right font-semibold text-white">
                {formatDateId(tx.createdAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-emerald-100/75">Penyaluran</dt>
              <dd className="text-right font-semibold text-emerald-100">{tx.asnafAllocation}</dd>
            </div>
          </dl>

          {/* Stempel 3A + Penanda Jujur Simulasi */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[10px]">
            <span className="font-semibold text-emerald-200">
              3A: Aman Syar&apos;i · Aman Regulasi · Aman NKRI
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-bold text-amber-200">
              Concept Prototype (Simulasi Demo)
            </span>
          </div>
        </SpotlightCard>
      </TiltCard>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopyBsz}
          className="noor-pressable flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border px-4 text-xs font-bold"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <Copy className="h-4 w-4" />
          Salin Nomor BSZ
        </button>
        {onClose ? (
          <button
            type="button"
            data-testid="bsz-close-btn"
            onClick={onClose}
            className="noor-pressable flex min-h-[44px] flex-1 items-center justify-center rounded-full px-4 text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
          >
            Selesai
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function BszPreviewModal() {
  const { previewBsz, setPreviewBsz } = useApp();
  if (!previewBsz) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau Bukti Setor Zakat Digital"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={() => setPreviewBsz(null)}
    >
      <div
        className="w-full max-w-[390px] rounded-[26px] border p-4"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
            Arsip BSZ Digital
          </span>
          <button
            type="button"
            aria-label="Tutup arsip BSZ"
            onClick={() => setPreviewBsz(null)}
            className="flex h-9 w-9 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <BszCardContent tx={previewBsz} onClose={() => setPreviewBsz(null)} />
      </div>
    </div>
  );
}
