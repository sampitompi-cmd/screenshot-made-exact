import type { Skin } from "@/lib/upgrader/types";

export type TradeStatus = "Pending" | "Accepted" | "Declined";
export const offerValue = (items: readonly Pick<Skin, "value">[]) =>
  items.reduce((sum, item) => sum + item.value, 0);
export const offerDifference = (yours: readonly Skin[], partner: readonly Skin[]) =>
  offerValue(partner) - offerValue(yours);
export function validateOffer(
  ids: readonly string[],
  inventory: readonly Skin[],
  partner: readonly Skin[],
): string | null {
  if (!ids.length || !partner.length) return "Both offers must contain at least one item.";
  if (
    new Set(ids).size !== ids.length ||
    ids.some((id) => !inventory.some((item) => item.id === id))
  )
    return "Some selected items are no longer available. Update your offer.";
  return null;
}
export function canRespond(direction: "incoming" | "outgoing", status: TradeStatus) {
  return direction === "incoming" && status === "Pending";
}
