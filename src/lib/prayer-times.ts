import { CalculationMethod, Coordinates, PrayerTimes, Madhab, SunnahTimes } from "adhan";

export type CalcMethodKey =
  | "MuslimWorldLeague"
  | "Egyptian"
  | "Karachi"
  | "UmmAlQura"
  | "Dubai"
  | "MoonsightingCommittee"
  | "NorthAmerica"
  | "Kuwait"
  | "Qatar"
  | "Singapore"
  | "Turkey"
  | "Tehran";

export const CALC_METHODS: { key: CalcMethodKey; label: string }[] = [
  { key: "MuslimWorldLeague", label: "Muslim World League" },
  { key: "Egyptian", label: "Egyptian General Authority" },
  { key: "Karachi", label: "University of Karachi" },
  { key: "UmmAlQura", label: "Umm al-Qura (Makkah)" },
  { key: "Dubai", label: "Dubai" },
  { key: "MoonsightingCommittee", label: "Moonsighting Committee" },
  { key: "NorthAmerica", label: "ISNA (North America)" },
  { key: "Kuwait", label: "Kuwait" },
  { key: "Qatar", label: "Qatar" },
  { key: "Singapore", label: "Singapore" },
  { key: "Turkey", label: "Turkey" },
  { key: "Tehran", label: "Tehran" },
];

export interface DailyTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  lastThirdOfNight?: Date;
  middleOfNight?: Date;
}

export function getPrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  method: CalcMethodKey = "MuslimWorldLeague",
  madhab: "shafi" | "hanafi" = "shafi",
): DailyTimes {
  const coords = new Coordinates(lat, lng);
  const params = (CalculationMethod as any)[method]?.() ?? CalculationMethod.MuslimWorldLeague();
  params.madhab = madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  const pt = new PrayerTimes(coords, date, params);
  const sunnah = new SunnahTimes(pt);
  return {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
    lastThirdOfNight: sunnah.lastThirdOfTheNight,
    middleOfNight: sunnah.middleOfTheNight,
  };
}

export const PRAYER_ORDER: (keyof DailyTimes)[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export function nextPrayer(times: DailyTimes, now: Date = new Date()): {
  key: keyof DailyTimes;
  at: Date;
  minutesUntil: number;
} | null {
  for (const key of PRAYER_ORDER) {
    const t = times[key] as Date | undefined;
    if (t && t.getTime() > now.getTime()) {
      const mins = Math.round((t.getTime() - now.getTime()) / 60000);
      return { key, at: t, minutesUntil: mins };
    }
  }
  return null;
}

export function formatTime(d: Date, locale?: string): string {
  return d.toLocaleTimeString(locale ?? [], { hour: "numeric", minute: "2-digit" });
}

export function prayerLabel(k: string): string {
  return k.charAt(0).toUpperCase() + k.slice(1);
}
