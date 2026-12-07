import { usePluginRegistry } from "./usePluginRegistry";
import type { SlotAction } from "./types";

/**
 * The actions of a slot (see `PluginRegistry.actions`): first those of the slot
 * owner, then the others by plugin id; none for an unknown slot. The owner of
 * the slot names `Extra` and checks those fields itself. The identity is stable
 * per registry and slot, since the registry cannot change. Needs a
 * `PluginRegistryProvider`.
 */
export function useSlotActions<Extra extends object = Record<string, unknown>>(slot: string): readonly SlotAction<Extra>[] {
	return usePluginRegistry().actions(slot) as readonly SlotAction<Extra>[];
}
