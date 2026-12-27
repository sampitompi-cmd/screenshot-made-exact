// Pure inventory rules. No demo data here, so a real backend can mirror them.
import type { Skin } from "@/lib/upgrader/types";

import type { InventoryItem, InventorySort, InventoryStats } from "./types";

/** Share of an item's value paid out when it is sold. */
export const SELL_RATE = 1;

export const SORTS: { id: InventorySort; label: string }[] = [
  { id: "expensive", label: "MOST EXPENSIVE" },
  { id: "cheapest", label: "CHEAPEST" },
  { id: "newest", label: "NEWEST" },
  { id: "oldest", label: "OLDEST" },
];

/** Identifies a skin regardless of wear. */
export const skinKey = (skin: Pick<Skin, "weapon" | "name">) => `${skin.weapon}|${skin.name}`;

/** BC received for selling the given items. */
export function sellValue(items: readonly Pick<Skin, "value">[]): number {
  return Math.floor(items.reduce((sum, item) => sum + item.value, 0) * SELL_RATE);
}

export function inventoryStats(items: readonly InventoryItem[], collectionSize: number): InventoryStats {
  return {
    totalItems: items.length,
    totalValue: items.reduce((sum, item) => sum + item.value, 0),
    collected: new Set(items.map(skinKey)).size,
    collectionSize,
  };
}

export function matchesQuery(item: Skin, query: string): boolean {
  const q = query.trim().toLowerCase();
  return q === "" || `${item.weapon} ${item.name} ${item.wear}`.toLowerCase().includes(q);
}

export function sortInventory(items: readonly InventoryItem[], sort: InventorySort): InventoryItem[] {
  const byDate = (a: InventoryItem, b: InventoryItem) => a.acquiredAt.localeCompare(b.acquiredAt);
  return [...items].sort((a, b) => {
    if (sort === "cheapest") return a.value - b.value || byDate(b, a);
    if (sort === "newest") return byDate(b, a) || b.value - a.value;
    if (sort === "oldest") return byDate(a, b) || b.value - a.value;
    return b.value - a.value || byDate(b, a);
  });
}
