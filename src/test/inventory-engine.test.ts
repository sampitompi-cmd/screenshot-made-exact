import { describe, expect, it } from "vitest";

import { inventoryStats, matchesQuery, sellValue, sortInventory } from "@/lib/inventory/engine";
import type { InventoryItem } from "@/lib/inventory/types";

const item = (id: string, name: string, value: number, acquiredAt: string, wear = "FN"): InventoryItem => ({
  id,
  weapon: "AK-47",
  name,
  rarity: "covert",
  wear,
  value,
  image: "",
  acquiredAt,
});

const items = [
  item("a", "Amber Vein", 500, "2026-12-03T10:00:00.000Z"),
  item("b", "Amber Vein", 200, "2026-12-20T10:00:00.000Z", "BS"),
  item("c", "Frostline", 900, "2026-12-10T10:00:00.000Z"),
];

describe("inventory rules", () => {
  it("pays the full value of every sold item", () => {
    expect(sellValue(items)).toBe(1600);
    expect(sellValue([])).toBe(0);
  });

  it("counts items, total value and different skins collected", () => {
    expect(inventoryStats(items, 12)).toEqual({
      totalItems: 3,
      totalValue: 1600,
      collected: 2,
      collectionSize: 12,
    });
  });

  it("sorts by price and by date in both directions", () => {
    const ids = (sort: Parameters<typeof sortInventory>[1]) => sortInventory(items, sort).map((i) => i.id);
    expect(ids("expensive")).toEqual(["c", "a", "b"]);
    expect(ids("cheapest")).toEqual(["b", "a", "c"]);
    expect(ids("newest")).toEqual(["b", "c", "a"]);
    expect(ids("oldest")).toEqual(["a", "c", "b"]);
  });

  it("searches by weapon, name or wear, ignoring case", () => {
    expect(items.filter((i) => matchesQuery(i, "frost")).map((i) => i.id)).toEqual(["c"]);
    expect(items.filter((i) => matchesQuery(i, " bs ")).map((i) => i.id)).toEqual(["b"]);
    expect(items.filter((i) => matchesQuery(i, "")).length).toBe(3);
  });
});
