// Guidance content for daily disciplines: what to recite, how, and why it
// matters — with evidence from the Quran and authentic hadith.
//
// The `arabic` fields are original religious texts and are ALWAYS displayed
// in Arabic script, whatever the UI language. `en`/`fr` are translation
// lines that accompany (never replace) the Arabic; `translit` helps
// non-Arabic speakers pronounce the text.

// Audio policy for Arabic religious text — NEVER speech synthesis:
// - `quran` set → official recitation by the user's chosen reciter.
// - `audioUrl` set → native recording from Hisn al-Muslim (hisnmuslim.com),
//   matched to this exact text via the source's own Arabic text (verified
//   by normalized text containment, never by guessed file numbers).
// - neither set → no Arabic audio button is shown for this text.
export interface QuranRef {
  surah: number;
  ayah: number;
  ayahEnd?: number;
}

export interface GuidanceItem {
  arabic: string;
  translit: string;
  en: string;
  fr: string;
  ref: string;
  repeat?: number;
  quran?: QuranRef;
  audioUrl?: string;
}

export interface GuidanceEvidence {
  arabic: string;
  en: string;
  fr: string;
  ref: string;
  quran?: QuranRef;
  audioUrl?: string;
}

export interface Guidance {
  key: string;
  why: GuidanceEvidence[];
  items: GuidanceItem[];
  // One native recording covering the whole adhkar chapter (Hisn al-Muslim).
  chapterAudioUrl?: string;
}

const HISN = "https://www.hisnmuslim.com/audio/ar";

const morningAdhkar: Guidance = {
  key: "adhkar_morning",
  chapterAudioUrl: `${HISN}/ar_7esn_AlMoslem_by_Doors_028.mp3`,
  why: [
    {
      arabic: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ",
      en: "So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
      fr: "Souvenez-vous de Moi, Je Me souviendrai de vous. Remerciez-Moi et ne soyez pas ingrats.",
      ref: "Surah Al-Baqarah 2:152",
      quran: { surah: 2, ayah: 152 },
    },
    {
      arabic:
        "مَنْ قَالَ حِينَ يُصْبِحُ وَحِينَ يُمْسِي: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، مِائَةَ مَرَّةٍ، لَمْ يَأْتِ أَحَدٌ يَوْمَ الْقِيَامَةِ بِأَفْضَلَ مِمَّا جَاءَ بِهِ",
      en: "Whoever says 'Glory and praise be to Allah' one hundred times morning and evening, none will come on the Day of Resurrection with anything better.",
      fr: "Quiconque dit « Gloire et louange à Allah » cent fois matin et soir, nul ne viendra au Jour de la Résurrection avec mieux que cela.",
      ref: "Sahih Muslim 2692",
    },
  ],
  items: [
    {
      arabic:
        "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      translit:
        "Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir",
      audioUrl: `${HISN}/77.mp3`,
      en: "We have entered the morning and the dominion belongs to Allah. Praise be to Allah; there is no god but Allah alone, without partner. His is the dominion and the praise, and He has power over all things.",
      fr: "Nous voici au matin et la royauté appartient à Allah. Louange à Allah ; il n'y a de divinité qu'Allah, Unique, sans associé. À Lui la royauté et la louange, et Il est capable de toute chose.",
      ref: "Sahih Muslim 2723",
    },
    {
      arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
      translit: "Allahumma bika asbahna wa bika amsayna wa bika nahya wa bika namutu wa ilaykan-nushur",
      audioUrl: `${HISN}/78.mp3`,
      en: "O Allah, by You we enter the morning and by You we enter the evening; by You we live and by You we die, and to You is the resurrection.",
      fr: "Ô Allah, par Toi nous voici au matin et par Toi nous voici au soir ; par Toi nous vivons et par Toi nous mourons, et vers Toi est la résurrection.",
      ref: "Sunan at-Tirmidhi 3391",
    },
    {
      arabic:
        "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
      translit:
        "Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mas-tata't, a'udhu bika min sharri ma sana't, abu'u laka bini'matika 'alayya, wa abu'u bidhanbi faghfir li fa innahu la yaghfirudh-dhunuba illa ant",
      audioUrl: `${HISN}/79.mp3`,
      en: "O Allah, You are my Lord; there is no god but You. You created me and I am Your servant, keeping Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me — none forgives sins but You. (Sayyid al-Istighfar)",
      fr: "Ô Allah, Tu es mon Seigneur ; il n'y a de divinité que Toi. Tu m'as créé et je suis Ton serviteur, fidèle autant que je le peux à Ton pacte et à Ta promesse. Je me réfugie auprès de Toi contre le mal que j'ai commis. Je reconnais Ton bienfait envers moi et je reconnais mon péché : pardonne-moi, car nul ne pardonne les péchés sauf Toi. (Sayyid al-Istighfar)",
      ref: "Sahih al-Bukhari 6306",
    },
    {
      arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
      translit: "Subhanallahi wa bihamdih",
      audioUrl: `${HISN}/91.mp3`,
      en: "Glory be to Allah and praise Him.",
      fr: "Gloire et louange à Allah.",
      ref: "Sahih Muslim 2692",
      repeat: 100,
    },
  ],
};

const eveningAdhkar: Guidance = {
  key: "adhkar_evening",
  chapterAudioUrl: `${HISN}/ar_7esn_AlMoslem_by_Doors_028.mp3`,
  why: [
    {
      arabic: "وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ الْغُرُوبِ",
      en: "And glorify the praise of your Lord before the rising of the sun and before its setting.",
      fr: "Et célèbre la louange de ton Seigneur avant le lever du soleil et avant son coucher.",
      ref: "Surah Qaf 50:39",
      quran: { surah: 50, ayah: 39 },
    },
  ],
  items: [
    {
      arabic:
        "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      translit:
        "Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir",
      // No audio: the source records this dhikr once, in the morning wording
      // ("asbahna"). Playing it here would recite different words than shown.
      en: "We have entered the evening and the dominion belongs to Allah. Praise be to Allah; there is no god but Allah alone, without partner. His is the dominion and the praise, and He has power over all things.",
      fr: "Nous voici au soir et la royauté appartient à Allah. Louange à Allah ; il n'y a de divinité qu'Allah, Unique, sans associé. À Lui la royauté et la louange, et Il est capable de toute chose.",
      ref: "Sahih Muslim 2723",
    },
    {
      arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      translit: "A'udhu bikalimatillahit-tammati min sharri ma khalaq",
      audioUrl: `${HISN}/97.mp3`,
      en: "I seek refuge in the perfect words of Allah from the evil of what He created.",
      fr: "Je me réfugie dans les paroles parfaites d'Allah contre le mal de ce qu'Il a créé.",
      ref: "Sahih Muslim 2708",
      repeat: 3,
    },
    {
      arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ، وَقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ، وَقُلْ أَعُوذُ بِرَبِّ النَّاسِ",
      translit: "Surah Al-Ikhlas, Surah Al-Falaq, Surah An-Nas",
      // No audio: this line names the three surahs rather than quoting them,
      // so no recording matches the displayed text verbatim.
      en: "Recite Surah Al-Ikhlas, Al-Falaq, and An-Nas three times each.",
      fr: "Récitez les sourates Al-Ikhlas, Al-Falaq et An-Nas trois fois chacune.",
      ref: "Sunan Abi Dawud 5082",
      repeat: 3,
    },
  ],
};

const sleepAdhkar: Guidance = {
  key: "adhkar_sleep",
  chapterAudioUrl: `${HISN}/ar_7esn_AlMoslem_by_Doors_029.mp3`,
  why: [
    {
      arabic:
        "إِذَا أَوَيْتَ إِلَى فِرَاشِكَ فَاقْرَأْ آيَةَ الْكُرْسِيِّ... لَنْ يَزَالَ عَلَيْكَ مِنَ اللَّهِ حَافِظٌ وَلَا يَقْرَبُكَ شَيْطَانٌ حَتَّى تُصْبِحَ",
      en: "When you go to your bed, recite Ayat al-Kursi: a guardian from Allah will remain over you, and no devil will approach you until morning.",
      fr: "Quand tu rejoins ton lit, récite Ayat al-Kursi : un gardien d'Allah restera auprès de toi et aucun démon ne t'approchera jusqu'au matin.",
      ref: "Sahih al-Bukhari 2311",
    },
  ],
  items: [
    {
      arabic:
        "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
      translit: "Ayat al-Kursi",
      en: "Ayat al-Kursi — the Verse of the Throne.",
      fr: "Ayat al-Kursi — le Verset du Trône.",
      ref: "Surah Al-Baqarah 2:255",
      quran: { surah: 2, ayah: 255 },
    },
    {
      arabic: "سُبْحَانَ اللَّهِ (٣٣) الْحَمْدُ لِلَّهِ (٣٣) اللَّهُ أَكْبَرُ (٣٤)",
      translit: "Subhanallah ×33, Alhamdulillah ×33, Allahu Akbar ×34",
      audioUrl: `${HISN}/106.mp3`,
      en: "Glory be to Allah (33), praise be to Allah (33), Allah is Greatest (34) — better for you than a servant, as the Prophet ﷺ taught Ali and Fatima.",
      fr: "Gloire à Allah (33), louange à Allah (33), Allah est le Plus Grand (34) — meilleur pour vous qu'un serviteur, comme le Prophète ﷺ l'enseigna à Ali et Fatima.",
      ref: "Sahih al-Bukhari 6318",
    },
    {
      arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
      translit: "Bismika Allahumma amutu wa ahya",
      audioUrl: `${HISN}/105.mp3`,
      en: "In Your name, O Allah, I die and I live.",
      fr: "En Ton nom, ô Allah, je meurs et je vis.",
      ref: "Sahih al-Bukhari 6324",
    },
    {
      arabic: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
      translit: "Allahumma qini 'adhabaka yawma tab'athu 'ibadak",
      audioUrl: `${HISN}/104.mp3`,
      en: "O Allah, protect me from Your punishment on the Day You resurrect Your servants.",
      fr: "Ô Allah, protège-moi de Ton châtiment le Jour où Tu ressusciteras Tes serviteurs.",
      ref: "Sunan Abi Dawud 5045",
      repeat: 3,
    },
  ],
};

const istighfar: Guidance = {
  key: "istighfar",
  why: [
    {
      arabic:
        "فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا • يُرْسِلِ السَّمَاءَ عَلَيْكُمْ مِدْرَارًا • وَيُمْدِدْكُمْ بِأَمْوَالٍ وَبَنِينَ وَيَجْعَلْ لَكُمْ جَنَّاتٍ وَيَجْعَلْ لَكُمْ أَنْهَارًا",
      en: "Seek forgiveness of your Lord — indeed, He is ever a Forgiver. He will send rain upon you in abundance, and give you increase in wealth and children, and provide for you gardens and rivers.",
      fr: "Implorez le pardon de votre Seigneur — Il est certes Grand Pardonneur. Il vous enverra du ciel une pluie abondante, vous accordera biens et enfants, et vous donnera jardins et rivières.",
      ref: "Surah Nuh 71:10-12",
      quran: { surah: 71, ayah: 10, ayahEnd: 12 },
    },
    {
      arabic: "وَاللَّهِ إِنِّي لَأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي الْيَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً",
      en: "By Allah, I seek Allah's forgiveness and turn to Him more than seventy times a day. — the Prophet ﷺ",
      audioUrl: `${HISN}/248.mp3`,
      fr: "Par Allah, je demande pardon à Allah et me repens à Lui plus de soixante-dix fois par jour. — le Prophète ﷺ",
      ref: "Sahih al-Bukhari 6307",
    },
  ],
  items: [
    {
      arabic: "أَسْتَغْفِرُ اللَّهَ",
      translit: "Astaghfirullah",
      en: "I seek the forgiveness of Allah.",
      fr: "Je demande pardon à Allah.",
      ref: "Sahih Muslim 2702",
      repeat: 100,
    },
    {
      arabic: "أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ",
      translit: "Astaghfirullahal-ladhi la ilaha illa huwal-hayyul-qayyumu wa atubu ilayh",
      en: "I seek the forgiveness of Allah, besides whom there is no god, the Ever-Living, the Sustainer, and I repent to Him.",
      fr: "Je demande pardon à Allah, en dehors de qui il n'y a pas de divinité, le Vivant, Celui qui subsiste par Lui-même, et je me repens à Lui.",
      ref: "Sunan Abi Dawud 1517",
    },
  ],
};

const salawat: Guidance = {
  key: "salawat",
  why: [
    {
      arabic: "إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا",
      en: "Indeed, Allah and His angels send blessings upon the Prophet. O you who believe, send blessings upon him and greet him with peace.",
      fr: "Certes, Allah et Ses anges prient sur le Prophète. Ô vous qui croyez, priez sur lui et adressez-lui vos salutations.",
      ref: "Surah Al-Ahzab 33:56",
      quran: { surah: 33, ayah: 56 },
    },
    {
      arabic: "مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا",
      en: "Whoever sends one blessing upon me, Allah sends ten upon him.",
      audioUrl: `${HISN}/219.mp3`,
      fr: "Quiconque prie une fois sur moi, Allah prie dix fois sur lui.",
      ref: "Sahih Muslim 408",
    },
  ],
  items: [
    {
      arabic:
        "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
      translit:
        "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad, kama sallayta 'ala Ibrahima wa 'ala ali Ibrahim, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala ali Muhammad, kama barakta 'ala Ibrahima wa 'ala ali Ibrahim, innaka Hamidun Majid",
      audioUrl: `${HISN}/53.mp3`,
      en: "O Allah, send Your blessings upon Muhammad and the family of Muhammad as You sent blessings upon Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy, Glorious. (As-Salat al-Ibrahimiyya)",
      fr: "Ô Allah, prie sur Muhammad et sur la famille de Muhammad comme Tu as prié sur Ibrahim et sur la famille d'Ibrahim ; Tu es Digne de louange et de gloire. Ô Allah, bénis Muhammad et la famille de Muhammad comme Tu as béni Ibrahim et la famille d'Ibrahim ; Tu es Digne de louange et de gloire. (As-Salat al-Ibrahimiyya)",
      ref: "Sahih al-Bukhari 3370",
    },
    {
      arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
      translit: "Allahumma salli wa sallim 'ala nabiyyina Muhammad",
      en: "O Allah, send blessings and peace upon our Prophet Muhammad. (short form)",
      fr: "Ô Allah, prie sur notre Prophète Muhammad et salue-le. (forme courte)",
      ref: "",
    },
  ],
};

const adhkarSalah: Guidance = {
  key: "adhkar_salah",
  chapterAudioUrl: `${HISN}/ar_7esn_AlMoslem_by_Doors_026.mp3`,
  why: [
    {
      arabic:
        "مَنْ سَبَّحَ اللَّهَ فِي دُبُرِ كُلِّ صَلَاةٍ ثَلَاثًا وَثَلَاثِينَ... غُفِرَتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ",
      en: "Whoever glorifies Allah 33 times after every prayer, praises Him 33 times, magnifies Him 33 times, and completes the hundred with the tahlil — his sins are forgiven even if they are like the foam of the sea.",
      fr: "Quiconque glorifie Allah 33 fois après chaque prière, Le loue 33 fois, proclame Sa grandeur 33 fois et complète la centaine par le tahlil — ses péchés sont pardonnés même s'ils sont comme l'écume de la mer.",
      ref: "Sahih Muslim 597",
    },
    {
      arabic: "مَنْ قَرَأَ آيَةَ الْكُرْسِيِّ دُبُرَ كُلِّ صَلَاةٍ مَكْتُوبَةٍ لَمْ يَمْنَعْهُ مِنْ دُخُولِ الْجَنَّةِ إِلَّا أَنْ يَمُوتَ",
      en: "Whoever recites Ayat al-Kursi after every prescribed prayer, nothing prevents him from entering Paradise except death.",
      fr: "Quiconque récite Ayat al-Kursi après chaque prière prescrite, rien ne le sépare du Paradis si ce n'est la mort.",
      ref: "An-Nasa'i (al-Kubra); authenticated by al-Albani, Sahih al-Jami' 6464",
    },
  ],
  items: [
    {
      arabic:
        "أَسْتَغْفِرُ اللَّهَ (٣) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
      translit:
        "Astaghfirullah (×3). Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram",
      audioUrl: `${HISN}/66.mp3`,
      en: "I seek Allah's forgiveness (×3). O Allah, You are Peace and from You is peace; blessed are You, Possessor of majesty and honor.",
      fr: "Je demande pardon à Allah (×3). Ô Allah, Tu es la Paix et de Toi vient la paix ; béni sois-Tu, Détenteur de la majesté et de la générosité.",
      ref: "Sahih Muslim 591",
    },
    {
      arabic:
        "سُبْحَانَ اللَّهِ (٣٣) الْحَمْدُ لِلَّهِ (٣٣) اللَّهُ أَكْبَرُ (٣٣) ثُمَّ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      translit:
        "Subhanallah ×33, Alhamdulillah ×33, Allahu Akbar ×33, then: la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir",
      audioUrl: `${HISN}/69.mp3`,
      en: "Glory be to Allah (33), praise be to Allah (33), Allah is Greatest (33), completing the hundred with: there is no god but Allah alone, without partner; His is the dominion and the praise, and He has power over all things.",
      fr: "Gloire à Allah (33), louange à Allah (33), Allah est le Plus Grand (33), en complétant la centaine par : il n'y a de divinité qu'Allah, Unique, sans associé ; à Lui la royauté et la louange, et Il est capable de toute chose.",
      ref: "Sahih Muslim 597",
    },
    {
      arabic:
        "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
      translit: "Ayat al-Kursi",
      en: "Ayat al-Kursi, after each prescribed prayer.",
      fr: "Ayat al-Kursi, après chaque prière prescrite.",
      ref: "Surah Al-Baqarah 2:255",
      quran: { surah: 2, ayah: 255 },
    },
  ],
};

const tahlil: Guidance = {
  key: "tahlil",
  why: [
    {
      arabic:
        "مَنْ قَالَ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ... فِي يَوْمٍ مِائَةَ مَرَّةٍ كَانَتْ لَهُ عَدْلَ عَشْرِ رِقَابٍ، وَكُتِبَتْ لَهُ مِائَةُ حَسَنَةٍ، وَمُحِيَتْ عَنْهُ مِائَةُ سَيِّئَةٍ، وَكَانَتْ لَهُ حِرْزًا مِنَ الشَّيْطَانِ يَوْمَهُ ذَلِكَ حَتَّى يُمْسِيَ",
      en: "Whoever says it one hundred times a day: it equals freeing ten slaves, one hundred good deeds are recorded for him, one hundred sins erased, and it is a protection from Shaytan for that day until evening.",
      audioUrl: `${HISN}/255.mp3`,
      fr: "Quiconque le dit cent fois par jour : cela équivaut à affranchir dix esclaves, cent bonnes actions lui sont inscrites, cent péchés effacés, et c'est une protection contre Shaytan ce jour-là jusqu'au soir.",
      ref: "Sahih al-Bukhari 3293",
    },
  ],
  items: [
    {
      arabic:
        "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      translit:
        "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, wa huwa 'ala kulli shay'in qadir",
      audioUrl: `${HISN}/92.mp3`,
      en: "There is no god but Allah alone, without partner; His is the dominion and the praise, and He has power over all things.",
      fr: "Il n'y a de divinité qu'Allah, Unique, sans associé ; à Lui la royauté et la louange, et Il est capable de toute chose.",
      ref: "Sahih al-Bukhari 3293",
      repeat: 100,
    },
  ],
};

const hawqala: Guidance = {
  key: "hawqala",
  why: [
    {
      arabic: "قَالَ رَسُولُ اللَّهِ ﷺ: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، كَنْزٌ مِنْ كُنُوزِ الْجَنَّةِ",
      en: "The Messenger of Allah ﷺ said: 'There is no might nor power except with Allah' is a treasure among the treasures of Paradise.",
      audioUrl: `${HISN}/260.mp3`,
      fr: "Le Messager d'Allah ﷺ a dit : « Il n'y a de force ni de puissance qu'en Allah » est un trésor parmi les trésors du Paradis.",
      ref: "Sahih al-Bukhari 6384",
    },
  ],
  items: [
    {
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
      translit: "La hawla wa la quwwata illa billah",
      // No audio: the source only records this phrase inside the hadith shown
      // above, never on its own.
      en: "There is no might nor power except with Allah.",
      fr: "Il n'y a de force ni de puissance qu'en Allah.",
      ref: "Sahih al-Bukhari 6384",
      repeat: 33,
    },
  ],
};

const subhanAzim: Guidance = {
  key: "subhan_azim",
  why: [
    {
      arabic:
        "كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
      en: "Two phrases light on the tongue, heavy on the scale, beloved to the Most Merciful: Glory and praise be to Allah; glory be to Allah the Magnificent.",
      audioUrl: `${HISN}/256.mp3`,
      fr: "Deux paroles légères sur la langue, lourdes dans la balance, aimées du Tout Miséricordieux : Gloire et louange à Allah ; gloire à Allah l'Immense.",
      ref: "Sahih al-Bukhari 6682",
    },
  ],
  items: [
    {
      arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
      translit: "Subhanallahi wa bihamdihi, subhanallahil-'azim",
      // No audio: recorded only within the hadith shown above, never alone.
      en: "Glory and praise be to Allah; glory be to Allah the Magnificent.",
      fr: "Gloire et louange à Allah ; gloire à Allah l'Immense.",
      ref: "Sahih al-Bukhari 6682",
      repeat: 100,
    },
  ],
};

const tadabbur: Guidance = {
  key: "tadabbur",
  why: [
    {
      arabic: "كِتَابٌ أَنْزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِيَدَّبَّرُوا آيَاتِهِ وَلِيَتَذَكَّرَ أُولُو الْأَلْبَابِ",
      en: "A blessed Book We have revealed to you, that they may reflect upon its verses and that those of understanding may take heed.",
      fr: "Un Livre béni que Nous avons fait descendre vers toi, afin qu'ils méditent sur ses versets et que les doués d'intelligence se rappellent.",
      ref: "Surah Sad 38:29",
      quran: { surah: 38, ayah: 29 },
    },
    {
      arabic: "أَفَلَا يَتَدَبَّرُونَ الْقُرْآنَ أَمْ عَلَى قُلُوبٍ أَقْفَالُهَا",
      en: "Do they not reflect upon the Quran, or are there locks upon their hearts?",
      fr: "Ne méditent-ils pas sur le Coran, ou y a-t-il des verrous sur leurs cœurs ?",
      ref: "Surah Muhammad 47:24",
      quran: { surah: 47, ayah: 24 },
    },
  ],
  items: [],
};

const surahKahf: Guidance = {
  key: "surah_18",
  why: [
    {
      arabic: "مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ",
      en: "Whoever recites Surah Al-Kahf on Friday, a light shines for him between the two Fridays.",
      fr: "Quiconque récite la sourate Al-Kahf le vendredi, une lumière brille pour lui entre les deux vendredis.",
      ref: "Al-Hakim, authenticated by al-Albani (Sahih al-Jami' 6470)",
    },
  ],
  items: [],
};

const surahMulk: Guidance = {
  key: "surah_67",
  why: [
    {
      arabic: "سُورَةٌ مِنَ الْقُرْآنِ ثَلَاثُونَ آيَةً شَفَعَتْ لِرَجُلٍ حَتَّى غُفِرَ لَهُ، وَهِيَ سُورَةُ تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ",
      en: "A surah of thirty verses interceded for a man until he was forgiven: Surah Tabarak (Al-Mulk).",
      fr: "Une sourate de trente versets a intercédé pour un homme jusqu'à ce qu'il soit pardonné : la sourate Tabarak (Al-Mulk).",
      ref: "Sunan at-Tirmidhi 2891",
    },
  ],
  items: [],
};

const surahGeneric: Guidance = {
  key: "surah_generic",
  why: [
    {
      arabic: "اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ",
      en: "Recite the Quran, for it will come on the Day of Resurrection as an intercessor for its companions.",
      fr: "Récitez le Coran, car il viendra au Jour de la Résurrection comme intercesseur pour ses compagnons.",
      ref: "Sahih Muslim 804",
    },
  ],
  items: [],
};

const rawatib: Guidance = {
  key: "rawatib",
  why: [
    {
      arabic:
        "مَا مِنْ عَبْدٍ مُسْلِمٍ يُصَلِّي لِلَّهِ كُلَّ يَوْمٍ ثِنْتَيْ عَشْرَةَ رَكْعَةً تَطَوُّعًا غَيْرَ فَرِيضَةٍ إِلَّا بَنَى اللَّهُ لَهُ بَيْتًا فِي الْجَنَّةِ",
      en: "No Muslim servant prays twelve voluntary rak'at for Allah each day, besides the obligatory, except that Allah builds for him a house in Paradise.",
      fr: "Aucun serviteur musulman ne prie chaque jour douze rak'at surérogatoires pour Allah, en plus des obligatoires, sans qu'Allah ne lui bâtisse une maison au Paradis.",
      ref: "Sahih Muslim 728; Sunan at-Tirmidhi 414",
    },
  ],
  items: [],
};

const charity: Guidance = {
  key: "charity",
  why: [
    {
      arabic:
        "مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ ۗ وَاللَّهُ يُضَاعِفُ لِمَن يَشَاءُ",
      en: "The example of those who spend their wealth in the way of Allah is like a seed which grows seven ears; in every ear a hundred grains. And Allah multiplies for whom He wills.",
      fr: "Ceux qui dépensent leurs biens dans le sentier d'Allah ressemblent à un grain d'où poussent sept épis, chaque épi portant cent grains. Et Allah multiplie pour qui Il veut.",
      ref: "Surah Al-Baqarah 2:261",
      quran: { surah: 2, ayah: 261 },
    },
    {
      arabic: "وَالصَّدَقَةُ تُطْفِئُ الْخَطِيئَةَ كَمَا يُطْفِئُ الْمَاءُ النَّارَ",
      en: "And charity extinguishes sin as water extinguishes fire.",
      fr: "Et la charité éteint le péché comme l'eau éteint le feu.",
      ref: "Sunan at-Tirmidhi 614",
    },
  ],
  items: [],
};

const ALL: Guidance[] = [
  rawatib,
  charity,
  morningAdhkar,
  eveningAdhkar,
  sleepAdhkar,
  adhkarSalah,
  istighfar,
  salawat,
  tahlil,
  hawqala,
  subhanAzim,
  tadabbur,
  surahKahf,
  surahMulk,
  surahGeneric,
];

const byKey = new Map(ALL.map((g) => [g.key, g]));

export function guidanceFor(key: string): Guidance | undefined {
  return byKey.get(key);
}
