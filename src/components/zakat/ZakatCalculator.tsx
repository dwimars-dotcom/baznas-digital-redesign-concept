import { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Coins,
  Info,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatIdr, formatNumberId, parseIdrInput } from '../../lib/format';
import { SK_BAZNAS_15_2026 } from '../../lib/storage';
import {
  calculateFitrahZakat,
  calculateGoldZakat,
  calculateIncomeZakat,
  calculateMaalZakat,
} from '../../lib/zakatMath';
import type { ZakatCalcMode, ZakatCategory } from '../../types';
import { DropdownMenu } from '../interactions/DropdownMenu';
import { SpotlightCard } from '../interactions/SpotlightCard';
import { MagneticButton } from '../interactions/MagneticButton';
import { FintechCardWatermark } from '../shell/IslamicOrnaments';

const CALC_OPTIONS: { value: ZakatCalcMode; label: string; description: string }[] = [
  {
    value: 'penghasilan',
    label: 'Zakat Penghasilan / Profesi',
    description: 'SK Ketua BAZNAS No. 15/2026 (2,5%)',
  },
  {
    value: 'maal',
    label: 'Zakat Maal / Simpanan',
    description: 'Nishab 85 gram emas 24K (2,5%)',
  },
  {
    value: 'emas',
    label: 'Zakat Emas & Perak',
    description: 'Kepemilikan ≥ 85 gr emas (1 haul)',
  },
  {
    value: 'fitrah',
    label: 'Zakat Fitrah 1448 H',
    description: 'Rp50.000 / jiwa (editable)',
  },
];

export function ZakatCalculator() {
  const {
    calcMode,
    setCalcMode,
    prefs,
    updatePrefs,
    openCheckout,
    effectiveReducedMotion,
  } = useApp();

  // Penghasilan state (pre-filled with realistic example so muzaki immediately sees live calc, easily editable)
  const [period, setPeriod] = useState<'bulanan' | 'tahunan'>('bulanan');
  const [baseIncomeRaw, setBaseIncomeRaw] = useState('10000000');
  const [bonusRaw, setBonusRaw] = useState('0');
  const [needsRaw, setNeedsRaw] = useState('0');

  // Maal state
  const [savingsRaw, setSavingsRaw] = useState('150000000');
  const [investRaw, setInvestRaw] = useState('25000000');
  const [debtRaw, setDebtRaw] = useState('10000000');

  // Emas state
  const [goldGramsRaw, setGoldGramsRaw] = useState('100');

  // Fitrah state
  const [peopleCount, setPeopleCount] = useState(2);

  // Explicit validation message
  const [validationError, setValidationError] = useState<string | null>(null);

  // Derived numeric values (no useEffect needed — rerender-derived-state-no-effect)
  const baseIncome = parseIdrInput(baseIncomeRaw);
  const bonus = parseIdrInput(bonusRaw);
  const needs = parseIdrInput(needsRaw);
  const savings = parseIdrInput(savingsRaw);
  const invest = parseIdrInput(investRaw);
  const debt = parseIdrInput(debtRaw);
  const goldGrams = Math.min(
    100_000,
    Math.max(0, Number.parseFloat(goldGramsRaw.replace(',', '.')) || 0)
  );

  const result = (() => {
    switch (calcMode) {
      case 'penghasilan':
        return calculateIncomeZakat({
          period,
          baseIncomeIdr: baseIncome,
          bonusIdr: bonus,
          deductibleNeedsIdr: needs,
          annualNishabIdr: prefs.incomeNishabAnnual,
        });
      case 'maal':
        return calculateMaalZakat({
          savingsIdr: savings,
          investmentsIdr: invest,
          receivablesIdr: 0,
          shortTermDebtIdr: debt,
          goldPricePerGram: prefs.goldPricePerGram,
        });
      case 'emas':
        return calculateGoldZakat({
          goldGrams,
          goldPricePerGram: prefs.goldPricePerGram,
        });
      case 'fitrah':
        return calculateFitrahZakat({
          peopleCount,
          fitrahPerPerson: prefs.fitrahPerPerson,
        });
    }
  })();

  const hasEmptyPrimaryInput =
    (calcMode === 'penghasilan' && baseIncome + bonus === 0) ||
    (calcMode === 'maal' && savings + invest === 0) ||
    (calcMode === 'emas' && goldGrams <= 0);

  const handlePayNow = () => {
    if (hasEmptyPrimaryInput) {
      setValidationError('Masukkan nominal harta atau penghasilan terlebih dahulu (minimal > Rp0).');
      return;
    }

    setValidationError(null);
    const categoryMap: Record<ZakatCalcMode, ZakatCategory> = {
      penghasilan: 'zakat-penghasilan',
      maal: 'zakat-maal',
      emas: 'zakat-emas',
      fitrah: 'zakat-fitrah',
    };
    const titleMap: Record<ZakatCalcMode, string> = {
      penghasilan: `Zakat Penghasilan (${period === 'bulanan' ? 'Bulanan' : 'Tahunan'})`,
      maal: 'Zakat Maal / Simpanan',
      emas: `Zakat Emas (${goldGrams} gram)`,
      fitrah: `Zakat Fitrah 1448 H (${peopleCount} Jiwa)`,
    };

    if (result.isObligatory && result.zakatDueIdr >= 10_000) {
      openCheckout({
        category: categoryMap[calcMode],
        title: titleMap[calcMode],
        amountIdr: result.zakatDueIdr,
        note: result.regulationLabel,
      });
    } else if (result.isObligatory && result.zakatDueIdr < 10_000) {
      setValidationError('Minimal transaksi simulasi Rp10.000. Periksa kembali nominal Anda.');
    } else {
      // Belum nishab -> tawarkan Infak Ramadhan sukarela
      openCheckout({
        category: 'infak-program',
        title: 'Infak & Sedekah Ramadhan BAZNAS',
        amountIdr: 50_000,
        note: 'Harta belum mencapai nishab zakat; dialihkan ke Infak Ramadhan.',
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Selector Jenis Zakat (Dropdown + Quick Chips) */}
      <div
        className="rounded-2xl border p-3.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Kalkulator Zakat BAZNAS RI
            </h2>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              100% Rupiah · Standar Syariah Indonesia
            </p>
          </div>
          <DropdownMenu<ZakatCalcMode>
            label="Pilih jenis zakat"
            testId="zakat-type-select"
            align="right"
            value={calcMode}
            onChange={(next) => {
              setValidationError(null);
              setCalcMode(next);
            }}
            icon={<Calculator className="h-3.5 w-3.5" style={{ color: 'var(--brand-emerald)' }} />}
            triggerClassName="border"
            options={CALC_OPTIONS}
          />
        </div>

        {/* 4 compact visual tabs for fast tap */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {[
            { id: 'penghasilan' as const, label: 'Profesi', icon: Wallet },
            { id: 'maal' as const, label: 'Maal', icon: Scale },
            { id: 'emas' as const, label: 'Emas', icon: Coins },
            { id: 'fitrah' as const, label: 'Fitrah', icon: Sparkles },
          ].map((item) => {
            const Icon = item.icon;
            const active = calcMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`zakat-mode-chip-${item.id}`}
                onClick={() => {
                  setValidationError(null);
                  setCalcMode(item.id);
                }}
                className="noor-pressable flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--bg-zakat-mint)' : 'var(--bg-canvas)',
                  borderColor: active ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                  color: active ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Inputs per Mode */}
      <div
        className="space-y-3.5 rounded-2xl border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {calcMode === 'penghasilan' ? (
          <>
            {/* Referensi SK Ketua BAZNAS RI No. 15 Tahun 2026 */}
            <div
              className="rounded-xl border p-3 text-[11px] leading-relaxed"
              style={{
                backgroundColor: 'var(--status-info-bg)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--status-info-text)',
              }}
            >
              <div className="flex items-center gap-1.5 font-bold">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>{SK_BAZNAS_15_2026.label}</span>
              </div>
              <p className="mt-1 opacity-90">
                Nishab tahunan <strong>{formatIdr(prefs.incomeNishabAnnual)}</strong> · Bulanan{' '}
                <strong>{formatIdr(Math.round(prefs.incomeNishabAnnual / 12))}</strong> · Kadar{' '}
                <strong>2,5%</strong>. <em>{SK_BAZNAS_15_2026.note}</em>
              </p>
            </div>

            {/* Period Toggle */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl p-1" style={{ backgroundColor: 'var(--bg-surface-subtle)' }}>
              {(['bulanan', 'tahunan'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  data-testid={`zakat-period-${p}`}
                  onClick={() => setPeriod(p)}
                  className="min-h-[38px] rounded-lg text-xs font-bold transition-colors"
                  style={{
                    backgroundColor: period === p ? 'var(--bg-surface)' : 'transparent',
                    color: period === p ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                    boxShadow: period === p ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  {p === 'bulanan' ? 'Per Bulan' : 'Per Tahun'}
                </button>
              ))}
            </div>

            <CurrencyInputField
              id="zakat-income-input"
              testId="zakat-income-input"
              label={period === 'bulanan' ? 'Penghasilan / Gaji per Bulan' : 'Penghasilan / Gaji per Tahun'}
              valueRaw={baseIncomeRaw}
              onChange={(val) => {
                setValidationError(null);
                setBaseIncomeRaw(val);
              }}
              placeholder="Contoh: 10.000.000"
            />
            <CurrencyInputField
              id="zakat-bonus-input"
              testId="zakat-bonus-input"
              label="Bonus, THR, atau Pendapatan Lain (Opsional)"
              valueRaw={bonusRaw}
              onChange={(val) => {
                setValidationError(null);
                setBonusRaw(val);
              }}
              placeholder="0"
            />
            <CurrencyInputField
              id="zakat-needs-input"
              testId="zakat-needs-input"
              label="Pengeluaran Kebutuhan Pokok / Utang Jatuh Tempo (Opsional)"
              valueRaw={needsRaw}
              onChange={(val) => {
                setValidationError(null);
                setNeedsRaw(val);
              }}
              placeholder="0"
            />
          </>
        ) : null}

        {calcMode === 'maal' ? (
          <>
            <CurrencyInputField
              id="zakat-maal-savings"
              testId="zakat-income-input"
              label="Tabungan, Giro, & Deposito (Haul 1 Tahun)"
              valueRaw={savingsRaw}
              onChange={(val) => {
                setValidationError(null);
                setSavingsRaw(val);
              }}
            />
            <CurrencyInputField
              id="zakat-maal-invest"
              label="Investasi Syariah, Saham, & Piutang Lancar"
              valueRaw={investRaw}
              onChange={(val) => {
                setValidationError(null);
                setInvestRaw(val);
              }}
            />
            <CurrencyInputField
              id="zakat-maal-debt"
              label="Utang Jatuh Tempo (Pengurang)"
              valueRaw={debtRaw}
              onChange={(val) => {
                setValidationError(null);
                setDebtRaw(val);
              }}
            />
            <CurrencyInputField
              id="zakat-gold-price"
              testId="zakat-gold-price-input"
              label="Harga Emas 24K per Gram (Acuan Nishab 85 gr · Editable)"
              valueRaw={String(prefs.goldPricePerGram)}
              onChange={(val) => {
                const parsed = parseIdrInput(val);
                if (parsed >= 100_000) {
                  updatePrefs((p) => ({ ...p, goldPricePerGram: parsed }));
                }
              }}
            />
          </>
        ) : null}

        {calcMode === 'emas' ? (
          <>
            <div>
              <label
                htmlFor="zakat-gold-grams"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Berat Emas 24K yang Dimiliki 1 Haul (gram)
              </label>
              <div className="relative">
                <input
                  id="zakat-gold-grams"
                  data-testid="zakat-income-input"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.5}
                  value={goldGramsRaw}
                  onChange={(e) => {
                    setValidationError(null);
                    setGoldGramsRaw(e.target.value);
                  }}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border px-3.5 pr-14 text-sm font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <span
                  className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  gram
                </span>
              </div>
              <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Batas nishab emas adalah minimal 85 gram emas murni (24K).
              </p>
            </div>

            <CurrencyInputField
              id="zakat-gold-price-2"
              label="Harga Emas 24K per Gram (Editable)"
              valueRaw={String(prefs.goldPricePerGram)}
              onChange={(val) => {
                const parsed = parseIdrInput(val);
                if (parsed >= 100_000) {
                  updatePrefs((p) => ({ ...p, goldPricePerGram: parsed }));
                }
              }}
            />
          </>
        ) : null}

        {calcMode === 'fitrah' ? (
          <>
            <div>
              <span
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Jumlah Jiwa (Diri Sendiri &amp; Tanggungan)
              </span>
              <div
                className="flex items-center justify-between rounded-xl border px-3 py-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <button
                  type="button"
                  aria-label="Kurangi jumlah jiwa"
                  onClick={() => setPeopleCount((c) => Math.max(1, c - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="text-center">
                  <span
                    className="tabular-nums text-lg font-bold"
                    style={{ color: 'var(--text-primary)' }}
                    data-testid="zakat-fitrah-people"
                  >
                    {peopleCount}
                  </span>
                  <span className="ml-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Jiwa
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Tambah jumlah jiwa"
                  onClick={() => setPeopleCount((c) => Math.min(30, c + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <CurrencyInputField
              id="zakat-fitrah-per-person"
              testId="zakat-fitrah-nominal-input"
              label="Nominal Zakat Fitrah per Jiwa (Acuan BAZNAS RI 2026 · Editable)"
              valueRaw={String(prefs.fitrahPerPerson)}
              onChange={(val) => {
                const parsed = parseIdrInput(val);
                if (parsed >= 10_000) {
                  updatePrefs((p) => ({ ...p, fitrahPerPerson: parsed }));
                }
              }}
            />
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Setara 2,5 kg atau 3,5 liter beras makanan pokok per jiwa. Nominal dapat disesuaikan
              dengan SK BAZNAS daerah/1448 H.
            </p>
          </>
        ) : null}

        {validationError ? (
          <div
            role="alert"
            data-testid="zakat-input-error"
            className="flex items-start gap-2 rounded-xl p-3 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--status-error-bg)',
              color: 'var(--status-error-text)',
            }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        ) : null}
      </div>

      {/* Kartu Hasil Perhitungan — Mint Emerald Fintech Card + Watermark + Inner Highlight (Ref #10) */}
      <SpotlightCard
        variant="emerald"
        disabled={effectiveReducedMotion}
        aria-live="polite"
        className="fintech-depth-card rounded-[24px] border p-4.5"
        style={{
          backgroundColor: 'var(--bg-zakat-mint)',
          borderColor: 'var(--border-gold)',
        }}
      >
        <FintechCardWatermark
          className="absolute -right-6 -bottom-6 h-36 w-36 opacity-[0.09]"
          color="var(--brand-emerald)"
        />
        <div className="flex items-center justify-between gap-2">
          <span
            data-testid="zakat-result-status"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
            style={{
              backgroundColor: result.isObligatory
                ? 'var(--status-success-bg)'
                : 'var(--status-warning-bg)',
              color: result.isObligatory
                ? 'var(--status-success-text)'
                : 'var(--status-warning-text)',
            }}
          >
            {result.isObligatory ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Info className="h-3.5 w-3.5" />
            )}
            {result.statusHeading}
          </span>
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Kadar {result.rateLabel}
          </span>
        </div>

        {hasEmptyPrimaryInput ? (
          <div className="mt-3 rounded-xl border p-3 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
            Masukkan nominal untuk melihat kewajiban zakat dan perbandingan terhadap nishab BAZNAS RI.
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {result.isObligatory ? 'Kewajiban Zakat Anda' : 'Estimasi Zakat (Belum Nishab)'}
            </p>
            <div
              data-testid="zakat-result-amount"
              className="tabular-nums mt-0.5 text-[28px] leading-tight font-extrabold"
              style={{ color: 'var(--text-primary)' }}
            >
              {formatIdr(result.zakatDueIdr)}
            </div>
          </div>
        )}

        <div
          className="mt-3 space-y-1.5 rounded-xl border p-3 text-[11px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <div className="flex items-center justify-between">
            <span>Batas Nishab Acuan</span>
            <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {formatIdr(result.nishabIdr)}
            </strong>
          </div>
          <div className="flex items-center justify-between">
            <span>Dasar Hitung Bersih</span>
            <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {formatIdr(result.netAssetIdr)}
            </strong>
          </div>
          <p className="pt-1 text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Rumus: {result.formulaSummary}
          </p>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {result.statusDetail}
        </p>

        <div className="mt-4">
          <MagneticButton
            data-testid="zakat-pay-cta"
            disabledMotion={effectiveReducedMotion}
            hapticKind="medium"
            onClick={handlePayNow}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold text-white shadow-sm"
            style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
          >
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            {result.isObligatory ? 'Tunaikan Zakat Sekarang' : 'Tunaikan Infak Ramadhan'}
          </MagneticButton>
        </div>
      </SpotlightCard>
    </div>
  );
}

interface CurrencyInputFieldProps {
  id: string;
  label: string;
  valueRaw: string;
  onChange: (digitsOnly: string) => void;
  placeholder?: string;
  testId?: string;
}

function CurrencyInputField({
  id,
  label,
  valueRaw,
  onChange,
  placeholder = '0',
  testId,
}: CurrencyInputFieldProps) {
  const numeric = parseIdrInput(valueRaw);
  const formattedDisplay = valueRaw === '' ? '' : formatNumberId(numeric);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
      </label>
      <div className="relative">
        <span
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold"
          style={{ color: 'var(--text-muted)' }}
        >
          Rp
        </span>
        <input
          id={id}
          data-testid={testId}
          type="text"
          inputMode="numeric"
          value={formattedDisplay}
          placeholder={placeholder}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, '');
            onChange(digits);
          }}
          className="tabular-nums min-h-[44px] w-full rounded-xl border py-2 pr-3.5 pl-10 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        />
      </div>
    </div>
  );
}
