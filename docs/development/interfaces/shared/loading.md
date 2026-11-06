# Interface: loading state

## Purpose

What a page area shows instead of its content while data loads, and after the
load failed: one spinner with text, one retry button. It shows no error text;
the failure is reported by `core` as a banner (rule 4.3 of the
[core scope](../../architecture/core.md)). Owner: `shared`,
`src/shared/loading/`.

## Use

From `src/shared` (`index.ts`). `LoadingState` is a union of two states:

| Props | Shows |
|---|---|
| `{ state: "loading"; text?; testId }` | `CircularProgress` (size 20, `aria-label` = the text) with the text next to it; default text "Wird geladen …" |
| `{ state: "failed"; onRetry(); retryText?; retryTestId?; testId }` | only an outlined button "Erneut versuchen"; no error text |

Texts live in the namespace `shared` (`src/shared/locales/{de,en,fr}.json`,
keys `loading.text`, `loading.retry`); `core` registers it in `initI18n`.
`text` and `retryText` override them, e.g. "Patient wird geladen …". The
owner of the page passes the test ids (rule 7.2 of `architecture.md`).

The page keeps hints that are page content ("no patient selected", "template
unknown") as they are. For a request error it shows the placeholder and
reports the error in an effect:

```tsx
const reportRequestError = useReportRequestError();
const { data, error, isLoading, refetch } = useGetTemplatesQuery();

useEffect(() => {
  if (error) {
    void reportRequestError(error, {
      display: "banner",
      action: "load-templates",
      message: "loading templates failed",
      userMessage: t("overview.templatesError"),
    });
  }
}, [error, reportRequestError, t]);

if (isLoading) return <LoadingState state="loading" testId="my-plugin.loading" />;
if (error) return <LoadingState state="failed" onRetry={refetch} testId="my-plugin.failed" retryTestId="my-plugin.retry" />;
```

## Behavior

- Colours come from the theme; the component imports nothing from `core`.
- The report happens where the placeholder stands, not in a loading hook that
  runs in many places, so one failure gives one banner per page.

## Related

- [Catalog shared](../shared.md), scope [shared](../../architecture/shared.md),
  [errors](../core/errors.md) (`display: "banner"`), [banners](../core/banners.md).
