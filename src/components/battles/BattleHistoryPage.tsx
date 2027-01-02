import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock3, Crown, History, Layers, RotateCcw, Search, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/upgrader/SiteHeader";
import { Coin } from "@/components/upgrader/SkinCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useBattles } from "@/hooks/use-battles";
import { compactBC, filterHistory, historyProfit, historyRecreation, historyRounds, historyStats, personalPull } from "@/lib/battles/history-engine";
import { battleHistoryService } from "@/lib/battles/history-service";
import type { BattleHistory, HistorySort, HistoryTab } from "@/lib/battles/history-types";
import type { BattleCase } from "@/lib/battles/types";
import type { CreateBattleInput } from "@/lib/battles/service";
import { cn } from "@/lib/utils";
import { BattleBackdrop, CaseThumb, ghostButton, PlayerAvatar, primaryButton } from "./parts";
import { CreateBattleDialog } from "./CreateBattleDialog";

const route = getRouteApi("/battles/history");
const tabs: { id: HistoryTab; label: string }[] = [{ id: "all", label: "ALL" }, { id: "wins", label: "WINS" }, { id: "losses", label: "LOSSES" }];
const sorts: { id: HistorySort; label: string }[] = [{ id: "newest", label: "NEWEST" }, { id: "oldest", label: "OLDEST" }, { id: "profit", label: "HIGHEST PROFIT" }];
const labelStyle = "text-[10px] font-extrabold tracking-wider text-muted-foreground";
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${compactBC(Math.abs(n))}`;
const playedAt = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso));

function HistoryCard({ battle, cases, first, onRecreate }: { battle: BattleHistory; cases: Map<string, BattleCase>; first: boolean; onRecreate: (b: BattleHistory) => void }) {
  const profit = historyProfit(battle);
  const win = profit >= 0;
  const teamGame = battle.format === "2V2" || battle.format === "3V3";
  const teams = teamGame ? [battle.players.filter((p) => p.team === 0), battle.players.filter((p) => p.team === 1)] : [battle.players];
  return (
    <article aria-label={`History battle ${battle.id}`} data-testid="history-card" className="panel overflow-hidden border-battle/30">
      <div className="grid gap-5 p-5 lg:grid-cols-[210px_minmax(0,1fr)_190px] lg:gap-6">
        <div className="min-w-0 lg:border-r lg:border-border lg:pr-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("rounded-full border px-3 py-1 text-[11px] font-black tracking-wider", win ? "border-live/40 bg-live/10 text-live" : "border-destructive/40 bg-destructive/10 text-destructive")}>{win ? "WIN" : "LOSS"}</span>
            <span className="text-xs font-bold text-muted-foreground">#{battle.id}</span>
          </div>
          <div className="mt-3 flex items-center gap-2"><h2 className="text-xl font-black tracking-tight">{battle.format}</h2><span className="rounded-md border border-battle/25 bg-battle/10 px-2 py-1 text-[9px] font-extrabold tracking-wider text-battle-bright">{battle.mode}</span></div>
          <p data-testid="history-profit" className={cn("mt-2 text-3xl font-black tracking-tight", win ? "text-live" : "text-destructive")}>{signed(profit)}</p>
          <p className={cn(labelStyle, "mt-1")}>NET RESULT · BC</p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-bold text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Layers className="size-3.5 text-battle-bright" />{historyRounds(battle)} ROUNDS</span><span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" /><time dateTime={battle.playedAt}>{playedAt(battle.playedAt)} UTC</time></span></div>
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-5">
          <div><p className={labelStyle}>CASES PLAYED</p><div className="mt-3 flex flex-wrap gap-3">{battle.cases.map((c) => <div key={c.id} className="flex items-center gap-2"><CaseThumb battleCase={cases.get(c.id)} className="size-16" /><div className="min-w-0"><p className="text-[11px] font-bold">{cases.get(c.id)?.name ?? c.id}</p><span className="text-sm font-black text-battle-bright">×{c.quantity}</span></div></div>)}</div></div>
          <dl className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-background/40 p-3">
            {[{ label: "COST", value: battle.cost }, { label: "YOU PULLED", value: personalPull(battle) }, { label: "TOTAL", value: battle.total }].map((item) => <div key={item.label} className="min-w-0"><dt className={labelStyle}>{item.label}</dt><dd className="mt-1.5 flex items-center gap-1 text-sm font-black text-gold sm:text-lg"><Coin className="size-3 shrink-0" />{compactBC(item.value)}</dd></div>)}
          </dl>
          {battle.mode === "TERMINAL" && <p className="text-[10px] text-muted-foreground">Terminal sample includes a partial return. This mode is not playable here.</p>}
        </div>
        <div className="relative flex items-center gap-3 rounded-xl border border-gold/20 bg-gold/5 p-3 lg:flex-col lg:justify-center lg:gap-0 lg:text-center">
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 text-[10px] font-black tracking-widest text-gold"><Trophy className="size-3" />BEST</span>
          <img src={battle.bestDrop.image} alt={`${battle.bestDrop.weapon} ${battle.bestDrop.name}`} width={180} height={110} {...(first ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} className="h-24 w-36 shrink-0 object-contain lg:h-28 lg:w-full" />
          <div className="min-w-0"><p className="text-[10px] font-semibold text-muted-foreground">{battle.bestDrop.weapon}</p><p className="text-xs font-extrabold">{battle.bestDrop.name}</p><p className="mt-1 flex items-center gap-1 text-lg font-black text-gold lg:justify-center"><Coin className="size-3" />{compactBC(battle.bestDrop.value)}</p></div>
        </div>
      </div>
      <div className="flex flex-col gap-4 border-t border-border bg-background/35 p-4 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center">
          {teams.map((players, team) => <div key={team} className="contents">{team > 0 && <span className="self-center rounded-lg border border-battle/25 bg-battle/10 px-2 py-1 text-[10px] font-black text-battle-bright">VS</span>}<div className={cn("grid min-w-0 flex-1 gap-3", players.length === 2 ? "grid-cols-2" : players.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4")}>
            {players.map((p) => <div key={p.id} className="flex min-w-0 items-center gap-2"><div className="relative shrink-0"><PlayerAvatar player={p} size="sm" />{p.winner && <Crown aria-label={`${p.name} winner`} className="absolute -right-1 -top-2 size-3.5 fill-gold text-gold" />}</div><div className="min-w-0"><p className="flex items-center gap-1 text-[11px] font-bold"><span className="truncate">{p.name}</span>{p.id === "you" && <span className="rounded bg-battle/20 px-1 text-[8px] font-black text-battle-bright">YOU</span>}</p><p className={cn("mt-0.5 text-[11px] font-extrabold", p.winner ? "text-gold" : "text-muted-foreground")}>{compactBC(p.pulled)} BC</p></div></div>)}
          </div></div>)}
        </div>
        <button type="button" aria-label={`Recreate battle ${battle.id}`} onClick={() => onRecreate(battle)} className={cn(ghostButton, "h-10 shrink-0 px-4 text-[10px]")}><RotateCcw className="size-3.5" />RECREATE</button>
      </div>
    </article>
  );
}

export function BattleHistoryPage() {
  const b = useBattles();
  const search = route.useSearch();
  const setSearch = route.useNavigate();
  const navigate = useNavigate();
  const records = battleHistoryService.getHistory();
  const stats = useMemo(() => historyStats(records), [records]);
  const cases = useMemo(() => new Map(b.cases.map((c) => [c.id, c])), [b.cases]);
  const tab = tabs.find((t) => t.id === search.tab)?.id ?? "all";
  const sort = sorts.find((s) => s.id === search.sort)?.id ?? "newest";
  const query = search.q ?? "";
  const visible = filterHistory(records, tab, query, sort);
  const [unavailable, setUnavailable] = useState<{ battle: BattleHistory; reason: string } | null>(null);
  const [configuration, setConfiguration] = useState<{ id: number; input: CreateBattleInput } | null>(null);
  const update = (patch: { tab?: string; q?: string; sort?: string }) => void setSearch({ to: ".", replace: true, search: (prev) => { const next = { ...prev, ...patch }; return { ...(next.tab && next.tab !== "all" ? { tab: next.tab } : {}), ...(next.q ? { q: next.q } : {}), ...(next.sort && next.sort !== "newest" ? { sort: next.sort } : {}) }; } });
  const recreate = (battle: BattleHistory) => {
    const result = historyRecreation(battle, b.cases);
    if (result.input) setConfiguration({ id: battle.id, input: result.input });
    else setUnavailable({ battle, reason: result.reason });
  };
  const statTiles = [
    { label: "TOTAL BATTLES", value: String(stats.battles), tone: "text-foreground" },
    { label: "WINS", value: String(stats.wins), tone: "text-live" },
    { label: "LOSSES", value: String(stats.losses), tone: "text-destructive" },
    { label: "TOTAL PROFIT", value: `+${compactBC(stats.profit)}`, tone: "text-live" },
    { label: "TOTAL LOSS", value: `−${compactBC(stats.loss)}`, tone: "text-destructive" },
    { label: "BEST DROP", value: compactBC(stats.bestDrop), tone: "text-gold" },
  ];
  return (
    <div className="theme-battles relative min-h-screen overflow-x-clip">
      <BattleBackdrop /><SiteHeader balance={b.balance} active="BATTLES" />
      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4"><div><div className="flex flex-wrap items-center gap-3"><History className="size-7 text-battle-bright" /><h1 className="text-3xl font-black tracking-tight">BATTLE HISTORY</h1><span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-gold">DEMO HISTORY</span></div><p className="mt-2 text-sm text-muted-foreground">Completed battles, big pulls and every result — all in one place.</p></div><Link to="/battles" className={cn(ghostButton, "h-12 px-5 text-xs")}><ArrowLeft className="size-4" />BACK TO BATTLES</Link></div>
        <p className="mt-4 rounded-xl border border-battle/25 bg-battle/10 px-4 py-3 text-xs text-muted-foreground">Fictional histories only — not your real results. Historical prices and drops are illustrative. TOTAL is the amount returned to YOU; net result = TOTAL − COST. No balance or inventory changes when viewing history.</p>
        <section aria-label="History statistics" className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">{statTiles.map((s) => <div key={s.label} data-testid={`stat-${s.label.toLowerCase().replaceAll(" ", "-")}`} className="panel min-w-0 p-4"><p className={labelStyle}>{s.label}</p><p className={cn("mt-2 text-2xl font-black tracking-tight", s.tone)}>{s.value}</p>{s.label.includes("PROFIT") || s.label.includes("LOSS") && s.label !== "LOSSES" || s.label === "BEST DROP" ? <p className="mt-1 text-[9px] font-bold text-muted-foreground">BC · ALL DEMO HISTORY</p> : <p className="mt-1 text-[9px] font-bold text-muted-foreground">ALL DEMO HISTORY</p>}</div>)}</section>
        <section aria-label="History filters" className="panel mt-5 flex flex-wrap items-center gap-3 p-3">
          <div role="tablist" aria-label="History results" className="flex gap-1 rounded-xl border border-border bg-background/50 p-1">{tabs.map((t) => <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => update({ tab: t.id })} className={cn("flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-extrabold tracking-wider transition-colors", tab === t.id ? "bg-battle-bright/15 text-battle-bright shadow-battle" : "text-muted-foreground hover:text-foreground")}>{t.label}<span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px]">{t.id === "all" ? stats.battles : t.id === "wins" ? stats.wins : stats.losses}</span></button>)}</div>
          <label className="flex h-10 min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-border bg-background/60 px-3 focus-within:border-battle-bright/70"><Search className="size-4 shrink-0 text-muted-foreground" /><input type="search" aria-label="Search battle history" placeholder="Search by battle ID" value={query} onChange={(e) => update({ q: e.target.value })} className="min-w-0 w-full bg-transparent text-sm outline-hidden placeholder:text-xs placeholder:text-muted-foreground" /></label>
          <Select value={sort} onValueChange={(v) => update({ sort: v })}><SelectTrigger aria-label="Sort history" className="h-10 w-[190px] rounded-lg border-border bg-secondary/70 text-xs font-bold"><SelectValue /></SelectTrigger><SelectContent>{sorts.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}</SelectContent></Select>
        </section>
        <div className="my-3 flex items-center justify-between px-1 text-xs font-bold text-muted-foreground"><span data-testid="history-count">{visible.length} {visible.length === 1 ? "battle" : "battles"}</span>{(tab !== "all" || query || sort !== "newest") && <button type="button" onClick={() => update({ tab: "all", q: "", sort: "newest" })} className="tracking-wider hover:text-battle-bright">RESET FILTERS</button>}</div>
        <div className="space-y-4">{visible.map((battle, i) => <HistoryCard key={battle.id} battle={battle} cases={cases} first={i === 0} onRecreate={recreate} />)}</div>
        {!visible.length && <div className="panel grid place-items-center px-6 py-16 text-center"><History className="size-10 text-battle-bright" /><h2 className="mt-4 font-extrabold">No battles match these filters</h2><p className="mt-2 text-sm text-muted-foreground">Try another battle ID or reset the filters.</p><button type="button" onClick={() => update({ tab: "all", q: "", sort: "newest" })} className={cn(ghostButton, "mt-5 h-10 px-5 text-xs")}>SHOW ALL HISTORY</button></div>}
      </main>
      <Dialog open={unavailable !== null} onOpenChange={(open) => { if (!open) setUnavailable(null); }}><DialogContent className="theme-battles border-border bg-popover"><DialogTitle className="font-black">RECREATE #{unavailable?.battle.id}</DialogTitle><DialogDescription>{unavailable?.reason}</DialogDescription><p className="text-sm text-muted-foreground">This historical DEMO configuration cannot be recreated without changing it. Your balance is unchanged.</p><button type="button" onClick={() => setUnavailable(null)} className={cn(ghostButton, "mt-2 h-10 text-xs")}>BACK TO HISTORY</button></DialogContent></Dialog>
      {configuration && <CreateBattleDialog key={configuration.id} b={b} open initialConfig={configuration.input} onOpenChange={(open) => { if (!open) setConfiguration(null); }} onCreated={(id) => { setConfiguration(null); void navigate({ to: "/battles/$battleId", params: { battleId: String(id) } }); }} />}
    </div>
  );
}
