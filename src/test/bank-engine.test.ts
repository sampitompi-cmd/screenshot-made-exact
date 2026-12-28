import { describe, expect, it } from "vitest";

import {
  MAX_ACCRUAL_MS,
  accrue,
  collectAll,
  hourlyEarning,
  newDeposit,
  remainingMs,
  totalCollectable,
  totalHourly,
} from "@/lib/bank/engine";
import type { InventoryItem } from "@/lib/inventory/types";

const HOUR = 60 * 60 * 1000;
const skin = (id: string, value: number): InventoryItem => ({
  id,
  weapon: "AK-47",
  name: "Amber Vein",
  rarity: "covert",
  wear: "FN",
  value,
  image: "",
  acquiredAt: "2026-12-01T00:00:00.000Z",
});

describe("bank rules", () => {
  it("earns 0.56% of the skin's value per hour, and 2x while online", () => {
    expect(hourlyEarning(100_000, false)).toBeCloseTo(560);
    expect(hourlyEarning(100_000, true)).toBeCloseTo(1120);
    const offline = accrue(newDeposit(skin("a", 100_000), 0), 3 * HOUR, false);
    const online = accrue(newDeposit(skin("a", 100_000), 0), 3 * HOUR, true);
    expect(offline.earned).toBeCloseTo(1680);
    expect(online.earned).toBeCloseTo(3360);
  });

  it("stops earning after 24 hours", () => {
    const d = accrue(newDeposit(skin("a", 100_000), 0), 40 * HOUR, false);
    expect(d.earned).toBeCloseTo(560 * 24);
    expect(d.accruedMs).toBe(MAX_ACCRUAL_MS);
    expect(remainingMs(d)).toBe(0);
    expect(accrue(d, 60 * HOUR, true).earned).toBeCloseTo(560 * 24);
    expect(totalHourly([d], true)).toBe(0);
  });

  it("pays the same earnings only once and restarts the 24 hours", () => {
    const deposits = [
      accrue(newDeposit(skin("a", 100_000), 0), 2 * HOUR, false),
      accrue(newDeposit(skin("b", 50_000), 0), 2 * HOUR, false),
    ];
    expect(totalCollectable(deposits)).toBe(1680);
    const first = collectAll(deposits);
    expect(first.amount).toBe(1680);
    const second = collectAll(first.deposits);
    expect(second.amount).toBe(0);
    expect(first.deposits.every((d) => d.accruedMs === 0)).toBe(true);
  });
});
