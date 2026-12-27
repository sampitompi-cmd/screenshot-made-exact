// Pure upgrader rules. No demo data and no randomness here, so the same
// functions can be reused (or mirrored) by a real backend later.
import type { Rarity, Skin } from "./types";

export const MAX_STAKE_ITEMS = 6;
/** Share of the fair chance kept by the house. */
export const HOUSE_EDGE = 0.08;
/** Highest success chance an upgrade can have, in percent. */
export const MAX_CHANCE = 90;
export const MULTIPLIERS = [1.5, 2, 3, 4, 5, 10] as const;

export const RARITY_LABEL: Record<Rarity, string> = {
  consumer: "Consumer",
  industrial: "Industrial",
  milspec: "Mil-Spec",
  restricted: "Restricted",
  classified: "Classified",
  covert: "Covert",
  gold: "Rare Special",
};

export const RARITY_RANK: Record<Rarity, number> = {
  consumer: 1,
  industrial: 2,
  milspec: 3,
  restricted: 4,
  classified: 5,
  covert: 6,
  gold: 7,
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Success chance in percent (two decimals) for a stake aimed at a target. */
export function computeChance(stakeValue: number, targetValue: number): number {
  if (stakeValue <= 0 || targetValue <= 0) return 0;
  const raw = (stakeValue / targetValue) * (1 - HOUSE_EDGE) * 100;
  return round2(Math.min(MAX_CHANCE, raw));
}

export function chanceForMultiplier(multiplier: number): number {
  return computeChance(1, multiplier);
}

/** Stake needed to reach a given chance (percent) on a target. */
export function stakeForChance(targetValue: number, chance: number): number {
  return (targetValue * chance) / 100 / (1 - HOUSE_EDGE);
}

/** The winning zone must fit on the wheel: start is between 0 and 100 - chance. */
export function clampZoneStart(zoneStart: number, chance: number): number {
  return round2(Math.max(0, Math.min(zoneStart, 100 - chance)));
}

/** A roll (0-100) wins when it lands inside the zone [zoneStart, zoneStart + chance). */
export function isWinningRoll(roll: number, zoneStart: number, chance: number): boolean {
  return chance > 0 && roll >= zoneStart && roll < zoneStart + chance;
}

export function canAddToStake(currentCount: number): boolean {
  return currentCount < MAX_STAKE_ITEMS;
}

/** Target whose value is closest to stake x multiplier. */
export function pickTargetForMultiplier(
  targets: readonly Skin[],
  stakeValue: number,
  multiplier: number,
): Skin | null {
  const wanted = stakeValue * multiplier;
  let best: Skin | null = null;
  for (const skin of targets) {
    if (!best || Math.abs(skin.value - wanted) < Math.abs(best.value - wanted)) best = skin;
  }
  return best;
}

export const formatBC = (n: number) => Math.round(n).toLocaleString("en-US");
export const formatChance = (n: number) => `${n.toFixed(2)}%`;
