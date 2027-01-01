import { describe, expect, it } from "vitest";
import { canRespond, offerDifference, offerValue, validateOffer } from "@/lib/trade/engine";
import { DEMO_INVENTORY, DEMO_TARGETS } from "@/lib/upgrader/demo-data";
import { DemoTradeService } from "@/lib/trade/service";
import { inventoryService } from "@/lib/inventory/service";

describe("trade offer rules", () => {
  it("sums both sides and reports partner minus player", () => {
    expect(offerValue([{ value: 10 }, { value: 20 }])).toBe(30);
    const yours = DEMO_INVENTORY.slice(0, 2);
    const theirs = DEMO_TARGETS.slice(0, 1);
    expect(offerDifference(yours, theirs)).toBe(offerValue(theirs) - offerValue(yours));
  });
  it("requires items on both sides and available unique player items", () => {
    const item = DEMO_INVENTORY[0]!;
    expect(validateOffer([], DEMO_INVENTORY, DEMO_TARGETS)).not.toBeNull();
    expect(validateOffer([item.id], DEMO_INVENTORY, [])).not.toBeNull();
    expect(validateOffer(["missing"], DEMO_INVENTORY, DEMO_TARGETS)).not.toBeNull();
    expect(validateOffer([item.id, item.id], DEMO_INVENTORY, DEMO_TARGETS)).not.toBeNull();
    expect(validateOffer([item.id], DEMO_INVENTORY, DEMO_TARGETS)).toBeNull();
  });
  it("only pending incoming offers can be answered", () => {
    expect(canRespond("incoming", "Pending")).toBe(true);
    expect(canRespond("outgoing", "Pending")).toBe(false);
    expect(canRespond("incoming", "Accepted")).toBe(false);
    expect(canRespond("incoming", "Declined")).toBe(false);
  });
  it("sending and accepting demonstrations never transfers items or balance", () => {
    const service = new DemoTradeService();
    const before = inventoryService.getState();
    expect(service.send([before.items[0]!.id])).toBeNull();
    const outgoing = service.getState()[0]!;
    expect(outgoing.status).toBe("Pending");
    expect(service.respond(outgoing.id, "Accepted")).not.toBeNull();
    expect(service.previewIncoming()).toBeNull();
    const incoming = service.getState()[0]!;
    expect(service.respond(incoming.id, "Accepted")).toBeNull();
    expect(service.getState()[0]!.status).toBe("Accepted");
    expect(service.respond(incoming.id, "Declined")).not.toBeNull();
    expect(inventoryService.getState()).toBe(before);
    expect(service.previewIncoming()).toBeNull();
    expect(service.respond(service.getState()[0]!.id, "Declined")).toBeNull();
    expect(service.getState()[0]!.status).toBe("Declined");
  });
});
