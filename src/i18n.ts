import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import de from "./locales/de/common.json";
import en from "./locales/en/common.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      de: { common: de },
      en: { common: en },
    },
    fallbackLng: "de",
    supportedLngs: ["de", "en"],
    defaultNS: "common",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;