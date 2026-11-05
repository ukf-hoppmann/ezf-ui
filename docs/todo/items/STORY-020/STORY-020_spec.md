# STORY-020 — Entfernte Elemente anzeigen und wiederherstellen

Stand: 2026-11-05 (nach dem UI-Umbau geprüft). Entscheidungen: Notizen von `TASK-081` (Thema 8);
Ort der Anzeige geändert in `TASK-099` (Thema 5).
Baut auf `STORY-017` und `STORY-018` auf; Layout nach Spec `TASK-099` (umgesetzt in `STORY-022`).

## 1. Ziel

Entfernte (deaktivierte) Formulare und Felder lassen sich wiederfinden und
zurückholen, an ihren alten Platz oder in ein anderes Formular.

## 2. Verhalten

- Bereich „Entfernt“ als eigenes Paper in der rechten Spalte, unter
  „Eigenschaften“, aufklappbar, mit Anzahl in der Überschrift („Entfernt (3)“).
  Er zeigt die entfernten Elemente der ganzen Vorlage, gruppiert nach
  „Formulare“ und „Felder“. Ohne entfernte Elemente ist er zugeklappt bzw.
  zeigt einen kurzen Hinweis. Ein Klick auf einen Eintrag hat keine Wirkung.
- „Formulare“ enthält nur entfernte Hauptformulare. Unterformulare stehen nie
  dort: Feld und Unterformular hängen untrennbar zusammen, ein Unterformular
  wird über sein Feld entfernt und wiederhergestellt.
- „Felder“ enthält (mit dem Formular, aus dem sie stammen)
  - einzeln entfernte Felder, auch Formular-Felder mit ihrem Unterformular
    (ein Eintrag), und
  - die aktiven Felder eines entfernten Hauptformulars; sie bleiben aktiv,
    kommen mit dem Formular zurück und sind hier, damit sie nicht verloren
    gehen.
- Baum und Feldliste zeigen nur aktive Elemente; kein Schalter
  „Entfernte anzeigen“, kein Einblenden am Platz.
- „Wiederherstellen“ am Eintrag stellt das Element an seinem alten Platz her
  (die Reihenfolge bleibt dafür erhalten, Spec `STORY-017` 5.3). Bei einem
  Feld, dessen Formular entfernt ist, ist der Knopf ausgegraut mit dem
  Hinweis: Feld auf ein Formular im Baum ziehen oder das Formular
  wiederherstellen.
- Mit dem Hauptformular kommen seine Felder zurück, mit dem Formular-Feld
  sein Unterformular.
- Ein Feld (auch Formular-Feld mit seinem Unterformular) lässt sich aus dem
  Bereich auf jedes aktive Formular im Baum oder in die Feldliste der Mitte
  (an eine Stelle) ziehen, Unterformulare
  eingeschlossen. Es wird dort am Ende eingefügt (dieselbe Funktion wie
  Verschieben) und ist aktiv; ein Feld eines entfernten Formulars gehört dann
  dem neuen Formular, das alte Formular bleibt entfernt. Auf entfernte
  Formulare kann nichts abgelegt werden.
- Umwandlung beim Ziehen, wie bei der Palette. Das Formular wird echt
  umgehängt, nicht kopiert: `form_id` und alle Ids darunter bleiben, damit
  vorhandene Werte nicht verloren gehen und ein ausgefülltes Hauptformular als
  ausgefülltes Unterformular wiedergefunden wird (und umgekehrt).
  - Ein entferntes Hauptformular in die Feldliste eines Formulars: es bekommt
    einen Elternteil. Dafür entsteht ein neues Formular-Feld (neue `field_id`,
    `child_form_id` = die `form_id`), und das Formular hängt als dessen
    Unterformular daran.
  - Ein entferntes Formular-Feld auf die Hauptformulare im Baum: sein
    Unterformular verliert den Elternteil und wird Hauptformular. Das leere
    Formular-Feld bleibt inaktiv in der Vorlage, steht aber nicht im Bereich
    „Entfernt“, denn ohne Unterformular gibt es nichts mehr, was man
    wiederherstellen könnte.
  - Nur Formular-Felder mit der Feld-Option `single_child_formvalue` („Einzelnes
    Kindformular“, im Builder der Schalter „Einzelner Eintrag“; höchstens ein
    Eintrag), lassen
    sich zum Hauptformular machen: ein Hauptformular zeigt nur einen Wert, ein
    Feld mit mehreren Einträgen ginge dabei verloren. Andere Formular-Felder
    sind im Bereich nicht auf die Hauptformulare ablegbar.
  Das Backend soll das können; sonst wird nachgebessert (Absicht des Owners,
  2026-11-05). Umgesetzt in dieser Story, mit den Funktionen der Palette
  (Formular auf den Baum = Hauptformular, in die Feldliste = Formular-Feld).
- Tastaturweg: Menü „Wiederherstellen in …“ mit den aktiven Formularen, nur
  wenn der Aufwand klein ist und Optik und Mausbedienung nicht leiden;
  Hauptbedienung bleibt die Maus.
- Entfernen eines nie gespeicherten Elements löscht es (es wird nicht
  inaktiv und taucht nicht im Bereich auf); nur einmal gespeicherte Elemente
  werden inaktiv. Erweitert „gelöscht wird nie“ aus `STORY-017` 5.3.
- Optionen einer Auswahl werden weiter im Eigenschaftsbereich aktiviert.
- Ein gleiches Label nach dem Wiederherstellen ist ein normaler Prüffehler
  (Vorlagenmodell), sichtbar am Element; Speichern ist gesperrt.

## 3. Abnahme

1. Der Bereich „Entfernt“ listet entfernte Hauptformulare und Felder
   gruppiert (Unterformulare nur über ihr Feld); Baum und Feldliste zeigen
   sie nicht.
2. Wiederherstellen am alten Platz für Hauptformulare und Felder; mit Inhalt.
3. Ein Feld eines entfernten Formulars lässt sich aus dem Bereich in ein
   aktives Formular im Baum (auch Unterformular) ziehen; das Formular bleibt
   entfernt, das Feld ist aktiv im neuen Formular.
4. Die Umwandlung beim Ziehen funktioniert in beide Richtungen, mit gleichbleibenden Ids; Formular-Felder mit mehreren Werten sind davon ausgenommen.
5. Nie gespeicherte Elemente verschwinden beim Entfernen ganz.
6. Tests; Test-IDs nach Regel 7.

## 4. Anknüpfung an den Bestand (Stand 2026-11-05)

- Rechte Spalte: `EditorColumns` hat sie als eigene Spalte mit `PropertiesPanel`
  in einem `EditorPanel`; „Entfernt“ wird ein zweites `EditorPanel` darunter.
  Die Spalte hat feste Höhe; zugeklappt braucht „Entfernt“ nur die Kopfzeile,
  aufgeklappt teilt es sich die Höhe mit „Eigenschaften“, beide scrollen in
  ihrem Paper. Im Vorschau-Modus fehlt die Spalte.
- Modell (`model/edit.ts`) kann schon: `removeForm`/`restoreForm` (Hauptformular,
  Felder bleiben aktiv), `removeField`/`restoreField` (mit Unterformular),
  `moveField` (aktiviert, hängt ans Ende). Die Aktionen des Entwurfs
  (`useTemplateDraft`) entstehen aus den Funktionen des Modells automatisch.
- Ziehen: `DragData` (`dnd/dragData.ts`) bekommt Arten für entfernte Hauptformulare
  und Felder; Ziele sind `formTarget` (Zeile im Baum), `fieldList`/`field`
  (Feldliste der Mitte, an einer Stelle, Palette-Logik; beschlossen 2026-11-05) und für die Umwandlung `formGap` (Baum). Bisher
  nimmt `canDrop` bei vorhandenen Feldern nur `formTarget` an.
- Löschen nie gespeicherter Elemente: Der Entwurf kennt den gespeicherten
  Stand (`saved` in `TemplateDraftProvider`). Entfernt der Nutzer ein Element,
  das dort nicht vorkommt, löscht die Aktion es wirklich (neue Modellfunktionen);
  sonst setzt sie `active: false`. Betrifft `FieldSettings`, `FormTree`,
  `FormEditorPanel`.
