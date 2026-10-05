# TASK-001 — Patienten-Domäne klären und spezifizieren

## 2026-10-02 — Gewählter Patient in der URL (aus TASK-015)

### Discussed

- Im alten Code legen `PatientTable.tsx` und `ProcessOverviewMainView.tsx` den Patienten per `setCurPatient` in den Store und springen dann nach `/Details` ohne PIZ; ein Neuladen verliert den Patienten (Verstoß gegen Regel 4.2). Nur der Weg über `?piz=` überlebt ein Neuladen.

### Open

- Soll der gewählte Patient Teil der URL sein (z. B. Query `?piz=`), damit die Detailansicht ein Neuladen übersteht? Wenn ja: wie der Core ihn aus der URL liest und Plugins ihn setzen.
