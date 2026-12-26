import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  formatIdr,
  formatNumberId,
  generateDemoBszNumber,
  isValidEmail,
  parseIdrInput,
  sanitizePlainText,
} from '../../lib/format';
import { triggerHaptic } from '../../lib/haptics';
import type { BszTransaction, PaymentMethod } from '../../types';
import { BszCardContent } from './BszCardModal';

const QUICK_AMOUNTS = [50_000, 100_000, 250_000, 500_000];

const PAYMENT_METHODS: { id: PaymentMethod; subtitle: string }[] = [
  { id: 'QRIS BAZNAS', subtitle: 'Instan via semua e-wallet & m-banking' },
  { id: 'VA Bank Syariah Indonesia', subtitle: 'Virtual Account BSI (Simulasi)' },
  { id: 'VA Bank Mandiri', subtitle: 'Virtual Account Mandiri (Simulasi)' },
  { id: 'GoPay / OVO', subtitle: 'Dompet digital terdaftar (Simulasi)' },
];

export function CheckoutModal() {
  const {
    checkoutDraft,
    closeCheckout,
    prefs,
    addTransaction,
    showToast,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [amountRaw, setAmountRaw] = useState('100000');
  const [muzakiName, setMuzakiName] = useState(prefs.muzakiProfile.name);
  const [muzakiEmail, setMuzakiEmail] = useState(prefs.muzakiProfile.email);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS BAZNAS');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [issuedTx, setIssuedTx] = useState<BszTransaction | null>(null);

  useEffect(() => {
    if (checkoutDraft) {
      setStep(1);
      setAmountRaw(String(Math.max(0, checkoutDraft.amountIdr)));
      setMuzakiName(prefs.muzakiProfile.name);
      setMuzakiEmail(prefs.muzakiProfile.email);
      setPaymentMethod('QRIS BAZNAS');
      setSubmitting(false);
      setErrorMsg(null);
      setIssuedTx(null);
    }
  }, [checkoutDraft, prefs.muzakiProfile.email, prefs.muzakiProfile.name]);

  useEffect(() => {
    if (!checkoutDraft) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) closeCheckout();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checkoutDraft, submitting, closeCheckout]);

  if (!checkoutDraft) return null;

  const parsedAmount = parseIdrInput(amountRaw);

  const handleNextStep1 = () => {
    if (parsedAmount < 10_000) {
      setErrorMsg('Masukkan nominal valid minimal Rp10.000.');
      return;
    }
    setErrorMsg(null);
    setStep(2);
  };

  const handleConfirmPayment = () => {
    const cleanName = sanitizePlainText(muzakiName, 80);
    const cleanEmail = sanitizePlainText(muzakiEmail, 100);

    if (cleanName.length < 2) {
      setErrorMsg('Nama Muzaki wajib diisi (minimal 2 karakter).');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setErrorMsg('Format email tidak valid. Contoh: nama@email.id');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    window.setTimeout(() => {
      const tx: BszTransaction = {
        id: `tx-${Date.now()}`,
        bszNumber: generateDemoBszNumber(),
        category: checkoutDraft.category,
        title: checkoutDraft.title,
        programId: checkoutDraft.programId,
        amountIdr: parsedAmount,
        muzakiName: cleanName,
        muzakiEmail: cleanEmail,
        paymentMethod,
        asnafAllocation:
          checkoutDraft.category === 'infak-program'
            ? 'Program Kemanusiaan & Mustahik BAZNAS'
            : '8 Asnaf Sesuai Syariat (QS. At-Taubah: 60)',
        note: checkoutDraft.note,
        createdAt: new Date().toISOString(),
        isSimulated: true,
      };
      addTransaction(tx);
      setIssuedTx(tx);
      setSubmitting(false);
      setStep(3);
      triggerHaptic('success');
      showToast(`BSZ Digital ${tx.bszNumber} berhasil diterbitkan & disimpan.`, 'success');
    }, 550);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={() => {
        if (!submitting) closeCheckout();
      }}
    >
      <div
        className="noor-scroll max-h-[90vh] w-full max-w-[410px] overflow-y-auto rounded-t-[28px] border p-5 sm:rounded-[28px]"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-md)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {step === 2 && !submitting ? (
              <button
                type="button"
                aria-label="Kembali ke langkah 1"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(1);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : null}
            <div>
              <h2
                id="checkout-modal-title"
                className="font-display text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {step === 3 ? 'Bukti Setor Zakat Terbit' : 'Tunaikan Zakat & Donasi'}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Langkah {step} dari 3 · Concept Prototype (Simulasi Demo)
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup jendela checkout"
            disabled={submitting}
            onClick={closeCheckout}
            className="flex h-9 w-9 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3-Step Indicator */}
        <div className="mb-5 grid grid-cols-3 gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className="h-1.5 rounded-full transition-colors"
              style={{
                backgroundColor:
                  s <= step ? 'var(--brand-emerald)' : 'var(--bg-surface-subtle)',
              }}
            />
          ))}
        </div>

        {/* STEP 1: Nominal & Jenis */}
        {step === 1 ? (
          <div data-testid="checkout-step-1" className="space-y-4">
            <div
              className="rounded-2xl border p-3.5"
              style={{
                backgroundColor: 'var(--bg-zakat-mint)',
                borderColor: 'var(--border-gold)',
              }}
            >
              <span className="text-[11px] font-semibold" style={{ color: 'var(--brand-emerald)' }}>
                Jenis Penunaian
              </span>
              <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {checkoutDraft.title}
              </div>
              {checkoutDraft.note ? (
                <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {checkoutDraft.note}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="checkout-amount-input"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Nominal Penunaian (Rupiah)
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm font-bold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Rp
                </span>
                <input
                  id="checkout-amount-input"
                  data-testid="checkout-amount-input"
                  type="text"
                  inputMode="numeric"
                  value={amountRaw === '' ? '' : formatNumberId(parsedAmount)}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setAmountRaw(e.target.value.replace(/[^0-9]/g, ''));
                  }}
                  className="tabular-nums min-h-[50px] w-full rounded-2xl border py-2.5 pr-4 pl-11 text-lg font-extrabold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: errorMsg ? 'var(--status-error-text)' : 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setAmountRaw(String(amt));
                    }}
                    className="noor-pressable min-h-[38px] rounded-xl border text-[11px] font-bold"
                    style={{
                      backgroundColor:
                        parsedAmount === amt ? 'var(--bg-zakat-mint)' : 'var(--bg-surface)',
                      borderColor:
                        parsedAmount === amt ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                      color:
                        parsedAmount === amt ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                    }}
                  >
                    {amt / 1000}rb
                  </button>
                ))}
              </div>
            </div>

            {errorMsg ? (
              <div
                role="alert"
                data-testid="checkout-amount-error"
                className="flex items-start gap-2 rounded-xl p-3 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--status-error-bg)',
                  color: 'var(--status-error-text)',
                }}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            <button
              type="button"
              data-testid="checkout-next-btn"
              onClick={handleNextStep1}
              className="noor-pressable flex min-h-[48px] w-full items-center justify-center rounded-full px-5 text-sm font-bold text-white"
              style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
            >
              Lanjut ke Data Muzaki
            </button>
          </div>
        ) : null}

        {/* STEP 2: Data Muzaki + Metode + Niat Zakat */}
        {step === 2 ? (
          <div data-testid="checkout-step-2" className="space-y-4">
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="checkout-name-input"
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Nama Lengkap Muzaki (untuk BSZ)
                </label>
                <input
                  id="checkout-name-input"
                  data-testid="checkout-name-input"
                  type="text"
                  value={muzakiName}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setMuzakiName(e.target.value);
                  }}
                  className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email-input"
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Email Penerima Salinan BSZ
                </label>
                <input
                  id="checkout-email-input"
                  data-testid="checkout-email-input"
                  type="email"
                  value={muzakiEmail}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setMuzakiEmail(e.target.value);
                  }}
                  className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm font-medium"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            {/* Metode Pembayaran Simulasi */}
            <div>
              <span
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Pilih Kanal Pembayaran (Simulasi Demo)
              </span>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((m) => {
                  const selected = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left transition-colors"
                      style={{
                        backgroundColor: selected ? 'var(--bg-zakat-mint)' : 'var(--bg-surface)',
                        borderColor: selected ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        {m.id === 'QRIS BAZNAS' ? (
                          <QrCode className="h-4 w-4" style={{ color: 'var(--brand-emerald)' }} />
                        ) : (
                          <CreditCard
                            className="h-4 w-4"
                            style={{ color: 'var(--brand-emerald)' }}
                          />
                        )}
                        <div>
                          <div
                            className="text-xs font-bold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {m.id}
                          </div>
                          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                            {m.subtitle}
                          </div>
                        </div>
                      </div>
                      {selected ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0"
                          style={{ color: 'var(--brand-emerald)' }}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bacaan Niat Zakat (Arab RTL) */}
            <div
              className="rounded-2xl border p-3.5"
              style={{
                backgroundColor: 'var(--bg-mushaf-paper)',
                borderColor: 'var(--border-gold)',
              }}
            >
              <span className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                Niat Menunaikan Zakat
              </span>
              <p
                lang="ar"
                dir="rtl"
                className="font-arabic mt-1 text-right text-[20px]"
                style={{ color: 'var(--text-primary)' }}
              >
                نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلَّهِ تَعَالَى
              </p>
              <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                &ldquo;Aku niat mengeluarkan zakat hartaku fardu karena Allah Ta&apos;ala.&rdquo;
              </p>
            </div>

            {errorMsg ? (
              <div
                role="alert"
                data-testid="checkout-step2-error"
                className="flex items-start gap-2 rounded-xl p-3 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--status-error-bg)',
                  color: 'var(--status-error-text)',
                }}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            <button
              type="button"
              data-testid="checkout-submit-btn"
              disabled={submitting}
              aria-busy={submitting}
              onClick={handleConfirmPayment}
              className="noor-pressable flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold text-white"
              style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menerbitkan BSZ Simulasi...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  Konfirmasi &amp; Terbitkan BSZ ({formatIdr(parsedAmount)})
                </>
              )}
            </button>
          </div>
        ) : null}

        {/* STEP 3: Kartu BSZ Digital (Success) */}
        {step === 3 && issuedTx ? (
          <div data-testid="checkout-step-3">
            <BszCardContent tx={issuedTx} onClose={closeCheckout} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
