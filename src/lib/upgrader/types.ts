export type Rarity = "consumer" | "industrial" | "milspec" | "restricted" | "classified" | "covert" | "gold";

export interface Skin {
  id: string;
  weapon: string;
  name: string;
  rarity: Rarity;
  wear: string;
  /** Value in BC coins. */
  value: number;
  image: string;
}

export type SpinMode = "indicator" | "zone";
export type SpinSpeed = 1 | 2;
export type Phase = "idle" | "spinning" | "success" | "fail";

export interface HistoryEntry {
  id: number;
  targetName: string;
  targetValue: number;
  stakeValue: number;
  chance: number;
  roll: number;
  success: boolean;
}
