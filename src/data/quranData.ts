export interface QuranAyah {
  number: number;
  arabic: string;
  transliteration: string;
  translation: string;
}

export interface QuranSurah {
  number: number;
  name: string;
  arabicName: string;
  juzArabic: string;
  meaning: string;
  revelation: 'Makkiyah' | 'Madaniyah';
  badgeNote: string;
  showBasmalah: boolean;
  ayahs: QuranAyah[];
}

export const CURATED_SURAHS: QuranSurah[] = [
  {
    number: 1,
    name: 'Al-Fatihah',
    arabicName: 'الفاتحة',
    juzArabic: 'الجزء الأول',
    meaning: 'Pembukaan',
    revelation: 'Makkiyah',
    badgeNote: '7 Ayat · Induk Al-Qur’an',
    showBasmalah: false,
    ayahs: [
      {
        number: 1,
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        transliteration: 'Bismillāhir-raḥmānir-raḥīm.',
        translation: 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.',
      },
      {
        number: 2,
        arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
        transliteration: 'Al-ḥamdu lillāhi rabbil-‘ālamīn.',
        translation: 'Segala puji bagi Allah, Tuhan seluruh alam.',
      },
      {
        number: 3,
        arabic: 'الرَّحْمَٰنِ الرَّحِيمِ',
        transliteration: 'Ar-raḥmānir-raḥīm.',
        translation: 'Yang Maha Pengasih, Maha Penyayang.',
      },
      {
        number: 4,
        arabic: 'مَالِكِ يَوْمِ الدِّينِ',
        transliteration: 'Māliki yaumid-dīn.',
        translation: 'Pemilik hari pembalasan.',
      },
      {
        number: 5,
        arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
        transliteration: 'Iyyāka na‘budu wa iyyāka nasta‘īn.',
        translation: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.',
      },
      {
        number: 6,
        arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
        transliteration: 'Ihdinaṣ-ṣirāṭal-mustaqīm.',
        translation: 'Tunjukilah kami jalan yang lurus,',
      },
      {
        number: 7,
        arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
        transliteration: 'Ṣirāṭallażīna an‘amta ‘alaihim gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn.',
        translation: '(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.',
      },
    ],
  },
  {
    number: 2,
    name: 'Al-Baqarah',
    arabicName: 'البقرة',
    juzArabic: 'الجزء الثاني والثالث',
    meaning: 'Ayat Pilihan Puasa Ramadhan & Infaq',
    revelation: 'Madaniyah',
    badgeNote: 'Ayat 183–185, 261, 267',
    showBasmalah: true,
    ayahs: [
      {
        number: 183,
        arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ',
        transliteration: 'Yā ayyuhallażīna āmanū kutiba ‘alaikumuṣ-ṣiyāmu kamā kutiba ‘alallażīna min qablikum la‘allakum tattaqūn.',
        translation: 'Wahai orang-orang yang beriman! Diwajibkan atas kamu berpuasa sebagaimana diwajibkan atas orang sebelum kamu agar kamu bertakwa.',
      },
      {
        number: 185,
        arabic: 'شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ هُدًى لِلنَّاسِ وَبَيِّنَاتٍ مِنَ الْهُدَىٰ وَالْفُرْقَانِ',
        transliteration: 'Syahru ramaḍānallażī unzila fīhil-qur’ānu hudal lin-nāsi wa bayyinātim minal-hudā wal-furqān.',
        translation: 'Bulan Ramadhan adalah (bulan) yang di dalamnya diturunkan Al-Qur’an, sebagai petunjuk bagi manusia dan penjelasan-penjelasan mengenai petunjuk itu dan pembeda (antara yang benar dan yang batil).',
      },
      {
        number: 261,
        arabic: 'مَثَلُ الَّذِينَ يُنْفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنْبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنْبُلَةٍ مِائَةُ حَبَّةٍ ۗ وَاللَّهُ يُضَاعِفُ لِمَنْ يَشَاءُ',
        transliteration: 'Maṡalullażīna yunfiqūna amwālahum fī sabīlillāhi kamaṡali ḥabbatin ambatat sab‘a sanābila fī kulli sumbulatim mi’atu ḥabbah, wallāhu yuḍā‘ifu limay yasyā’.',
        translation: 'Perumpamaan orang yang menginfakkan hartanya di jalan Allah seperti sebutir biji yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji. Allah melipatgandakan bagi siapa yang Dia kehendaki.',
      },
      {
        number: 267,
        arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا أَنْفِقُوا مِنْ طَيِّبَاتِ مَا كَسَبْتُمْ وَمِمَّا أَخْرَجْنَا لَكُمْ مِنَ الْأَرْضِ',
        transliteration: 'Yā ayyuhallażīna āmanū anfiqū min ṭayyibāti mā kasabtum wa mimmā akhrajnā lakum minal-arḍ.',
        translation: 'Wahai orang-orang yang beriman! Infakkanlah sebagian dari hasil usahamu yang baik-baik dan sebagian dari apa yang Kami keluarkan dari bumi untukmu.',
      },
    ],
  },
  {
    number: 9,
    name: 'At-Taubah',
    arabicName: 'التوبة',
    juzArabic: 'الجزء العاشر والحادي عشر',
    meaning: 'Ayat Pilihan 8 Asnaf & Perintah Zakat',
    revelation: 'Madaniyah',
    badgeNote: 'Ayat 60 & 103 · Landasan Zakat',
    showBasmalah: false,
    ayahs: [
      {
        number: 60,
        arabic: 'إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ ۖ فَرِيضَةً مِنَ اللَّهِ ۗ وَاللَّهُ عَلِيمٌ حَكِيمٌ',
        transliteration: 'Innamaṣ-ṣadaqātu lil-fuqarā’i wal-masākīni wal-‘āmilīna ‘alaihā wal-mu’allafati qulūbuhum wa fir-riqābi wal-gārimīna wa fī sabīlillāhi wabnis-sabīl, farīḍatam minallāh, wallāhu ‘alīmun ḥakīm.',
        translation: 'Sesungguhnya zakat itu hanyalah untuk orang-orang fakir, orang miskin, amil zakat, yang dilunakkan hatinya (mualaf), untuk (memerdekakan) hamba sahaya, untuk (membebaskan) orang yang berutang, untuk jalan Allah, dan untuk orang yang sedang dalam perjalanan, sebagai kewajiban dari Allah. Allah Maha Mengetahui, Maha Bijaksana.',
      },
      {
        number: 103,
        arabic: 'خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِمْ بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَهُمْ ۗ وَاللَّهُ سَمِيعٌ عَلِيمٌ',
        transliteration: 'Khuż min amwālihim ṣadaqatan tuṭahhiruhum wa tuzakkīhim bihā wa ṣalli ‘alaihim, inna ṣalātaka sakanul lahum, wallāhu samī‘un ‘alīm.',
        translation: 'Ambillah zakat dari harta mereka, guna membersihkan dan menyucikan mereka, dan berdoalah untuk mereka. Sesungguhnya doamu itu (menumbuhkan) ketenteraman jiwa bagi mereka. Allah Maha Mendengar, Maha Mengetahui.',
      },
    ],
  },
  {
    number: 93,
    name: 'Ad-Duha',
    arabicName: 'الضحى',
    juzArabic: 'الجزء الثلاثون',
    meaning: 'Waktu Duha & Kepedulian Yatim',
    revelation: 'Makkiyah',
    badgeNote: '11 Ayat · Penenang Jiwa',
    showBasmalah: true,
    ayahs: [
      { number: 1, arabic: 'وَالضُّحَىٰ', transliteration: 'Waḍ-ḍuḥā.', translation: 'Demi waktu duha (ketika matahari naik sepenggalah),' },
      { number: 2, arabic: 'وَاللَّيْلِ إِذَا سَجَىٰ', transliteration: 'Wal-laili iżā sajā.', translation: 'dan demi malam apabila telah sunyi,' },
      { number: 3, arabic: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ', transliteration: 'Mā wadda‘aka rabbuka wa mā qalā.', translation: 'Tuhanmu tidak meninggalkan engkau (Muhammad) dan tidak (pula) membencimu,' },
      { number: 4, arabic: 'وَلَلْآخِرَةُ خَيْرٌ لَكَ مِنَ الْأُولَىٰ', transliteration: 'Wa lal-ākhiratu khairul laka minal-ūlā.', translation: 'dan sungguh, yang kemudian itu lebih baik bagimu daripada yang permulaan.' },
      { number: 5, arabic: 'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ', transliteration: 'Wa lasaufa yu‘ṭīka rabbuka fatarḍā.', translation: 'Dan sungguh, kelak Tuhanmu pasti memberikan karunia-Nya kepadamu, sehingga engkau menjadi puas.' },
      { number: 6, arabic: 'أَلَمْ يَجِدْكَ يَتِيمًا فَآوَىٰ', transliteration: 'Alam yajidka yatīman fa’āwā.', translation: 'Bukankah Dia mendapatimu sebagai seorang yatim, lalu Dia melindungi(mu),' },
      { number: 7, arabic: 'وَوَجَدَكَ ضَالًّا فَهَدَىٰ', transliteration: 'Wa wajadaka ḍāllan fahadā.', translation: 'dan Dia mendapatimu sebagai seorang yang bingung, lalu Dia memberikan petunjuk,' },
      { number: 8, arabic: 'وَوَجَدَكَ عَائِلًا فَأَغْنَىٰ', transliteration: 'Wa wajadaka ‘ā’ilan fa’agnā.', translation: 'dan Dia mendapatimu sebagai seorang yang kekurangan, lalu Dia memberikan kecukupan.' },
      { number: 9, arabic: 'فَأَمَّا الْيَتِيمَ فَلَا تَقْهَرْ', transliteration: 'Fa’ammal-yatīma falā taqhar.', translation: 'Maka terhadap anak yatim janganlah engkau berlaku sewenang-wenang.' },
      { number: 10, arabic: 'وَأَمَّا السَّائِلَ فَلَا تَنْهَرْ', transliteration: 'Wa ammas-sā’ila falā tanhar.', translation: 'Dan terhadap orang yang meminta-minta janganlah engkau menghardik(nya).' },
      { number: 11, arabic: 'وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ', transliteration: 'Wa ammā bini‘mati rabbika faḥaddiṡ.', translation: 'Dan terhadap nikmat Tuhanmu hendaklah engkau nyatakan (dengan bersyukur).' },
    ],
  },
  {
    number: 97,
    name: 'Al-Qadr',
    arabicName: 'القدر',
    juzArabic: 'الجزء الثلاثون',
    meaning: 'Kemuliaan Lailatul Qadar',
    revelation: 'Makkiyah',
    badgeNote: '5 Ayat · Malam 1000 Bulan',
    showBasmalah: true,
    ayahs: [
      { number: 1, arabic: 'إِنَّا أَنْزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ', transliteration: 'Innā anzalnāhu fī lailatil-qadr.', translation: 'Sesungguhnya Kami telah menurunkannya (Al-Qur’an) pada malam qadar.' },
      { number: 2, arabic: 'وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ', transliteration: 'Wa mā adrāka mā lailatul-qadr.', translation: 'Dan tahukah kamu apakah malam kemuliaan itu?' },
      { number: 3, arabic: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِنْ أَلْفِ شَهْرٍ', transliteration: 'Lailatul-qadri khairum min alfi syahr.', translation: 'Malam kemuliaan itu lebih baik daripada seribu bulan.' },
      { number: 4, arabic: 'تَنَزَّلُ الْمَلَائِكَةُ وَالرُّوحُ فِيهَا بِإِذْنِ رَبِّهِمْ مِنْ كُلِّ أَمْرٍ', transliteration: 'Tanazzalul-malā’ikatu war-rūḥu fīhā bi’iżni rabbihim min kulli amr.', translation: 'Pada malam itu turun para malaikat dan Ruh (Jibril) dengan izin Tuhannya untuk mengatur semua urusan.' },
      { number: 5, arabic: 'سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ', transliteration: 'Salāmun hiya ḥattā maṭla‘il-fajr.', translation: 'Sejahteralah (malam itu) sampai terbit fajar.' },
    ],
  },
  {
    number: 107,
    name: "Al-Ma'un",
    arabicName: 'الماعون',
    juzArabic: 'الجزء الثلاثون',
    meaning: 'Kepedulian Yatim & Fakir Miskin',
    revelation: 'Makkiyah',
    badgeNote: '7 Ayat · Etos Filantropi',
    showBasmalah: true,
    ayahs: [
      { number: 1, arabic: 'أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ', transliteration: 'Ara’aitallażī yukażżibu bid-dīn.', translation: 'Tahukah kamu (orang) yang mendustakan agama?' },
      { number: 2, arabic: 'فَذَٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ', transliteration: 'Fażālikallażī yadu‘‘ul-yatīm.', translation: 'Maka itulah orang yang menghardik anak yatim,' },
      { number: 3, arabic: 'وَلَا يَحُضُّ عَلَىٰ طَعَامِ الْمِسْكِينِ', transliteration: 'Wa lā yaḥuḍḍu ‘alā ṭa‘āmil-miskīn.', translation: 'dan tidak mendorong memberi makan orang miskin.' },
      { number: 4, arabic: 'فَوَيْلٌ لِلْمُصَلِّينَ', transliteration: 'Fawailul lil-muṣallīn.', translation: 'Maka celakalah orang yang shalat,' },
      { number: 5, arabic: 'الَّذِينَ هُمْ عَنْ صَلَاتِهِمْ سَاهُونَ', transliteration: 'Allażīna hum ‘an ṣalātihim sāhūn.', translation: '(yaitu) orang-orang yang lalai terhadap shalatnya,' },
      { number: 6, arabic: 'الَّذِينَ هُمْ يُرَاءُونَ', transliteration: 'Allażīna hum yurā’ūn.', translation: 'yang berbuat ria,' },
      { number: 7, arabic: 'وَيَمْنَعُونَ الْمَاعُونَ', transliteration: 'Wa yamna‘ūnal-mā‘ūn.', translation: 'dan enggan (memberikan) bantuan.' },
    ],
  },
  {
    number: 112,
    name: 'Al-Ikhlas',
    arabicName: 'الإخلاص',
    juzArabic: 'الجزء الثلاثون',
    meaning: 'Memurnikan Keesaan Allah',
    revelation: 'Makkiyah',
    badgeNote: '4 Ayat · Tauhid',
    showBasmalah: true,
    ayahs: [
      { number: 1, arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ', transliteration: 'Qul huwallāhu aḥad.', translation: 'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa.' },
      { number: 2, arabic: 'اللَّهُ الصَّمَدُ', transliteration: 'Allāhuṣ-ṣamad.', translation: 'Allah tempat meminta segala sesuatu.' },
      { number: 3, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', transliteration: 'Lam yalid wa lam yūlad.', translation: '(Allah) tidak beranak dan tidak pula diperanakkan.' },
      { number: 4, arabic: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', transliteration: 'Wa lam yakul lahū kufuwan aḥad.', translation: 'Dan tidak ada sesuatu yang setara dengan Dia."' },
    ],
  },
];

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicNumber(num: number): string {
  return String(num)
    .split('')
    .map((ch) => ARABIC_DIGITS[Number(ch)] ?? ch)
    .join('');
}
