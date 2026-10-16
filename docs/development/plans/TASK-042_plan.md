# Umsetzungsplan TASK-042

Grundlage: Ziel, Abschlusskriterien und Notizen von `TASK-042` (Einträge vom
2026-10-16); eine eigene Spec gibt es nicht. Bindende Regeln:
`docs/development/architecture.md` und `architecture/migration.md`. Vorlage ist
der Dialog-Hook (`src/core/modals/`).

Neuer Code liegt in `src/core/banners/`, kleine Änderungen in
`src/core/navigation/RootLayout.tsx`, `src/core/config/`, `src/core/testIds.ts`,
`src/core/i18n/locales/` und `src/app/startApp.ts`; Tests unter
`tests/implementation/` in gespiegelter Struktur (Vitest). Nach jedem Abschnitt
laufen die betroffenen Tests, am Ende `npm test`, `npm run lint` und
`npm run build`.

## Festgelegte Schnittstellen

```ts
type BannerSeverity = "error" | "warning" | "info" | "success";
interface BannerAction {
  label: Text;
  onClick(banner: BannerHandle): void | Promise<void>;
  keepOpen?: boolean;                 // Standard false: das Banner schließt nach dem Klick
}
interface BannerRequest {
  severity?: BannerSeverity;          // Standard "info"
  title?: Text;                       // ohne Angabe kein Titel
  message: Text;
  actions?: BannerAction[];
  dismissible?: boolean;              // Standard true: X oben rechts
  autoHideMs?: number;                // ohne Angabe bleibt das Banner stehen
}
interface BannerHandle {
  update(patch: Partial<BannerRequest>): void;   // ändert nur die genannten Felder
  close(): void;                                  // mehrfach aufrufbar
}
interface VisibleBanner { id: number; request: BannerRequest; handle: BannerHandle }
interface Banners {
  show(request: BannerRequest): BannerHandle;
  clear(): void;                                  // schließt alle, sichtbare und wartende
  configure(settings: { maxVisible?: number }): void;
  subscribe(listener: () => void): () => void;    // für useSyncExternalStore
  getSnapshot(): readonly VisibleBanner[];        // dieselbe Liste, bis sich etwas ändert
}
```

- `src/core/banners/`: `types.ts`, `createBanners.ts`, `banners.ts` (Singleton
  `banners`), `useBanners.ts`, `BannerHost.tsx`, `BannerView.tsx`. Aus
  `src/core/index.ts` kommen `banners`, `createBanners`, `useBanners` und die
  Typen; `BannerHost` bleibt intern (nur `RootLayout` nutzt ihn).
- `Text` und `translateText` kommen aus `src/core/modals/text.ts`.
- Test-IDs in `testIds.ts`: `bannerHost`, `banner`, `bannerTitle`,
  `bannerMessage`, `bannerClose` und `bannerAction(index)`.
- Texte in de, en, fr: `banners.close` („Schließen“, „Close“, „Fermer“).
- Config: Abschnitt `banners` in `config.json` mit `maxVisible` (ganze Zahl ≥ 1,
  optional, Standard 20). `startApp` hat die Option `banners` (Standard: das
  Singleton).
- Banner stehen im Fluss unter der App-Leiste und schieben den Inhalt nach unten;
  sie überlagern nichts. Ein Banner ist kein Store-Zustand (wie `modals`).

## Entscheidungen im Plan

1. Der Timer von `autoHideMs` startet, wenn das Banner sichtbar wird; ein
   wartendes Banner läuft nicht ab. `update` startet ihn nur neu, wenn
   `autoHideMs` im Patch steht.
2. `configure` wird einmal beim Start gerufen. Bereits sichtbare Banner bleiben,
   auch wenn die Grenze niedriger ausfällt.
3. Das Abräumen bei der Abmeldung hängt als Abonnement an der Anmeldestelle in
   `startApp` und läuft synchron beim Wechsel zu „nicht angemeldet“, also vor
   einem danach angeforderten Hinweis.
4. Ein Handle eines abgeräumten Banners verhält sich wie geschlossen.
5. Ein Fehler in `onClick` wird nicht verschluckt: Das Banner bleibt und der
   Fehler geht an die zentrale Meldestelle für unbehandelte Fehler. Beim Bauen
   geändert (§6): Der Fehler wird ausdrücklich an `unhandledErrors.report`
   gemeldet (Aktion `banner-action`), statt als unbehandelte Ablehnung liegen zu
   bleiben; das ist dieselbe Stelle, aber ohne Abhängigkeit von den globalen
   Listenern und mit einem Fake testbar (`BannerHost` hat dafür die Eigenschaft
   `unhandled`).

## Abschnitte (TF = Test zuerst)

| § | Ziel | In einfachen Worten | Berührt | Test |
|---|---|---|---|---|
| 1 | Liste und Handle: `createBanners` mit `show`, `update`, `close`, `subscribe`, `getSnapshot`; Singleton `banners`; `useBanners`; Exporte | Der Kern, der weiß, welche Banner es gibt. | neu `core/banners/{types,createBanners,banners,useBanners}.ts`, `core/index.ts`, neu `tests/implementation/unit/core/banners/createBanners.test.ts` | TF: Eingangsreihenfolge, `update` mit Teilobjekt, `close` mehrfach, `update` nach Schließen wirkungslos, Handle wirkt nur auf sein Banner, Snapshot bleibt gleich ohne Änderung, `useBanners` liefert dasselbe Objekt |
| 2 | Obergrenze, Warteschlange, `clear()`, `configure` | Zu viele Banner warten und rücken nach. | `core/banners/createBanners.ts`, Test dazu | TF: Standard 20, Obergrenze, Nachrücken beim Schließen, `close` und `update` bei Wartenden, `clear` schließt alle und macht Handles zu geschlossenen, `configure` wirkt nur auf Neues |
| 3 | `autoHideMs` | Ein Banner kann von selbst verschwinden. | `core/banners/createBanners.ts`, Test dazu | TF mit Fake-Timern: Start bei Sichtbarkeit, wartendes Banner läuft nicht ab, Neustart nur bei `autoHideMs` im Patch, `clear` und `close` stoppen den Timer |
| 4 | Config `banners.maxVisible`: Schema, Typ, Beispiel-Config | Die Grenze ist in `config.json` einstellbar. | `core/config/appConfig.schema.json`, `core/config/types.ts`, `configs/config.example.json`, `validateAppConfig.test.ts`, `exampleConfig.test.ts` | TF: gültig, 0 und Text ungültig, unbekanntes Feld ungültig, Beispiel-Config passt zum Schema |
| 5 | `BannerHost` und `BannerView`: Farbe, Titel, Text, Stapel, X | Die Banner werden gezeigt und lassen sich wegklicken. | neu `core/banners/{BannerHost,BannerView}.tsx`, `core/testIds.ts`, `core/i18n/locales/{de,en,fr}.json`, neu `tests/implementation/unit/core/banners/BannerHost.test.tsx` | TF: Schweregrad, Titel nur mit Angabe, Übersetzung von Schlüssel und Parametern, X nur bei `dismissible`, Klick auf X schließt, mehrere untereinander, ändert sich der Text mit `update` |
| 6 | Buttons | Banner mit Knöpfen, die Funktionen aufrufen. | `core/banners/BannerView.tsx`, `core/testIds.ts`, Test dazu | TF: Klick ruft die Funktion mit dem Handle, danach schließt das Banner, `keepOpen` lässt es stehen, Knopf gesperrt, solange die Funktion läuft, Fehler: Banner bleibt, Ablehnung unbehandelt |
| 7 | `RootLayout` zeigt den Host unter der App-Leiste, über dem Inhalt | Der Host steht einmal und gilt in allen Zuständen. | `core/navigation/RootLayout.tsx`, `RootLayout.test.tsx`, `StartedView.test.tsx` | TF: Banner steht nach der Leiste und vor dem Inhalt; sichtbar in `stopped` und `login` |
| 8 | `startApp`: `configure` aus der Config und `clear()` bei Abmeldung | Beim Start gilt die Grenze, bei der Abmeldung wird aufgeräumt. | `app/startApp.ts`, `startApp.test.tsx` | TF: Grenze aus der Config; nach `unauthorized` sind alle Banner weg, ein danach angefordertes erscheint; ohne Abschnitt gilt 20 |
| 9 | Integration und Doku | Alles prüfen, Doku nachziehen. | `docs/techdocs/interfaces.md` („Banner (Core-API)“), `configuration.md` (`banners`), `architecture.md`, `tests/README.md` falls nötig | `npm test`, `npm run lint`, `npm run build`; Browser-Prüfung im gestoppten Zustand |

Stopp und fragen, wenn:

- §1: die Form von `getSnapshot` Neurenderungen ohne Änderung auslöst.
- §5: MUI-`Alert` das X und die Buttons nicht zusammen darstellen lässt.
- §6: ein Fehler aus `onClick` nicht bei der zentralen Behandlung ankommt.
- §8: sich `startApp` nicht ohne Änderung der Reihenfolge erweitern lässt.
- §9: Doku und Code sich nicht decken.

Dimensions: Zustand §1–§3, §8; Konfiguration §4, §8; Oberfläche §5–§7;
Fehlerbehandlung §6; Tests je Abschnitt; Doku §9; nicht berührt: Persistenz,
Sicherheit, Migration.

## Arbeitsweise

- Stärke: `medium`, `high` für §3 (Timer) und §6 (Funktion, Sperre, Fehler).
- Die Notizen und Kriterien von `TASK-042` entscheiden; ergibt sich beim Bauen
  etwas, das sie nicht regeln, wird nicht geraten: fragen und als offenen
  Punkt notieren.
- Keine neuen Abhängigkeiten (Regel 9): Das X-Symbol kommt aus dem vorhandenen
  `@mui/icons-material`. `src_old` bleibt unverändert (Regel 0).
- Im Worktree liegt ein eigenes `node_modules` (`npm ci`); das gemeinsame im
  Hauptprojekt hat nur die Linux-Bindung von rolldown.
- Danach folgt `TASK-040`, das den Banner für die Verbindungswarnung nutzt.
