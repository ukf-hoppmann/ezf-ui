# Konfiguration

<!-- Jede Einstellung mit Typ, Standardwert, ob sie Pflicht ist, und ihrer Wirkung. -->

## Die zwei Config-Dateien

Die Konfiguration liegt in zwei Dateien, beide in `public/`, nicht gebündelt, neben der Anwendung (`/config.json`, `/plugins.json`) und ohne Build änderbar; der Browser lädt sie ohne Zwischenspeicher, eine Änderung gilt nach dem nächsten Neuladen. Beide liegen im Git, damit sie auf jedem Rechner sofort vorhanden sind; `config.json` darf deshalb nichts Geheimes enthalten. Jede Umgebung (Deployment) bringt bei Bedarf ihre eigenen mit. Die Vorlagen sind `configs/config.example.json` und `configs/plugins.example.json`; sie werden nach `public/` kopiert und angepasst. Ein Test stellt sicher, dass beide Vorlagen zum Schema passen. Beide Dateien kommen durch die Schnittstelle `ConfigSource` in den Core; die Quelle ist austauschbar (später kann ein Endpunkt des Backends die Plugin-Auswahl liefern, NOTE-004).

| Datei | Geladen | Abschnitte | Schema |
|---|---|---|---|
| `config.json` (App-Config) | immer, als Erstes | `api` (Pflicht), `logging`, `banners`, `links` | `src/core/config/appConfig.schema.json` |
| `plugins.json` (Plugin-Auswahl) | erst nachdem die Anmeldung geprüft ist und der Nutzer angemeldet ist | `plugins` (Pflicht), `navigation` | `src/core/config/pluginSelection.schema.json` |

Ohne Anmeldung wird `plugins.json` nicht geladen und kein Plugin-Code geladen (Regel plugins 1.5). Beide Schemas sind JSON Schema Draft-07, geprüft mit `ajv`; weitere Felder sind auf jeder Ebene nicht erlaubt (ein Abschnitt der einen Datei in der anderen ist ungültig). Ist eine Datei nicht erreichbar, kein JSON (auch leer) oder schemawidrig, startet die Anwendung nicht: Es erscheint der Hinweis „Die Anwendung ist falsch konfiguriert. Bitte wenden Sie sich an den Support.“ mit Code und Fehlerliste in den technischen Details. Fehler in `config.json` haben die Log-Aktion `load-config`, Fehler in `plugins.json` `load-plugin-selection`.

## `config.json`, Abschnitt `api`

Mindestens nötig ist `{ "api": { "url": "https://backend.et.localhost" } }`.

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `api` | Objekt | – | ja | Das Backend, mit dem die Anwendung spricht. |
| `api.url` | Text | – | ja | Vollständige Adresse des Backends ohne Schrägstrich am Ende, mit `http://` oder `https://`, ohne Query und Fragment, z. B. `https://backend.et.localhost` oder `http://localhost:8081/ezfBackend`. Die Adresse eines Endpunkts ist `<url>/<endpunkt>`. Das Schema prüft die Form mit einem Muster. |
| `api.returnToMaxAgeMinutes` | ganze Zahl ≥ 1 | 10 | nein | Wie lange die vor dem Login gemerkte Adresse (siehe `interfaces`, „Anmeldung“) gilt, in Minuten. Ein Wert über der Gültigkeit des Status-Cookies des Backend-Logins (10 Minuten) bringt nichts. |
| `api.connection` | Objekt | – | nein | Was die Anwendung tut, wenn das Backend nicht antwortet (siehe `interfaces`, „Verbindungsverlust“). Alle Felder sind optional, weitere sind nicht erlaubt. |
| `api.connection.failuresBeforeWarning` | ganze Zahl ≥ 1 | 1 | nein | Wie viele gescheiterte Verbindungstests in Folge, bis die Warnung erscheint. Das Testen läuft unabhängig davon ab dem ersten Fehlschlag. |
| `api.connection.retryIntervalSeconds` | ganze Zahl ≥ 1 | 5 | nein | Abstand zwischen dem Ende eines Verbindungstests und dem Beginn des nächsten, in Sekunden; ein Test ohne Antwort gilt nach dieser Zeit als gescheitert. Gilt auch beim Start. |
| `api.connection.logoutAfterSeconds` | ganze Zahl ≥ 1 | 300 | nein | Wie lange der Verbindungstest durchgehend nicht gelingen darf, gezählt ab dem ersten gescheiterten Test, bevor die Anwendung lokal abmeldet, in Sekunden. Gilt im Betrieb, nicht beim Start (dort wartet die App ohne Ende). Zum Ausprobieren in der eigenen `public/config.json` niedrig setzen, z. B. 20. |

Beispiel:

```json
{
  "api": {
    "url": "https://backend.et.localhost",
    "returnToMaxAgeMinutes": 10,
    "connection": { "failuresBeforeWarning": 1, "retryIntervalSeconds": 5, "logoutAfterSeconds": 300 }
  },
  "logging": {
    "outputs": { "console": { "level": "warn" } }
  }
}
```

## `plugins.json`, Abschnitt `plugins`

Mindestens nötig ist `{ "plugins": {} }`.

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `plugins` | Objekt | – | ja | Schalter je Plugin; `{}` ist gültig. |
| `plugins.<id>` | Objekt | – | nein | Die Plugin-ID in kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`), gleich dem Ordnernamen unter `src/plugins/`. Ein Plugin, das nicht genannt ist, gilt als abgeschaltet. Eine ID ohne Plugin (auch mit `enabled: false`) stoppt den Start (`config-unknown-plugin`). |
| `plugins.<id>.enabled` | Wahrheitswert | – | ja, wenn das Plugin genannt ist | Schaltet das Plugin an oder aus. Ein eingeschaltetes Plugin ist nur aktiv, wenn alle Plugins in seinen `requires` aktiv sind; sonst bleibt es inaktiv, ohne dass die App ausfällt. Abgeschaltete Plugins werden nicht geladen. |
| `plugins.<id>.features` | Objekt (Feature-ID → Wahrheitswert) | – | nein | Schaltet einzelne Features des Plugins an oder aus (Architekturregel plugins 1.6); auch bei `enabled: false` erlaubt. Die Schlüssel sind frei, nur ein leerer Schlüssel ist ungültig; ein Wert, der kein Wahrheitswert ist, stoppt den Start (`config-invalid`). Das Schema prüft nicht, ob ein Schlüssel zu einem Feature des Plugins gehört; das wertet der Core aus (Regel plugins 3.3, TASK-058). |
| `plugins.<id>.settingsFiles` | Objekt (Name der Einstellung → Pfad) | – | nein | Legt Einstellungen in eigene Dateien, damit `plugins.json` nur Plugins und Features nennt. Der Pfad gilt relativ zu `plugins.json` (liegt im selben Ordner, z. B. `public/`), ohne führenden `/` und ohne `..`, erlaubt sind `a-zA-Z0-9._/-`. Die Datei enthält genau den Wert dieser einen Einstellung, ohne Hülle (bei `variantPaper`: `{ "slots": [...] }`). Der Core lädt die Datei beim Start und setzt den Inhalt als Wert unter `settings` ein; danach wird er wie jede Einstellung gegen das Schema des Plugins geprüft. Mehrere Einstellungen oder Dateien sind ein Eintrag je Einstellung; eine Datei darf mehrfach genannt werden. Dieselbe Einstellung darf nicht zugleich in `settings` und `settingsFiles` stehen, verschiedene Einstellungen dürfen nebeneinander stehen. Auch bei `enabled: false` erlaubt. Eine Datei, die fehlt, kein JSON enthält oder im Konflikt mit `settings` steht, macht nur dieses Plugin `failed` (`settings-file-unreachable`, `settings-file-not-json`, `settings-file-conflict`), die davon abhängigen `blocked`; die App läuft weiter. Ein ungültiger Pfad stoppt den Start mit `config-invalid`. |
| `plugins.<id>.settings` | Objekt | Vorgaben des Plugins | nein | Einstellungen des Plugins (Architekturregel plugins 3.2); auch bei `enabled: false` erlaubt. Das Schema der Datei verlangt nur ein Objekt (alles andere stoppt den Start mit `config-invalid`); den Inhalt prüft der Core beim Laden gegen das Einstellungs-Schema (`settingsSchema`) der Plugin-Definition und füllt dessen Vorgaben (`default`) ein. Ungültige Einstellungen (auch ein Wert aus einer Datei von `settingsFiles`; die Meldung nennt dann die Datei) machen nur dieses Plugin `failed` (`settings-invalid`) und die davon abhängigen `blocked`; die App läuft weiter. Ein Plugin ohne `settingsSchema` hat keine Einstellungen, ein Eintrag hier wird ignoriert. Welche Einstellungen ein Plugin kennt, steht in der Tabelle „Einstellungen der Plugins“. |
| `navigation` | Objekt | – | nein | Siehe Abschnitt „`navigation`“. |

Features der Plugins (nicht eingetragen heißt aus):

| Plugin | Feature | Schaltet |
|---|---|---|
| `process-manager` | `processes` | Eintrag „Prozesse“ in der Sidebar der Übersicht mit seiner Seite |
| `process-manager` | `process-overview` | Eintrag „Prozessübersicht“ in der Sidebar der Übersicht mit seiner Seite |
| `molecular-data` | `filter` | Eintrag „Filter“ in der Sidebar des Tabs „Genetics“ mit seiner Seite (Abschnitt „Patienten“: je Patient ein Paper mit Analyse-Auswahl, Ladestand und Geladenem; Laden der gewählten Analysen) |
| `molecular-data` | `variants` | Eintrag „Varianten“ in der Sidebar des Tabs „Genetics“ mit seiner Seite (ein Paper je Variante, seitenweise). Ist das Feature aus, gibt es weder Sidebar-Eintrag noch Route; die Seite „Filter“ und das Laden bleiben unverändert |

`public/plugins.json` der Entwicklung schaltet beide Features von `process-manager` ein, das Plugin `process-builder` und die Features `filter` und `variants` von `molecular-data`. `molecular-data` braucht `patient`; ist es aus, ist auch der Tab „Genetics“ aus.

Einstellungen der Plugins (`plugins.<id>.settings`; ein Plugin legt sie in seiner Definition fest, siehe `interfaces.md`, „Aufbau eines Plugins“):

| Plugin | Einstellung | Typ | Standard | Wirkung |
|---|---|---|---|---|
| `process-builder` | `nameSeparator` | nicht leerer Text | `\|$\|` | Trenner, mit dem der Builder Namen von Formularen und Feldern aus den Labels bildet (`Prozess<T>Formular<T>…<T>Feld`). Er darf in keinem Namen oder Label vorkommen; ein Wechsel ändert beim nächsten Speichern die Namen aller Elemente einer Vorlage. Unbekannte Einstellungen oder ein leerer Trenner machen das Plugin `failed` (`settings-invalid`) |
| `molecular-data` | `variantPaper` | Objekt `{ "slots": [...] }` | eingebaute Standardkonfiguration (Slots Variante, Gen · HGVS, Folge, Häufigkeit, ClinVar, OMIM, ACMG · Vorhersage, Patient) | Welche Angaben ein Paper der Seite „Varianten“ zeigt, wie sie heißen und wie breit sie sind (siehe unten). Ein ungültiger Eintrag oder eine unbekannte Einstellung macht das Plugin `failed` (`settings-invalid`) |

`process-builder` hat keine Features und braucht `process-manager` (und damit `patient`); ist eines davon aus, ist auch der Builder aus. Wer ihn nutzen darf, steuert allein diese Config: wo er eingeschaltet ist, erscheint sein Eintrag „Builder“ im Tab „Prozesse“. `configs/plugins.example.json` führt ihn abgeschaltet auf.

Einstellung `variantPaper` von `molecular-data` (die Entwicklungs-Config legt sie in die Datei `public/molecular-data/variantPaper.json`, genannt in `settingsFiles`; sie ist zugleich die Vorlage für eigene Änderungen und gleicht der eingebauten Standardkonfiguration):

- `slots`: Liste der Slots in der Reihenfolge im Paper und in der Kopfzeile (mindestens einer). Ein Slot hat `id` (eindeutig, `a-z0-9-`; Teil der Test-ID, die Eindeutigkeit prüft das Schema nicht), optional `label` (je Sprache `de`, `en`, `fr`; fehlt die Sprache, gilt `de`, fehlt `label` ganz, gilt die Beschriftung der ersten Spalte aus dem Backend), optional `width` (CSS-Spurbreite in `px` oder `fr`, Standard `1fr`) und `fields` (mindestens ein Feld).
- Ein Feld hat `path` (Pfad der Spalte wie in `GET /getSnvColumns`, z. B. `["general", "hugo_symbol"]`), optional `display` und optional `label` (nur bei `flag` sichtbar). `display`: `text` (Standard), `strong` (hervorgehoben), `secondary` (klein, gedämpft), `chip` (Wert als Chip), `flag` (nur bei Wahrheitswerten: `true` zeigt das Label als Chip, sonst nichts).
- Jedes Feld steht auf einer eigenen Zeile. Mit `"inline": true` setzt es stattdessen die Zeile des Felds davor fort (so steht die Variante als `chr1:100.001 A>G` in einer Zeile). `prefix` und `suffix` sind Texte, die direkt vor und hinter dem Wert stehen (Leerzeichen zählen), entweder ein Text für alle Sprachen (`"CADD "`) oder einer je Sprache wie ein Label (`{ "de": "intern ", "en": "in-house " }`); ist der Wert leer, entfallen sie mit ihm. Bei `chip` stehen sie im Chip (`ACMG 4`), bei `flag` wirken sie nicht.
- Nur bei `chip`: `colors` färbt einen Chip je Wert mit einer Farbe des Themes (`default`, `primary`, `secondary`, `info`, `success`, `warning`, `error`), z. B. `{ "hom": "primary", "het": "info" }`; der Schlüssel ist der Wert ohne `prefix` und `suffix` in der Form, in der er erscheint (bei Zahlen `"4"`); ein Chip mit Farbe ist gefüllt, einer ohne bleibt umrandet. `"emptyDashed": true` zeigt einen leeren Wert als leeres, gestricheltes Kästchen (bei der Zygotie: der Patient trägt die Variante nicht, Wildtyp).
- `"*"` als zweites Glied eines `specific`-Pfads (`["specific", "*", "zygosity"]`) heißt „jeder geladene Patient“: der Slot erscheint dann einmal je Patient (Überschrift `Nachname, Vorname`, sonst PIZ, sonst die ersten 8 Zeichen der ID); ein solcher Slot zeigt nur Felder mit `"*"`.
- Pfade, die das Backend nicht liefert, und Slots ohne verbleibende Felder fallen weg. Zahlen, auch Positionen, erscheinen mit der Tausendertrennung der Sprache.
- Ohne Eintrag gilt die eingebaute Standardkonfiguration (`defaultPaperLayout` in `src/plugins/molecular-data/variants/paperLayoutSource.ts`).

In `plugins.json`:

```json
{
  "plugins": {
    "molecular-data": {
      "enabled": true,
      "features": { "filter": true, "variants": true },
      "settingsFiles": { "variantPaper": "molecular-data/variantPaper.json" }
    }
  }
}
```

In `molecular-data/variantPaper.json` (neben `plugins.json`; derselbe Inhalt dürfte auch inline unter `settings.variantPaper` stehen; gekürzt (ohne die Slots Häufigkeit, ClinVar und OMIM), die vollständige Datei liegt unter `public/molecular-data/variantPaper.json`):

```json
{
  "slots": [
    { "id": "variant", "label": { "de": "Variante", "en": "Variant", "fr": "Variant" }, "width": "180px",
      "fields": [
        { "path": ["variant", "chromosome"], "prefix": "chr" },
        { "path": ["variant", "start_position"], "inline": true, "prefix": ":" },
        { "path": ["variant", "reference_allele"], "inline": true, "prefix": " " },
        { "path": ["variant", "alt_allele"], "inline": true, "prefix": ">" },
        { "path": ["variant", "variant_type"], "display": "secondary" } ] },
    { "id": "gene", "label": { "de": "Gen · HGVS", "en": "Gene · HGVS", "fr": "Gène · HGVS" }, "width": "1.4fr",
      "fields": [
        { "path": ["general", "hugo_symbol"], "display": "strong" },
        { "path": ["general", "CChange"] },
        { "path": ["general", "AAChange"], "inline": true, "prefix": " · " },
        { "path": ["general", "transcript"], "display": "secondary" } ] },
    { "id": "consequence", "label": { "de": "Folge", "en": "Consequence", "fr": "Conséquence" }, "width": "1fr",
      "fields": [
        { "path": ["general", "sequence_ontology"] },
        { "path": ["general", "is_gene_positive_list"], "display": "flag",
          "label": { "de": "Positivliste", "en": "Positive list", "fr": "Liste positive" } },
        { "path": ["general", "is_oncogene"], "display": "flag", "inline": true,
          "label": { "de": "Onkogen", "en": "Oncogene", "fr": "Oncogène" } } ] },
    { "id": "classification", "label": { "de": "ACMG · Vorhersage", "en": "ACMG · Prediction", "fr": "ACMG · Prédiction" }, "width": "1fr",
      "fields": [
        { "path": ["general", "acmg_class"], "display": "chip", "prefix": "ACMG ",
          "colors": { "1": "success", "2": "success", "3": "default", "4": "warning", "5": "error" } },
        { "path": ["general", "cadd_phred"], "display": "secondary", "prefix": "CADD " },
        { "path": ["general", "revel"], "display": "secondary", "inline": true, "prefix": " · REVEL " } ] },
    { "id": "patient", "width": "120px",
      "fields": [
        { "path": ["specific", "*", "zygosity"], "display": "chip",
          "colors": { "hom": "primary", "het": "info", "loh": "warning" }, "emptyDashed": true } ] }
  ]
}
```

Beispiel mit Einstellungen:

```json
{
  "plugins": {
    "process-builder": { "enabled": true, "settings": { "nameSeparator": "|$|" } }
  }
}
```

Beispiel:

```json
{
  "plugins": {
    "example": { "enabled": false }
  },
  "navigation": {
    "start": "example/overview"
  }
}
```

Fehlercodes beim Laden (`ConfigError.code`, für beide Dateien):

| Code | Ursache |
|---|---|
| `config-unreachable` | Netzwerkfehler oder HTTP-Status außer 200 |
| `config-not-json` | Inhalt ist kein JSON, auch eine leere Datei |
| `config-invalid` | Schema verletzt; die Liste nennt je Fehler den Pfad (JSON Pointer) und die Meldung |
| `config-unknown-plugin` | `plugins` nennt IDs, zu denen es kein Plugin gibt; die Liste nennt je ID den Pfad `/plugins/<id>` (Log-Aktion `activate-plugins`) |

## `config.json`, Abschnitt `logging`

Der Abschnitt ist optional, ebenso jedes seiner Felder; weitere Felder sind nicht erlaubt. Das Teil-Schema liegt in `src/core/logging/logging.schema.json` und ist Teil des Schemas der App-Config. Der Core übergibt den Abschnitt nach dem Laden an `logging.configure`; fehlt er, gelten die Standardwerte.

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `logging.outputs.<name>` | Objekt | – | nein | Level einer Ausgabe (`console`, `backend`). Ersetzt die bisherigen Werte dieser Ausgabe; nicht genannte Ausgaben behalten ihre. Ein Name ohne registrierte Ausgabe wird gemerkt und gilt, sobald sie hinzukommt. |
| `logging.outputs.<name>.level` | `debug`, `info`, `warn`, `error` | Konsole: `debug` im Entwicklungsmodus, sonst `warn`; Backend: `warn` | ja, wenn die Ausgabe genannt ist | Mindest-Level der Ausgabe. |
| `logging.outputs.<name>.origins.<herkunft>` | Level | – | nein | Überschreibt das Mindest-Level für eine Herkunft (`core` oder Plugin-ID in kebab-case), in beide Richtungen. |
| `logging.limits.depth` | ganze Zahl ≥ 1 | 10 | nein | Ebenen verschachtelter Objekte und Listen in `data` und `error`. |
| `logging.limits.entries` | ganze Zahl ≥ 1 | 1000 | nein | Einträge je Objekt oder Liste. |
| `logging.limits.stringLength` | ganze Zahl ≥ 1 | 10 000 | nein | Zeichen je Zeichenkette. |

Überschreitungen werden gekürzt und mit `[truncated]` markiert. Nicht einstellbar sind die Länge der IDs und der Puffer von 500 Einträgen vor dem ersten `configure`.

Beispiel:

```json
{
  "logging": {
    "outputs": {
      "console": { "level": "warn", "origins": { "variant-filter": "debug" } },
      "backend": { "level": "warn" }
    },
    "limits": { "depth": 10, "entries": 1000, "stringLength": 10000 }
  }
}
```

## `config.json`, Abschnitt `banners`

Der Abschnitt ist optional, ebenso sein Feld; weitere Felder sind nicht erlaubt. Das Teil-Schema ist Teil von `src/core/config/appConfig.schema.json`. `startApp` übergibt den Abschnitt nach dem Laden an `banners.configure`; fehlt er, gilt der Standardwert.

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `banners` | Objekt | – | nein | Einstellungen für die Banner (unten mittig über der Seite) (siehe `interfaces`, „Banner“). |
| `banners.maxVisible` | ganze Zahl ≥ 1 | 20 | nein | Wie viele Banner gleichzeitig sichtbar sind; weitere warten und rücken nach, wenn eines schließt. Bereits sichtbare Banner bleiben. |

Beispiel:

```json
{
  "banners": { "maxVisible": 20 }
}
```

## `config.json`, Abschnitt `links`

Der Abschnitt ist optional, ebenso sein Feld; weitere Felder sind nicht erlaubt. Das Teil-Schema ist Teil von `src/core/config/appConfig.schema.json`. Nur `startApp` liest ihn und gibt ihn an das App-Menü weiter (siehe `interfaces`, „App-Menü“); die Adresse kann später aus dem Backend kommen, ohne dass sich das Menü ändert (Notizen von `TASK-020`).

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `links` | Objekt | – | nein | Feste Links im App-Menü. |
| `links.superset` | Text, beginnt mit `http://` oder `https://` | – | nein | Adresse von Superset. Ist sie gesetzt, bietet das App-Menü angemeldeten Nutzern „Superset öffnen“ an (neuer Tab); ohne sie gibt es den Eintrag nicht. |

Beispiel:

```json
{
  "links": { "superset": "https://superset.et.localhost" }
}
```

## `plugins.json`, Abschnitt `navigation`

Der Abschnitt ist optional, ebenso jedes seiner Felder; weitere Felder sind nicht erlaubt. Er legt fest, in welcher Reihenfolge Tabs erscheinen und wohin `/` führt. Eine Ansicht steht als `<Besitzer>/<Name>` ohne führenden Schrägstrich, also wie ihr Pfad ohne `/` am Anfang (siehe `interfaces`, „Navigation“). Das Teil-Schema steht in `src/core/config/pluginSelection.schema.json`.

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `navigation.start` | Text `<Besitzer>/<Name>` | erster Tab | nein | Die Ansicht, zu der `/` führt. Ist sie nicht verfügbar (unbekannt, Plugin abgeschaltet, ausgefallen), führt `/` zum ersten Tab; im Entwicklungsmodus steht eine Warnung im Log. Ein Eintrag einer Sidebar wird `<Host-ID>/<Host-Name>/<Besitzer>/<Name>` geschrieben. |
| `navigation.core.main` | Liste von `<Besitzer>/<Name>` | feste Regel | nein | Reihenfolge der Tabs: zuerst die genannten in dieser Reihenfolge, danach alle übrigen nach fester Regel (Core zuerst, dann Plugins nach ID, innerhalb eines Besitzers in der Reihenfolge seiner Definition). Unbekannte oder inaktive Einträge werden übersprungen; im Entwicklungsmodus steht eine Warnung im Log. Doppelte Einträge sind nicht erlaubt. |
| `navigation.<Besitzer>.<Name>` | Liste von `<Besitzer>/<Name>` | feste Regel | nein | Reihenfolge der Einträge einer Sidebar; der Schlüssel ist der Name der Stelle (`<Besitzer>.<Name>`, z. B. `example.hub`), die Einträge stehen als `<Besitzer des Eintrags>/<Name>`. Genannte Einträge zuerst, danach die übrigen nach fester Regel (zuerst die eigenen Einträge des Hosts, dann fremde nach Plugin-ID, je in der Reihenfolge der Definition). Unbekannte oder inaktive Einträge werden übersprungen; im Entwicklungsmodus steht eine Warnung im Log. Wohin ein Tab mit Sidebar ohne gewählten Eintrag führt, bestimmt der erste Eintrag dieser Reihenfolge. |

Beispiel:

```json
{
  "navigation": {
    "start": "example/overview",
    "core.main": ["example/overview"]
  }
}
```
