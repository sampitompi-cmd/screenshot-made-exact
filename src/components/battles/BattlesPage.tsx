import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { History, Plus, Search, Swords } from "lucide-react";
import { useMemo, useState } from "react";

import { SiteHeader } from "@/components/upgrader/SiteHeader";
import { Coin } from "@/components/upgrader/SkinCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBattles, type Battles } from "@/hooks/use-battles";
import {
  MODES,
  MODE_LABEL,
  battleValue,
  isInBattle,
  isJoinable,
  matchesTab,
  openSlots,
  sortBattles,
  type BattleSort,
  type BattleTab,
} from "@/lib/battles/engine";
import type { Battle, BattleCase, BattleMode, BattleStatus } from "@/lib/battles/types";
import { formatBC } from "@/lib/upgrader/engine";
import { cn } from "@/lib/utils";

import { CreateBattleDialog } from "./CreateBattleDialog";
import {
  BattleBackdrop,
  CaseThumb,
  ModeBadge,
  PlayerAvatar,
  StatusBadge,
  ghostButton,
  primaryButton,
} from "./parts";

const route = getRouteApi("/battles/");

const TABS: { id: BattleTab; label: string }[] = [
  { id: "all", label: "ALL BATTLES" },
  { id: "joinable", label: "JOINABLE" },
  { id: "mine", label: "MY BATTLES" },
  { id: "live", label: "LIVE" },
];
const SORTS: { id: BattleSort; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "price-desc", label: "Value: high to low" },
  { id: "price-asc", label: "Value: low to high" },
  { id: "players", label: "Most players" },
];
const STATUSES: BattleStatus[] = ["waiting", "live", "finished"];
const MAX_THUMBS = 7;

const STATUS_BAR: Record<BattleStatus, string> = {
  waiting: "bg-battle-bright",
  live: "bg-live",
  finished: "bg-steel/40",
};

const selectTrigger = "h-10 rounded-lg border-border bg-secondary/70 text-xs font-bold";

function BattleCard({
  battle,
  b,
  caseById,
  onJoin,
}: {
  battle: Battle;
  b: Battles;
  caseById: Map<string, BattleCase>;
  onJoin: (id: number) => void;
}) {
  const free = openSlots(battle);
  const joinable = isJoinable(battle, b.user.id);
  const mine = isInBattle(battle, b.user.id);
  const canPay = battle.entry <= b.balance;
  const seats = Array.from({ length: battle.maxPlayers }, (_, i) => battle.players[i]);
  const thumbs = battle.caseIds.slice(0, MAX_THUMBS);
  const extra = battle.caseIds.length - thumbs.length;
  const rounds = battle.caseIds.length;

  return (
    <article
      aria-label={`Battle ${battle.id}`}
      className={cn(
        "panel animate-rise relative grid items-center gap-x-5 gap-y-4 overflow-hidden px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-battle-bright/45 sm:grid-cols-2 xl:grid-cols-[150px_minmax(0,1.35fr)_minmax(0,1fr)_170px_150px]",
        battle.status === "finished" && "opacity-80 hover:opacity-100",
      )}
    >
      <span aria-hidden className={cn("absolute inset-y-4 left-0 w-[3px] rounded-r-full", STATUS_BAR[battle.status])} />

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={battle.status} />
          <ModeBadge mode={battle.mode} />
        </div>
        <p className="mt-2 text-lg font-black tracking-tight">
          <span className="text-muted-foreground">#</span>
          {battle.id}
        </p>
        {mine && <p className="text-[10px] font-extrabold tracking-wider text-gold">YOUR BATTLE</p>}
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-extrabold tracking-wider text-muted-foreground">
          {rounds} {rounds === 1 ? "CASE" : "CASES"}
          {battle.status === "live" && (
            <span className="text-live">
              {" "}
              · ROUND {Math.min(rounds, battle.revealedRounds + 1)} / {rounds}
            </span>
          )}
        </p>
        <div className="mt-2 flex items-center gap-1.5">
          {thumbs.map((id, i) => (
            <CaseThumb
              key={`${id}-${i}`}
              battleCase={caseById.get(id)}
              className={cn(battle.status === "live" && i < battle.revealedRounds && "opacity-40")}
            />
          ))}
          {extra > 0 && (
            <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-border bg-background/50 text-xs font-extrabold text-muted-foreground">
              +{extra}
            </span>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-extrabold tracking-wider text-muted-foreground">
          {battle.players.length} / {battle.maxPlayers} PLAYERS
          {battle.status === "waiting" && free > 0 && (
            <span className="text-battle-bright">
              {" "}
              · {free} {free === 1 ? "SLOT" : "SLOTS"} OPEN
            </span>
          )}
        </p>
        <div className="mt-2 flex items-center gap-2">
          {seats.map((player, i) => (
            <PlayerAvatar key={player?.id ?? `seat-${i}`} player={player} />
          ))}
        </div>
      </div>

      <div className="min-w-0 xl:text-right">
        <p className="text-[10px] font-extrabold tracking-wider text-muted-foreground">BATTLE VALUE</p>
        <p className="mt-1 flex items-center gap-1.5 text-xl font-black text-gold xl:justify-end">
          <Coin className="size-4" />
          {formatBC(battleValue(battle.entry, battle.maxPlayers))}
        </p>
        <p className="text-[11px] font-semibold text-muted-foreground">Entry {formatBC(battle.entry)} BC</p>
      </div>

      <div className="sm:col-span-2 xl:col-span-1">
        {joinable ? (
          <>
            <button
              type="button"
              disabled={!canPay}
              onClick={() => onJoin(battle.id)}
              aria-label={`Join battle ${battle.id}`}
              className={cn(primaryButton, "h-11 w-full text-xs")}
            >
              JOIN
            </button>
            {!canPay && <p className="mt-1 text-center text-[10px] font-bold text-destructive">Not enough BC</p>}
          </>
        ) : (
          <Link
            to="/battles/$battleId"
            params={{ battleId: String(battle.id) }}
            aria-label={`View battle ${battle.id}`}
            className={cn(ghostButton, "h-11 w-full text-xs")}
          >
            {battle.status === "live" ? "WATCH" : "VIEW"}
          </Link>
        )}
      </div>
    </article>
  );
}

export function BattlesPage() {
  const b = useBattles();
  const search = route.useSearch();
  const setSearch = route.useNavigate();
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);

  const tab: BattleTab = TABS.find((t) => t.id === search.tab)?.id ?? "all";
  const sort: BattleSort = SORTS.find((s) => s.id === search.sort)?.id ?? "newest";
  const mode: BattleMode | "any" = MODES.find((m) => m === search.mode) ?? "any";
  const status: BattleStatus | "any" = STATUSES.find((s) => s === search.status) ?? "any";
  const query = search.q ?? "";

  const update = (patch: { tab?: string; q?: string; sort?: string; mode?: string; status?: string }) =>
    void setSearch({
      to: ".",
      replace: true,
      search: (prev) => {
        const next = { ...prev, ...patch };
        return {
          ...(next.tab && next.tab !== "all" ? { tab: next.tab } : {}),
          ...(next.q ? { q: next.q } : {}),
          ...(next.sort && next.sort !== "newest" ? { sort: next.sort } : {}),
          ...(next.mode && next.mode !== "any" ? { mode: next.mode } : {}),
          ...(next.status && next.status !== "any" ? { status: next.status } : {}),
        };
      },
    });

  const caseById = useMemo(() => new Map(b.cases.map((c) => [c.id, c])), [b.cases]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    const filtered = b.battles.filter(
      (battle) =>
        matchesTab(battle, tab, b.user.id) &&
        (mode === "any" || battle.mode === mode) &&
        (status === "any" || battle.status === status) &&
        (q === "" ||
          String(battle.id).includes(q) ||
          battle.players.some((p) => p.name.toLowerCase().includes(q)) ||
          battle.caseIds.some((id) => caseById.get(id)?.name.toLowerCase().includes(q))),
    );
    return sortBattles(filtered, sort);
  }, [b.battles, b.user.id, caseById, mode, query, sort, status, tab]);

  const countFor = (id: BattleTab) => b.battles.filter((battle) => matchesTab(battle, id, b.user.id)).length;
  const liveCount = countFor("live");
  const filtersActive = tab !== "all" || query !== "" || mode !== "any" || status !== "any";

  const openBattle = (battleId: number) =>
    void navigate({ to: "/battles/$battleId", params: { battleId: String(battleId) } });

  const join = (id: number) => {
    const result = b.joinBattle(id);
    if (result.ok) openBattle(id);
  };

  return (
    <div className="theme-battles relative min-h-screen overflow-x-clip">
      <BattleBackdrop />
      <SiteHeader balance={b.balance} active="BATTLES" />

      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight">BATTLES</h1>
              <span className="inline-flex items-center gap-2 rounded-full border border-live/40 bg-live/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-live">
                <span className="animate-glow size-1.5 rounded-full bg-live" />
                {liveCount} LIVE NOW
              </span>
              {b.isDemo && (
                <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-gold">
                  DEMO MODE
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Open the same cases against other players. The best total takes everything.
              {b.isDemo && " Cases, players and results here are sample data only."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/battles/history" className={cn(primaryButton, "h-12 px-6 text-sm")}>
              <History className="size-4" strokeWidth={3} /> BATTLE HISTORY
            </Link>
            <button type="button" onClick={() => setCreateOpen(true)} className={cn(primaryButton, "h-12 px-6 text-sm")}>
              <Plus className="size-4" strokeWidth={3} /> CREATE BATTLE
            </button>
          </div>
        </div>

        <section aria-label="Battle filters" className="panel mt-5 flex flex-wrap items-center gap-3 p-3">
          <div role="tablist" aria-label="Battle lists" className="flex flex-wrap gap-1 rounded-xl border border-border bg-background/50 p-1">
            {TABS.map((t) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => update({ tab: t.id })}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-extrabold tracking-wider transition-all",
                    on ? "bg-battle-bright/15 text-battle-bright shadow-battle" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", on ? "bg-battle-bright/20" : "bg-secondary")}>
                    {countFor(t.id)}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex h-10 min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-border bg-background/60 px-3 text-sm focus-within:border-battle-bright/70">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search battles"
              placeholder="Search by ID, player or case"
              value={query}
              onChange={(e) => update({ q: e.target.value })}
              className="w-full min-w-0 bg-transparent outline-hidden placeholder:text-xs placeholder:text-muted-foreground"
            />
          </label>

          <Select value={mode} onValueChange={(v) => update({ mode: v })}>
            <SelectTrigger aria-label="Battle type" className={cn(selectTrigger, "w-[150px]")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All types</SelectItem>
              {MODES.map((m) => (
                <SelectItem key={m} value={m}>
                  {MODE_LABEL[m]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => update({ status: v })}>
            <SelectTrigger aria-label="Battle status" className={cn(selectTrigger, "w-[150px]")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All statuses</SelectItem>
              <SelectItem value="waiting">Waiting</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="finished">Finished</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => update({ sort: v })}>
            <SelectTrigger aria-label="Sort battles" className={cn(selectTrigger, "w-[178px]")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        <div className="mt-3 flex items-center justify-between px-1 text-xs font-bold text-muted-foreground">
          <span data-testid="battle-count">
            {visible.length} {visible.length === 1 ? "battle" : "battles"}
          </span>
          {filtersActive && (
            <button
              type="button"
              onClick={() => update({ tab: "all", q: "", mode: "any", status: "any" })}
              className="tracking-wider transition-colors hover:text-battle-bright"
            >
              RESET FILTERS
            </button>
          )}
        </div>

        {visible.length === 0 ? (
          <div className="panel mt-3 grid place-items-center px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-full border border-dashed border-border text-muted-foreground">
              <Swords className="size-7" />
            </span>
            <p className="mt-4 text-base font-extrabold">No battles match these filters</p>
            <p className="mt-1 text-sm text-muted-foreground">Change the filters or start a battle of your own.</p>
            <button type="button" onClick={() => setCreateOpen(true)} className={cn(primaryButton, "mt-5 h-11 px-6 text-xs")}>
              CREATE BATTLE
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {visible.map((battle) => (
              <BattleCard key={battle.id} battle={battle} b={b} caseById={caseById} onJoin={join} />
            ))}
          </div>
        )}
      </main>

      <CreateBattleDialog
        b={b}
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(id) => {
          setCreateOpen(false);
          openBattle(id);
        }}
      />
    </div>
  );
}
