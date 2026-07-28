// Lightweight i18n: EN / FR / AR UI translations.
// Religious texts (Quran, hadith, duas, adhkar, tasbeeh phrases) are NEVER
// translated — they always render in their original Arabic. Only UI chrome
// and the translation line accompanying religious content switch language.
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadProfile, saveProfile } from "./storage";

export type Lang = "en" | "fr" | "ar";

export const LANGS: { key: Lang; label: string }[] = [
  { key: "en", label: "English" },
  { key: "fr", label: "Français" },
  { key: "ar", label: "العربية" },
];

const en: Record<string, string> = {
  "nav.today": "Today",
  "nav.tasbeeh": "Tasbeeh",
  "nav.stats": "Stats",
  "nav.settings": "Settings",

  "location.title": "Set your location",
  "location.subtitle": "To show accurate prayer times",
  "location.set": "Set →",

  "ramadan.countdown": "Ramadan Countdown",
  "ramadan.until": "{n} days until Ramadan",
  "ramadan.until_one": "1 day until Ramadan",

  "prayer.upcoming": "Upcoming Prayer",
  "prayer.in": "{name} in {time}",
  "prayer.consistency": "Prayer Consistency",
  "prayer.complete": "{pct}% Complete",
  "prayer.hint": "Tap: Farz  •  Long-press/Right-click: Sunnah",
  "prayer.sunnahShort": "Sunnah",
  "prayer.rawatibHint": "Sunnah rawatib prayed",
  "prayer.rawatibScheme":
    "The confirmed rawatib: 2 before Fajr · 4 before and 2 after Dhuhr · 2 after Maghrib · 2 after Isha — twelve rak'at a day.",
  "reflect.placeholder":
    "How was your day? What are you grateful for, and what will you improve tomorrow?",

  "prayers.fajr": "Fajr",
  "prayers.dhuhr": "Dhuhr",
  "prayers.asr": "Asr",
  "prayers.maghrib": "Maghrib",
  "prayers.isha": "Isha",
  "prayers.duha": "Duha",
  "prayers.witr": "Witr",
  "prayers.tahajjud": "Tahajjud",
  "prayers.taraweeh": "Taraweeh",

  "time.min": "{n} min",
  "time.hm": "{h}h {m}m",

  "quran.title": "Quran Journey",
  "quran.goal": "Goal: Khatm in {n} days",
  "quran.progress": "Progress this khatm",
  "quran.pagesOf": "{a} / {b} pages",
  "quran.khatms": "Khatms",
  "quran.khatm_one": "Khatm",
  "quran.pagesToday": "pages today",
  "quran.toTarget": "{n} to daily target",
  "quran.targetMet": "Target met ✓",
  "quran.thisMonth": "This month",
  "quran.lifetime": "Lifetime",
  "quran.pagesUnit": "{n} pages",
  "quran.of": "{a} / {b} {u}",
  "quran.todayCount": "{u} today",
  "quran.count": "{n} {u}",

  "unit.juz": "juz",
  "unit.ayat": "ayat",
  "unit.surah": "surahs",

  "guide.pause": "Pause",
  "guide.stopHint": "Hold to stop",
  "reader.open": "Reading view",
  "reader.ayahOf": "Ayah {a} / {b}",
  "reader.settings": "Quran reader",
  "reader.theme": "Theme",
  "theme.parchment": "Parchment",
  "theme.night": "Night",
  "theme.sepia": "Sepia",
  "reader.fontSize": "Text size",
  "reader.stripLines": "Mini reader lines",
  "reader.scrollStep": "Scroll step",
"guide.show": "Guide",
  "guide.why": "Why it matters",
  "guide.how": "How to perform it",
  "guide.listen": "Listen",
  "guide.listenAr": "Listen in Arabic",

  "tasks.title": "Daily Disciplines",
  "task.adhkar_morning": "Morning Adhkar",
  "task.adhkar_evening": "Evening Adhkar",
  "task.adhkar_sleep": "Sleep Adhkar",
  "task.istighfar": "Istighfar 100×",
  "task.salawat": "Salawat on the Prophet ﷺ",
  "task.charity": "Charity / Good Deed",
  "task.reflection": "Reflect on today",
  "task.surah_kahf": "Read Surah Al-Kahf",
  "task.friday_salawat": "Extra Salawat (Friday)",
  "task.sunnah_fast_mon": "Sunnah Fast (Monday)",
  "task.sunnah_fast_thu": "Sunnah Fast (Thursday)",
  "task.white_fast": "White Day Fast ({day} {month})",
  "task.taraweeh": "Taraweeh Prayer",
  "task.iftar_dua": "Iftar Dua",
  "task.dhul_hijjah_dhikr": "Extra Dhikr (Dhul Hijjah)",
  "task.read_surah": "Read Surah {name}",
  "task.adhkar_salah": "Adhkar after Salah",
  "task.tahlil": "Tahlil 100×",
  "task.hawqala": "Hawqala 33×",
  "task.subhan_azim": "SubhanAllah wa bihamdihi 100×",
  "task.nafilah": "Nafilah prayer",
  "task.tadabbur": "Tadabbur journal",
  "nafilah.rakat": "{n} rak'at",
  "tadabbur.notes": "Notes",
  "tadabbur.placeholder":
    "What did you study in the Quran today? What did you understand, and what will you apply in your life?",
  "guide.play": "Play recitation",
  "guide.playChapter": "Listen to the full adhkar (native recitation)",
  "settings.tasks": "Daily tasks",
  "settings.tasksDesc": "Choose which disciplines appear on your Today screen.",
  "settings.reciter": "Reciter",

  "hadith.hadith": "Hadith of the Day",
  "hadith.verse": "Ayah of the Day",
  "hadith.dua": "Dua of the Day",

  "streak.title": "Spiritual Momentum",
  "streak.count": "{n} day streak",

  "special.ramadan": "Ramadan Mubarak",
  "special.arafah": "Day of Arafah",
  "special.eid_adha": "Eid al-Adha",
  "special.eid_fitr": "Eid al-Fitr",
  "special.ashura": "Day of Ashura",
  "special.new_year": "Islamic New Year",
  "special.white_day": "White Day (Ayyam al-Bid)",

  ah: "AH",

  "settings.header": "Settings",
  "settings.title": "Tune your practice",
  "settings.language": "Language",
  "settings.location": "Location",
  "settings.latitude": "Latitude",
  "settings.longitude": "Longitude",
  "settings.useMyLocation": "Use my location",
  "settings.locationError": "Could not access location. Please enter manually.",
  "settings.calculation": "Calculation",
  "settings.method": "Method",
  "settings.madhab": "Madhab (Asr time)",
  "madhab.shafi": "Shafi",
  "madhab.hanafi": "Hanafi",
  "settings.quranGoal": "Quran Goal",
  "settings.completeIn": "Complete Quran in",
  "settings.days": "days",
  "settings.quranUnit": "Tracking unit",
  "settings.surahGoals": "Surah reading goals",
  "settings.addGoal": "Add goal",
  "settings.everyDay": "Every day",
  "settings.weekly": "Weekly",
  "settings.everyWeekOn": "Weekly on {day}",
  "settings.removeGoal": "Remove goal",
  "settings.preset": "Practice profile",
  "preset.desc":
    "Choose a preset and the app configures your daily goals for you. Everything stays customizable afterwards.",
  "preset.basic": "Basic",
  "preset.basicDesc": "Five prayers plus morning and evening adhkar",
  "preset.quran": "Quran-focused",
  "preset.quranDesc": "Khatm in 30 days, Al-Kahf Friday, Al-Mulk daily, Al-Baqarah weekly, tadabbur journal",
  "preset.dhikr": "Dhikr-focused",
  "preset.dhikrDesc": "All adhkar incl. after-salah, istighfar, salawat, tahlil and hawqala — plus your Quran goal",
  "preset.salat": "Salat-focused",
  "preset.salatDesc": "Fard and sunnah prayers, after-salah adhkar, and nafilah rak'at tracking",
  "preset.all": "All-focused",
  "preset.allDesc": "Everything combined: Quran, dhikr and prayer goals",
  "preset.current": "Current",
  "preset.apply": "Apply",
  "preset.cancel": "Cancel",
  "preset.confirmTitle": "Apply “{name}”?",
  "preset.confirmBody":
    "This replaces your task selection, surah goals and Quran goal. Location, language and notifications are not affected. You can customize everything afterwards.",
  "settings.notifications": "Notifications",
  "settings.notifDesc":
    "Get in-browser reminders for the five daily prayers and your morning, evening, and sleep adhkar. Keep this tab open for reminders to fire.",
  "settings.enabled": "Enabled",
  "settings.enableNotifs": "Enable notifications",
  "settings.notifOk":
    "Notifications enabled — prayer reminders and daily adhkar are scheduled.",
  "settings.notifDenied": "Notifications denied. Enable them in your browser settings.",
  "settings.account": "Account",
  "settings.signedInAs": "Signed in as",
  "settings.syncDesc": "Your daily logs sync across devices automatically.",
  "settings.signOut": "Sign out",
  "settings.signInDesc": "Sign in to sync your journey across devices.",
  "settings.signInRegister": "Sign in / Register",

  "tasbeeh.header": "Digital Tasbeeh",
  "tasbeeh.title": "Count with intention",
  "tasbeeh.of": "of {n}",
  "tasbeeh.tap": "Tap anywhere to count",
  "tasbeeh.reset": "Reset",

  "analytics.header": "Analytics",
  "analytics.title": "Your journey, in view",
  "analytics.currentStreak": "Current streak",
  "analytics.longestStreak": "Longest streak",
  "analytics.pages30": "Pages (30d)",
  "analytics.productiveDays": "Productive days",
  "analytics.daysSuffix": "days",
  "analytics.last12": "Last 12 weeks",
  "analytics.less": "less",
  "analytics.more": "more",
  "analytics.prayer30": "Prayer consistency (30d)",

  "auth.welcomeBack": "Welcome back",
  "auth.begin": "Begin your journey",
  "auth.signinDesc": "Sign in to sync your practice across devices.",
  "auth.signupDesc": "Create an account to keep your progress safe.",
  "auth.google": "Continue with Google",
  "auth.or": "or",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.signIn": "Sign in",
  "auth.createAccount": "Create account",
  "auth.switchToSignup": "New here? Create an account",
  "auth.switchToSignin": "Already have an account? Sign in",
  "auth.continueWithout": "← Continue without an account",
  "auth.genericError": "Something went wrong",
  "auth.googleError": "Google sign-in failed",

  "notif.prayerTitle": "{name} time",
  "notif.prayerBody": "It is {time} — time for {name}.",
  "notif.morningTitle": "Morning Adhkar",
  "notif.morningBody": "Begin your day with morning remembrance.",
  "notif.eveningTitle": "Evening Adhkar",
  "notif.eveningBody": "Time for evening remembrance.",
  "notif.sleepTitle": "Sleep Adhkar",
  "notif.sleepBody": "Recite the adhkar before sleep.",
};

const fr: Record<string, string> = {
  "nav.today": "Aujourd'hui",
  "nav.tasbeeh": "Tasbih",
  "nav.stats": "Stats",
  "nav.settings": "Réglages",

  "location.title": "Définissez votre position",
  "location.subtitle": "Pour des horaires de prière précis",
  "location.set": "Définir →",

  "ramadan.countdown": "Compte à rebours du Ramadan",
  "ramadan.until": "{n} jours avant le Ramadan",
  "ramadan.until_one": "1 jour avant le Ramadan",

  "prayer.upcoming": "Prochaine prière",
  "prayer.in": "{name} dans {time}",
  "prayer.consistency": "Assiduité aux prières",
  "prayer.complete": "{pct}% accompli",
  "prayer.hint": "Appui : Fard  •  Appui long/clic droit : Sunna",
  "prayer.sunnahShort": "Sunna",
  "prayer.rawatibHint": "Sunna rawatib accomplie",
  "prayer.rawatibScheme":
    "Les rawatib confirmées : 2 avant le Fajr · 4 avant et 2 après le Dhuhr · 2 après le Maghrib · 2 après l'Isha — douze rak'at par jour.",
  "reflect.placeholder":
    "Comment s'est passée votre journée ? De quoi êtes-vous reconnaissant, et que voulez-vous améliorer demain ?",

  "prayers.fajr": "Fajr",
  "prayers.dhuhr": "Dhuhr",
  "prayers.asr": "Asr",
  "prayers.maghrib": "Maghrib",
  "prayers.isha": "Isha",
  "prayers.duha": "Duha",
  "prayers.witr": "Witr",
  "prayers.tahajjud": "Tahajjud",
  "prayers.taraweeh": "Tarawih",

  "time.min": "{n} min",
  "time.hm": "{h} h {m} min",

  "quran.title": "Lecture du Coran",
  "quran.goal": "Objectif : khatm en {n} jours",
  "quran.progress": "Progression de ce khatm",
  "quran.pagesOf": "{a} / {b} pages",
  "quran.khatms": "Khatms",
  "quran.khatm_one": "Khatm",
  "quran.pagesToday": "pages aujourd'hui",
  "quran.toTarget": "{n} avant l'objectif du jour",
  "quran.targetMet": "Objectif atteint ✓",
  "quran.thisMonth": "Ce mois-ci",
  "quran.lifetime": "Au total",
  "quran.pagesUnit": "{n} pages",
  "quran.of": "{a} / {b} {u}",
  "quran.todayCount": "{u} aujourd'hui",
  "quran.count": "{n} {u}",

  "unit.juz": "juz",
  "unit.ayat": "versets",
  "unit.surah": "sourates",

    "guide.pause": "Pause",
  "guide.stopHint": "Maintenir pour arrêter",
  "reader.open": "Mode lecture",
  "reader.ayahOf": "Verset {a} / {b}",
  "reader.settings": "Lecteur du Coran",
  "reader.theme": "Thème",
  "theme.parchment": "Parchemin",
  "theme.night": "Nuit",
  "theme.sepia": "Sépia",
  "reader.fontSize": "Taille du texte",
  "reader.stripLines": "Lignes du mini-lecteur",
  "reader.scrollStep": "Pas de défilement",
  "guide.show": "Guide",
  "guide.why": "Pourquoi c'est important",
  "guide.how": "Comment l'accomplir",
  "guide.listen": "Écouter",
  "guide.listenAr": "Écouter en arabe",

  "tasks.title": "Disciplines quotidiennes",
  "task.adhkar_morning": "Adhkar du matin",
  "task.adhkar_evening": "Adhkar du soir",
  "task.adhkar_sleep": "Adhkar du coucher",
  "task.istighfar": "Istighfar 100×",
  "task.salawat": "Salawat sur le Prophète ﷺ",
  "task.charity": "Charité / bonne action",
  "task.reflection": "Réflexion du jour",
  "task.surah_kahf": "Lire la sourate Al-Kahf",
  "task.friday_salawat": "Salawat supplémentaires (vendredi)",
  "task.sunnah_fast_mon": "Jeûne surérogatoire (lundi)",
  "task.sunnah_fast_thu": "Jeûne surérogatoire (jeudi)",
  "task.white_fast": "Jeûne des jours blancs ({day} {month})",
  "task.taraweeh": "Prière de Tarawih",
  "task.iftar_dua": "Dua de l'iftar",
  "task.dhul_hijjah_dhikr": "Dhikr supplémentaire (Dhul Hijjah)",
  "task.read_surah": "Lire la sourate {name}",
  "task.adhkar_salah": "Adhkar après la salat",
  "task.tahlil": "Tahlil 100×",
  "task.hawqala": "Hawqala 33×",
  "task.subhan_azim": "SubhanAllah wa bihamdihi 100×",
  "task.nafilah": "Prière surérogatoire (nafila)",
  "task.tadabbur": "Journal de tadabbur",
  "nafilah.rakat": "{n} rak'at",
  "tadabbur.notes": "Notes",
  "tadabbur.placeholder":
    "Qu'avez-vous étudié dans le Coran aujourd'hui ? Qu'avez-vous compris, et qu'allez-vous appliquer dans votre vie ?",
  "guide.play": "Écouter la récitation",
  "guide.playChapter": "Écouter tous les adhkar (récitation native)",
  "settings.tasks": "Tâches quotidiennes",
  "settings.tasksDesc": "Choisissez les disciplines affichées sur votre écran Aujourd'hui.",
  "settings.reciter": "Récitateur",

  "hadith.hadith": "Hadith du jour",
  "hadith.verse": "Verset du jour",
  "hadith.dua": "Dua du jour",

  "streak.title": "Élan spirituel",
  "streak.count": "{n} jours d'affilée",

  "special.ramadan": "Ramadan Moubarak",
  "special.arafah": "Jour de Arafat",
  "special.eid_adha": "Aïd al-Adha",
  "special.eid_fitr": "Aïd al-Fitr",
  "special.ashura": "Jour de Achoura",
  "special.new_year": "Nouvel an hégirien",
  "special.white_day": "Jours blancs (Ayyam al-Bid)",

  ah: "AH",

  "settings.header": "Réglages",
  "settings.title": "Ajustez votre pratique",
  "settings.language": "Langue",
  "settings.location": "Position",
  "settings.latitude": "Latitude",
  "settings.longitude": "Longitude",
  "settings.useMyLocation": "Utiliser ma position",
  "settings.locationError": "Impossible d'accéder à la position. Saisissez-la manuellement.",
  "settings.calculation": "Calcul",
  "settings.method": "Méthode",
  "settings.madhab": "Madhhab (heure du Asr)",
  "madhab.shafi": "Chaféite",
  "madhab.hanafi": "Hanafite",
  "settings.quranGoal": "Objectif Coran",
  "settings.completeIn": "Terminer le Coran en",
  "settings.days": "jours",
  "settings.quranUnit": "Unité de suivi",
  "settings.surahGoals": "Objectifs de lecture de sourates",
  "settings.addGoal": "Ajouter un objectif",
  "settings.everyDay": "Chaque jour",
  "settings.weekly": "Chaque semaine",
  "settings.everyWeekOn": "Chaque semaine le {day}",
  "settings.removeGoal": "Supprimer l'objectif",
  "settings.preset": "Profil de pratique",
  "preset.desc":
    "Choisissez un profil et l'application configure vos objectifs quotidiens. Tout reste personnalisable ensuite.",
  "preset.basic": "Essentiel",
  "preset.basicDesc": "Les cinq prières plus les adhkar du matin et du soir",
  "preset.quran": "Axé Coran",
  "preset.quranDesc": "Khatm en 30 jours, Al-Kahf le vendredi, Al-Mulk chaque jour, Al-Baqarah chaque semaine, journal de tadabbur",
  "preset.dhikr": "Axé dhikr",
  "preset.dhikrDesc": "Tous les adhkar dont ceux d'après la salat, istighfar, salawat, tahlil et hawqala — plus votre objectif Coran",
  "preset.salat": "Axé salat",
  "preset.salatDesc": "Prières obligatoires et surérogatoires, adhkar après la salat et suivi des rak'at de nafila",
  "preset.all": "Complet",
  "preset.allDesc": "Tout combiné : objectifs de Coran, de dhikr et de prière",
  "preset.current": "Actuel",
  "preset.apply": "Appliquer",
  "preset.cancel": "Annuler",
  "preset.confirmTitle": "Appliquer « {name} » ?",
  "preset.confirmBody":
    "Ceci remplace votre sélection de tâches, vos objectifs de sourates et votre objectif Coran. La position, la langue et les notifications ne sont pas modifiées. Tout reste personnalisable ensuite.",
  "settings.notifications": "Notifications",
  "settings.notifDesc":
    "Recevez des rappels dans le navigateur pour les cinq prières quotidiennes et vos adhkar du matin, du soir et du coucher. Gardez cet onglet ouvert pour recevoir les rappels.",
  "settings.enabled": "Activées",
  "settings.enableNotifs": "Activer les notifications",
  "settings.notifOk":
    "Notifications activées — rappels de prière et adhkar quotidiens programmés.",
  "settings.notifDenied":
    "Notifications refusées. Activez-les dans les réglages de votre navigateur.",
  "settings.account": "Compte",
  "settings.signedInAs": "Connecté en tant que",
  "settings.syncDesc": "Vos journaux se synchronisent automatiquement entre vos appareils.",
  "settings.signOut": "Se déconnecter",
  "settings.signInDesc": "Connectez-vous pour synchroniser votre parcours.",
  "settings.signInRegister": "Connexion / Inscription",

  "tasbeeh.header": "Tasbih numérique",
  "tasbeeh.title": "Comptez avec intention",
  "tasbeeh.of": "sur {n}",
  "tasbeeh.tap": "Touchez n'importe où pour compter",
  "tasbeeh.reset": "Réinitialiser",

  "analytics.header": "Statistiques",
  "analytics.title": "Votre parcours en un coup d'œil",
  "analytics.currentStreak": "Série actuelle",
  "analytics.longestStreak": "Plus longue série",
  "analytics.pages30": "Pages (30 j)",
  "analytics.productiveDays": "Jours productifs",
  "analytics.daysSuffix": "jours",
  "analytics.last12": "12 dernières semaines",
  "analytics.less": "moins",
  "analytics.more": "plus",
  "analytics.prayer30": "Assiduité aux prières (30 j)",

  "auth.welcomeBack": "Bon retour",
  "auth.begin": "Commencez votre parcours",
  "auth.signinDesc": "Connectez-vous pour synchroniser votre pratique.",
  "auth.signupDesc": "Créez un compte pour garder votre progression.",
  "auth.google": "Continuer avec Google",
  "auth.or": "ou",
  "auth.email": "E-mail",
  "auth.password": "Mot de passe",
  "auth.signIn": "Se connecter",
  "auth.createAccount": "Créer un compte",
  "auth.switchToSignup": "Nouveau ici ? Créez un compte",
  "auth.switchToSignin": "Déjà un compte ? Connectez-vous",
  "auth.continueWithout": "← Continuer sans compte",
  "auth.genericError": "Une erreur est survenue",
  "auth.googleError": "Échec de la connexion Google",

  "notif.prayerTitle": "C'est l'heure de {name}",
  "notif.prayerBody": "Il est {time} — c'est l'heure de {name}.",
  "notif.morningTitle": "Adhkar du matin",
  "notif.morningBody": "Commencez votre journée par le dhikr du matin.",
  "notif.eveningTitle": "Adhkar du soir",
  "notif.eveningBody": "C'est le moment du dhikr du soir.",
  "notif.sleepTitle": "Adhkar du coucher",
  "notif.sleepBody": "Récitez les adhkar avant de dormir.",
};

const ar: Record<string, string> = {
  "nav.today": "اليوم",
  "nav.tasbeeh": "التسبيح",
  "nav.stats": "الإحصائيات",
  "nav.settings": "الإعدادات",

  "location.title": "حدد موقعك",
  "location.subtitle": "لعرض أوقات الصلاة بدقة",
  "location.set": "تحديد ←",

  "ramadan.countdown": "العد التنازلي لرمضان",
  "ramadan.until": "{n} يومًا حتى رمضان",
  "ramadan.until_one": "يوم واحد حتى رمضان",

  "prayer.upcoming": "الصلاة القادمة",
  "prayer.in": "{name} بعد {time}",
  "prayer.consistency": "المواظبة على الصلاة",
  "prayer.complete": "{pct}٪ مكتمل",
  "prayer.hint": "اضغط: الفرض  •  اضغط مطولًا: السنة",
  "prayer.sunnahShort": "سنة",
  "prayer.rawatibHint": "أديت السنة الراتبة",
  "prayer.rawatibScheme":
    "السنن الرواتب المؤكدة: ركعتان قبل الفجر · أربع قبل الظهر وركعتان بعده · ركعتان بعد المغرب · ركعتان بعد العشاء — اثنتا عشرة ركعة في اليوم.",
  "reflect.placeholder": "كيف كان يومك؟ ما الذي تشكر الله عليه، وما الذي ستحسّنه غدًا؟",

  "prayers.fajr": "الفجر",
  "prayers.dhuhr": "الظهر",
  "prayers.asr": "العصر",
  "prayers.maghrib": "المغرب",
  "prayers.isha": "العشاء",
  "prayers.duha": "الضحى",
  "prayers.witr": "الوتر",
  "prayers.tahajjud": "التهجد",
  "prayers.taraweeh": "التراويح",

  "time.min": "{n} دقيقة",
  "time.hm": "{h} س {m} د",

  "quran.title": "رحلة القرآن",
  "quran.goal": "الهدف: ختمة في {n} يومًا",
  "quran.progress": "التقدم في هذه الختمة",
  "quran.pagesOf": "{a} / {b} صفحة",
  "quran.khatms": "ختمات",
  "quran.khatm_one": "ختمة",
  "quran.pagesToday": "صفحات اليوم",
  "quran.toTarget": "{n} حتى الهدف اليومي",
  "quran.targetMet": "تم بلوغ الهدف ✓",
  "quran.thisMonth": "هذا الشهر",
  "quran.lifetime": "الإجمالي",
  "quran.pagesUnit": "{n} صفحة",
  "quran.of": "{a} / {b} {u}",
  "quran.todayCount": "{u} اليوم",
  "quran.count": "{n} {u}",

  "unit.juz": "جزء",
  "unit.ayat": "آية",
  "unit.surah": "سورة",

    "guide.pause": "إيقاف مؤقت",
  "guide.stopHint": "اضغط مطولًا للإيقاف",
  "reader.open": "وضع القراءة",
  "reader.ayahOf": "الآية {a} / {b}",
  "reader.settings": "قارئ القرآن",
  "reader.theme": "المظهر",
  "theme.parchment": "فاتح",
  "theme.night": "ليلي",
  "theme.sepia": "بُنّي",
  "reader.fontSize": "حجم الخط",
  "reader.stripLines": "أسطر القارئ المصغر",
  "reader.scrollStep": "خطوة التمرير",
  "guide.show": "الدليل",
  "guide.why": "لماذا هو مهم",
  "guide.how": "كيف تؤديه",
  "guide.listen": "استماع",
  "guide.listenAr": "استماع بالعربية",

  "tasks.title": "الأعمال اليومية",
  "task.adhkar_morning": "أذكار الصباح",
  "task.adhkar_evening": "أذكار المساء",
  "task.adhkar_sleep": "أذكار النوم",
  "task.istighfar": "الاستغفار ١٠٠×",
  "task.salawat": "الصلاة على النبي ﷺ",
  "task.charity": "صدقة / عمل صالح",
  "task.reflection": "تدبر اليوم",
  "task.surah_kahf": "قراءة سورة الكهف",
  "task.friday_salawat": "صلاة إضافية على النبي (الجمعة)",
  "task.sunnah_fast_mon": "صيام سنة (الاثنين)",
  "task.sunnah_fast_thu": "صيام سنة (الخميس)",
  "task.white_fast": "صيام الأيام البيض ({day} {month})",
  "task.taraweeh": "صلاة التراويح",
  "task.iftar_dua": "دعاء الإفطار",
  "task.dhul_hijjah_dhikr": "ذكر إضافي (ذو الحجة)",
  "task.read_surah": "قراءة سورة {name}",
  "task.adhkar_salah": "أذكار بعد الصلاة",
  "task.tahlil": "التهليل ١٠٠×",
  "task.hawqala": "الحوقلة ٣٣×",
  "task.subhan_azim": "سبحان الله وبحمده ١٠٠×",
  "task.nafilah": "صلاة النافلة",
  "task.tadabbur": "دفتر التدبر",
  "nafilah.rakat": "{n} ركعة",
  "tadabbur.notes": "ملاحظات",
  "tadabbur.placeholder": "ماذا درست في القرآن اليوم؟ ماذا فهمت، وماذا ستطبق في حياتك؟",
  "guide.play": "تشغيل التلاوة",
  "guide.playChapter": "الاستماع إلى الأذكار كاملة (بصوت قارئ)",
  "settings.tasks": "المهام اليومية",
  "settings.tasksDesc": "اختر الأعمال التي تظهر في شاشة اليوم.",
  "settings.reciter": "القارئ",

  "hadith.hadith": "حديث اليوم",
  "hadith.verse": "آية اليوم",
  "hadith.dua": "دعاء اليوم",

  "streak.title": "الهمة الروحية",
  "streak.count": "سلسلة {n} يومًا",

  "special.ramadan": "رمضان مبارك",
  "special.arafah": "يوم عرفة",
  "special.eid_adha": "عيد الأضحى",
  "special.eid_fitr": "عيد الفطر",
  "special.ashura": "يوم عاشوراء",
  "special.new_year": "رأس السنة الهجرية",
  "special.white_day": "الأيام البيض",

  ah: "هـ",

  "settings.header": "الإعدادات",
  "settings.title": "اضبط عبادتك",
  "settings.language": "اللغة",
  "settings.location": "الموقع",
  "settings.latitude": "خط العرض",
  "settings.longitude": "خط الطول",
  "settings.useMyLocation": "استخدام موقعي",
  "settings.locationError": "تعذر الوصول إلى الموقع. الرجاء إدخاله يدويًا.",
  "settings.calculation": "طريقة الحساب",
  "settings.method": "الطريقة",
  "settings.madhab": "المذهب (وقت العصر)",
  "madhab.shafi": "الشافعي",
  "madhab.hanafi": "الحنفي",
  "settings.quranGoal": "هدف القرآن",
  "settings.completeIn": "ختم القرآن خلال",
  "settings.days": "يومًا",
  "settings.quranUnit": "وحدة التتبع",
  "settings.surahGoals": "أهداف قراءة السور",
  "settings.addGoal": "إضافة هدف",
  "settings.everyDay": "كل يوم",
  "settings.weekly": "أسبوعيًا",
  "settings.everyWeekOn": "أسبوعيًا يوم {day}",
  "settings.removeGoal": "حذف الهدف",
  "settings.preset": "الملف التعبدي",
  "preset.desc": "اختر ملفًا وسيضبط التطبيق أهدافك اليومية تلقائيًا، مع إمكانية التخصيص لاحقًا.",
  "preset.basic": "أساسي",
  "preset.basicDesc": "الصلوات الخمس مع أذكار الصباح والمساء",
  "preset.quran": "التركيز على القرآن",
  "preset.quranDesc": "ختمة في ٣٠ يومًا، الكهف يوم الجمعة، الملك يوميًا، البقرة أسبوعيًا، دفتر التدبر",
  "preset.dhikr": "التركيز على الذكر",
  "preset.dhikrDesc": "جميع الأذكار ومنها أذكار بعد الصلاة، والاستغفار والصلاة على النبي والتهليل والحوقلة — مع هدف القرآن",
  "preset.salat": "التركيز على الصلاة",
  "preset.salatDesc": "الفرائض والسنن وأذكار بعد الصلاة وتتبع ركعات النافلة",
  "preset.all": "شامل",
  "preset.allDesc": "كل الأهداف معًا: القرآن والذكر والصلاة",
  "preset.current": "الحالي",
  "preset.apply": "تطبيق",
  "preset.cancel": "إلغاء",
  "preset.confirmTitle": "تطبيق «{name}»؟",
  "preset.confirmBody":
    "سيستبدل هذا اختيار المهام وأهداف السور وهدف القرآن. لن يتأثر الموقع واللغة والإشعارات، ويمكنك التخصيص لاحقًا.",
  "settings.notifications": "الإشعارات",
  "settings.notifDesc":
    "احصل على تذكيرات في المتصفح للصلوات الخمس وأذكار الصباح والمساء والنوم. أبقِ هذه الصفحة مفتوحة لتصلك التذكيرات.",
  "settings.enabled": "مفعّلة",
  "settings.enableNotifs": "تفعيل الإشعارات",
  "settings.notifOk": "تم تفعيل الإشعارات — تمت جدولة تذكيرات الصلاة والأذكار اليومية.",
  "settings.notifDenied": "تم رفض الإشعارات. فعّلها من إعدادات المتصفح.",
  "settings.account": "الحساب",
  "settings.signedInAs": "مسجّل الدخول باسم",
  "settings.syncDesc": "تتم مزامنة سجلاتك اليومية عبر الأجهزة تلقائيًا.",
  "settings.signOut": "تسجيل الخروج",
  "settings.signInDesc": "سجّل الدخول لمزامنة رحلتك عبر الأجهزة.",
  "settings.signInRegister": "تسجيل الدخول / إنشاء حساب",

  "tasbeeh.header": "السبحة الرقمية",
  "tasbeeh.title": "سبّح بنيّة",
  "tasbeeh.of": "من {n}",
  "tasbeeh.tap": "اضغط في أي مكان للعد",
  "tasbeeh.reset": "إعادة تعيين",

  "analytics.header": "الإحصائيات",
  "analytics.title": "رحلتك أمام عينيك",
  "analytics.currentStreak": "السلسلة الحالية",
  "analytics.longestStreak": "أطول سلسلة",
  "analytics.pages30": "صفحات (٣٠ يومًا)",
  "analytics.productiveDays": "أيام مثمرة",
  "analytics.daysSuffix": "أيام",
  "analytics.last12": "آخر ١٢ أسبوعًا",
  "analytics.less": "أقل",
  "analytics.more": "أكثر",
  "analytics.prayer30": "المواظبة على الصلاة (٣٠ يومًا)",

  "auth.welcomeBack": "مرحبًا بعودتك",
  "auth.begin": "ابدأ رحلتك",
  "auth.signinDesc": "سجّل الدخول لمزامنة عبادتك عبر الأجهزة.",
  "auth.signupDesc": "أنشئ حسابًا للحفاظ على تقدمك.",
  "auth.google": "المتابعة عبر Google",
  "auth.or": "أو",
  "auth.email": "البريد الإلكتروني",
  "auth.password": "كلمة المرور",
  "auth.signIn": "تسجيل الدخول",
  "auth.createAccount": "إنشاء حساب",
  "auth.switchToSignup": "جديد هنا؟ أنشئ حسابًا",
  "auth.switchToSignin": "لديك حساب بالفعل؟ سجّل الدخول",
  "auth.continueWithout": "المتابعة بدون حساب ←",
  "auth.genericError": "حدث خطأ ما",
  "auth.googleError": "فشل تسجيل الدخول عبر Google",

  "notif.prayerTitle": "وقت {name}",
  "notif.prayerBody": "الساعة {time} — حان وقت {name}.",
  "notif.morningTitle": "أذكار الصباح",
  "notif.morningBody": "ابدأ يومك بأذكار الصباح.",
  "notif.eveningTitle": "أذكار المساء",
  "notif.eveningBody": "حان وقت أذكار المساء.",
  "notif.sleepTitle": "أذكار النوم",
  "notif.sleepBody": "اقرأ الأذكار قبل النوم.",
};

const dict: Record<Lang, Record<string, string>> = { en, fr, ar };

export function translate(
  lang: Lang,
  key: string,
  params?: Record<string, string | number>,
): string {
  let s = dict[lang][key] ?? dict.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
  }
  return s;
}

export function localeFor(lang: Lang): string {
  return lang === "ar" ? "ar" : lang === "fr" ? "fr-FR" : "en-US";
}

interface I18nContextValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  locale: string;
  setLang: (l: Lang) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Start with "en" on both server and first client render to avoid a
  // hydration mismatch, then adopt the persisted language.
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = loadProfile().language;
    if (saved && saved !== lang) setLangState(saved);
    // Adopt a language restored by a cloud profile pull (fresh device).
    const onRemoteSync = () => {
      const pulled = loadProfile().language;
      if (pulled) setLangState(pulled);
    };
    window.addEventListener("companion:remote-sync", onRemoteSync);
    return () => window.removeEventListener("companion:remote-sync", onRemoteSync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      locale: localeFor(lang),
      setLang: (l: Lang) => {
        setLangState(l);
        saveProfile({ ...loadProfile(), language: l });
      },
      t: (key, params) => translate(lang, key, params),
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
