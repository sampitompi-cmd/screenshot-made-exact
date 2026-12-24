// Pure battle rules. No demo data and no randomness here, so the same
// functions can be reused (or mirrored) by a real backend later.
import type { Battle, BattleMode, CaseDrop, PlayerCount } from "./types";

export const MAX_ROUNDS = 12;
export const PLAYER_COUNTS: readonly PlayerCount[] = [2, 3, 4];
export const MODES: readonly BattleMode[] = ["standard", "underdog", "shared"];

export const MODE_LABEL: Record<BattleMode, string> = {
  standard: "Standard",
  underdog: "Underdog",
  shared: "Shared",
};

export const MODE_HINT: Record<BattleMode, string> = {
  standard: "Highest total takes every item.",
  underdog: "Lowest total takes every item.",
  shared: "All items are split equally.",
};

/** What one player pays: the price of every case in the battle. */
export function entryCost(casePrices: readonly number[]): number {
  return casePrices.reduce((sum, price) => sum + price, 0);
}

/** Total value of the battle: every seat pays the entry cost. */
export function battleValue(entry: number, maxPlayers: number): number {
  return entry * maxPlayers;
}

export function canAddRound(currentRounds: number): boolean {
  return currentRounds < MAX_ROUNDS;
}

export function openSlots(battle: Pick<Battle, "maxPlayers" | "players">): number {
  return Math.max(0, battle.maxPlayers - battle.players.length);
}

export function isInBattle(battle: Pick<Battle, "players">, userId: string): boolean {
  return battle.players.some((p) => p.id === userId);
}

/** A battle can be joined while it waits, has a free seat and you are not in it. */
export function isJoinable(
  battle: Pick<Battle, "status" | "maxPlayers" | "players">,
  userId: string,
): boolean {
  return battle.status === "waiting" && openSlots(battle) > 0 && !isInBattle(battle, userId);
}

/** Sum of drop values per player. rounds[round][playerIndex] is a value in BC. */
export function playerTotals(
  rounds: readonly (readonly number[])[],
  playerCount: number,
): number[] {
  const totals = Array.from({ length: playerCount }, () => 0);
  for (const round of rounds) {
    round.forEach((value, i) => {
      if (i < playerCount) totals[i] = (totals[i] ?? 0) + value;
    });
  }
  return totals;
}

/** Indexes of the winning players. Ties share the win. */
export function decideWinners(mode: BattleMode, totals: readonly number[]): number[] {
  if (totals.length === 0) return [];
  if (mode === "shared") return totals.map((_, i) => i);
  const best = mode === "underdog" ? Math.min(...totals) : Math.max(...totals);
  return totals.flatMap((total, i) => (total === best ? [i] : []));
}

/** Winners split the value of every item dropped in the battle. */
export function payoutPerWinner(totals: readonly number[], winnerCount: number): number {
  if (winnerCount <= 0) return 0;
  return Math.round(totals.reduce((sum, t) => sum + t, 0) / winnerCount);
}

export interface BattleOutcome {
  totals: number[];
  winners: number[];
  payout: number;
}

/** Standing after the rounds revealed so far. */
export function battleOutcome(
  battle: Pick<Battle, "mode" | "results" | "revealedRounds" | "maxPlayers">,
): BattleOutcome {
  const shown = battle.results
    .slice(0, battle.revealedRounds)
    .map((round) => round.map((skin) => skin.value));
  const totals = playerTotals(shown, battle.maxPlayers);
  const winners = shown.length === 0 ? [] : decideWinners(battle.mode, totals);
  return { totals, winners, payout: payoutPerWinner(totals, winners.length) };
}

/** Picks a drop for r in [0, 1) according to the drop weights. */
export function pickDrop(drops: readonly CaseDrop[], r: number): CaseDrop | undefined {
  const total = drops.reduce((sum, d) => sum + d.weight, 0);
  let cursor = r * total;
  for (const drop of drops) {
    cursor -= drop.weight;
    if (cursor < 0) return drop;
  }
  return drops.at(-1);
}

export type BattleTab = "all" | "joinable" | "mine" | "live";
export type BattleSort = "newest" | "price-desc" | "price-asc" | "players";

export function matchesTab(battle: Battle, tab: BattleTab, userId: string): boolean {
  if (tab === "joinable") return isJoinable(battle, userId);
  if (tab === "mine") return isInBattle(battle, userId);
  if (tab === "live") return battle.status === "live";
  return true;
}

export function sortBattles(battles: readonly Battle[], sort: BattleSort): Battle[] {
  const value = (b: Battle) => battleValue(b.entry, b.maxPlayers);
  return [...battles].sort((a, b) => {
    if (sort === "price-desc") return value(b) - value(a) || b.id - a.id;
    if (sort === "price-asc") return value(a) - value(b) || b.id - a.id;
    if (sort === "players")
      return b.maxPlayers - a.maxPlayers || b.players.length - a.players.length || b.id - a.id;
    return b.id - a.id;
  });
}
