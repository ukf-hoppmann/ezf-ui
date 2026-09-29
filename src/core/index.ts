// Public API of the core (architecture rule 2). Other layers import only from here.

export { initI18n, type InitI18nOptions } from "./i18n/initI18n";
export { RootLayout } from "./layout/RootLayout";
export { coreTestIds } from "./testIds";
export { theme } from "./theme/theme";
