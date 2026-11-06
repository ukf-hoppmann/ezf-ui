# Interface: i18n and theme

## Purpose

Texts in the user's language and one MUI theme for all owners. Owner:
`core`, `src/core/i18n/`, `src/core/theme/theme.ts`.

## Use

- Texts: every owner brings `de`, `en`, `fr` in its definition (`i18n`); they
  are mounted in the namespace `<id>` and used with `useTranslation("<id>")`.
  Texts for `modals`, `banners`, and `reportError` are a `Text`
  (`{ key: "<id>:…" }` or a finished string), translated when shown.
- Texts of `src/shared` live in the namespace `shared`; `initI18n` registers
  them, shared components use `useTranslation("shared")`.
- Colours, spacing, and typography come from the MUI theme (`theme.palette`,
  `sx` values like `"primary.main"`, `"action.hover"`); no fixed values.

## Behavior

- One i18next instance; languages de, en, fr, fallback de. The language comes
  from `?lng=`, the stored choice, or the browser; the language switch in the
  app bar stores the choice and removes `lng` from the address.
- Light and dark colour schemes in the UKF colours; the scheme follows the
  system until the user chooses in the app bar (stored by MUI, key
  `mui-mode`).

## Related

- [Catalog core](../core.md).
