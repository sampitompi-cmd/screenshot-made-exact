import { useSyncExternalStore } from "react";

import { battlesService } from "@/lib/battles/service";

/** Live view of battles and balance, plus the actions the pages can take. */
export function useBattles() {
  const state = useSyncExternalStore(
    battlesService.subscribe,
    battlesService.getState,
    battlesService.getInitialState,
  );
  return {
    balance: state.balance,
    battles: state.battles,
    cases: battlesService.getCases(),
    user: battlesService.user,
    isDemo: battlesService.isDemo,
    createBattle: battlesService.createBattle,
    joinBattle: battlesService.joinBattle,
    fillWithBots: battlesService.fillWithBots,
    revealNextRound: battlesService.revealNextRound,
  };
}

export type Battles = ReturnType<typeof useBattles>;
