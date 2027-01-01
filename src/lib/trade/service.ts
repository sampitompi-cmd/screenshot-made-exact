// Replace this adapter with authenticated server calls before enabling real trading.
// This session-only demonstration does NOT transfer items or BC.
import { inventoryService } from "@/lib/inventory/service";
import type { Skin } from "@/lib/upgrader/types";
import { DEMO_PARTNER_ITEMS } from "./demo-data";
import { canRespond, validateOffer, type TradeStatus } from "./engine";

export interface TradeOffer {
  id: string;
  direction: "incoming" | "outgoing";
  partner: string;
  yours: Skin[];
  theirs: Skin[];
  status: TradeStatus;
  createdAt: string;
}
export interface TradeService {
  readonly isDemo: boolean;
  readonly partnerItems: Skin[];
  getState(): readonly TradeOffer[];
  getInitialState(): readonly TradeOffer[];
  subscribe(listener: () => void): () => void;
  send(ids: readonly string[]): string | null;
  previewIncoming(): string | null;
  respond(id: string, status: "Accepted" | "Declined"): string | null;
}
export class DemoTradeService implements TradeService {
  readonly isDemo = true;
  readonly partnerItems = DEMO_PARTNER_ITEMS;
  private readonly initial: readonly TradeOffer[] = [];
  private state: readonly TradeOffer[] = this.initial;
  private listeners = new Set<() => void>();
  getState = () => this.state;
  getInitialState = () => this.initial;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(next: readonly TradeOffer[]) {
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }
  private create(direction: TradeOffer["direction"], yours: Skin[]) {
    this.publish([
      {
        id: crypto.randomUUID(),
        direction,
        partner: "Demo partner",
        yours: yours.map((item) => ({ ...item })),
        theirs: this.partnerItems.map((item) => ({ ...item })),
        status: "Pending",
        createdAt: new Date().toISOString(),
      },
      ...this.state,
    ]);
  }
  send = (ids: readonly string[]) => {
    const items = inventoryService.getState().items;
    const error = validateOffer(ids, items, this.partnerItems);
    if (error) return error;
    this.create(
      "outgoing",
      items.filter((item) => ids.includes(item.id)),
    );
    return null;
  };
  previewIncoming = () => {
    const item = inventoryService.getState().items[0];
    if (!item) return "Your inventory is empty. No demo exchange can be previewed.";
    if (this.state.some((offer) => canRespond(offer.direction, offer.status)))
      return "Respond to the current incoming demo offer first.";
    this.create("incoming", [item]);
    return null;
  };
  respond = (id: string, status: "Accepted" | "Declined") => {
    const offer = this.state.find((item) => item.id === id);
    if (!offer || !canRespond(offer.direction, offer.status))
      return "Only pending incoming offers can be accepted or declined.";
    if (status === "Accepted") {
      const error = validateOffer(
        offer.yours.map((item) => item.id),
        inventoryService.getState().items,
        offer.theirs,
      );
      if (error) return error;
    }
    this.publish(this.state.map((item) => (item.id === id ? { ...item, status } : item)));
    return null;
  };
}
export const tradeService: TradeService = new DemoTradeService();
