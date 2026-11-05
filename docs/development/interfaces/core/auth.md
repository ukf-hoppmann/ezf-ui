# Interface: auth

## Purpose

`core` protects the whole app: without login only the login page shows and
no plugin code is loaded. Login and logout run through the backend and
Keycloak. The auth object lives outside the store and holds no user data.
Owner: `core`, `src/core/auth/`.

## Use

Everything from `src/core` (`index.ts`).

- Components: `useAuth()` returns `{ state, login, logout }`
  (`state`: `unknown`, `authenticated`, `unauthenticated`); it needs an
  `AuthProvider` and throws without one.
- `useAuthMenuEntries()`: the app-menu entry login or logout matching the
  state.
- Only `src/app` and `core`:

| Function | Meaning |
|---|---|
| `createAuth({ url, … })` | creates the auth object (`url` = `api.url`) |
| `Auth.check({ timeoutMs? })` | `GET <url>/isAuthenticated` with cookies: 200 → `authenticated`; 401/407 → `unauthenticated`; network error → `AuthCheckError` `unreachable`; other status → `AuthCheckError` `unexpected` |
| `Auth.login()` | remembers the current address in `sessionStorage` (`core.return-to`), gets `getLoginUrl` and redirects |
| `Auth.logout()` | `getLogoutUrl`, `getlogout`, then `location.replace`; the page reloads |
| `Auth.unauthorized()` | a request got 401/407: sets `unauthenticated`; called by the connection-loss handling |
| `AuthGuard` | shows its content for `authenticated`, the login page for `unauthenticated`, nothing before the check |
| `consumeReturnTo(…)` | reads the remembered address once; returned only if young enough (default 10 min), a local path, and an available view |

## Behavior

- `createAppRouter` puts one `AuthGuard` around the common root route; the
  login page has no address of its own, the address stays.
- When the state becomes `unauthenticated` during work, `AuthGuard` replaces
  the frame by the login page at once; unsaved input is lost (`TASK-109`).
- After login and logout the page reloads; nothing clears caches itself
  (rule 5.2 of the [core scope](../../architecture/core.md)).
- Login and logout are entries of the app menu; there is no separate button.
- Test ids: `coreTestIds.loginPage`, `loginButton`.

## Related

- [Catalog core](../core.md), [connection](connection.md),
  [navigation](navigation.md) (app menu).
