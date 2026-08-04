// Starting structures for the tadabbur journal. A template only ever
// pre-fills an EMPTY entry — it never overwrites something the user wrote.
import type { Lang } from "./i18n";

export type TemplateKey = "blank" | "reflect" | "apply" | "gratitude";

export const TEMPLATE_KEYS: TemplateKey[] = ["blank", "reflect", "apply", "gratitude"];

const TEMPLATES: Record<Exclude<TemplateKey, "blank">, Record<Lang, string>> = {
  // What the passage says → what it means → how to live it today.
  reflect: {
    en: "What I read today\n- \n\nWhat it means\n- \n\nHow I will apply it today\n- \n",
    fr: "Ce que j'ai lu aujourd'hui\n- \n\nCe que cela signifie\n- \n\nComment je l'appliquerai aujourd'hui\n- \n",
    ar: "ما قرأته اليوم\n- \n\nما معناه\n- \n\nكيف أطبّقه اليوم\n- \n",
    es: "Lo que leí hoy\n- \n\nQué significa\n- \n\nCómo lo aplicaré hoy\n- \n",
  },
  // A single concrete intention, kept small enough to actually keep.
  apply: {
    en: "The ayah that stayed with me\n- \n\nOne thing I will change\n- \n\nWhen and how\n- \n",
    fr: "Le verset qui m'a marqué\n- \n\nUne chose que je vais changer\n- \n\nQuand et comment\n- \n",
    ar: "الآية التي بقيت معي\n- \n\nأمر واحد سأغيّره\n- \n\nمتى وكيف\n- \n",
    es: "La aleya que me acompañó\n- \n\nUna cosa que cambiaré\n- \n\nCuándo y cómo\n- \n",
  },
  gratitude: {
    en: "What I am grateful for\n- \n\nWhat I ask forgiveness for\n- \n\nWhat I ask of my Lord\n- \n",
    fr: "Ce dont je suis reconnaissant\n- \n\nCe pour quoi je demande pardon\n- \n\nCe que je demande à mon Seigneur\n- \n",
    ar: "ما أشكر الله عليه\n- \n\nما أستغفر منه\n- \n\nما أسأله من ربي\n- \n",
    es: "Aquello por lo que doy gracias\n- \n\nAquello por lo que pido perdón\n- \n\nLo que pido a mi Señor\n- \n",
  },
};

export function templateText(key: TemplateKey | undefined, lang: Lang): string {
  if (!key || key === "blank") return "";
  return TEMPLATES[key]?.[lang] ?? "";
}
