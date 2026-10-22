# TASK-071 — Unterformular-Einträge kopieren

## State

Umgesetzt und gemergt (modularRefactor, 8eb544dc): Ein gespeicherter Eintrag lässt sich im Formular kopieren. Die Kopie ist ein neuer, ungespeicherter Eintrag mit den Werten des gespeicherten Originals und ohne dessen eigene Unterformular-Einträge; eindeutige Felder behalten den Wert, die vergebenen Werte werden sofort geladen. Dabei wurde ein Fehler aus TASK-070 behoben (abgelehnter Wechsel hinterließ einen Eintrag im Baum). Tests, `tsc`, ESLint grün. Offen: Prüfung gegen das echte Backend.

State confirmed after entry 2026-10-22 — Umsetzung: Einträge kopieren (8986f686884f)

## 2026-10-22 — Umsetzung: Einträge kopieren

### Discussed

- Wie weit wird kopiert: Werte des gespeicherten Originals oder auch ungespeicherte Änderungen?
- Was passiert mit eindeutigen Feldern in der Kopie? Der Wert des Originals wäre ein Duplikat; geprüft wird erst beim Anklicken des Felds (TASK-069).
- Beim Lesen des Codes fiel auf: Lehnt der Nutzer die Rückfrage des Cores nach „Neuer Eintrag“ ab, blieb ein ungespeicherter Eintrag im Baum (Fehler aus TASK-070).

### Decided

- Kopiert wird der gespeicherte Stand des Originals; ungespeicherte Änderungen des Originals gehören nicht zur Kopie, die Rückfrage des Cores kündigt das vorher an.
- Eindeutige Felder behalten den Wert des Originals (Entscheidung des Owners, 23.10.; Empfehlung war, sie zu leeren). Dafür lädt der Editor beim Anlegen der Kopie sofort die vergebenen Werte und zeigt die Fehler aller Felder von Anfang an.
- Die Kopie ist ein vorläufiger Eintrag wie ein neuer (TASK-070), mit eigenem Startformular (`seed`); der Knopf „Kopieren“ steht im Formular eines gespeicherten Eintrags, nicht bei „nur ein Eintrag“.
- Ein vorläufiger Eintrag hängt nur im Baum, solange er der gewählte Knoten ist; damit ist der Fehler aus TASK-070 behoben.

### Open

- Gegen das echte Backend ungeprüft: Nimmt es eine Kopie mit denselben `field_id`s wie das Original an (der Altcode kopierte so)?
- Wer speichert, bevor die vergebenen Werte geladen sind, wird bei eindeutigen Feldern nicht gehalten.
