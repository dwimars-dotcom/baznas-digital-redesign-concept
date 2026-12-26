export type HadisTheme =
  | 'Semua'
  | 'Niat Zakat & Puasa'
  | 'Doa Ramadhan'
  | 'Hadis Zakat & Sedekah';

export interface HadisDoaItem {
  id: string;
  title: string;
  theme: Exclude<HadisTheme, 'Semua'>;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
}

export const HADIS_DOA_LIST: HadisDoaItem[] = [
  {
    id: 'hd-01',
    title: 'Niat Puasa Ramadhan',
    theme: 'Niat Zakat & Puasa',
    arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلَّهِ تَعَالَى',
    transliteration:
      "Nawaitu shauma ghadin 'an adā'i fardhi syahri ramadhāna hādzihis sanati lillāhi ta'ālā.",
    translation:
      'Aku niat berpuasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta’ala.',
    source: 'Tuntunan Fiqh Ibadah Ramadhan',
  },
  {
    id: 'hd-02',
    title: 'Doa Berbuka Puasa (Shahih)',
    theme: 'Doa Ramadhan',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    transliteration:
      "Dzahabazh zhama'u wabtallatil 'urūqu wa tsabatal ajru insyā Allāh.",
    translation:
      'Telah hilang rasa haus, urat-urat telah basah, dan pahala telah ditetapkan, insya Allah.',
    source: 'HR. Abu Dawud No. 2357',
  },
  {
    id: 'hd-03',
    title: 'Niat Zakat Fitrah (Untuk Diri Sendiri & Keluarga)',
    theme: 'Niat Zakat & Puasa',
    arabic: 'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنِّي وَعَنْ جَمِيعِ مَا يَلْزَمُنِي نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلَّهِ تَعَالَى',
    transliteration:
      "Nawaitu an ukhrija zakātal fithri 'annī wa 'an jamī'i mā yalzamunī nafaqātuhum syar'an fardhan lillāhi ta'ālā.",
    translation:
      'Aku niat mengeluarkan zakat fitrah untuk diriku dan seluruh orang yang nafkahnya menjadi tanggunganku secara syariat, fardu karena Allah Ta’ala.',
    source: 'Panduan Zakat Fitrah BAZNAS RI',
  },
  {
    id: 'hd-04',
    title: 'Doa Lailatul Qadar',
    theme: 'Doa Ramadhan',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    transliteration: "Allāhumma innaka 'afuwwun tuḥibbul 'afwa fa'fu 'annī.",
    translation:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.',
    source: 'HR. Tirmidzi No. 3513 & Ibnu Majah',
  },
  {
    id: 'hd-05',
    title: 'Keutamaan Sedekah Tidak Mengurangi Harta',
    theme: 'Hadis Zakat & Sedekah',
    arabic: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ',
    transliteration: 'Mā naqaṣat ṣadaqatun min māl.',
    translation: 'Sedekah tidak akan mengurangi harta sedikit pun.',
    source: 'HR. Muslim No. 2588',
  },
  {
    id: 'hd-06',
    title: 'Sedekah Paling Utama di Bulan Ramadhan',
    theme: 'Hadis Zakat & Sedekah',
    arabic: 'أَيُّ الصَّدَقَةِ أَفْضَلُ؟ قَالَ: صَدَقَةٌ فِي رَمَضَانَ',
    transliteration: 'Ayyuṣ-ṣadaqati afḍal? Qāla: Ṣadaqatun fī ramaḍān.',
    translation:
      'Rasulullah SAW ditanya: "Sedekah apakah yang paling utama?" Beliau menjawab: "Sedekah di bulan Ramadhan."',
    source: 'HR. Tirmidzi No. 663',
  },
  {
    id: 'hd-07',
    title: 'Doa Amil untuk Muzaki yang Menunaikan Zakat',
    theme: 'Niat Zakat & Puasa',
    arabic: 'آجَرَكَ اللَّهُ فِيمَا أَعْطَيْتَ وَبَارَكَ فِيمَا أَبْقَيْتَ وَجَعَلَهُ لَكَ طَهُورًا',
    transliteration:
      "Ājarakallāhu fīmā a'ṭaita wa bāraka fīmā abqaita wa ja'alahu laka ṭahūrā.",
    translation:
      'Semoga Allah melimpahkan pahala atas apa yang engkau berikan, memberkahi harta yang masih tersisa, dan menjadikannya penyuci bagimu.',
    source: 'Imam An-Nawawi · Al-Adzkar',
  },
];

export interface AsnafAllocationItem {
  id: string;
  name: string;
  percent: number;
  color: string;
  description: string;
}

/**
 * Proporsi ilustratif penyaluran 8 Asnaf (QS. At-Taubah: 60) berdasarkan laporan publik BAZNAS RI.
 */
export const ASNAF_ALLOCATION: AsnafAllocationItem[] = [
  {
    id: 'fakir',
    name: 'Fakir',
    percent: 28,
    color: '#064E3B',
    description: 'Bantuan kebutuhan hidup dasar & jaminan pangan keluarga rentan.',
  },
  {
    id: 'miskin',
    name: 'Miskin',
    percent: 31,
    color: '#006B3F',
    description: 'Z-Mart, Z-Chicken, Rumah Sehat BAZNAS, & pemberdayaan UMKM mustahik.',
  },
  {
    id: 'fisabilillah',
    name: 'Fisabilillah',
    percent: 16,
    color: '#10B981',
    description: 'Beasiswa Cendekia BAZNAS, dakwah pelosok 3T, & pembinaan santri.',
  },
  {
    id: 'amil',
    name: 'Amil',
    percent: 11,
    color: '#C89B3C',
    description: 'Operasional tata kelola 3A, audit syariah, & digitalisasi sistem zakat (maks 12,5%).',
  },
  {
    id: 'gharimin',
    name: 'Gharimin',
    percent: 6,
    color: '#D97706',
    description: 'Pembebasan utang kebutuhan dasar & biaya pengobatan darurat.',
  },
  {
    id: 'mualaf',
    name: 'Mualaf',
    percent: 4,
    color: '#0E7490',
    description: 'Pembinaan akidah & kemandirian ekonomi saudara baru.',
  },
  {
    id: 'ibnu-sabil',
    name: 'Ibnu Sabil',
    percent: 3,
    color: '#3B82F6',
    description: 'Bantuan musafir kehabisan bekal & evakuasi kemanusiaan.',
  },
  {
    id: 'riqab',
    name: 'Riqab',
    percent: 1,
    color: '#6366F1',
    description: 'Advokasi & pembebasan pekerja rentan dari jeratan eksploitasi.',
  },
];
