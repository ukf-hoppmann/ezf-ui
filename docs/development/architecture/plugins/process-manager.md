# Scope: plugins/process-manager

<!-- Rules for the form engine and the process tree of `process-manager`.
Applies also to `process-builder`, which uses the engine through the public
API of `process-manager`. Applies in addition to ../../architecture.md and
../plugins.md. -->

## Rules

### 1. Form engine

1. The engine (`FormView`, `fieldRegister`, `validateForm`) has no store and
   no backend; data comes in and changes go out through its interface.
2. Validation returns the reason per `field_id` (`required`, `regex`,
   `unique`), never field labels.
3. A pattern is checked only for a filled value; an empty required field
   gets the required check.
4. Field data holds patterns as text; the engine builds the `RegExp`.

### 2. Process tree

1. The skeleton of a process (`getProcessTree`) delivers finished labels of
   subform entries; components do not build labels or fetch entries for
   them.
2. Choices show their option text, booleans "Ja"/"Nein"; `false` and `0` are
   shown, not dropped.
