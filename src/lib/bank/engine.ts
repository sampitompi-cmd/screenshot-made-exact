// Pure bank rules. No demo data here, so a real backend can mirror them.
import type { InventoryItem } from "@/lib/inventory/types";

import type { BankDeposit } from "./types";

/** Share of a skin's value earned per hour at the normal (offline) rate. */
export const HOURLY_RATE = 0.0056;
/** Earnings multiplier while the player is online. */
export const ONLINE_MULTIPLIER = 2;
/** Earnings stop growing after this long without collecting. */
export const MAX_ACCRUAL_MS = 24 * 60 * 60 * 1000;

const HOUR_MS = 60 * 60 * 1000;

/** BC a skin of this value earns per hour. */
export const hourlyEarning = (value: number, online: boolean) =>
  value * HOURLY_RATE * (online ? ONLINE_MULTIPLIER : 1);

export const newDeposit = (item: InventoryItem, now: number): BankDeposit => ({
  item,
  accruedMs: 0,
  earned: 0,
  lastTick: now,
});

export const isFull = (deposit: BankDeposit) => deposit.accruedMs >= MAX_ACCRUAL_MS;
export const remainingMs = (deposit: BankDeposit) => Math.max(0, MAX_ACCRUAL_MS - deposit.accruedMs);
/** 0-1 share of the 24-hour window already used. */
export const progress = (deposit: BankDeposit) => Math.min(1, deposit.accruedMs / MAX_ACCRUAL_MS);

/** Counts the time since the last tick, at the online or normal rate, up to the 24-hour limit. */
export function accrue(deposit: BankDeposit, now: number, online: boolean): BankDeposit {
  const elapsed = Math.max(0, now - deposit.lastTick);
  const counted = Math.min(elapsed, remainingMs(deposit));
  if (elapsed === 0) return deposit;
  return {
    ...deposit,
    accruedMs: deposit.accruedMs + counted,
    earned: deposit.earned + (hourlyEarning(deposit.item.value, online) * counted) / HOUR_MS,
    lastTick: now,
  };
}

/** Whole BC a deposit pays out right now. */
export const collectable = (deposit: BankDeposit) => Math.floor(deposit.earned);

export const totalCollectable = (deposits: readonly BankDeposit[]) =>
  deposits.reduce((sum, d) => sum + collectable(d), 0);

/** BC per hour from every skin that is still earning. */
export const totalHourly = (deposits: readonly BankDeposit[], online: boolean) =>
  deposits.reduce((sum, d) => sum + (isFull(d) ? 0 : hourlyEarning(d.item.value, online)), 0);

/**
 * Pays out everything earned so far. The returned deposits hold nothing
 * collectable, so collecting again straight away pays 0. Collecting also
 * starts a fresh 24-hour window.
 */
export function collectAll(deposits: readonly BankDeposit[]): { deposits: BankDeposit[]; amount: number } {
  const amount = totalCollectable(deposits);
  return {
    amount,
    deposits: deposits.map((d) => {
      const paid = collectable(d);
      return paid === 0 && !isFull(d) ? d : { ...d, earned: d.earned - paid, accruedMs: 0 };
    }),
  };
}

/** h:mm:ss */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Earnings with decimals while they are small, so growth stays visible. */
export const formatEarned = (n: number) =>
  n < 1000
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.floor(n).toLocaleString("en-US");
