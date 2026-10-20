import { AG_GRID_LOCALE_DE, AG_GRID_LOCALE_EN, AG_GRID_LOCALE_FR } from "@ag-grid-community/locale";

const localeTexts: Record<string, Record<string, string>> = {
	de: AG_GRID_LOCALE_DE,
	en: AG_GRID_LOCALE_EN,
	fr: AG_GRID_LOCALE_FR,
};

/** The grid texts for a language (`de`, `de-AT`, …); English for an unknown language or none. */
export function agGridLocale(language: string | undefined): Record<string, string> {
	return localeTexts[language?.slice(0, 2).toLowerCase() ?? ""] ?? AG_GRID_LOCALE_EN;
}
