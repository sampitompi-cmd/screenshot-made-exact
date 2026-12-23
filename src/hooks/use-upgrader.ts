import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  MAX_CHANCE,
  canAddToStake,
  clampZoneStart,
  computeChance,
  pickTargetForMultiplier,
  stakeForChance,
} from "@/lib/upgrader/engine";
import { upgraderService } from "@/lib/upgrader/service";
import type { HistoryEntry, Phase, Skin, SpinMode, SpinSpeed } from "@/lib/upgrader/types";

export interface Spin {
  id: number;
  roll: number;
  /** Chance the spin was rolled with; shown until the result clears. */
  chance: number;
  durationMs: number;
}

interface State {
  inventory: Skin[];
  balance: number;
  stakeIds: string[];
  coins: number;
  target: Skin | null;
  multiplier: number | null;
  zoneStart: number;
  mode: SpinMode;
  speed: SpinSpeed;
  phase: Phase;
  spin: Spin | null;
  wonSkin: Skin | null;
  history: HistoryEntry[];
}

const RESULT_HOLD_MS = 3200;

function itemsValueOf(s: State) {
  return s.inventory.filter((i) => s.stakeIds.includes(i.id)).reduce((sum, i) => sum + i.value, 0);
}

export function useUpgrader() {
  const session = useMemo(() => upgraderService.loadSession(), []);
  const targets = session.targets;

  const [state, setState] = useState<State>(() => ({
    inventory: session.inventory,
    balance: session.balance,
    stakeIds: [],
    coins: 0,
    target: null,
    multiplier: null,
    zoneStart: 0,
    mode: "indicator",
    speed: 1,
    phase: "idle",
    spin: null,
    wonSkin: null,
    history: [],
  }));

  const stateRef = useRef(state);
  stateRef.current = state;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const counter = useRef(0);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Re-aim at the chosen multiplier and keep the zone on the wheel after any change. */
  const settle = useCallback(
    (s: State): State => {
      const stakeValue = itemsValueOf(s) + s.coins;
      let target = s.target;
      if (s.multiplier !== null && stakeValue > 0) {
        target = pickTargetForMultiplier(targets, stakeValue, s.multiplier);
      }
      const chance = target ? computeChance(stakeValue, target.value) : 0;
      return { ...s, target, zoneStart: clampZoneStart(s.zoneStart, chance) };
    },
    [targets],
  );

  const update = useCallback(
    (fn: (s: State) => State) =>
      setState((s) => (s.phase === "idle" ? settle(fn({ ...s, wonSkin: null })) : s)),
    [settle],
  );

  const stakeItems = state.inventory.filter((i) => state.stakeIds.includes(i.id));
  const itemsValue = stakeItems.reduce((sum, i) => sum + i.value, 0);
  const stakeValue = itemsValue + state.coins;
  const chance = state.target ? computeChance(stakeValue, state.target.value) : 0;

  const toggleStakeItem = useCallback(
    (id: string) =>
      update((s) => {
        if (s.stakeIds.includes(id)) return { ...s, stakeIds: s.stakeIds.filter((x) => x !== id) };
        if (!canAddToStake(s.stakeIds.length)) return s;
        return { ...s, stakeIds: [...s.stakeIds, id] };
      }),
    [update],
  );

  const setCoins = useCallback(
    (coins: number) =>
      update((s) => ({
        ...s,
        coins: Math.max(0, Math.min(s.balance, Math.floor(Number.isFinite(coins) ? coins : 0))),
      })),
    [update],
  );

  /** Adds a share of the target's value (or of the balance when no target is set). */
  const addCoinsPercent = useCallback(
    (percent: number) =>
      update((s) => {
        const base = s.target ? s.target.value : s.balance;
        const coins = Math.min(s.balance, s.coins + Math.ceil((base * percent) / 100));
        return { ...s, coins, multiplier: null };
      }),
    [update],
  );

  /** Enough coins for the best possible chance, limited by the balance. */
  const maxCoins = useCallback(
    () =>
      update((s) => {
        if (!s.target) return { ...s, coins: s.balance };
        const needed = Math.ceil(stakeForChance(s.target.value, MAX_CHANCE) - itemsValueOf(s));
        return { ...s, coins: Math.max(0, Math.min(s.balance, needed)), multiplier: null };
      }),
    [update],
  );

  const selectTarget = useCallback(
    (skin: Skin | null) => update((s) => ({ ...s, target: skin, multiplier: null })),
    [update],
  );
  const selectMultiplier = useCallback(
    (multiplier: number) => update((s) => ({ ...s, multiplier })),
    [update],
  );
  const setZoneStart = useCallback(
    (zoneStart: number) => update((s) => ({ ...s, zoneStart })),
    [update],
  );
  const setMode = useCallback((mode: SpinMode) => update((s) => ({ ...s, mode })), [update]);
  const setSpeed = useCallback((speed: SpinSpeed) => update((s) => ({ ...s, speed })), [update]);

  const start = useCallback(async () => {
    const s = stateRef.current;
    const stake = itemsValueOf(s) + s.coins;
    const target = s.target;
    if (s.phase !== "idle" || !target || stake <= 0) return;

    setState((prev) => ({ ...prev, phase: "spinning", wonSkin: null }));
    const outcome = await upgraderService.rollUpgrade({
      stakeItemIds: s.stakeIds,
      coins: s.coins,
      targetId: target.id,
      zoneStart: s.zoneStart,
      stakeValue: stake,
      targetValue: target.value,
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const durationMs = reduced ? 900 : s.speed === 2 ? 3400 : 6800;
    const id = ++counter.current;
    setState((prev) => ({ ...prev, spin: { id, roll: outcome.roll, chance: outcome.chance, durationMs } }));

    timers.current.push(
      setTimeout(() => {
        const wonSkin = outcome.success ? { ...target, id: `${target.id}-won-${id}` } : null;
        setState((prev) => ({
          ...prev,
          phase: outcome.success ? "success" : "fail",
          inventory: [
            ...(wonSkin ? [wonSkin] : []),
            ...prev.inventory.filter((i) => !prev.stakeIds.includes(i.id)),
          ],
          balance: prev.balance - prev.coins,
          stakeIds: [],
          coins: 0,
          wonSkin,
          history: [
            {
              id,
              targetName: `${target.weapon} | ${target.name}`,
              targetValue: target.value,
              stakeValue: stake,
              chance: outcome.chance,
              roll: outcome.roll,
              success: outcome.success,
            },
            ...prev.history,
          ],
        }));
        timers.current.push(
          setTimeout(() => {
            setState((prev) => ({
              ...prev,
              phase: "idle",
              multiplier: null,
              target: outcome.success ? null : prev.target,
            }));
          }, RESULT_HOLD_MS),
        );
      }, durationMs + 200),
    );
  }, []);

  return {
    ...state,
    isDemo: upgraderService.isDemo,
    targets,
    stakeItems,
    itemsValue,
    stakeValue,
    chance: state.phase === "idle" ? chance : (state.spin?.chance ?? chance),
    canStart: state.phase === "idle" && !!state.target && stakeValue > 0,
    toggleStakeItem,
    setCoins,
    addCoinsPercent,
    maxCoins,
    selectTarget,
    selectMultiplier,
    setZoneStart,
    setMode,
    setSpeed,
    start,
  };
}

export type Upgrader = ReturnType<typeof useUpgrader>;
