import { createUnsavedChanges } from "./createUnsavedChanges";

/**
 * The central register of unsaved changes of the application. Pages report
 * through `useUnsavedChanges`; the navigation guard of the core holds a change
 * of path until the user has answered.
 */
export const unsavedChanges = createUnsavedChanges();
