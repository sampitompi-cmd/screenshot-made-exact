import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RARITY_LABEL, RARITY_RANK } from "@/lib/upgrader/engine";
import type { Rarity, Skin } from "@/lib/upgrader/types";
import { cn } from "@/lib/utils";

import { SkinCard, rarityStyle } from "./SkinCard";

type Sort = "price-desc" | "price-asc" | "rarity";

interface ItemBrowserProps {
  title: string;
  hint: string;
  icon: ReactNode;
  items: Skin[];
  selectedIds: string[];
  /** Blocks picking further items (already picked ones stay clickable). */
  locked: boolean;
  actionLabel: string;
  emptyText: string;
  badgeFor?: (skin: Skin) => string | undefined;
  onSelect: (skin: Skin) => void;
}

export function ItemBrowser({
  title,
  hint,
  icon,
  items,
  selectedIds,
  locked,
  actionLabel,
  emptyText,
  badgeFor,
  onSelect,
}: ItemBrowserProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("price-desc");
  const [rarities, setRarities] = useState<Rarity[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(
      (s) =>
        (rarities.length === 0 || rarities.includes(s.rarity)) &&
        (q === "" || `${s.weapon} ${s.name} ${s.wear}`.toLowerCase().includes(q)),
    );
    return list.sort((a, b) => {
      if (sort === "price-asc") return a.value - b.value;
      if (sort === "rarity")
        return RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity] || b.value - a.value;
      return b.value - a.value;
    });
  }, [items, query, rarities, sort]);

  // Only offer rarities this list actually holds.
  const RARITIES = useMemo(
    () => (Object.keys(RARITY_LABEL) as Rarity[]).filter((r) => items.some((s) => s.rarity === r)),
    [items],
  );

  const filtered = query !== "" || rarities.length > 0;
  const reset = () => {
    setQuery("");
    setRarities([]);
  };

  return (
    <section className="panel flex h-[540px] min-w-0 flex-col p-4" aria-label={title}>
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-secondary text-gold">
            {icon}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-extrabold tracking-wider">{title}</h2>
            <p className="truncate text-xs text-muted-foreground">{hint}</p>
          </div>
        </div>
        <label className="ml-auto flex h-10 w-full max-w-[240px] items-center gap-2 rounded-full border border-border bg-background/60 px-3.5 text-sm focus-within:border-gold/70">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label={`Search ${title.toLowerCase()}`}
            className="w-full min-w-0 bg-transparent outline-hidden placeholder:text-muted-foreground"
          />
        </label>
      </header>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold">
        <button
          type="button"
          aria-expanded={showFilters}
          onClick={() => setShowFilters((v) => !v)}
          className={cn(
            "flex h-9 items-center gap-2 rounded-lg border border-border bg-secondary/70 px-3 tracking-wider transition-colors hover:border-gold/60",
            (showFilters || rarities.length > 0) && "border-gold/70 text-gold",
          )}
        >
          <SlidersHorizontal className="size-3.5" />
          FILTERS{rarities.length > 0 ? ` (${rarities.length})` : ""}
        </button>
        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger
            aria-label={`Sort ${title.toLowerCase()}`}
            className="h-9 w-[168px] rounded-lg border-border bg-secondary/70 text-xs font-bold"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price-desc">Price: high to low</SelectItem>
            <SelectItem value="price-asc">Price: low to high</SelectItem>
            <SelectItem value="rarity">Rarity</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-muted-foreground">
          {visible.length} {visible.length === 1 ? "item" : "items"}
        </span>
        <button
          type="button"
          onClick={reset}
          disabled={!filtered}
          className="tracking-wider text-muted-foreground transition-colors hover:text-gold disabled:opacity-40"
        >
          RESET
        </button>
      </div>

      {showFilters && (
        <div className="animate-rise mt-2.5 flex flex-wrap gap-1.5">
          {RARITIES.map((r) => {
            const on = rarities.includes(r);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                style={rarityStyle(r)}
                onClick={() =>
                  setRarities((cur) => (on ? cur.filter((x) => x !== r) : [...cur, r]))
                }
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold transition-colors",
                  on
                    ? "border-(--rarity) bg-(--rarity)/20 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="size-2 rounded-full bg-(--rarity)" />
                {RARITY_LABEL[r]}
              </button>
            );
          })}
        </div>
      )}

      <div className="thin-scroll -mr-2 mt-3 min-h-0 flex-1 overflow-y-auto pr-2 pt-1.5">
        {visible.length === 0 ? (
          <p className="grid h-full place-items-center px-6 text-center text-sm text-muted-foreground">
            {filtered ? "Nothing matches your search and filters." : emptyText}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(138px,1fr))] gap-3 px-1 pb-3">
            {visible.map((skin) => {
              const badge = badgeFor?.(skin);
              return (
                <SkinCard
                  key={skin.id}
                  skin={skin}
                  selected={selectedIds.includes(skin.id)}
                  disabled={locked}
                  actionLabel={actionLabel}
                  onSelect={onSelect}
                  {...(badge ? { badge } : {})}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
