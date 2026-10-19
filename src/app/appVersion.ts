// Only the one field: Vite takes named imports of JSON apart, so nothing else of package.json lands in the bundle.
import { version } from "../../package.json";

/** The version of this frontend build, as `package.json` names it (the deployment raises it). */
export const appVersion: string = version;
