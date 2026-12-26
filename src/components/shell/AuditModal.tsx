import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { AUDIT_BEFORE_AFTER } from '../../data/baznasData';
import { useApp } from '../../context/AppContext';

export function AuditModal() {
  const { auditModalOpen, setAuditModalOpen } = useApp();

  useEffect(() => {
    if (!auditModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuditModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [auditModalOpen, setAuditModalOpen]);

  if (!auditModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-modal-title"
      data-testid="audit-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => setAuditModalOpen(false)}
    >
      <div
        className="noor-scroll max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-md)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <img
              src="/icons/app-icon-512.png"
              alt="Ikon BAZNAS Digital"
              className="mt-0.5 h-11 w-11 shrink-0 rounded-xl border shadow-sm"
              style={{ borderColor: 'var(--border-gold)' }}
            />
            <div>
              <div
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--status-info-bg)',
                  color: 'var(--status-info-text)',
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Audit Teknis &amp; Redesain Produk
              </div>
              <h2
                id="audit-modal-title"
                className="font-display mt-2 text-xl font-semibold sm:text-2xl"
                style={{ color: 'var(--text-primary)' }}
              >
                Before (v1.1.9) vs After (v2.0 Concept)
              </h2>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Ringkasan perbaikan dari audit APK lama <code className="font-semibold">com.baznas.ishary</code>{' '}
                v1.1.9 menuju prototipe konsep <strong>BAZNAS Digital Ramadhan 1448 H</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup modal audit"
            data-testid="close-audit-modal-btn"
            onClick={() => setAuditModalOpen(false)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3.5">
          {AUDIT_BEFORE_AFTER.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-3 flex items-center gap-2">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--accent-sage-soft)',
                    color: 'var(--brand-emerald)',
                  }}
                >
                  {idx + 1}
                </span>
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {item.area}
                </h3>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div
                  className="rounded-xl p-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--status-error-bg)',
                    color: 'var(--status-error-text)',
                  }}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Temuan v1.1.9 (Before)
                  </div>
                  <p>{item.before}</p>
                </div>

                <div
                  className="rounded-xl p-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--status-success-bg)',
                    color: 'var(--status-success-text)',
                  }}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Solusi v2.0 Concept (After)
                  </div>
                  <p>{item.after}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs"
          style={{
            backgroundColor: 'var(--bg-zakat-mint)',
            borderColor: 'var(--border-gold)',
            color: 'var(--text-primary)',
          }}
        >
          <span>
            <strong>Catatan Kepatuhan:</strong> Seluruh transaksi dan BSZ adalah{' '}
            <strong>Concept Prototype (Simulasi Demo)</strong> untuk wawancara Relawan IT BAZNAS.
          </span>
          <button
            type="button"
            onClick={() => setAuditModalOpen(false)}
            className="noor-pressable rounded-full px-4 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
