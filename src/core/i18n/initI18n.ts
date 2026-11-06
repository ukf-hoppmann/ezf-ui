import { createInstance, type i18n } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { sharedDe, sharedEn, sharedFr } from "../../shared";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/** Languages of the interface; core and every plugin bring texts for each of them. */
export const supportedLanguages = ["de", "en", "fr"] as const;

export type SupportedLanguage = (typeof supportedLanguages)[number];

export type InitI18nOptions = {
	/** Fixed language; without it the language is detected from the browser. */
	lng?: string;
};

/**
 * Creates and initialises a new i18next instance with the core texts
 * (namespace `core`) and the texts of `shared` (namespace `shared`). Each call returns its own instance; nothing global is
 * changed.
 */
export async function initI18n(options: InitI18nOptions = {}): Promise<i18n> {
	const instance = createInstance();

	await instance
		.use(LanguageDetector)
		.use(initReactI18next)
		.init({
			lng: options.lng,
			resources: {
				de: { core: de, shared: sharedDe },
				en: { core: en, shared: sharedEn },
				fr: { core: fr, shared: sharedFr },
			},
			supportedLngs: [...supportedLanguages],
			fallbackLng: "de",
			ns: ["core", "shared"],
			defaultNS: "core",
			interpolation: {
				// React escapes output itself.
				escapeValue: false,
			},
		});

	return instance;
}
