// Rotating daily hadith / dua / verse content
export interface DailyContent {
  arabic: string;
  translation: string;
  reference: string;
  kind: "hadith" | "verse" | "dua";
}

const LIBRARY: DailyContent[] = [
  {
    arabic: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
    translation: "Actions are but by intentions, and every man shall have only that which he intended.",
    reference: "Sahih al-Bukhari 1",
    kind: "hadith",
  },
  {
    arabic: "وَوَجَدَكَ ضَالًّا فَهَدَىٰ",
    translation: "And He found you lost and guided you.",
    reference: "Surah Ad-Duha 93:7",
    kind: "verse",
  },
  {
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    translation: "For indeed, with hardship will be ease.",
    reference: "Surah Ash-Sharh 94:5",
    kind: "verse",
  },
  {
    arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
    translation: "Whoever travels a path in search of knowledge, Allah will make easy for him a path to Paradise.",
    reference: "Sahih Muslim 2699",
    kind: "hadith",
  },
  {
    arabic: "وَاذْكُر رَّبَّكَ إِذَا نَسِيتَ",
    translation: "And remember your Lord when you forget.",
    reference: "Surah Al-Kahf 18:24",
    kind: "verse",
  },
  {
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    translation: "Our Lord, give us in this world good and in the Hereafter good, and protect us from the punishment of the Fire.",
    reference: "Surah Al-Baqarah 2:201",
    kind: "dua",
  },
  {
    arabic: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ",
    translation: "A good word is charity.",
    reference: "Sahih al-Bukhari 2989",
    kind: "hadith",
  },
  {
    arabic: "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
    translation: "None of you truly believes until he loves for his brother what he loves for himself.",
    reference: "Sahih al-Bukhari 13",
    kind: "hadith",
  },
  {
    arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    translation: "And whoever relies upon Allah — then He is sufficient for him.",
    reference: "Surah At-Talaq 65:3",
    kind: "verse",
  },
  {
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ",
    translation: "Glory be to Allah and praise Him, glory be to Allah the Magnificent.",
    reference: "Sahih al-Bukhari 6682",
    kind: "dua",
  },
  {
    arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    translation: "The best of you are those who learn the Quran and teach it.",
    reference: "Sahih al-Bukhari 5027",
    kind: "hadith",
  },
  {
    arabic: "الطُّهُورُ شَطْرُ الإِيمَانِ",
    translation: "Purity is half of faith.",
    reference: "Sahih Muslim 223",
    kind: "hadith",
  },
  {
    arabic: "مَنْ لَا يَشْكُرُ النَّاسَ لَا يَشْكُرُ اللَّهَ",
    translation: "Whoever does not thank people, does not thank Allah.",
    reference: "Sunan Abi Dawud 4811",
    kind: "hadith",
  },
  {
    arabic: "وَبَشِّرِ الصَّابِرِينَ",
    translation: "And give good tidings to the patient.",
    reference: "Surah Al-Baqarah 2:155",
    kind: "verse",
  },
  {
    arabic: "أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ",
    translation: "The most beloved of deeds to Allah are those done consistently, even if small.",
    reference: "Sahih al-Bukhari 6464",
    kind: "hadith",
  },
];

export function dailyContent(date: Date): DailyContent {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86_400_000,
  );
  return LIBRARY[dayOfYear % LIBRARY.length];
}

export const TASBEEH_PRESETS = [
  { key: "subhanallah", arabic: "سُبْحَانَ اللَّهِ", label: "SubhanAllah", target: 33 },
  { key: "alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", label: "Alhamdulillah", target: 33 },
  { key: "allahuakbar", arabic: "اللَّهُ أَكْبَرُ", label: "Allahu Akbar", target: 34 },
  { key: "istighfar", arabic: "أَسْتَغْفِرُ اللَّهَ", label: "Istighfar", target: 100 },
  { key: "salawat", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", label: "Salawat", target: 100 },
  { key: "lailaha", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", label: "La ilaha illa Allah", target: 100 },
];
