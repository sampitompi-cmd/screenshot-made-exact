import { useSyncExternalStore } from "react";

import { inventoryService } from "@/lib/inventory/service";

/** Live view of the player's items and balance, plus selling. */
export function useInventory() {
  const state = useSyncExternalStore(
    inventoryService.subscribe,
    inventoryService.getState,
    inventoryService.getInitialState,
  );
  return {
    balance: state.balance,
    items: state.items,
    collectionSize: inventoryService.collectionSize,
    isDemo: inventoryService.isDemo,
    sell: inventoryService.sell,
  };
}
