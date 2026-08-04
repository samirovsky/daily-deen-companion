// Rotating daily hadith / dua / verse content.
// The `arabic` field is the original religious text and is ALWAYS displayed
// in Arabic, whatever the UI language. Only the translation line switches
// (English / French).
export interface DailyContent {
  arabic: string;
  translation: string;
  translation_fr: string;
  reference: string;
  // Arabic narrator chain for hadith ("عن فلانٍ رضي الله عنه قال: قال رسول
  // الله ﷺ"), shown above the text; the Arabic source line is derived from
  // `reference` mechanically (see refs-ar.ts).
  narratorAr?: string;
  kind: "hadith" | "verse" | "dua";
  // Set for Quranic content — enables official recitation playback.
  quran?: { surah: number; ayah: number };
}

const LIBRARY: DailyContent[] = [
  {
    arabic: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
    translation: "Actions are but by intentions, and every man shall have only that which he intended.",
    translation_fr: "Les actes ne valent que par les intentions, et chacun n'a que ce qu'il a eu l'intention de faire.",
    reference: "Sahih al-Bukhari 1",
    narratorAr: "عَنْ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:",
    kind: "hadith",
  },
  {
    arabic: "وَوَجَدَكَ ضَالًّا فَهَدَىٰ",
    translation: "And He found you lost and guided you.",
    translation_fr: "Et Il t'a trouvé égaré, alors Il t'a guidé.",
    reference: "Surah Ad-Duha 93:7",
    quran: { surah: 93, ayah: 7 },
    kind: "verse",
  },
  {
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    translation: "For indeed, with hardship will be ease.",
    translation_fr: "Certes, avec la difficulté vient la facilité.",
    reference: "Surah Ash-Sharh 94:5",
    quran: { surah: 94, ayah: 5 },
    kind: "verse",
  },
  {
    arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
    translation: "Whoever travels a path in search of knowledge, Allah will make easy for him a path to Paradise.",
    translation_fr: "Quiconque emprunte un chemin à la recherche du savoir, Allah lui facilite un chemin vers le Paradis.",
    reference: "Sahih Muslim 2699",
    narratorAr: "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:",
    kind: "hadith",
  },
  {
    arabic: "وَاذْكُر رَّبَّكَ إِذَا نَسِيتَ",
    translation: "And remember your Lord when you forget.",
    translation_fr: "Et invoque ton Seigneur quand tu oublies.",
    reference: "Surah Al-Kahf 18:24",
    quran: { surah: 18, ayah: 24 },
    kind: "verse",
  },
  {
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    translation: "Our Lord, give us in this world good and in the Hereafter good, and protect us from the punishment of the Fire.",
    translation_fr: "Seigneur, accorde-nous le bien ici-bas et le bien dans l'au-delà, et protège-nous du châtiment du Feu.",
    reference: "Surah Al-Baqarah 2:201",
    quran: { surah: 2, ayah: 201 },
    kind: "dua",
  },
  {
    arabic: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ",
    translation: "A good word is charity.",
    translation_fr: "Une bonne parole est une aumône.",
    reference: "Sahih al-Bukhari 2989",
    narratorAr: "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:",
    kind: "hadith",
  },
  {
    arabic: "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
    translation: "None of you truly believes until he loves for his brother what he loves for himself.",
    translation_fr: "Aucun de vous ne croit vraiment tant qu'il n'aime pas pour son frère ce qu'il aime pour lui-même.",
    reference: "Sahih al-Bukhari 13",
    narratorAr: "عَنْ أَنَسِ بْنِ مَالِكٍ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:",
    kind: "hadith",
  },
  {
    arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    translation: "And whoever relies upon Allah — then He is sufficient for him.",
    translation_fr: "Et quiconque place sa confiance en Allah, Il lui suffit.",
    reference: "Surah At-Talaq 65:3",
    quran: { surah: 65, ayah: 3 },
    kind: "verse",
  },
  {
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ",
    translation: "Glory be to Allah and praise Him, glory be to Allah the Magnificent.",
    translation_fr: "Gloire à Allah et louange à Lui, gloire à Allah l'Immense.",
    reference: "Sahih al-Bukhari 6682",
    narratorAr: "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:",
    kind: "dua",
  },
  {
    arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    translation: "The best of you are those who learn the Quran and teach it.",
    translation_fr: "Le meilleur d'entre vous est celui qui apprend le Coran et l'enseigne.",
    reference: "Sahih al-Bukhari 5027",
    narratorAr: "عَنْ عُثْمَانَ بْنِ عَفَّانَ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:",
    kind: "hadith",
  },
  {
    arabic: "الطُّهُورُ شَطْرُ الإِيمَانِ",
    translation: "Purity is half of faith.",
    translation_fr: "La pureté est la moitié de la foi.",
    reference: "Sahih Muslim 223",
    narratorAr: "عَنْ أَبِي مَالِكٍ الْأَشْعَرِيِّ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:",
    kind: "hadith",
  },
  {
    arabic: "مَنْ لَا يَشْكُرُ النَّاسَ لَا يَشْكُرُ اللَّهَ",
    translation: "Whoever does not thank people, does not thank Allah.",
    translation_fr: "Celui qui ne remercie pas les gens ne remercie pas Allah.",
    reference: "Sunan Abi Dawud 4811",
    narratorAr: "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:",
    kind: "hadith",
  },
  {
    arabic: "وَبَشِّرِ الصَّابِرِينَ",
    translation: "And give good tidings to the patient.",
    translation_fr: "Et annonce la bonne nouvelle aux patients.",
    reference: "Surah Al-Baqarah 2:155",
    quran: { surah: 2, ayah: 155 },
    kind: "verse",
  },
  {
    arabic: "أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ",
    translation: "The most beloved of deeds to Allah are those done consistently, even if small.",
    translation_fr: "Les œuvres les plus aimées d'Allah sont les plus constantes, même si elles sont minimes.",
    reference: "Sahih al-Bukhari 6464",
    narratorAr: "عَنْ عَائِشَةَ رَضِيَ اللَّهُ عَنْهَا أَنَّ النَّبِيَّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:",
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
  {
    key: "tahlil",
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    label: "Tahlil",
    target: 100,
  },
  { key: "hawqala", arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", label: "Hawqala", target: 33 },
  {
    key: "subhan_azim",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ",
    label: "SubhanAllah wa bihamdihi",
    target: 100,
  },
];
