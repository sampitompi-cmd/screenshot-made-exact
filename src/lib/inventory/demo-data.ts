// DEMO DATA ONLY. The inventory reuses the Upgrader's fictional skins until a
// real backend is connected. Nothing here is a real item, price or account.
import { DEMO_INVENTORY, DEMO_TARGETS } from "@/lib/upgrader/demo-data";
import type { Skin } from "@/lib/upgrader/types";

import { skinKey } from "./engine";
import type { InventoryItem } from "./types";

const EXTRA_IDS = [
  "tgt-gloves-FT",
  "tgt-awp-FT",
  "tgt-m4a4-FT",
  "tgt-r8-FT",
  "tgt-m4a1s-MW",
  "tgt-usp-MW",
  "tgt-p90-MW",
  "tgt-glock-FN",
];

const NEWEST = Date.UTC(2026, 11, 26, 18, 0);
const STEP_MS = 37 * 60 * 60 * 1000;

const owned: Skin[] = [
  ...DEMO_INVENTORY,
  ...DEMO_TARGETS.filter((s) => EXTRA_IDS.includes(s.id)).map((s) => ({
    ...s,
    id: s.id.replace("tgt-", "inv-"),
  })),
];

// Spread acquisition dates so NEWEST / OLDEST differ from the price order.
export const DEMO_ITEMS: InventoryItem[] = owned.map((skin, i) => ({
  ...skin,
  acquiredAt: new Date(NEWEST - ((i * 7) % owned.length) * STEP_MS).toISOString(),
}));

export const DEMO_COLLECTION_SIZE = new Set(DEMO_TARGETS.map(skinKey)).size;
