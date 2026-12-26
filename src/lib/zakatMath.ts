import { SK_BAZNAS_15_2026 } from './storage';

export interface ZakatCalculationResult {
  isObligatory: boolean;
  zakatDueIdr: number;
  netAssetIdr: number;
  nishabIdr: number;
  rateLabel: string;
  formulaSummary: string;
  regulationLabel: string;
  statusHeading: string;
  statusDetail: string;
}

export function calculateIncomeZakat(params: {
  period: 'bulanan' | 'tahunan';
  baseIncomeIdr: number;
  bonusIdr: number;
  deductibleNeedsIdr: number;
  annualNishabIdr?: number;
}): ZakatCalculationResult {
  const annualNishab = params.annualNishabIdr ?? SK_BAZNAS_15_2026.annualNishabIdr;
  const monthlyNishab = Math.round(annualNishab / 12);
  const nishabIdr = params.period === 'bulanan' ? monthlyNishab : annualNishab;

  const gross = Math.max(0, params.baseIncomeIdr) + Math.max(0, params.bonusIdr);
  const netAssetIdr = Math.max(0, gross - Math.max(0, params.deductibleNeedsIdr));
  const isObligatory = netAssetIdr >= nishabIdr && netAssetIdr > 0;
  const zakatDueIdr = isObligatory ? Math.round(netAssetIdr * 0.025) : 0;

  return {
    isObligatory,
    zakatDueIdr,
    netAssetIdr,
    nishabIdr,
    rateLabel: '2,5%',
    formulaSummary:
      params.period === 'bulanan'
        ? '2,5% × Penghasilan Bersih Bulanan (Nishab = Nishab Tahunan ÷ 12)'
        : '2,5% × Penghasilan Bersih Tahunan (Nishab SK Ketua BAZNAS RI)',
    regulationLabel: SK_BAZNAS_15_2026.label,
    statusHeading: isObligatory ? 'Wajib Zakat Penghasilan' : 'Belum Mencapai Nishab',
    statusDetail: isObligatory
      ? 'Penghasilan Anda telah memenuhi batas nishab BAZNAS RI. Anda dapat menunaikan zakat sekarang.'
      : 'Penghasilan belum mencapai nishab. Anda tetap dapat menunaikan Infak atau Sedekah Ramadhan.',
  };
}

export function calculateMaalZakat(params: {
  savingsIdr: number;
  investmentsIdr: number;
  receivablesIdr: number;
  shortTermDebtIdr: number;
  goldPricePerGram: number;
}): ZakatCalculationResult {
  const nishabIdr = Math.max(0, Math.round(85 * params.goldPricePerGram));
  const totalAssets =
    Math.max(0, params.savingsIdr) +
    Math.max(0, params.investmentsIdr) +
    Math.max(0, params.receivablesIdr);
  const netAssetIdr = Math.max(0, totalAssets - Math.max(0, params.shortTermDebtIdr));
  const isObligatory = netAssetIdr >= nishabIdr && netAssetIdr > 0;
  const zakatDueIdr = isObligatory ? Math.round(netAssetIdr * 0.025) : 0;

  return {
    isObligatory,
    zakatDueIdr,
    netAssetIdr,
    nishabIdr,
    rateLabel: '2,5%',
    formulaSummary: '2,5% × (Total Harta Simpanan 1 Haul − Utang Jatuh Tempo)',
    regulationLabel: 'Standar Nishab 85 Gram Emas 24K (BAZNAS RI)',
    statusHeading: isObligatory ? 'Wajib Zakat Maal' : 'Belum Mencapai Nishab',
    statusDetail: isObligatory
      ? 'Total harta simpanan (haul 1 tahun) memenuhi nishab 85 gram emas.'
      : 'Harta bersih belum mencapai nishab 85 gram emas. Anda tetap dapat berinfak.',
  };
}

export function calculateGoldZakat(params: {
  goldGrams: number;
  goldPricePerGram: number;
}): ZakatCalculationResult {
  const grams = Math.max(0, params.goldGrams);
  const nishabIdr = Math.max(0, Math.round(85 * params.goldPricePerGram));
  const netAssetIdr = Math.round(grams * params.goldPricePerGram);
  const isObligatory = grams >= 85;
  const zakatDueIdr = isObligatory ? Math.round(netAssetIdr * 0.025) : 0;

  return {
    isObligatory,
    zakatDueIdr,
    netAssetIdr,
    nishabIdr,
    rateLabel: '2,5%',
    formulaSummary: '2,5% × (Berat Emas 24K ≥ 85 gram × Harga Emas per Gram)',
    regulationLabel: 'Nishab 85 Gram Emas 24K (Haul 1 Tahun)',
    statusHeading: isObligatory ? 'Wajib Zakat Emas' : 'Belum Mencapai Nishab 85 gr',
    statusDetail: isObligatory
      ? `Kepemilikan ${grams} gram emas telah mencapai nishab minimal 85 gram.`
      : `Kepemilikan ${grams} gram masih di bawah batas nishab 85 gram emas.`,
  };
}

export function calculateFitrahZakat(params: {
  peopleCount: number;
  fitrahPerPerson: number;
}): ZakatCalculationResult {
  const count = Math.max(1, Math.min(50, Math.round(params.peopleCount)));
  const perPerson = Math.max(10_000, Math.round(params.fitrahPerPerson));
  const zakatDueIdr = count * perPerson;

  return {
    isObligatory: true,
    zakatDueIdr,
    netAssetIdr: zakatDueIdr,
    nishabIdr: perPerson,
    rateLabel: '2,5 kg / 3,5 L beras',
    formulaSummary: `${count} Jiwa × Rp${perPerson.toLocaleString('id-ID')} (Setara 2,5 kg / 3,5 liter beras)`,
    regulationLabel: 'Acuan Zakat Fitrah BAZNAS RI 2026 (Editable 1448 H)',
    statusHeading: `Wajib Zakat Fitrah (${count} Jiwa)`,
    statusDetail:
      'Zakat Fitrah wajib bagi setiap muslim yang menemui Ramadhan dan Idulfitri, ditunaikan sebelum Shalat Id.',
  };
}
