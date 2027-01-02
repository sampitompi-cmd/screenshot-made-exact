import { MAX_ROUNDS } from "./engine";
import type { CreateBattleInput } from "./service";
import type { BattleCase } from "./types";
import type { BattleHistory, HistorySort, HistoryTab } from "./history-types";

export const historyProfit = (battle: BattleHistory) => battle.total - battle.cost;
export const historyRounds = (battle: BattleHistory) => battle.cases.reduce((sum, c) => sum + c.quantity, 0);
export const personalPull = (battle: BattleHistory) => battle.players.find((p) => p.id === "you")?.pulled ?? 0;
export function historyStats(battles: readonly BattleHistory[]) {
  return {
    battles: battles.length,
    wins: battles.filter((b) => historyProfit(b) >= 0).length,
    losses: battles.filter((b) => historyProfit(b) < 0).length,
    profit: battles.reduce((sum, b) => sum + Math.max(0, historyProfit(b)), 0),
    loss: battles.reduce((sum, b) => sum + Math.max(0, -historyProfit(b)), 0),
    bestDrop: Math.max(0, ...battles.map((b) => b.bestDrop.value)),
  };
}
export function filterHistory(battles: readonly BattleHistory[], tab: HistoryTab, query: string, sort: HistorySort) {
  const q = query.trim().replace(/^#/, "");
  return battles.filter((b) => String(b.id).includes(q) && (tab === "all" || (tab === "wins" ? historyProfit(b) >= 0 : historyProfit(b) < 0)))
    .sort((a, b) => sort === "profit" ? historyProfit(b) - historyProfit(a) || b.id - a.id : sort === "oldest" ? Date.parse(a.playedAt) - Date.parse(b.playedAt) : Date.parse(b.playedAt) - Date.parse(a.playedAt));
}
export function compactBC(value: number): string {
  const absolute = Math.abs(value);
  const unit = absolute >= 1e9 ? [1e9, "B"] as const : absolute >= 1e6 ? [1e6, "M"] as const : absolute >= 1e3 ? [1e3, "K"] as const : [1, ""] as const;
  return `${(value / unit[0]).toLocaleString("en-US", { maximumFractionDigits: 2 })}${unit[1]}`;
}
/** Historic team modes, removed cases and changed prices must not be silently substituted. */
export function historyRecreation(battle: BattleHistory, availableCases: readonly BattleCase[]): { input: CreateBattleInput | null; reason: string } {
  if (battle.mode !== "STANDARD") return { input: null, reason: "Terminal mode is not available in the current battle system." };
  if (battle.format === "2V2" || battle.format === "3V3") return { input: null, reason: "Team battles are not available in the current battle system." };
  if (historyRounds(battle) > MAX_ROUNDS) return { input: null, reason: `This configuration exceeds the current ${MAX_ROUNDS}-round limit.` };
  if (battle.cases.some((c) => !availableCases.some((a) => a.id === c.id))) return { input: null, reason: "One or more cases are no longer available." };
  const caseIds = battle.cases.flatMap((c) => Array.from({ length: c.quantity }, () => c.id));
  const price = battle.cases.reduce((sum, c) => sum + c.quantity * (availableCases.find((a) => a.id === c.id)?.price ?? 0), 0);
  if (price !== battle.cost) return { input: null, reason: "Historical DEMO prices differ from the current case prices." };
  return { input: { caseIds, maxPlayers: battle.format === "1V1" ? 2 : 4, mode: "standard" }, reason: "Review the cases and cost before creating a new DEMO battle." };
}
