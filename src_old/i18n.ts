import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import de from "./locales/languages/german.json";
import en from "./locales/languages/english.json";
import fr from "./locales/languages/french.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      de: { common: de },
      en: { common: en },
      fr: { common: fr }
    },
    fallbackLng: "de",
    supportedLngs: ["de", "en", "fr"],
    defaultNS: "common",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;