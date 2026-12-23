// The single seam between the interface and whatever decides upgrade results.
// The page only talks to `upgraderService`. To go live, write a class that
// implements UpgraderService with real server calls and export it here instead
// of DemoUpgraderService. The demo must never be used for real items or money:
// it rolls in the browser, which a real platform must do on the server.
import { DEMO_BALANCE, DEMO_INVENTORY, DEMO_TARGETS } from "./demo-data";
import { computeChance, isWinningRoll } from "./engine";
import type { Skin } from "./types";

export interface UpgraderSession {
  balance: number;
  inventory: Skin[];
  targets: Skin[];
}

export interface UpgradeRequest {
  stakeItemIds: string[];
  coins: number;
  targetId: string;
  zoneStart: number;
  /** Demo only: a real backend recomputes values from the ids above. */
  stakeValue: number;
  targetValue: number;
}

export interface UpgradeOutcome {
  /** Where the indicator lands on the wheel, 0-100. */
  roll: number;
  chance: number;
  success: boolean;
}

export interface UpgraderService {
  readonly isDemo: boolean;
  loadSession(): UpgraderSession;
  rollUpgrade(request: UpgradeRequest): Promise<UpgradeOutcome>;
}

class DemoUpgraderService implements UpgraderService {
  readonly isDemo = true;

  loadSession(): UpgraderSession {
    return { balance: DEMO_BALANCE, inventory: DEMO_INVENTORY, targets: DEMO_TARGETS };
  }

  async rollUpgrade(request: UpgradeRequest): Promise<UpgradeOutcome> {
    const chance = computeChance(request.stakeValue, request.targetValue);
    const roll = Math.round(Math.random() * 9999) / 100;
    return { roll, chance, success: isWinningRoll(roll, request.zoneStart, chance) };
  }
}

export const upgraderService: UpgraderService = new DemoUpgraderService();
