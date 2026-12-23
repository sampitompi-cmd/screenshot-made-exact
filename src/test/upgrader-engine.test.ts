import { describe, expect, it } from "vitest";

import {
  MAX_CHANCE,
  canAddToStake,
  clampZoneStart,
  computeChance,
  isWinningRoll,
} from "@/lib/upgrader/engine";

describe("upgrader rules", () => {
  it("gives a 2x upgrade the fair 50% minus the house edge", () => {
    expect(computeChance(1000, 2000)).toBe(46);
  });

  it("never offers more than the maximum chance or a chance without a stake", () => {
    expect(computeChance(5000, 1000)).toBe(MAX_CHANCE);
    expect(computeChance(0, 1000)).toBe(0);
  });

  it("wins only when the roll lands inside the zone", () => {
    expect(isWinningRoll(30, 20, 42.5)).toBe(true);
    expect(isWinningRoll(62.5, 20, 42.5)).toBe(false);
    expect(isWinningRoll(19.99, 20, 42.5)).toBe(false);
  });

  it("keeps the zone on the wheel", () => {
    expect(clampZoneStart(80, 42.5)).toBe(57.5);
  });

  it("allows at most 6 staked items", () => {
    expect(canAddToStake(5)).toBe(true);
    expect(canAddToStake(6)).toBe(false);
  });
});
