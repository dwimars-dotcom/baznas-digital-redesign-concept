import { useRef } from 'react';
import {
  Bookmark,
  BookOpen,
  Calculator,
  Check,
  Copy,
  FileDiff,
  Flame,
  HandHeart,
  HeartHandshake,
  MapPin,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CITY_SCHEDULES,
  DONATION_PROGRAMS,
  getCityById,
  getNextPrayerInfo,
  PRAYER_META,
  VERSE_OF_THE_DAY,
} from '../../data/baznasData';
import { formatIdr } from '../../lib/format';
import { triggerHaptic } from '../../lib/haptics';
import { DropdownMenu } from '../interactions/DropdownMenu';
import { SpotlightCard } from '../interactions/SpotlightCard';
import { MagneticButton } from '../interactions/MagneticButton';
import { ScrollReveal } from '../interactions/ScrollReveal';
import { FintechCardWatermark } from '../shell/IslamicOrnaments';
import { PrayerArchRow } from '../shell/PrayerArchRow';
import type { CityId } from '../../types';

export function BerandaTab() {
  const {
    prefs,
    updatePrefs,
    toggleTheme,
    mutabaah,
    toggleTodayFasting,
    toggleBookmarkAyah,
    openPrayerDetail,
    setActiveTab,
    setZakatSubTab,
    setCalcMode,
    openCheckout,
    setAuditModalOpen,
    showToast,
    transactions,
    effectiveReducedMotion,
  } = useApp();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const city = getCityById(prefs.cityId);
  const prayerInfo = getNextPrayerInfo(city);

  const isFastingToday = mutabaah.fastingDays.includes(mutabaah.ramadanDay);
  const totalZakatContributed = transactions.reduce((sum, tx) => sum + tx.amountIdr, 0);
  const verseKey = `${VERSE_OF_THE_DAY.surahNumber}:${VERSE_OF_THE_DAY.ayahNumber}`;
  const isVerseBookmarked = mutabaah.bookmarkedAyahs.includes(verseKey);

  // Real-time SVG Circular Countdown Ring geometry (styled after progress-ring-72.png)
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - prayerInfo.progressRatio);
  const endAngleRad = (prayerInfo.progressRatio * 360 - 90) * (Math.PI / 180);
  const endCapX = 52 + radius * Math.cos(endAngleRad);
  const endCapY = 52 + radius * Math.sin(endAngleRad);

  const handleCopyVerse = async () => {
    try {
      await navigator.clipboard.writeText(
        `${VERSE_OF_THE_DAY.arabic}\n"${VERSE_OF_THE_DAY.translation}" (QS. ${VERSE_OF_THE_DAY.surahName}: ${VERSE_OF_THE_DAY.ayahNumber})`
      );
      showToast('Ayat hari ini disalin ke papan klip.', 'success');
    } catch {
      showToast('Salin ayat siap dibagikan.', 'info');
    }
  };

  const featuredPrograms = [DONATION_PROGRAMS[0], DONATION_PROGRAMS[2]];

  const quickActions = [
    {
      id: 'bayar-zakat',
      label: 'Bayar Zakat',
      icon: HandHeart,
      bgLight: 'rgba(0, 107, 63, 0.12)',
      color: 'var(--brand-emerald)',
      onClick: () =>
        openCheckout({
          category: 'zakat-penghasilan',
          title: 'Zakat Penghasilan — Ramadhan 1448 H',
          amountIdr: 250_000,
          note: 'SK Ketua BAZNAS RI No. 15 Tahun 2026',
        }),
    },
    {
      id: 'kalkulator-ri',
      label: 'Kalkulator RI',
      icon: Calculator,
      bgLight: 'rgba(200, 155, 60, 0.16)',
      color: 'var(--accent-gold)',
      onClick: () => {
        setCalcMode('penghasilan');
        setZakatSubTab('kalkulator');
        setActiveTab('zakat');
      },
    },
    {
      id: 'sedekah-subuh',
      label: 'Sedekah Subuh',
      icon: Sunrise,
      bgLight: 'rgba(14, 116, 144, 0.14)',
      color: '#0E7490',
      onClick: () =>
        openCheckout({
          category: 'infak-program',
          title: 'Sedekah Subuh Ramadhan 1448 H',
          amountIdr: 50_000,
          note: 'Penyaluran cepat hidangan berbuka & duafa.',
        }),
    },
    {
      id: 'layanan-mustahik',
      label: 'Mustahik 3A',
      icon: HeartHandshake,
      bgLight: 'rgba(5, 150, 105, 0.14)',
      color: 'var(--brand-emerald)',
      onClick: () => {
        setZakatSubTab('asisten');
        setActiveTab('zakat');
      },
    },
  ];

  return (
    <div ref={containerRef} className="pb-28">
      {/* HERO BERANDA: home-background.webp + Real-Time Warm-Gold Glow Ring + Seamless #05110F Arch Row */}
      <div className="dark-hero-ambient">
        <section
          aria-label="Waktu shalat dan ringkasan Ramadhan"
          className="relative z-10 overflow-hidden rounded-b-[30px] text-white shadow-lg"
          style={{ backgroundColor: '#05110F' }}
        >
          {/* Upper Atmospheric Hero Area backed by home-background.webp */}
          <div className="safe-top frame-safe-hero relative px-4 pb-5">
            <img
              src="/images/prayer/home-background.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
            />
            {/* Seamless Bottom Blend from home-background dark green hills into #05110F */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(4, 20, 17, 0.22) 0%, rgba(4, 20, 17, 0.04) 48%, rgba(5, 17, 15, 0.72) 84%, #05110F 100%)',
              }}
            />

            {/* Top Row: City Selector Dropdown + Mobile Theme & Audit Controls */}
            <div className="relative z-20 flex items-center justify-between gap-2">
              <DropdownMenu<CityId>
                label="Pilih kota jadwal shalat"
                testId="home-city-dropdown"
                value={prefs.cityId}
                onChange={(cityId) => {
                  updatePrefs((p) => ({ ...p, cityId }));
                  showToast(`Jadwal shalat diperbarui untuk ${getCityById(cityId).name}.`, 'info');
                }}
                icon={<MapPin className="h-3.5 w-3.5 text-amber-200" />}
                triggerClassName="bg-black/25 text-white border border-white/20 backdrop-blur-md hover:bg-black/35"
                options={CITY_SCHEDULES.map((c) => ({
                  value: c.id,
                  label: c.name,
                  description: `${c.province} · Kiblat ${c.qiblaBearing}°`,
                }))}
              />

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Buka perbandingan audit v1.1.9"
                  onClick={() => setAuditModalOpen(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-md md:hidden"
                >
                  <FileDiff className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={prefs.theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                  data-testid="mobile-theme-toggle-btn"
                  onClick={() => {
                    triggerHaptic('light');
                    toggleTheme();
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-md"
                >
                  {prefs.theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-amber-300" />
                  ) : (
                    <Moon className="h-4 w-4 text-emerald-100" />
                  )}
                </button>
              </div>
            </div>

            {/* Greeting, Next Prayer & Real-Time Glowing Countdown Ring */}
            <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-emerald-100/85">
                  Assalamu&apos;alaikum, {prefs.muzakiProfile.name.split(' ')[0]}
                </p>
                <h1 className="font-display mt-0.5 text-[24px] leading-tight font-semibold tracking-tight text-white">
                  {PRAYER_META[prayerInfo.nextPrayer].label} · {city.times[prayerInfo.nextPrayer]}
                </h1>
                <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-2.5 py-0.5 text-[11px] font-medium text-amber-100 backdrop-blur-sm">
                  <span>{mutabaah.ramadanDay} Ramadhan 1448 H</span>
                  <span aria-hidden="true">•</span>
                  <span>{prayerInfo.remainingText}</span>
                </div>
              </div>

              {/* Real-Time SVG Progress Ring matching progress-ring-72.png warm-gold glow */}
              <button
                type="button"
                data-testid="home-countdown-ring-btn"
                aria-label={`Buka detail waktu shalat ${PRAYER_META[prayerInfo.nextPrayer].label}`}
                onClick={() => {
                  triggerHaptic('light');
                  openPrayerDetail(prayerInfo.nextPrayer);
                }}
                className="noor-pressable relative flex h-[90px] w-[90px] shrink-0 items-center justify-center rounded-full"
              >
                <svg viewBox="0 0 104 104" className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id="home-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFF7DF" />
                      <stop offset="100%" stopColor="#FFD17D" />
                    </linearGradient>
                    <filter id="home-ring-glow" x="-25%" y="-25%" width="150%" height="150%">
                      <feGaussianBlur stdDeviation="2.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <circle
                    cx="52"
                    cy="52"
                    r={radius}
                    fill="rgba(5, 17, 15, 0.24)"
                    stroke="rgba(239, 249, 244, 0.20)"
                    strokeWidth="5.2"
                  />
                  <circle
                    cx="52"
                    cy="52"
                    r={radius}
                    fill="none"
                    stroke="url(#home-ring-grad)"
                    strokeWidth="5.2"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 52 52)"
                    filter="url(#home-ring-glow)"
                  />
                  {/* Soft luminous cap dot */}
                  <circle
                    cx={endCapX}
                    cy={endCapY}
                    r="3.2"
                    fill="#FFD17D"
                    filter="url(#home-ring-glow)"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
                  <span className="text-[10px] font-medium text-white/80">Iftar</span>
                  <span className="tabular-nums text-[15px] font-bold tracking-tight text-white">
                    {city.times.maghrib}
                  </span>
                  <span className="text-[9.5px] font-semibold text-[#FFD17D]">Detail ›</span>
                </div>
              </button>
            </div>
          </div>

          {/* Seamless #05110F Sanctuary Floor holding the 5 Full-Bleed Arch Windows */}
          <div className="relative z-10 px-4 pt-1 pb-4" style={{ backgroundColor: '#05110F' }}>
            <PrayerArchRow
              times={city.times}
              completed={mutabaah.prayersCompleted}
              currentPrayer={prayerInfo.currentPrayer}
              onSelectPrayer={openPrayerDetail}
            />
          </div>
        </section>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="relative z-10 space-y-4 px-4 pt-4">
        {/* Islamic Fintech Zakat Card — Mint Emerald + Watermark + Barakah Hierarchy (Ref #10) */}
        <ScrollReveal disabled={effectiveReducedMotion}>
          <SpotlightCard
            variant="emerald"
            disabled={effectiveReducedMotion}
            className="fintech-depth-card rounded-[24px] border p-4.5"
            style={{
              backgroundColor: 'var(--bg-zakat-mint)',
              borderColor: 'var(--border-gold)',
            }}
          >
            <FintechCardWatermark
              className="absolute -right-5 -bottom-6 h-36 w-36 opacity-[0.09]"
              color="var(--brand-emerald)"
            />

            <div className="flex items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--brand-emerald)',
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                3A · Aman Syar&apos;i, Regulasi, NKRI
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: 'var(--accent-gold-soft)',
                  color: 'var(--accent-gold)',
                }}
              >
                {transactions.length} BSZ Terbit
              </span>
            </div>

            <div className="mt-3.5">
              <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Total Zakat &amp; Infak Ramadhan 1448 H
              </p>
              <div className="mt-0.5 flex items-baseline justify-between gap-2">
                <div
                  className="tabular-nums text-[28px] leading-none font-extrabold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                  data-testid="home-total-zakat"
                >
                  {formatIdr(totalZakatContributed)}
                </div>
                <span
                  className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: 'var(--status-success-bg)',
                    color: 'var(--status-success-text)',
                  }}
                >
                  Kadar 2,5%
                </span>
              </div>
              <p
                className="mt-2 border-t pt-2 text-[11px]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                Acuan resmi <strong>SK Ketua BAZNAS RI No. 15 Tahun 2026</strong> · Simulasi Demo
              </p>
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              <MagneticButton
                data-testid="home-zakat-cta"
                disabledMotion={effectiveReducedMotion}
                onClick={() => {
                  setZakatSubTab('kalkulator');
                  setActiveTab('zakat');
                }}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-bold text-white shadow-md"
                style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Hitung &amp; Tunaikan Zakat
              </MagneticButton>
              <button
                type="button"
                onClick={() => {
                  setZakatSubTab('program');
                  setActiveTab('zakat');
                }}
                className="noor-pressable flex min-h-[46px] items-center justify-center rounded-full border px-4 text-xs font-bold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                Program
              </button>
            </div>
          </SpotlightCard>
        </ScrollReveal>

        {/* Grid 4 Aksi Cepat "Super-App" (Ref #5 & #6) */}
        <ScrollReveal delayMs={30} disabled={effectiveReducedMotion}>
          <div
            aria-label="Aksi cepat layanan BAZNAS"
            className="grid grid-cols-4 gap-2"
            data-testid="home-quick-actions"
          >
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  data-testid={`quick-action-${action.id}`}
                  onClick={() => {
                    triggerHaptic('light');
                    action.onClick();
                  }}
                  className="noor-hover-card flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border px-1.5 py-2.5 text-center"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-[14px]"
                    style={{
                      backgroundColor: action.bgLight,
                      color: action.color,
                    }}
                  >
                    <Icon className="h-[19px] w-[19px]" strokeWidth={2.2} />
                  </span>
                  <span
                    className="text-[10.5px] leading-tight font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Ramadan Fasting Tracker (Ref #7) */}
        <ScrollReveal delayMs={55} disabled={effectiveReducedMotion}>
          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Flame className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
                  <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    Puasa Hari Ini?
                  </h2>
                </div>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Ramadhan hari ke-{mutabaah.ramadanDay} · Target 30 hari penuh
                </p>
              </div>

              <button
                type="button"
                data-testid="fasting-toggle-btn"
                aria-pressed={isFastingToday}
                onClick={() => {
                  triggerHaptic('medium');
                  toggleTodayFasting();
                }}
                className="noor-pressable flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-bold"
                style={{
                  backgroundColor: isFastingToday
                    ? 'var(--brand-emerald)'
                    : 'var(--bg-surface-subtle)',
                  color: isFastingToday ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                <Check className="h-4 w-4" />
                <span>{isFastingToday ? 'Puasa' : 'Tandai'}</span>
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span
                className="tabular-nums text-xs font-bold"
                style={{ color: 'var(--brand-emerald)' }}
                data-testid="fasting-progress-text"
              >
                {String(mutabaah.fastingDays.length).padStart(2, '0')}/30
              </span>
              <div
                className="h-2 flex-1 overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((mutabaah.fastingDays.length / 30) * 100))}%`,
                    backgroundColor: 'var(--brand-emerald)',
                  }}
                />
              </div>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                hari
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Quran Completion Progress with 07-ramadan-quran-tilawah.webp Hero (Ref #5) */}
        <ScrollReveal delayMs={80} disabled={effectiveReducedMotion}>
          <button
            type="button"
            onClick={() => setActiveTab('quran')}
            className="noor-hover-card relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[22px] border p-4 text-left text-white"
            style={{
              borderColor: 'var(--border-gold)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <img
              src="/images/campaigns/07-ramadan-quran-tilawah.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(95deg, rgba(4, 24, 18, 0.92) 0%, rgba(4, 24, 18, 0.72) 55%, rgba(4, 24, 18, 0.16) 100%)',
              }}
            />

            <div className="relative z-10 min-w-0 max-w-[72%] flex-1">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-300/30 bg-black/25 text-amber-200 backdrop-blur-sm">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-bold text-white">
                    Target Tilawah Ramadhan
                  </span>
                  <span className="block truncate text-[11px] text-emerald-100/85">
                    Terakhir: {mutabaah.quranLastRead.surahName} · Ayat{' '}
                    {mutabaah.quranLastRead.ayahNumber}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${mutabaah.quranLastRead.progressPercent}%`,
                      backgroundColor: '#FDE68A',
                    }}
                  />
                </div>
                <span className="tabular-nums text-xs font-extrabold text-amber-200">
                  {mutabaah.quranLastRead.progressPercent}%
                </span>
              </div>
            </div>
          </button>
        </ScrollReveal>

        {/* Verse of the Day — Spotlight Card (Ref #3) */}
        <ScrollReveal delayMs={100} disabled={effectiveReducedMotion}>
          <SpotlightCard
            variant="gold"
            disabled={effectiveReducedMotion}
            className="rounded-[22px] border p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                Ayat Hari Ini · QS. {VERSE_OF_THE_DAY.surahName}: {VERSE_OF_THE_DAY.ayahNumber}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Simpan ayat ke bookmark"
                  onClick={() => toggleBookmarkAyah(verseKey)}
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
                  style={{
                    backgroundColor: isVerseBookmarked
                      ? 'var(--bg-zakat-mint)'
                      : 'var(--bg-surface-subtle)',
                    color: isVerseBookmarked ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                  }}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={isVerseBookmarked ? 'currentColor' : 'none'}
                  />
                </button>
                <button
                  type="button"
                  aria-label="Salin ayat hari ini"
                  onClick={handleCopyVerse}
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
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
              className="font-arabic mt-2 text-right text-[23px]"
              style={{ color: 'var(--text-primary)' }}
            >
              {VERSE_OF_THE_DAY.arabic}
            </p>
            <p
              className="mt-1.5 text-xs leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              &ldquo;{VERSE_OF_THE_DAY.translation}&rdquo;
            </p>
          </SpotlightCard>
        </ScrollReveal>

        {/* Highlight Program Ramadhan */}
        <ScrollReveal delayMs={125} disabled={effectiveReducedMotion}>
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h2
                className="font-display text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Program Unggulan Ramadhan
              </h2>
              <button
                type="button"
                onClick={() => {
                  setZakatSubTab('program');
                  setActiveTab('zakat');
                }}
                className="text-xs font-semibold"
                style={{ color: 'var(--brand-emerald)' }}
              >
                Lihat semua
              </button>
            </div>

            <div className="space-y-3">
              {featuredPrograms.map((prog) => {
                const pct = Math.min(100, Math.round((prog.collectedIdr / prog.targetIdr) * 100));
                return (
                  <div
                    key={prog.id}
                    className="noor-hover-card overflow-hidden rounded-[20px] border"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div className="relative h-28 w-full overflow-hidden">
                      <img
                        src={prog.imageUrl}
                        alt={prog.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(4, 24, 18, 0.88) 0%, rgba(4, 24, 18, 0.28) 55%, rgba(4, 24, 18, 0.08) 100%)',
                        }}
                      />
                      <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
                        <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                          {prog.badgeText}
                        </span>
                        <span className="tabular-nums text-[11px] font-bold text-amber-200">
                          {pct}% · {prog.daysLeft} hari
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5">
                      <h3
                        className="line-clamp-1 text-xs font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {prog.title}
                      </h3>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div
                            className="tabular-nums text-xs font-extrabold"
                            style={{ color: 'var(--brand-emerald)' }}
                          >
                            {formatIdr(prog.collectedIdr)}
                          </div>
                          <div
                            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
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
                        <button
                          type="button"
                          onClick={() =>
                            openCheckout({
                              category: prog.category === 'Zakat' ? 'zakat-fitrah' : 'infak-program',
                              title: prog.title,
                              programId: prog.id,
                              amountIdr: 100_000,
                            })
                          }
                          className="noor-pressable min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-bold text-white"
                          style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
                        >
                          Donasi
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
