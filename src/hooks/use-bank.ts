import { useEffect, useState, useSyncExternalStore } from "react";

import { bankService } from "@/lib/bank/service";

import { useInventory } from "./use-inventory";

/** Live view of the bank: deposits that grow every second, plus the shared balance and inventory. */
export function useBank() {
  const state = useSyncExternalStore(bankService.subscribe, bankService.getState, bankService.getInitialState);
  const inventory = useInventory();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    // The player counts as online while this tab is in front.
    const isOnline = () => document.visibilityState === "visible";
    setOnline(isOnline());
    bankService.tick(Date.now(), true);
    const timer = window.setInterval(() => bankService.tick(Date.now(), isOnline()), 1000);
    const onVisibility = () => {
      // The time that just ended was spent in the opposite state.
      bankService.tick(Date.now(), !isOnline());
      setOnline(isOnline());
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return {
    deposits: state.deposits,
    balance: inventory.balance,
    items: inventory.items,
    online,
    isDemo: bankService.isDemo,
    deposit: (itemId: string) => bankService.deposit(itemId, Date.now()),
    withdraw: (itemId: string) => bankService.withdraw(itemId, Date.now(), online),
    collect: () => bankService.collect(Date.now(), online),
  };
}
