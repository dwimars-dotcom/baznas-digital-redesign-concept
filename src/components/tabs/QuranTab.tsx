import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Copy,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  SearchX,
  Volume2,
} from 'lucide-react';
import { CURATED_SURAHS, toArabicNumber, type QuranSurah } from '../../data/quranData';
import { useApp } from '../../context/AppContext';
import { triggerHaptic } from '../../lib/haptics';
import { ScrollReveal } from '../interactions/ScrollReveal';

export function QuranTab() {
  const {
    prefs,
    mutabaah,
    toggleBookmarkAyah,
    updateQuranLastRead,
    showToast,
    effectiveReducedMotion,
  } = useApp();
  const isDark = prefs.theme === 'dark';

  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [activeSurah, setActiveSurah] = useState<QuranSurah | null>(null);
  const [readMode, setReadMode] = useState<'editorial' | 'mushaf'>('editorial');
  const [arabicSizePx, setArabicSizePx] = useState(25);
  const [showTranslit, setShowTranslit] = useState(true);

  // Simulated Tilawah Audio Player
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingAyahIdx, setPlayingAyahIdx] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<'1x' | '1.25x'>('1x');

  useEffect(() => {
    if (!isPlaying || !activeSurah) return;
    const ms = playbackSpeed === '1.25x' ? 2800 : 3600;
    const id = window.setInterval(() => {
      setPlayingAyahIdx((prev) => {
        if (prev + 1 >= activeSurah.ayahs.length) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [isPlaying, activeSurah, playbackSpeed]);

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_SURAHS.filter((surah) => {
      const hasBookmarked = surah.ayahs.some((a) =>
        mutabaah.bookmarkedAyahs.includes(`${surah.number}:${a.number}`)
      );
      if (onlyBookmarked && !hasBookmarked) return false;
      if (!q) return true;
      return (
        surah.name.toLowerCase().includes(q) ||
        surah.meaning.toLowerCase().includes(q) ||
        String(surah.number).includes(q)
      );
    });
  }, [query, onlyBookmarked, mutabaah.bookmarkedAyahs]);

  const handleOpenSurah = (surah: QuranSurah) => {
    triggerHaptic('light');
    setActiveSurah(surah);
    setIsPlaying(false);
    setPlayingAyahIdx(0);
  };

  const handleCopyAyah = async (surah: QuranSurah, ayahNum: number, arabic: string, translation: string) => {
    try {
      await navigator.clipboard.writeText(`${arabic}\n"${translation}" (QS. ${surah.name}: ${ayahNum})`);
      showToast(`QS. ${surah.name}: ${ayahNum} disalin.`, 'success');
    } catch {
      showToast(`QS. ${surah.name}: ${ayahNum} siap dibagikan.`, 'info');
    }
  };

  // =========================================================================
  // SURAH READER VIEW (Editorial Mode + Mushaf Mode Ref #2 + Floating Tilawah)
  // =========================================================================
  if (activeSurah) {
    const currentPlayingAyah = activeSurah.ayahs[playingAyahIdx] ?? activeSurah.ayahs[0];
    const audioProgress =
      activeSurah.ayahs.length > 0
        ? Math.round(((playingAyahIdx + 1) / activeSurah.ayahs.length) * 100)
        : 0;

    return (
      <div className="pb-44">
        {/* Sticky Reader Toolbar */}
        <header
          className="safe-top frame-safe-top sticky top-0 z-30 border-b px-4 pb-3 backdrop-blur-md"
          style={{
            backgroundColor: 'var(--bg-nav)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="quran-back-btn"
              aria-label="Kembali ke daftar surah"
              onClick={() => {
                setIsPlaying(false);
                setActiveSurah(null);
              }}
              className="noor-pressable flex h-10 w-10 items-center justify-center rounded-full border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="min-w-0 text-center">
              <h1
                className="font-display truncate text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {activeSurah.name}
              </h1>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {activeSurah.meaning} · {activeSurah.revelation}
              </p>
            </div>

            {/* Arabic Font Size Controls */}
            <div
              className="flex items-center gap-0.5 rounded-full border p-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                aria-label="Perkecil huruf Arab"
                onClick={() => setArabicSizePx((s) => Math.max(20, s - 2))}
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Perbesar huruf Arab"
                onClick={() => setArabicSizePx((s) => Math.min(34, s + 2))}
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Toggle Editorial vs Mushaf Mode */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Mode tampilan baca Al-Qur'an"
              className="grid flex-1 grid-cols-2 gap-1 rounded-full p-1"
              style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={readMode === 'editorial'}
                data-testid="quran-mode-editorial"
                onClick={() => setReadMode('editorial')}
                className="min-h-[34px] rounded-full text-xs font-bold transition-colors"
                style={{
                  backgroundColor: readMode === 'editorial' ? 'var(--bg-surface)' : 'transparent',
                  color: readMode === 'editorial' ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                }}
              >
                Mode Editorial
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={readMode === 'mushaf'}
                data-testid="quran-mode-mushaf"
                onClick={() => setReadMode('mushaf')}
                className="min-h-[34px] rounded-full text-xs font-bold transition-colors"
                style={{
                  backgroundColor: readMode === 'mushaf' ? 'var(--bg-surface)' : 'transparent',
                  color: readMode === 'mushaf' ? 'var(--brand-emerald)' : 'var(--text-secondary)',
                }}
              >
                Mode Mushaf
              </button>
            </div>

            {readMode === 'editorial' ? (
              <button
                type="button"
                onClick={() => setShowTranslit((t) => !t)}
                className="rounded-full border px-3 py-1.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: showTranslit ? 'var(--bg-zakat-mint)' : 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: showTranslit ? 'var(--brand-emerald)' : 'var(--text-muted)',
                }}
              >
                Latin
              </button>
            ) : null}
          </div>
        </header>

        {/* CONTENT: EDITORIAL MODE vs MUSHAF MODE */}
        <div className="px-4 pt-4">
          {readMode === 'mushaf' ? (
            /* MODE MUSHAF KLASIK MADINAH — Warm Cream Parchment, Ornamental Cartouche Band & Rosette Ayah Markers */
            <div
              data-testid="quran-mushaf-view"
              className="relative overflow-hidden rounded-[22px] border px-4 py-5 shadow-sm"
              style={{
                backgroundColor: isDark ? '#151B16' : '#FAF3DF',
                borderColor: isDark ? 'rgba(196, 166, 118, 0.28)' : '#E4D6B8',
                boxShadow: isDark
                  ? 'inset 0 0 32px rgba(0, 0, 0, 0.35)'
                  : 'inset 0 0 28px rgba(176, 146, 98, 0.14)',
              }}
            >
              {/* Classic Top Page Running Header: Juz (Right) & Surah Name (Left) */}
              <div
                dir="rtl"
                className="mb-4 flex items-center justify-between px-1 text-[13px] font-medium"
                style={{ color: isDark ? '#B8A484' : '#8C785B' }}
              >
                <span lang="ar" className="font-arabic leading-none">
                  {activeSurah.juzArabic}
                </span>
                <span lang="ar" className="font-arabic leading-none">
                  سورة {activeSurah.arabicName}
                </span>
              </div>

              {/* Classic Ornamental Rectangular Surah Header Cartouche (Madinah Style) */}
              <div
                className="relative mb-4 flex items-center justify-between overflow-hidden rounded-[4px] border px-2 py-1.5"
                style={{
                  borderColor: isDark ? 'rgba(196, 166, 118, 0.55)' : '#9C8260',
                  backgroundColor: isDark ? 'rgba(196, 166, 118, 0.08)' : '#F5EAD0',
                  boxShadow: isDark
                    ? 'inset 0 0 0 2px #151B16, inset 0 0 0 3px rgba(196, 166, 118, 0.35)'
                    : 'inset 0 0 0 2px #FAF3DF, inset 0 0 0 3px rgba(156, 130, 96, 0.55)',
                }}
              >
                {/* Left Symmetrical Ornamental Flourish SVG */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 32"
                  className="h-7 w-14 shrink-0"
                  fill="none"
                >
                  <rect
                    x="2"
                    y="3"
                    width="58"
                    height="26"
                    rx="2"
                    stroke={isDark ? '#C4A676' : '#9C8260'}
                    strokeWidth="1"
                  />
                  <path
                    d="M6 16 L18 7 L30 16 L18 25 Z M32 16 L46 6 L58 16 L46 26 Z"
                    stroke={isDark ? '#C4A676' : '#9C8260'}
                    strokeWidth="0.95"
                    fill={isDark ? 'rgba(196,166,118,0.12)' : 'rgba(156,130,96,0.12)'}
                  />
                  <circle cx="18" cy="16" r="3.2" stroke={isDark ? '#C4A676' : '#9C8260'} strokeWidth="0.9" />
                  <circle cx="46" cy="16" r="2.6" fill={isDark ? '#C4A676' : '#9C8260'} opacity="0.65" />
                </svg>

                {/* Centered Calligraphic Surah Name */}
                <p
                  lang="ar"
                  dir="rtl"
                  className="font-arabic px-2 text-center text-[21px] leading-snug font-bold"
                  style={{ color: isDark ? '#F5ECD7' : '#1E170F' }}
                >
                  سُورَةُ {activeSurah.arabicName}
                </p>

                {/* Right Symmetrical Ornamental Flourish SVG (Mirrored) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 32"
                  className="h-7 w-14 shrink-0 -scale-x-100"
                  fill="none"
                >
                  <rect
                    x="2"
                    y="3"
                    width="58"
                    height="26"
                    rx="2"
                    stroke={isDark ? '#C4A676' : '#9C8260'}
                    strokeWidth="1"
                  />
                  <path
                    d="M6 16 L18 7 L30 16 L18 25 Z M32 16 L46 6 L58 16 L46 26 Z"
                    stroke={isDark ? '#C4A676' : '#9C8260'}
                    strokeWidth="0.95"
                    fill={isDark ? 'rgba(196,166,118,0.12)' : 'rgba(156,130,96,0.12)'}
                  />
                  <circle cx="18" cy="16" r="3.2" stroke={isDark ? '#C4A676' : '#9C8260'} strokeWidth="0.9" />
                  <circle cx="46" cy="16" r="2.6" fill={isDark ? '#C4A676' : '#9C8260'} opacity="0.65" />
                </svg>
              </div>

              {/* Centered Basmalah */}
              {activeSurah.showBasmalah ? (
                <p
                  lang="ar"
                  dir="rtl"
                  className="font-arabic mb-3 text-center text-[22px] leading-relaxed"
                  style={{ color: isDark ? '#EDE2CA' : '#1F1810' }}
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              ) : null}

              {/* Continuous Flowing Centered Mushaf Verses with Ornamental Rosette Ayah Markers */}
              <div
                lang="ar"
                dir="rtl"
                className={`font-arabic ${
                  activeSurah.ayahs.every((a) => a.arabic.length < 95)
                    ? 'text-center'
                    : 'text-justify'
                }`}
                style={{
                  fontSize: `${arabicSizePx}px`,
                  lineHeight: 2.35,
                  color: isDark ? '#F3EBD8' : '#1B150E',
                }}
              >
                {activeSurah.ayahs.map((ayah, idx) => {
                  const isHighlighted = isPlaying && idx === playingAyahIdx;
                  return (
                    <span
                      key={ayah.number}
                      onClick={() => {
                        setPlayingAyahIdx(idx);
                        updateQuranLastRead(activeSurah.number, activeSurah.name, ayah.number);
                      }}
                      className="cursor-pointer rounded-md px-0.5 transition-colors"
                      style={{
                        backgroundColor: isHighlighted
                          ? isDark
                            ? 'rgba(200, 155, 60, 0.24)'
                            : 'rgba(176, 138, 82, 0.22)'
                          : 'transparent',
                      }}
                    >
                      {ayah.arabic}{' '}
                      <span
                        aria-label={`Ayat ${ayah.number}`}
                        className="relative mx-1 inline-flex h-[30px] w-[30px] items-center justify-center align-middle"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 36 36"
                          className="absolute inset-0 h-full w-full"
                          fill="none"
                        >
                          <path
                            d="M18 2 L22 6 L28 6 L29 12 L34 18 L29 24 L28 30 L22 30 L18 34 L14 30 L8 30 L7 24 L2 18 L7 12 L8 6 L14 6 Z"
                            fill={isDark ? 'rgba(196, 166, 118, 0.14)' : '#EFE1C2'}
                            stroke={isDark ? '#C4A676' : '#9C8260'}
                            strokeWidth="1.2"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="10.5"
                            stroke={isDark ? 'rgba(196, 166, 118, 0.45)' : 'rgba(156, 130, 96, 0.45)'}
                            strokeWidth="0.7"
                          />
                        </svg>
                        <span
                          className="relative z-10 text-[12px] leading-none font-bold"
                          style={{ color: isDark ? '#EBD3A3' : '#5E4A32' }}
                        >
                          {toArabicNumber(ayah.number)}
                        </span>
                      </span>{' '}
                    </span>
                  );
                })}
              </div>

              {/* Subtle Bottom Footnote */}
              <div
                className="mt-5 flex items-center justify-between border-t pt-2.5 text-[10px]"
                style={{
                  borderColor: isDark ? 'rgba(196, 166, 118, 0.2)' : 'rgba(156, 130, 96, 0.28)',
                  color: isDark ? '#A5957B' : '#8C785B',
                }}
              >
                <span>Mushaf Utsmani · Terverifikasi Kemenag</span>
                <span>Ketuk ayat untuk tandai baca</span>
              </div>
            </div>
          ) : (
            /* MODE EDITORIAL — Clean Ayah Cards with Translation & Bookmark */
            <div data-testid="quran-editorial-view" className="space-y-3">
              {activeSurah.showBasmalah ? (
                <div
                  className="rounded-2xl border p-3.5 text-center"
                  style={{
                    backgroundColor: 'var(--bg-zakat-mint)',
                    borderColor: 'var(--border-gold)',
                  }}
                >
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-[23px]"
                    style={{ color: 'var(--brand-emerald)' }}
                  >
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </p>
                </div>
              ) : null}

              {activeSurah.ayahs.map((ayah, idx) => {
                const key = `${activeSurah.number}:${ayah.number}`;
                const bookmarked = mutabaah.bookmarkedAyahs.includes(key);
                const isLastRead =
                  mutabaah.quranLastRead.surahNumber === activeSurah.number &&
                  mutabaah.quranLastRead.ayahNumber === ayah.number;
                const isHighlighted = isPlaying && idx === playingAyahIdx;

                return (
                  <article
                    key={ayah.number}
                    className="rounded-[20px] border p-4 transition-colors"
                    style={{
                      backgroundColor: isHighlighted ? 'var(--bg-zakat-mint)' : 'var(--bg-surface)',
                      borderColor: isHighlighted ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="tabular-nums flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold"
                          style={{
                            backgroundColor: 'var(--accent-sage-soft)',
                            color: 'var(--brand-emerald)',
                          }}
                        >
                          {ayah.number}
                        </span>
                        {isLastRead ? (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              backgroundColor: 'var(--accent-gold-soft)',
                              color: 'var(--accent-gold)',
                            }}
                          >
                            Terakhir Dibaca
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuranLastRead(activeSurah.number, activeSurah.name, ayah.number)
                          }
                          className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--bg-surface-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Tandai Baca
                        </button>
                        <button
                          type="button"
                          data-testid={`quran-bookmark-btn-${activeSurah.number}-${ayah.number}`}
                          aria-label={`Bookmark ayat ${ayah.number}`}
                          onClick={() => toggleBookmarkAyah(key)}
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
                          aria-label={`Salin ayat ${ayah.number}`}
                          onClick={() =>
                            handleCopyAyah(activeSurah, ayah.number, ayah.arabic, ayah.translation)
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
                      className="font-arabic text-right"
                      style={{
                        fontSize: `${arabicSizePx}px`,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {ayah.arabic}
                    </p>

                    {showTranslit ? (
                      <p
                        className="mt-2.5 text-xs italic"
                        style={{ color: 'var(--brand-emerald)' }}
                      >
                        {ayah.transliteration}
                      </p>
                    ) : null}

                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {ayah.translation}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Floating Tilawah Audio Bar (Ref #2) */}
        <div className="pointer-events-none fixed inset-x-0 bottom-[76px] z-30 flex justify-center px-4 md:absolute">
          <div
            className="pointer-events-auto flex w-full max-w-[358px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-gold)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <button
              type="button"
              data-testid="quran-audio-toggle"
              aria-label={isPlaying ? 'Jeda simulasi tilawah' : 'Putar simulasi tilawah'}
              onClick={() => {
                triggerHaptic('light');
                setIsPlaying((p) => !p);
              }}
              className="noor-pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1 truncate font-bold" style={{ color: 'var(--text-primary)' }}>
                  <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--brand-emerald)' }} />
                  {activeSurah.name} · Ayat {currentPlayingAyah.number}
                </span>
                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {isPlaying ? 'Tilawah (Simulasi)' : 'Siap Diputar'}
                </span>
              </div>
              <div
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${audioProgress}%`,
                    backgroundColor: 'var(--accent-gold)',
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPlaybackSpeed((s) => (s === '1x' ? '1.25x' : '1x'))}
              className="rounded-lg border px-2 py-1 text-[10px] font-bold"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {playbackSpeed}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // EDITORIAL SURAH INDEX VIEW (Ref #4)
  // =========================================================================
  return (
    <div className="pb-28">
      {/* Editorial Opening Hero Banner with 07-ramadan-quran-tilawah.webp (Ref #4 + Tilawah Visual) */}
      <div className="safe-top frame-safe-top px-4 pb-3">
        <div
          className="relative overflow-hidden rounded-[24px] border p-4.5 text-white shadow-md"
          style={{ borderColor: 'var(--border-gold)' }}
        >
          <img
            src="/images/campaigns/07-ramadan-quran-tilawah.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(4, 24, 18, 0.92) 0%, rgba(4, 24, 18, 0.72) 56%, rgba(4, 24, 18, 0.16) 100%)',
            }}
          />

          <div className="relative z-10 max-w-[74%]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-black/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 backdrop-blur-sm">
              <CheckCircle2 className="h-3 w-3 text-emerald-300" />
              Mushaf Utsmani • Terverifikasi Kemenag
            </span>
            <h1 className="font-display mt-2 text-[26px] leading-tight font-semibold text-white">
              Al-Qur&apos;an
            </h1>
            <p className="mt-0.5 text-xs font-medium text-emerald-100/85">
              Baca · Dengar · Tadaburi 7 Surah Kunci
            </p>
          </div>
        </div>
      </div>

      {/* Interaksi #1: Sticky Header (Search + Bookmark Filter) */}
      <div
        className="sticky top-0 z-20 border-b px-4 py-3 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              data-testid="quran-search-input"
              aria-label="Cari surah Al-Qur'an"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari Surah atau tema Zakat..."
              className="min-h-[42px] w-full rounded-full border py-2 pr-4 pl-10 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <button
            type="button"
            data-testid="quran-bookmark-filter"
            aria-pressed={onlyBookmarked}
            aria-label="Tampilkan surah tersimpan"
            onClick={() => setOnlyBookmarked((b) => !b)}
            className="noor-pressable flex h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold"
            style={{
              backgroundColor: onlyBookmarked ? 'var(--bg-zakat-mint)' : 'var(--bg-surface)',
              borderColor: onlyBookmarked ? 'var(--brand-emerald)' : 'var(--border-strong)',
              color: onlyBookmarked ? 'var(--brand-emerald)' : 'var(--text-secondary)',
            }}
          >
            <Bookmark className="h-4 w-4" fill={onlyBookmarked ? 'currentColor' : 'none'} />
            <span className="tabular-nums">{mutabaah.bookmarkedAyahs.length}</span>
          </button>
        </div>
      </div>

      {/* Surah List (Ref #4: White editorial cards + sage-green circular badges) */}
      <div className="space-y-2.5 px-4 pt-3.5">
        {filteredSurahs.length === 0 ? (
          <div
            data-testid="quran-empty-state"
            className="flex flex-col items-center rounded-[22px] border px-6 py-10 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <SearchX className="h-7 w-7" style={{ color: 'var(--text-muted)' }} />
            <h2 className="mt-3 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              {onlyBookmarked ? 'Belum ada ayat tersimpan' : 'Surah tidak ditemukan'}
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {onlyBookmarked
                ? 'Ketuk ikon pita pada ayat saat membaca untuk menyimpannya di sini.'
                : 'Coba kata kunci lain seperti Al-Fatihah, At-Taubah, atau Al-Qadr.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setOnlyBookmarked(false);
              }}
              className="noor-pressable mt-4 min-h-[40px] rounded-full px-4 text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--brand-emerald-deep)' }}
            >
              Tampilkan Semua Surah
            </button>
          </div>
        ) : (
          filteredSurahs.map((surah, idx) => {
            const hasBookmark = surah.ayahs.some((a) =>
              mutabaah.bookmarkedAyahs.includes(`${surah.number}:${a.number}`)
            );
            return (
              <ScrollReveal
                key={surah.number}
                delayMs={Math.min(idx * 35, 160)}
                disabled={effectiveReducedMotion}
              >
                <button
                  type="button"
                  data-testid={`quran-surah-card-${surah.number}`}
                  onClick={() => handleOpenSurah(surah)}
                  className="noor-hover-card flex w-full items-center justify-between gap-3 rounded-[18px] border px-3.5 py-3.5 text-left"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* Sage-Green Circular Index Badge (Ref #4) */}
                    <span
                      className="tabular-nums flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                      style={{
                        backgroundColor: 'var(--accent-sage-soft)',
                        color: 'var(--brand-emerald)',
                      }}
                    >
                      {surah.number}
                    </span>

                    <div className="min-w-0">
                      <h2
                        className="truncate text-sm font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {surah.name}
                      </h2>
                      <p className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {surah.meaning}
                      </p>
                      <span className="mt-0.5 block text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                        {surah.badgeNote}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <span
                      lang="ar"
                      dir="rtl"
                      className="font-arabic text-lg font-bold"
                      style={{ color: 'var(--brand-emerald)' }}
                    >
                      {surah.arabicName}
                    </span>
                    <Bookmark
                      className="h-4 w-4"
                      style={{
                        color: hasBookmark ? 'var(--accent-gold)' : 'var(--text-muted)',
                      }}
                      fill={hasBookmark ? 'currentColor' : 'none'}
                    />
                  </div>
                </button>
              </ScrollReveal>
            );
          })
        )}

        {/* Footnote on 7 Curated Offline Surahs */}
        <div
          className="mt-3 flex items-center gap-2 rounded-2xl border p-3 text-[11px]"
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <BookOpen className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-emerald)' }} />
          <span>
            7 Surah kunci Zakat &amp; Ramadhan dibundel <strong>100% offline</strong> dengan Mode
            Editorial &amp; Mode Mushaf.
          </span>
        </div>
      </div>
    </div>
  );
}
