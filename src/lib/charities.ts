// Sadaqah directory: large, internationally established charitable
// organizations, shown in the charity task's guidance panel.
//
// Curation rules (enforced by tests/unit/charities.test.ts):
// - Only the organization's own OFFICIAL domain, verified reachable at the
//   time this list was written (2026-07-30); anything unreachable was
//   dropped rather than guessed.
// - Links go to the organization's own site — the app never takes the
//   donation, adds no affiliate or tracking parameters, and invents no
//   ratings or registration claims. Descriptions state only what the
//   organization plainly is.
// - These are SUGGESTIONS, not endorsements — the UI says so.
export type CharityRegion = "worldwide" | "europe" | "north_america" | "mena" | "asia";

export const CHARITY_REGIONS: CharityRegion[] = [
  "worldwide",
  "europe",
  "north_america",
  "mena",
  "asia",
];

export interface Charity {
  name: string;
  url: string;
  region: CharityRegion;
  desc: { en: string; fr: string; ar: string };
}

export const CHARITIES: Charity[] = [
  // Worldwide
  {
    name: "Islamic Relief Worldwide",
    url: "https://islamic-relief.org",
    region: "worldwide",
    desc: {
      en: "International Islamic humanitarian and development organization.",
      fr: "Organisation humanitaire et de développement islamique internationale.",
      ar: "منظمة إسلامية دولية للإغاثة الإنسانية والتنمية.",
    },
  },
  {
    name: "UNHCR Refugee Zakat Fund",
    url: "https://zakat.unhcr.org",
    region: "worldwide",
    desc: {
      en: "The UN Refugee Agency's zakat and sadaqah program for refugees.",
      fr: "Programme de zakat et de sadaqah du HCR pour les réfugiés.",
      ar: "برنامج الزكاة والصدقة لمفوضية الأمم المتحدة لشؤون اللاجئين.",
    },
  },
  {
    name: "LaunchGood",
    url: "https://www.launchgood.com",
    region: "worldwide",
    desc: {
      en: "Global Muslim giving platform hosting campaigns worldwide.",
      fr: "Plateforme mondiale de dons musulmans hébergeant des campagnes.",
      ar: "منصة عالمية للعطاء الإسلامي تستضيف حملات حول العالم.",
    },
  },
  {
    name: "Muslim Hands",
    url: "https://muslimhands.org.uk",
    region: "worldwide",
    desc: {
      en: "International aid organization working in over 30 countries.",
      fr: "Organisation d'aide internationale active dans plus de 30 pays.",
      ar: "منظمة إغاثة دولية تعمل في أكثر من ثلاثين بلدًا.",
    },
  },
  // Europe
  {
    name: "Secours Islamique France",
    url: "https://secours-islamique.org",
    region: "europe",
    desc: {
      en: "French humanitarian organization active in France and abroad.",
      fr: "ONG humanitaire française active en France et à l'international.",
      ar: "منظمة إنسانية فرنسية تعمل داخل فرنسا وخارجها.",
    },
  },
  {
    name: "National Zakat Foundation (UK)",
    url: "https://nzf.org.uk",
    region: "europe",
    desc: {
      en: "Distributes zakat locally to those in need in the United Kingdom.",
      fr: "Distribue la zakat localement aux personnes dans le besoin au Royaume-Uni.",
      ar: "توزّع الزكاة محليًا على المحتاجين في المملكة المتحدة.",
    },
  },
  {
    name: "Muslim Aid",
    url: "https://muslimaid.org",
    region: "europe",
    desc: {
      en: "UK-based international relief and development agency.",
      fr: "Agence britannique d'aide internationale et de développement.",
      ar: "هيئة إغاثة وتنمية دولية مقرها المملكة المتحدة.",
    },
  },
  // North America
  {
    name: "Islamic Relief USA",
    url: "https://irusa.org",
    region: "north_america",
    desc: {
      en: "US branch of the international Islamic Relief family.",
      fr: "Branche américaine de la famille internationale Islamic Relief.",
      ar: "الفرع الأمريكي لأسرة الإغاثة الإسلامية الدولية.",
    },
  },
  {
    name: "Zakat Foundation of America",
    url: "https://www.zakat.org",
    region: "north_america",
    desc: {
      en: "US-based zakat and sadaqah organization working internationally.",
      fr: "Organisation américaine de zakat et de sadaqah active à l'international.",
      ar: "منظمة أمريكية للزكاة والصدقة تعمل دوليًا.",
    },
  },
  {
    name: "ICNA Relief",
    url: "https://icnarelief.org",
    region: "north_america",
    desc: {
      en: "Domestic relief programs for families in need across the US.",
      fr: "Programmes d'aide aux familles dans le besoin aux États-Unis.",
      ar: "برامج إغاثة محلية للأسر المحتاجة في الولايات المتحدة.",
    },
  },
  {
    name: "Islamic Relief Canada",
    url: "https://islamicreliefcanada.org",
    region: "north_america",
    desc: {
      en: "Canadian branch of the international Islamic Relief family.",
      fr: "Branche canadienne de la famille internationale Islamic Relief.",
      ar: "الفرع الكندي لأسرة الإغاثة الإسلامية الدولية.",
    },
  },
  // Middle East & North Africa
  {
    name: "Egyptian Food Bank",
    url: "https://www.egyptianfoodbank.com",
    region: "mena",
    desc: {
      en: "Fights hunger across Egypt through food programs.",
      fr: "Lutte contre la faim en Égypte par des programmes alimentaires.",
      ar: "يكافح الجوع في مصر من خلال برامج غذائية.",
    },
  },
  {
    name: "Qatar Charity",
    url: "https://www.qcharity.org",
    region: "mena",
    desc: {
      en: "Qatari humanitarian and development organization working internationally.",
      fr: "Organisation humanitaire et de développement qatarie active à l'international.",
      ar: "منظمة قطرية للأعمال الإنسانية والتنمية تعمل دوليًا.",
    },
  },
  {
    name: "Jordan Hashemite Charity Organization",
    url: "https://www.jhco.org.jo",
    region: "mena",
    desc: {
      en: "Jordanian humanitarian aid organization.",
      fr: "Organisation humanitaire jordanienne.",
      ar: "منظمة أردنية للأعمال الإنسانية والإغاثة.",
    },
  },
  // Asia
  {
    name: "Edhi Foundation",
    url: "https://edhi.org",
    region: "asia",
    desc: {
      en: "Pakistani social welfare organization running ambulances, homes and relief.",
      fr: "Organisation sociale pakistanaise : ambulances, foyers et secours.",
      ar: "مؤسسة باكستانية للرعاية الاجتماعية: إسعاف ودور رعاية وإغاثة.",
    },
  },
  {
    name: "Alkhidmat Foundation",
    url: "https://alkhidmat.org",
    region: "asia",
    desc: {
      en: "Pakistani non-profit for health, education and disaster relief.",
      fr: "ONG pakistanaise pour la santé, l'éducation et les secours.",
      ar: "منظمة باكستانية للصحة والتعليم والإغاثة في الكوارث.",
    },
  },
  {
    name: "BAZNAS",
    url: "https://baznas.go.id",
    region: "asia",
    desc: {
      en: "Indonesia's national zakat agency.",
      fr: "Agence nationale indonésienne de la zakat.",
      ar: "الهيئة الوطنية للزكاة في إندونيسيا.",
    },
  },
  {
    name: "Dompet Dhuafa",
    url: "https://dompetdhuafa.org",
    region: "asia",
    desc: {
      en: "Indonesian philanthropic organization managing zakat and sadaqah.",
      fr: "Organisation philanthropique indonésienne gérant zakat et sadaqah.",
      ar: "منظمة خيرية إندونيسية تدير الزكاة والصدقات.",
    },
  },
];

export function charitiesFor(region: CharityRegion): Charity[] {
  const local = CHARITIES.filter((c) => c.region === region);
  // A region view always includes the worldwide organizations too.
  return region === "worldwide"
    ? local
    : [...local, ...CHARITIES.filter((c) => c.region === "worldwide")];
}

// Rough region guess from the stored prayer location. Deliberately coarse:
// wrong guesses are harmless (the picker is one tap away) and no lookup
// service is involved.
export function regionFromLocation(lat?: number, lng?: number): CharityRegion {
  if (lat == null || lng == null) return "worldwide";
  if (lat >= 35 && lat <= 72 && lng >= -25 && lng <= 45) return "europe";
  if (lat >= 12 && lat < 42 && lng >= -17 && lng <= 60) return "mena";
  if (lat >= 15 && lat <= 72 && lng >= -170 && lng <= -50) return "north_america";
  if (lng > 60 && lng <= 150 && lat >= -10 && lat <= 55) return "asia";
  return "worldwide";
}
