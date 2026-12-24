import { describe, expect, it } from "vitest";

import {
  MAX_ROUNDS,
  battleValue,
  canAddRound,
  decideWinners,
  entryCost,
  isJoinable,
  payoutPerWinner,
  pickDrop,
  playerTotals,
} from "@/lib/battles/engine";
import type { BattlePlayer } from "@/lib/battles/types";

const player = (id: string): BattlePlayer => ({ id, name: id, level: 1 });

describe("battle rules", () => {
  it("charges each player the price of every case", () => {
    expect(entryCost([12000, 12000, 20000])).toBe(44000);
  });

  it("values a battle at the entry cost times the seats", () => {
    expect(battleValue(44000, 4)).toBe(176000);
  });

  it("caps a battle at the maximum number of rounds", () => {
    expect(canAddRound(MAX_ROUNDS - 1)).toBe(true);
    expect(canAddRound(MAX_ROUNDS)).toBe(false);
  });

  it("adds up each player's drops", () => {
    expect(playerTotals([[100, 500], [300, 50]], 2)).toEqual([400, 550]);
  });

  it("standard mode: the highest total wins", () => {
    expect(decideWinners("standard", [400, 550, 90])).toEqual([1]);
  });

  it("underdog mode: the lowest total wins", () => {
    expect(decideWinners("underdog", [400, 550, 90])).toEqual([2]);
  });

  it("shared mode: everyone wins an equal share", () => {
    expect(decideWinners("shared", [400, 550, 90])).toEqual([0, 1, 2]);
    expect(payoutPerWinner([400, 550, 90], 3)).toBe(347);
  });

  it("a tie splits everything between the tied players", () => {
    expect(decideWinners("standard", [500, 500, 100])).toEqual([0, 1]);
    expect(payoutPerWinner([500, 500, 100], 2)).toBe(550);
  });

  it("only waiting battles with a free seat can be joined, and not twice", () => {
    const base = { maxPlayers: 2 as const, players: [player("a")] };
    expect(isJoinable({ ...base, status: "waiting" }, "you")).toBe(true);
    expect(isJoinable({ ...base, status: "live" }, "you")).toBe(false);
    expect(isJoinable({ ...base, status: "waiting" }, "a")).toBe(false);
    expect(isJoinable({ ...base, status: "waiting", players: [player("a"), player("b")] }, "you")).toBe(false);
  });

  it("picks drops in proportion to their weight", () => {
    const skin = (id: string) => ({ id, weapon: "", name: id, rarity: "milspec" as const, wear: "FN", value: 1, image: "" });
    const drops = [
      { skin: skin("common"), weight: 9 },
      { skin: skin("rare"), weight: 1 },
    ];
    expect(pickDrop(drops, 0)?.skin.id).toBe("common");
    expect(pickDrop(drops, 0.89)?.skin.id).toBe("common");
    expect(pickDrop(drops, 0.95)?.skin.id).toBe("rare");
  });
});
