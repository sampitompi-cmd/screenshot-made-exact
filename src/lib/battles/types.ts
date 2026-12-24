import type { Skin } from "@/lib/upgrader/types";

export type BattleMode = "standard" | "underdog" | "shared";
export type BattleStatus = "waiting" | "live" | "finished";
export type PlayerCount = 2 | 3 | 4;

export interface CaseDrop {
  skin: Skin;
  /** Relative odds of this drop; higher means more likely. */
  weight: number;
}

export interface BattleCase {
  id: string;
  name: string;
  /** Price of one opening in BC coins. */
  price: number;
  image: string;
  /** Name of the colour token that tints this case. */
  tone: string;
  drops: CaseDrop[];
}

export interface BattlePlayer {
  id: string;
  name: string;
  level: number;
  avatar?: string;
  isBot?: boolean;
}

export interface Battle {
  id: number;
  mode: BattleMode;
  status: BattleStatus;
  maxPlayers: PlayerCount;
  players: BattlePlayer[];
  /** One case per round, in opening order. */
  caseIds: string[];
  /** What one player pays to enter, in BC. */
  entry: number;
  /** Rounds already shown to everyone. */
  revealedRounds: number;
  /** results[round][playerIndex]; empty until every seat is taken. */
  results: Skin[][];
}
