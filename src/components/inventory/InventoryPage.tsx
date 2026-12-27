import { getRouteApi } from "@tanstack/react-router";
import { Backpack, Coins, Layers, Search, Trash2 } from "lucide-react";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";

import backdrop from "@/assets/skins/vault-backdrop.jpg.asset.json";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SiteHeader } from "@/components/upgrader/SiteHeader";
import { Coin, SkinCard } from "@/components/upgrader/SkinCard";
import { useInventory } from "@/hooks/use-inventory";
import { SORTS, inventoryStats, matchesQuery, sellValue, sortInventory } from "@/lib/inventory/engine";
import type { InventorySort } from "@/lib/inventory/types";
import { formatBC } from "@/lib/upgrader/engine";
import { cn } from "@/lib/utils";

const route = getRouteApi("/inventory");

const button =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-xs font-black tracking-[0.14em] transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";

function Stat({
  label,
  icon,
  tone,
  children,
}: {
  label: string;
  icon: ReactNode;
  /** Colour token the tile is lit with. */
  tone: string;
  children: ReactNode;
}) {
  return (
    <div
      className="panel relative flex items-center gap-4 overflow-hidden p-4"
      style={{ "--tone": `var(--${tone})` } as CSSProperties}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_0%_50%,color-mix(in_oklab,var(--tone)_16%,transparent),transparent)]"
      />
      <span className="relative grid size-12 shrink-0 place-items-center rounded-xl border border-(--tone)/40 bg-(--tone)/10 text-(--tone)">
        {icon}
      </span>
      <div className="relative min-w-0 flex-1">
        <p className="text-[10px] font-extrabold tracking-wider text-muted-foreground">{label}</p>
        {children}
      </div>
    </div>
  );
}

export function InventoryPage() {
  const inv = useInventory();
  const search = route.useSearch();
  const setSearch = route.useNavigate();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<"selected" | "all" | null>(null);
  const [notice, setNotice] = useState("");

  const sort: InventorySort = SORTS.find((s) => s.id === search.sort)?.id ?? "expensive";
  const query = search.q ?? "";

  const update = (patch: { q?: string; sort?: string }) =>
    void setSearch({
      to: ".",
      replace: true,
      search: (prev) => {
        const next = { ...prev, ...patch };
        return {
          ...(next.q ? { q: next.q } : {}),
          ...(next.sort && next.sort !== "expensive" ? { sort: next.sort } : {}),
        };
      },
    });

  const stats = useMemo(() => inventoryStats(inv.items, inv.collectionSize), [inv.items, inv.collectionSize]);
  const visible = useMemo(
    () => sortInventory(inv.items.filter((item) => matchesQuery(item, query)), sort),
    [inv.items, query, sort],
  );

  const selected = inv.items.filter((item) => selectedIds.includes(item.id));
  const selectedValue = sellValue(selected);
  const allVisibleSelected = visible.length > 0 && visible.every((item) => selectedIds.includes(item.id));
  const collectionPercent =
    stats.collectionSize > 0 ? Math.round((stats.collected / stats.collectionSize) * 100) : 0;

  const toggle = (id: string) => {
    setNotice("");
    setSelectedIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const toggleAllVisible = () => {
    const ids = visible.map((item) => item.id);
    setSelectedIds((cur) =>
      allVisibleSelected ? cur.filter((id) => !ids.includes(id)) : [...new Set([...cur, ...ids])],
    );
  };

  const selling = confirm === "all" ? inv.items : selected;
  const sellConfirmed = () => {
    const result = inv.sell(selling.map((item) => item.id));
    setNotice(
      result.ok
        ? `Sold ${result.sold} ${result.sold === 1 ? "item" : "items"} for ${formatBC(result.earned)} BC.`
        : result.reason,
    );
    setSelectedIds([]);
    setConfirm(null);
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
      <SiteHeader balance={inv.balance} active="INVENTORY" />

      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-black tracking-tight">INVENTORY</h1>
          {inv.isDemo && (
            <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-gold">
              DEMO MODE
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Every skin you own in one place. Select items to sell them for BC.
          {inv.isDemo && " Items, values and balance here are sample data only."}
        </p>

        <section aria-label="Inventory summary" className="mt-5 grid gap-3 md:grid-cols-3">
          <Stat label="TOTAL ITEMS" tone="battle-bright" icon={<Backpack className="size-5" />}>
            <p className="text-2xl font-black" data-testid="total-items">
              {stats.totalItems}
            </p>
          </Stat>
          <Stat label="TOTAL VALUE" tone="gold" icon={<Coins className="size-5" />}>
            <p className="flex items-center gap-2 text-2xl font-black text-gold" data-testid="total-value">
              <Coin className="size-4" />
              {formatBC(stats.totalValue)}
            </p>
          </Stat>
          <Stat label="COLLECTION" tone="rarity-restricted" icon={<Layers className="size-5" />}>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-black" data-testid="collection">
                {stats.collected} <span className="text-base text-muted-foreground">/ {stats.collectionSize}</span>
              </p>
              <span className="ml-auto text-xs font-extrabold text-rarity-restricted">{collectionPercent}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-rarity-restricted transition-[width] duration-500"
                style={{ width: `${collectionPercent}%` }}
              />
            </div>
          </Stat>
        </section>

        <section aria-label="Inventory tools" className="panel mt-3 flex flex-wrap items-center gap-3 p-3">
          <label className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-border bg-background/60 px-3.5 text-sm focus-within:border-gold/70 xl:max-w-[340px]">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search inventory"
              placeholder="Search by weapon, skin or wear"
              value={query}
              onChange={(e) => update({ q: e.target.value })}
              className="w-full min-w-0 bg-transparent outline-hidden placeholder:text-xs placeholder:text-muted-foreground"
            />
          </label>

          <div
            role="radiogroup"
            aria-label="Sort inventory"
            className="flex flex-wrap gap-1 rounded-xl border border-border bg-background/50 p-1"
          >
            {SORTS.map((s) => {
              const on = sort === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => update({ sort: s.id })}
                  className={cn(
                    "h-9 rounded-lg px-3.5 text-xs font-extrabold tracking-wider transition-all",
                    on ? "bg-gold/15 text-gold shadow-gold" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={selected.length === 0}
              onClick={() => setConfirm("selected")}
              className={cn(button, "bg-live text-background hover:brightness-110")}
            >
              SELL SELECTED
              {selected.length > 0 && (
                <span className="rounded-full bg-background/25 px-2 py-0.5 tracking-normal">
                  {selected.length} · {formatBC(selectedValue)}
                </span>
              )}
            </button>
            <button
              type="button"
              disabled={inv.items.length === 0}
              onClick={() => setConfirm("all")}
              className={cn(
                button,
                "border border-border bg-secondary/70 text-foreground/90 hover:border-destructive/70 hover:text-destructive",
              )}
            >
              <Trash2 className="size-4" /> SELL ALL
            </button>
          </div>
        </section>

        <section aria-label="Your items" className="panel mt-3 p-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="text-muted-foreground">
              {visible.length} {visible.length === 1 ? "item" : "items"}
              {query !== "" && ` of ${inv.items.length}`}
            </span>
            {notice && (
              <span role="status" className="animate-rise text-live">
                {notice}
              </span>
            )}
            <button
              type="button"
              disabled={visible.length === 0}
              onClick={toggleAllVisible}
              className="ml-auto tracking-wider text-muted-foreground transition-colors hover:text-gold disabled:opacity-40"
            >
              {allVisibleSelected ? "CLEAR SELECTION" : "SELECT ALL"}
            </button>
          </div>

          {visible.length === 0 ? (
            <p className="grid min-h-[260px] place-items-center px-6 text-center text-sm text-muted-foreground">
              {inv.items.length === 0
                ? "Your inventory is empty. Items you win will appear here."
                : "Nothing matches your search."}
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-4">
              {visible.map((item) => (
                <SkinCard
                  key={item.id}
                  skin={item}
                  size="lg"
                  selected={selectedIds.includes(item.id)}
                  disabled={false}
                  actionLabel="Select"
                  onSelect={(skin) => toggle(skin.id)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent className="panel border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black tracking-tight">
              {confirm === "all" ? "Sell your whole inventory?" : "Sell selected items?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              You will sell {selling.length} {selling.length === 1 ? "item" : "items"} and receive{" "}
              <span className="font-extrabold text-gold">{formatBC(sellValue(selling))} BC</span>. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-border bg-secondary/70 font-extrabold">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={sellConfirmed}
              className="rounded-xl bg-live font-black tracking-wider text-background hover:bg-live hover:brightness-110"
            >
              SELL FOR {formatBC(sellValue(selling))} BC
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
