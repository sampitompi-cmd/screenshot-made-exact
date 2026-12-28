// The single seam between the Bank interface and whatever stores deposits.
// The page only talks to `bankService`. The bank has no currency or items of
// its own: skins and BC move through `inventoryService`. To go live, write a
// class that implements BankService with real server calls (the server must
// count the time and pay out) and export it here instead of DemoBankService.
import { inventoryService } from "@/lib/inventory/service";

import { accrue, collectAll, collectable, newDeposit } from "./engine";
import type { BankDeposit } from "./types";

export interface BankState {
  deposits: BankDeposit[];
}

export type BankResult = { ok: true; amount: number } | { ok: false; reason: string };

export interface BankService {
  readonly isDemo: boolean;
  subscribe(listener: () => void): () => void;
  getState(): BankState;
  /** State before any action in this session; used for the first server render. */
  getInitialState(): BankState;
  /** Counts earnings up to `now`; `online` says how the time since the last tick was spent. */
  tick(now: number, online: boolean): void;
  /** Moves a skin from the inventory into the bank. */
  deposit(itemId: string, now: number): BankResult;
  /** Returns a skin to the inventory and pays out what it earned. */
  withdraw(itemId: string, now: number, online: boolean): BankResult;
  /** Pays out everything earned so far. */
  collect(now: number, online: boolean): BankResult;
}

class DemoBankService implements BankService {
  readonly isDemo = true;
  private readonly initial: BankState = { deposits: [] };
  private state: BankState = this.initial;
  private readonly listeners = new Set<() => void>();

  getState = () => this.state;
  getInitialState = () => this.initial;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private set(deposits: BankDeposit[]) {
    this.state = { deposits };
    this.listeners.forEach((l) => l());
  }

  tick = (now: number, online: boolean) => {
    if (this.state.deposits.length === 0) return;
    this.set(this.state.deposits.map((d) => accrue(d, now, online)));
  };

  deposit = (itemId: string, now: number): BankResult => {
    const item = inventoryService.removeItem(itemId);
    if (!item) return { ok: false, reason: "This skin is no longer in your inventory." };
    this.set([...this.state.deposits, newDeposit(item, now)]);
    return { ok: true, amount: 0 };
  };

  withdraw = (itemId: string, now: number, online: boolean): BankResult => {
    const found = this.state.deposits.find((d) => d.item.id === itemId);
    if (!found) return { ok: false, reason: "This skin is not in the bank." };
    const amount = collectable(accrue(found, now, online));
    // Remove first, so a second call finds nothing left to pay or return.
    this.set(this.state.deposits.filter((d) => d.item.id !== itemId));
    inventoryService.addItem(found.item);
    if (amount > 0) inventoryService.addBalance(amount);
    return { ok: true, amount };
  };

  collect = (now: number, online: boolean): BankResult => {
    const result = collectAll(this.state.deposits.map((d) => accrue(d, now, online)));
    if (result.amount === 0) return { ok: false, reason: "Nothing to collect yet." };
    // Earnings are cleared in the same step that pays them, so they cannot be paid twice.
    this.set(result.deposits);
    inventoryService.addBalance(result.amount);
    return { ok: true, amount: result.amount };
  };
}

export const bankService: BankService = new DemoBankService();
