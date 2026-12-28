import type { InventoryItem } from "@/lib/inventory/types";

export interface BankDeposit {
  /** The inventory item held by the bank; it goes back unchanged on take out. */
  item: InventoryItem;
  /** Time counted towards the current 24-hour window, in ms. */
  accruedMs: number;
  /** BC earned and not yet collected (fractions included). */
  earned: number;
  /** Timestamp (ms) up to which earnings have been counted. */
  lastTick: number;
}
