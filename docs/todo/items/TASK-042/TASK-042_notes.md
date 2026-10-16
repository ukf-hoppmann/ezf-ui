# TASK-042 — Banner als Hook im Core

## 2026-10-16 — Anlass und Eckpunkte aus der Planung von TASK-040

### Discussed

- Die Verbindungswarnung aus TASK-040 soll von selbst verschwinden, sobald die Verbindung zurückkehrt. Die vorhandenen Dialoge blockieren die Seite und lassen sich nur vom Nutzer schließen (Doku „Dialoge“: kein Schließen durch Code); der Alert in `NavigationNotice` steht nur anstelle einer Seite.
- Banner waren bisher nirgends eingeplant (weder im Backlog noch in Doku oder Code).

### Decided

- Projektverantwortlicher (2026-10-16): Banner kommen als allgemeine Schnittstelle in den Core, als Erweiterung der Nutzerinformation neben den Dialogen: ein `BannerHost` unter dem Hauptheader, beliebiger Text, Farbe und Layout flexibel wie bei den Dialogen, für weniger wichtige Hinweise, die nach einer Zeit verschwinden können. Aufruf wie bei den Dialogen von überall (`banners`, `useBanners()`).
- Ein Banner muss per Code schließbar und im Text änderbar sein (Handle mit `close()` und `update()`): „Verbindung unterbrochen“ zählt die fehlgeschlagenen Versuche mit und verschwindet, wenn die Verbindung zurückkehrt.
- Die Schnittstelle wird so vorbereitet, dass ein Banner Buttons tragen kann, denen Funktionen mitgegeben werden. TASK-040 selbst nutzt keinen Button (der Verbindungstest läuft im Hintergrund).
- Task angelegt unter STORY-005 (Required for parent: Yes); TASK-040 hängt davon ab.

### Open

- Felder im Einzelnen: Titel, Schweregrad, Text, Buttons (Beschriftung und Funktion), Zeit bis zum Ausblenden (Standard: aus oder an; die Verbindungswarnung blendet nicht aus), ob der Nutzer ein Banner selbst schließen kann.
- Mehrere Banner gleichzeitig: untereinander stapeln oder nacheinander wie die Dialoge.
- Wo der Host steht: nur im App-Rahmen (angemeldet) oder auch auf der Login-Seite, z. B. für den Hinweis nach einer Abmeldung wegen Verbindungsverlust.
- Doku: eigener Abschnitt „Banner (Core-API)“ neben „Dialoge (Core-API)“ in `interfaces`.

## 2026-10-16 — Entscheidungen zu Schnittstelle, Buttons, Verschwinden, mehreren Bannern und Host

### Discussed

- Die Schnittstelle folgt der Form der Dialoge (`modals`): ein Objekt, von überall aufrufbar, auch außerhalb von React. Anders als bei den Dialogen muss ein Banner per Code schließbar und änderbar sein.
- Das erste Beispiel für mehrere Banner war unglücklich: Bei unterbrochener Verbindung kann nichts gespeichert werden. Besser passt „Verbindung unterbrochen“ zusammen mit „Neue Version verfügbar“.
- Ein einziges, dauerhaft eingehängtes Root-Layout ist nicht möglich (Router und Registry erst nach dem Login, Regel 3.5); darum ein gemeinsamer Kopfbereich, siehe TASK-043.

### Decided

- Aufruf (Projektverantwortlicher, 2026-10-16): Objekt `banners` aus `src/core`, von überall aufrufbar, dazu `useBanners()` und ein `BannerHost`; wie bei den Dialogen gibt es ein unabhängiges Objekt für Tests.
- Felder: `severity` (`error`, `warning`, `info`, `success`; Standard `info`), `title` optional (ohne Angabe kein Titel), `message` Pflicht als `Text` (fertiger Text oder `{ key, params? }`, übersetzt erst beim Anzeigen), `actions` optional. Ein freier React-Inhalt (`body`) kommt nicht jetzt; er lässt sich später ergänzen, ohne den Aufruf zu ändern.
- Handle von `banners.show(...)`: `update(patch)` ändert nur die genannten Felder (Teilobjekt wie `updateData` bei den Dialogen), `close()` darf mehrfach aufgerufen werden, auch nach dem Ausblenden; `update` nach dem Schließen bewirkt nichts.
- Buttons: je Button `label` (Text) und `onClick` (auch asynchron). Standard: Das Banner schließt nach dem Klick; `keepOpen: true` am einzelnen Button lässt es stehen. Der Button ist gesperrt, solange die Funktion läuft; `onClick` bekommt das Handle als Argument. Wirft die Funktion oder wird ihre Promise abgelehnt, bleibt das Banner stehen und der Fehler geht an die zentrale Behandlung unbehandelter Fehler (nicht verschluckt).
- Verschwinden: `dismissible` (kleines X oben rechts) hat den Standard `true` und lässt sich mit `dismissible: false` abschalten; `autoHideMs` ist optional, ohne Angabe bleibt das Banner stehen; Code schließt über `close()`. Die Verbindungswarnung aus TASK-040 setzt `dismissible: false`.
- Mehrere Banner: Sie stapeln sich untereinander in Eingangsreihenfolge, das älteste oben. Höchstens so viele wie die Obergrenze sind sichtbar (Standard 20), weitere warten und rücken nach, wenn eines schließt. Die Obergrenze steht in der App-Config (`banners.maxVisible`, ganze Zahl ≥ 1, optional; Name vorläufig). `close()` und `update()` wirken auch bei einem wartenden Banner.
- Host: einmal im gemeinsamen Kopfbereich (TASK-043) direkt unter der App-Leiste, sodass er im App-Rahmen und auf der Login-Seite erscheint. TASK-042 hängt deshalb von TASK-043 ab.

### Open

- Beim Wechsel zur Login-Seite alle bisherigen Banner abräumen, damit nichts Altes (z. B. die Verbindungswarnung) stehen bleibt; danach erscheint der Hinweis zur Abmeldung. Vorschlag, vom Projektverantwortlichen noch nicht bestätigt.
- Ziel und Abschlusskriterien an diese Entscheidungen anpassen (Schließen per X, Buttons mit `keepOpen`, Obergrenze aus der Config, Host im Kopfbereich); das entscheidet der Projektverantwortliche.
- Name der Config-Einstellung bestätigen (`banners.maxVisible`) und die Doku der Config (`configuration`) sowie das Schema (`appConfig.schema.json`) entsprechend ergänzen.
- Ob `update` den Ablauf von `autoHideMs` neu startet, und Test-IDs `coreTestIds.banner*`.
- Doku: eigener Abschnitt „Banner (Core-API)“ neben „Dialoge (Core-API)“ in `interfaces`.

## 2026-10-16 — Ziel und Abschlusskriterien angepasst, zwei Punkte bestätigt

### Discussed

- Ziel und Abschlusskriterien wurden an die Entscheidungen der Planung angepasst (X und `autoHideMs`, Buttons mit `keepOpen`, Stapel mit Obergrenze aus der Config, Host im `RootLayout` für alle Zustände, Abräumen bei der Abmeldung). Der Projektverantwortliche hat den Wortlaut vor dem Speichern gesehen.

### Decided

- Projektverantwortlicher (2026-10-16): Beim Wechsel der Anmeldestelle zu „nicht angemeldet“ räumt der Core alle bisherigen Banner ab (`banners.clear()`); danach angeforderte Banner, etwa der Hinweis zur Abmeldung aus TASK-040, erscheinen. Das ist Kriterium 6.
- Projektverantwortlicher (2026-10-16): Der Name der Config-Einstellung ist `banners.maxVisible` (ganze Zahl ≥ 1, optional, Standard 20).

### Open

- Ob `update` den Ablauf von `autoHideMs` neu startet.
- Die Test-IDs `coreTestIds.banner*` und der Abschnitt „Banner (Core-API)“ in `interfaces` werden mit der Umsetzung festgelegt.

## 2026-10-16 — Umsetzung abgeschlossen

### Discussed

- Im Browser (Dev-Server aus dem Worktree, Banner über das Modul der laufenden Seite angefordert) geprüft: drei Banner untereinander unter der Kopfleiste im gestoppten Zustand (Warnung ohne X mit Titel, Info mit zwei Buttons und X, Erfolg mit X); `update` ändert den Text sofort; „Später“ (`keepOpen`) lässt das Banner stehen, „Jetzt neu laden“ und das X schließen es. Noch nicht im Browser gesehen: Login-Seite mit Banner, echte Nutzung durch TASK-040.
- Beim Bauen gab es eine Abweichung vom Plan: Ein Fehler in `onClick` wird ausdrücklich an `unhandledErrors.report` gemeldet (Aktion `banner-action`), statt als unbehandelte Ablehnung liegen zu bleiben. Es ist dieselbe zentrale Stelle, aber ohne Abhängigkeit von den globalen Listenern und mit einem Fake testbar.

### Decided

- Alle neun Abschnitte des Plans (`docs/development/plans/TASK-042_plan.md`) sind umgesetzt: `createBanners` mit Handle, Obergrenze, Warteschlange, `clear` und `configure`, `autoHideMs`, Config `banners.maxVisible`, `BannerHost` und `BannerView` mit X, Buttons, Host im `RootLayout`, `startApp` (Config anwenden, bei Abmeldung abräumen), Techdocs.
- Nachweis: `npm test` (86 Dateien, 1040 Tests), `npm run lint` und `npm run build` laufen fehlerfrei.
- Die offenen Punkte aus der Planung sind entschieden: Ein Update von `autoHideMs` startet den Timer neu, nur wenn `autoHideMs` im Patch steht; der Timer startet, wenn das Banner sichtbar wird; die Test-IDs sind `bannerHost`, `banner`, `bannerTitle`, `bannerMessage`, `bannerClose`, `bannerAction(index)`; `interfaces` hat den Abschnitt „Banner (Core-API)“.
- Der Task steht auf Awaiting confirmation, die Abnahme liegt beim Projektverantwortlichen.

### Open

- Das Abräumen bei der Abmeldung hängt als Abonnement in `startApp`; ob TASK-040 den Hinweis zur Abmeldung auf der Login-Seite zeigt, entscheidet sich dort.
