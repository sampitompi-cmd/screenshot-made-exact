// The single seam between the Inventory interface and whatever stores items.
// The page only talks to `inventoryService`. To go live, write a class that
// implements InventoryService with real server calls and export it here instead
// of DemoInventoryService. The demo must never be used for real items or money.
import { DEMO_BALANCE } from "@/lib/upgrader/demo-data";

import { DEMO_COLLECTION_SIZE, DEMO_ITEMS } from "./demo-data";
import { sellValue } from "./engine";
import type { InventoryItem } from "./types";

export interface InventoryState {
  balance: number;
  items: InventoryItem[];
}

export type SellResult = { ok: true; sold: number; earned: number } | { ok: false; reason: string };

export interface InventoryService {
  readonly isDemo: boolean;
  /** Different skins that exist on the platform, for the COLLECTION counter. */
  readonly collectionSize: number;
  subscribe(listener: () => void): () => void;
  getState(): InventoryState;
  /** State before any action in this session; used for the first server render. */
  getInitialState(): InventoryState;
  /** Sells the given items and adds their value to the balance. */
  sell(itemIds: readonly string[]): SellResult;
}

class DemoInventoryService implements InventoryService {
  readonly isDemo = true;
  readonly collectionSize = DEMO_COLLECTION_SIZE;
  private readonly initial: InventoryState = { balance: DEMO_BALANCE, items: DEMO_ITEMS };
  private state: InventoryState = this.initial;
  private readonly listeners = new Set<() => void>();

  getState = () => this.state;
  getInitialState = () => this.initial;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  sell = (itemIds: readonly string[]): SellResult => {
    const selling = this.state.items.filter((item) => itemIds.includes(item.id));
    if (selling.length === 0) return { ok: false, reason: "Select at least one item to sell." };
    const earned = sellValue(selling);
    this.state = {
      balance: this.state.balance + earned,
      items: this.state.items.filter((item) => !itemIds.includes(item.id)),
    };
    this.listeners.forEach((l) => l());
    return { ok: true, sold: selling.length, earned };
  };
}

export const inventoryService: InventoryService = new DemoInventoryService();
