import type { BattlePlayer } from "./types";
import type { Skin } from "@/lib/upgrader/types";

export type HistoryFormat = "1V1" | "1V1V1V1" | "2V2" | "3V3";
export interface HistoryPlayer extends BattlePlayer {
  team: number;
  pulled: number;
  winner: boolean;
}
export interface BattleHistory {
  id: number;
  format: HistoryFormat;
  mode: "STANDARD" | "TERMINAL";
  playedAt: string;
  cases: { id: string; quantity: number }[];
  cost: number;
  /** Amount returned to YOU, not the total pool or personal drop value. */
  total: number;
  players: HistoryPlayer[];
  bestDrop: Skin;
}
export type HistoryTab = "all" | "wins" | "losses";
export type HistorySort = "newest" | "oldest" | "profit";
