import { Clock, Plus, Vault, Zap } from "lucide-react";
import { useMemo, useState } from "react";

import backdrop from "@/assets/skins/vault-backdrop.jpg.asset.json";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SiteHeader } from "@/components/upgrader/SiteHeader";
import { Coin, SkinCard, rarityStyle } from "@/components/upgrader/SkinCard";
import { useBank } from "@/hooks/use-bank";
import {
  HOURLY_RATE,
  ONLINE_MULTIPLIER,
  formatDuration,
  formatEarned,
  hourlyEarning,
  isFull,
  progress,
  remainingMs,
  totalCollectable,
  totalHourly,
} from "@/lib/bank/engine";
import type { BankDeposit } from "@/lib/bank/types";
import { sortInventory } from "@/lib/inventory/engine";
import { formatBC } from "@/lib/upgrader/engine";
import { cn } from "@/lib/utils";

const percent = (rate: number) => `${(rate * 100).toFixed(2)}%`;

function BankCard({
  deposit,
  online,
  onTakeOut,
}: {
  deposit: BankDeposit;
  online: boolean;
  onTakeOut: () => void;
}) {
  const { item } = deposit;
  const full = isFull(deposit);
  const label = `${item.weapon} ${item.name} ${item.wear}`;
  return (
    <article
      className="skin-card animate-rise p-3.5 pb-4"
      style={rarityStyle(item.rarity)}
      aria-label={label}
      data-testid="bank-card"
    >
      <span className="self-start rounded bg-background/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-foreground/80">
        {item.wear}
      </span>
      <span className="grid h-[132px] place-items-center px-1">
        <img
          src={item.image}
          alt=""
          loading="lazy"
          className="skin-card-img max-h-[120px] w-auto max-w-full object-contain transition-transform duration-300"
        />
      </span>
      <span className="mt-1 block truncate text-xs font-medium text-muted-foreground">{item.weapon}</span>
      <span className="block truncate text-[15px] font-bold text-foreground">{item.name}</span>

      <span className="mt-2.5 inline-flex items-center gap-1.5 self-start rounded-full border border-live/30 bg-background/60 px-2.5 py-1 text-xs font-extrabold text-live">
        <Coin className="size-3" />
        {full ? "PAUSED" : `+${formatBC(hourlyEarning(item.value, online))} / hour`}
      </span>

      <div
        role="progressbar"
        aria-label={`24 hour earnings of ${label}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress(deposit) * 100)}
        className="mt-3 h-2 overflow-hidden rounded-full bg-background/80"
      >
        <div
          className={cn(
            "h-full min-w-2 rounded-full transition-[width] duration-1000 ease-linear",
            full ? "bg-gold-gradient" : "bg-live",
          )}
          style={{ width: `${progress(deposit) * 100}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-bold">
        <span className={cn("flex min-w-0 items-center gap-1", full ? "text-gold" : "text-muted-foreground")}>
          <Clock className="size-3 shrink-0" />
          <span className="truncate tabular-nums">
            {full ? "24h full, collect" : `${formatDuration(remainingMs(deposit))} left`}
          </span>
        </span>
        <span className="shrink-0 tabular-nums text-live" data-testid="card-earned">
          +{formatEarned(deposit.earned)}
        </span>
      </div>

      <button
        type="button"
        onClick={onTakeOut}
        aria-label={`Take out ${label}`}
        className="mt-3 h-11 rounded-xl border border-border bg-secondary/70 text-xs font-black tracking-[0.14em] text-foreground/90 transition-all hover:border-gold/70 hover:text-gold active:scale-[0.98]"
      >
        TAKE OUT
      </button>
    </article>
  );
}

export function BankPage() {
  const bank = useBank();
  const [picking, setPicking] = useState(false);
  const [notice, setNotice] = useState("");

  const ready = totalCollectable(bank.deposits);
  const hourly = totalHourly(bank.deposits, bank.online);
  const available = useMemo(() => sortInventory(bank.items, "expensive"), [bank.items]);

  const collect = () => {
    const result = bank.collect();
    setNotice(result.ok ? `Collected ${formatBC(result.amount)} BC.` : result.reason);
  };

  const takeOut = (deposit: BankDeposit) => {
    const result = bank.withdraw(deposit.item.id);
    setNotice(
      result.ok
        ? `${deposit.item.weapon} ${deposit.item.name} is back in your inventory${
            result.amount > 0 ? `, with ${formatBC(result.amount)} BC collected` : ""
          }.`
        : result.reason,
    );
  };

  const deposit = (itemId: string) => {
    const result = bank.deposit(itemId);
    setNotice(result.ok ? "Skin deposited. It is earning now." : result.reason);
    if (bank.items.length <= 1) setPicking(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center opacity-75"
        style={{ backgroundImage: `url(${backdrop.url})` }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--background)_30%,transparent),var(--background)_95%)]"
      />
      <SiteHeader balance={bank.balance} active="BANK" />

      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <section
          aria-label="Bank summary"
          className="panel relative flex flex-wrap items-center gap-6 overflow-hidden p-5 lg:p-6"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_140%_at_0%_50%,color-mix(in_oklab,var(--gold)_14%,transparent),transparent),radial-gradient(40%_120%_at_100%_0%,color-mix(in_oklab,var(--battle)_12%,transparent),transparent)]"
          />
          <span className="relative grid size-28 shrink-0 place-items-center rounded-3xl border border-gold/40 bg-[radial-gradient(circle_at_30%_25%,color-mix(in_oklab,var(--gold)_28%,transparent),transparent_70%)] text-gold shadow-gold lg:size-36">
            <Vault className="size-14 lg:size-[72px]" strokeWidth={1.4} />
          </span>

          <div className="relative min-w-[280px] flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-black tracking-tight">BANK</h1>
              {bank.isDemo && (
                <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-gold">
                  DEMO MODE
                </span>
              )}
            </div>
            <p className="mt-2 text-[15px] font-semibold text-foreground/90">
              Your skins earn coins every hour: {ONLINE_MULTIPLIER}x while you play, normal rate offline.
            </p>
            <p className="mt-1 text-sm font-semibold text-gold">
              Earns {percent(HOURLY_RATE)} of its value per hour ({percent(HOURLY_RATE * ONLINE_MULTIPLIER)} online),
              up to 24h.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-11 items-center gap-2 rounded-full border border-live/40 bg-background/60 px-4 text-sm font-extrabold text-live">
                <Coin />
                <span data-testid="bank-hourly">+{formatBC(hourly)}</span> / hour
              </span>
              <span
                className={cn(
                  "inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-black tracking-wider",
                  bank.online
                    ? "border-gold/60 bg-gold/10 text-gold"
                    : "border-border bg-background/60 text-muted-foreground",
                )}
              >
                <Zap className="size-4" fill="currentColor" />
                {bank.online ? `ONLINE ${ONLINE_MULTIPLIER}X` : "OFFLINE 1X"}
              </span>
            </div>
          </div>

          <div className="relative w-full rounded-2xl border border-live/35 bg-background/60 p-4 text-center sm:w-[340px]">
            <p className="text-[11px] font-extrabold tracking-[0.18em] text-muted-foreground">READY TO COLLECT</p>
            <p className="mt-2 flex items-center justify-center gap-2.5 text-4xl font-black tabular-nums text-live">
              <Coin className="size-6" />
              <span data-testid="bank-ready">{formatBC(ready)}</span>
            </p>
            <button
              type="button"
              onClick={collect}
              disabled={ready === 0}
              className="mt-4 h-14 w-full rounded-xl bg-live text-sm font-black tracking-[0.18em] text-background transition-all hover:brightness-110 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-40"
            >
              COLLECT
            </button>
          </div>
        </section>

        {bank.isDemo && (
          <p className="mt-2 text-xs text-muted-foreground">
            Demo mode: the bank works on the sample inventory and balance, and empties when the page is reloaded.
          </p>
        )}

        <section aria-label="Your skins in the bank" className="mt-6">
          <div className="flex flex-wrap items-center gap-3">
            <span aria-hidden className="h-6 w-1.5 rounded-full bg-gold-gradient" />
            <h2 className="text-base font-black tracking-wide">YOUR SKINS IN THE BANK</h2>
            <span className="text-sm text-muted-foreground">
              {bank.deposits.length === 0
                ? "each skin earns every hour"
                : `${bank.deposits.length} ${bank.deposits.length === 1 ? "skin" : "skins"} earning`}
            </span>
            {notice && (
              <span role="status" className="animate-rise text-xs font-bold text-live">
                {notice}
              </span>
            )}
            <span aria-hidden className="hidden h-px min-w-8 flex-1 bg-border md:block" />
            <button
              type="button"
              onClick={() => setPicking(true)}
              disabled={bank.items.length === 0}
              className="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-gold-gradient px-5 text-xs font-black tracking-[0.14em] text-primary-foreground transition-all hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 md:ml-0"
            >
              <Plus className="size-4" strokeWidth={3} /> DEPOSIT SKIN
            </button>
          </div>

          {bank.deposits.length === 0 ? (
            <div className="panel mt-4 grid min-h-[300px] place-items-center px-6 text-center">
              <div>
                <Vault className="mx-auto size-10 text-muted-foreground" strokeWidth={1.4} />
                <p className="mt-3 text-base font-extrabold">Your bank is empty</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Deposit a skin from your inventory and it starts earning BC straight away.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
              {bank.deposits.map((d) => (
                <BankCard key={d.item.id} deposit={d} online={bank.online} onTakeOut={() => takeOut(d)} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Dialog open={picking} onOpenChange={setPicking}>
        <DialogContent className="thin-scroll max-h-[88vh] w-[calc(100vw-2rem)] max-w-[980px] gap-0 overflow-y-auto border-border bg-popover p-0 sm:rounded-2xl">
          <div className="border-b border-border px-6 py-5">
            <DialogTitle className="text-lg font-black tracking-wider">DEPOSIT A SKIN</DialogTitle>
            <DialogDescription className="mt-1">
              Pick a skin from your inventory. It leaves the inventory while it is in the bank and comes back when
              you take it out.
            </DialogDescription>
          </div>
          {available.length === 0 ? (
            <p className="grid min-h-[200px] place-items-center px-6 text-center text-sm text-muted-foreground">
              Your inventory is empty.
            </p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 p-5">
              {available.map((item) => (
                <SkinCard
                  key={item.id}
                  skin={item}
                  selected={false}
                  disabled={false}
                  actionLabel="Deposit"
                  badge={`+${formatBC(hourlyEarning(item.value, bank.online))}/h`}
                  onSelect={(skin) => deposit(skin.id)}
                />
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
