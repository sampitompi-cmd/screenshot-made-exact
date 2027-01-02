import { describe, expect, it } from "vitest";
import { DEMO_BATTLE_HISTORY } from "@/lib/battles/history-demo-data";
import { DEMO_CASES } from "@/lib/battles/demo-data";
import { compactBC, filterHistory, historyProfit, historyRecreation, historyRounds, historyStats, personalPull } from "@/lib/battles/history-engine";

describe("DEMO battle history", () => {
  it("contains all 12 requested win/loss and team variants", () => {
    expect(DEMO_BATTLE_HISTORY.map((b) => `${b.format}:${historyProfit(b) >= 0 ? "WIN" : "LOSS"}`)).toEqual([
      "1V1:WIN", "1V1:LOSS", "1V1:WIN", "1V1V1V1:WIN", "1V1V1V1:LOSS", "1V1V1V1:LOSS", "2V2:WIN", "2V2:LOSS", "2V2:WIN", "3V3:WIN", "3V3:LOSS", "3V3:WIN",
    ]);
    expect(new Set(DEMO_BATTLE_HISTORY.map((b) => b.id)).size).toBe(12);
    expect(historyProfit(DEMO_BATTLE_HISTORY[5]!)).toBe(-12000000);
    expect(historyProfit(DEMO_BATTLE_HISTORY[2]!)).toBe(1310000000);
    expect(historyProfit(DEMO_BATTLE_HISTORY[11]!)).toBe(1560000000);
  });
  it("derives statistics from every demo history, independently of filters", () => {
    expect(historyStats(DEMO_BATTLE_HISTORY)).toEqual({ battles: 12, wins: 7, losses: 5, profit: 4755234000, loss: 800000000, bestDrop: 2100000000 });
    expect(historyStats([])).toEqual({ battles: 0, wins: 0, losses: 0, profit: 0, loss: 0, bestDrop: 0 });
  });
  it("filters wins, losses and battle IDs together", () => {
    expect(filterHistory(DEMO_BATTLE_HISTORY, "wins", "", "newest")).toHaveLength(7);
    expect(filterHistory(DEMO_BATTLE_HISTORY, "losses", "", "newest")).toHaveLength(5);
    expect(filterHistory(DEMO_BATTLE_HISTORY, "all", " #49043 ", "newest").map((b) => b.id)).toEqual([49043]);
    expect(filterHistory(DEMO_BATTLE_HISTORY, "wins", "49043", "newest")).toEqual([]);
  });
  it("sorts by actual date and net profit", () => {
    expect(filterHistory(DEMO_BATTLE_HISTORY, "all", "", "newest")[0]?.id).toBe(49128);
    expect(filterHistory(DEMO_BATTLE_HISTORY, "all", "", "oldest")[0]?.id).toBe(48936);
    expect(filterHistory(DEMO_BATTLE_HISTORY, "all", "", "profit")[0]?.id).toBe(48936);
  });
  it("shows the right players, complete teams, crowns and personal pulls", () => {
    for (const b of DEMO_BATTLE_HISTORY) {
      const count = b.format === "1V1" ? 2 : b.format === "3V3" ? 6 : 4;
      expect(b.players).toHaveLength(count);
      expect(b.players.filter((p) => p.id === "you")).toHaveLength(1);
      expect(personalPull(b)).toBe(b.players[0]?.pulled);
      expect(historyRounds(b)).toBe(b.cases.reduce((sum, c) => sum + c.quantity, 0));
      expect(b.bestDrop.value).toBeLessThanOrEqual(Math.max(...b.players.map((p) => p.pulled)));
      if (b.format === "2V2" || b.format === "3V3") {
        expect(b.players.filter((p) => p.team === 0)).toHaveLength(count / 2);
        expect(b.players.filter((p) => p.winner)).toHaveLength(count / 2);
        if (b.total > 0) expect(b.total).toBe(b.players.reduce((sum, p) => sum + p.pulled, 0) / (count / 2));
      }
    }
  });
  it("recreates only an available exact configuration, never changing historical prices or team modes", () => {
    expect(historyRecreation(DEMO_BATTLE_HISTORY[0]!, DEMO_CASES).input).toEqual({ caseIds: Array(6).fill("frost"), maxPlayers: 2, mode: "standard" });
    for (const b of DEMO_BATTLE_HISTORY.slice(1)) expect(historyRecreation(b, DEMO_CASES).input).toBeNull();
    expect(historyRecreation(DEMO_BATTLE_HISTORY[0]!, []).input).toBeNull();
  });
  it("formats million and billion values", () => {
    expect(compactBC(1310000000)).toBe("1.31B");
    expect(compactBC(430000000)).toBe("430M");
    expect(compactBC(72000)).toBe("72K");
  });
});
