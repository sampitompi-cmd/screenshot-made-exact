import type { Skin } from "@/lib/upgrader/types";

export interface InventoryItem extends Skin {
  /** When the item entered the inventory, ISO 8601. */
  acquiredAt: string;
}

export type InventorySort = "expensive" | "cheapest" | "newest" | "oldest";

export interface InventoryStats {
  totalItems: number;
  totalValue: number;
  /** Different skins owned, wear ignored. */
  collected: number;
  /** Different skins that exist on the platform. */
  collectionSize: number;
}
