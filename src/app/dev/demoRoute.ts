/** `?demo=dialogs` asks for the dialog demo page (development mode only, see `main.tsx`). */
export function isDialogDemoRequested(search: string): boolean {
	return new URLSearchParams(search).get("demo") === "dialogs";
}
