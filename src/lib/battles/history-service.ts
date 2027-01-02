import { DEMO_BATTLE_HISTORY } from "./history-demo-data";
import type { BattleHistory } from "./history-types";

/** Swap this read-only adapter to connect authenticated player history later. */
export interface BattleHistoryService {
  readonly isDemo: boolean;
  getHistory(): readonly BattleHistory[];
}
export const battleHistoryService: BattleHistoryService = {
  isDemo: true,
  getHistory: () => DEMO_BATTLE_HISTORY,
};
