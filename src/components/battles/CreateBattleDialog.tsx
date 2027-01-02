import { Layers, Plus, Swords, X } from "lucide-react";
import { useState } from "react";

import { Coin } from "@/components/upgrader/SkinCard";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Battles } from "@/hooks/use-battles";
import {
  MAX_ROUNDS,
  MODES,
  MODE_HINT,
  MODE_LABEL,
  PLAYER_COUNTS,
  battleValue,
  canAddRound,
  entryCost,
} from "@/lib/battles/engine";
import type { BattleMode, PlayerCount } from "@/lib/battles/types";
import type { CreateBattleInput } from "@/lib/battles/service";
import { formatBC } from "@/lib/upgrader/engine";
import { cn } from "@/lib/utils";

import { CaseThumb, primaryButton, toneStyle } from "./parts";

const segment = (on: boolean) =>
  cn(
    "h-10 rounded-lg border text-xs font-extrabold tracking-wider transition-all",
    on
      ? "border-battle-bright bg-battle-bright/15 text-battle-bright shadow-battle"
      : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground",
  );

const label = "text-[10px] font-extrabold tracking-wider text-muted-foreground";

interface Props {
  b: Battles;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (battleId: number) => void;
  initialConfig?: CreateBattleInput;
}

export function CreateBattleDialog({ b, open, onOpenChange, onCreated, initialConfig }: Props) {
  const [caseIds, setCaseIds] = useState<string[]>(initialConfig?.caseIds ?? []);
  const [maxPlayers, setMaxPlayers] = useState<PlayerCount>(initialConfig?.maxPlayers ?? 2);
  const [mode, setMode] = useState<BattleMode>(initialConfig?.mode ?? "standard");
  const [error, setError] = useState<string | null>(null);

  const caseById = new Map(b.cases.map((c) => [c.id, c]));
  const entry = entryCost(caseIds.map((id) => caseById.get(id)?.price ?? 0));
  const total = battleValue(entry, maxPlayers);
  const full = !canAddRound(caseIds.length);
  const tooExpensive = entry > b.balance;
  const hint =
    caseIds.length === 0
      ? "Add at least one case to create a battle."
      : tooExpensive
        ? "Not enough BC for this battle."
        : error;

  const add = (id: string) => {
    setError(null);
    setCaseIds((ids) => (canAddRound(ids.length) ? [...ids, id] : ids));
  };
  const removeAt = (index: number) => {
    setError(null);
    setCaseIds((ids) => ids.filter((_, i) => i !== index));
  };

  const create = () => {
    const result = b.createBattle({ caseIds, maxPlayers, mode });
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    setCaseIds([]);
    setError(null);
    onCreated(result.battleId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="theme-battles thin-scroll max-h-[92vh] w-[calc(100vw-2rem)] max-w-[1080px] gap-0 overflow-y-auto border-border bg-popover p-0 sm:rounded-2xl">
        <div className="border-b border-border px-6 py-5">
          <DialogTitle className="flex items-center gap-3 text-lg font-black tracking-wider">
            <span className="grid size-10 place-items-center rounded-xl border border-border bg-secondary text-battle-bright">
              <Swords className="size-5" />
            </span>
            CREATE BATTLE
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-sm text-muted-foreground">
            Pick the cases, each one is a round. Then choose the players and the mode.
          </DialogDescription>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Choose cases" className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold tracking-wider">CHOOSE CASES</h3>
              <span className={label}>CLICK A CASE TO ADD A ROUND</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {b.cases.map((c) => {
                const count = caseIds.filter((id) => id === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={full}
                    onClick={() => add(c.id)}
                    aria-label={`Add ${c.name}`}
                    style={toneStyle(c.tone)}
                    className="case-tile flex flex-col items-center p-3 text-center"
                  >
                    {count > 0 ? (
                      <span className="animate-pop absolute right-2 top-2 grid h-6 min-w-6 place-items-center rounded-full bg-battle-gradient px-1.5 text-[11px] font-black text-background">
                        {count}
                      </span>
                    ) : (
                      <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-background/70 text-muted-foreground">
                        <Plus className="size-3.5" />
                      </span>
                    )}
                    <img src={c.image} alt="" loading="lazy" className="case-img size-24 object-contain" />
                    <span className="mt-1 block w-full truncate text-[13px] font-bold">{c.name}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-[13px] font-bold text-gold">
                      <Coin />
                      {formatBC(c.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <aside aria-label="Battle summary" className="flex flex-col gap-5 border-t border-border bg-background/40 p-6 lg:border-l lg:border-t-0">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-xs font-extrabold tracking-wider">
                  <Layers className="size-4 text-battle-bright" /> SELECTED CASES
                </h3>
                <span className="text-xs font-extrabold" data-testid="round-count">
                  <span className="text-battle-bright">{caseIds.length}</span> / {MAX_ROUNDS} ROUNDS
                </span>
              </div>
              {caseIds.length === 0 ? (
                <p className="mt-3 grid h-[76px] place-items-center rounded-xl border border-dashed border-border/80 bg-background/30 text-[11px] font-bold tracking-wider text-muted-foreground/70">
                  NO CASES YET
                </p>
              ) : (
                <ol className="mt-3 grid grid-cols-6 gap-1.5">
                  {caseIds.map((id, i) => {
                    const c = caseById.get(id);
                    return (
                      <li key={`${id}-${i}`} className="animate-pop relative">
                        <CaseThumb battleCase={c} className="aspect-square size-auto w-full" />
                        <span className="pointer-events-none absolute bottom-0.5 left-1 text-[9px] font-black text-foreground/80">
                          {i + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeAt(i)}
                          aria-label={`Remove round ${i + 1}: ${c?.name ?? id}`}
                          className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <X className="size-3" />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
              {caseIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCaseIds([])}
                  className="mt-2 text-[11px] font-bold tracking-wider text-muted-foreground transition-colors hover:text-battle-bright"
                >
                  CLEAR ALL
                </button>
              )}
            </div>

            <div>
              <p className={label}>PLAYERS</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {PLAYER_COUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={maxPlayers === n}
                    onClick={() => setMaxPlayers(n)}
                    className={segment(maxPlayers === n)}
                  >
                    {n} PLAYERS
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className={label}>BATTLE MODE</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                    className={segment(mode === m)}
                  >
                    {MODE_LABEL[m].toUpperCase()}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">{MODE_HINT[mode]}</p>
            </div>

            <dl className="mt-auto space-y-2 rounded-xl border border-border bg-background/50 p-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Battle value</dt>
                <dd className="flex items-center gap-1.5 font-bold">
                  <Coin />
                  {formatBC(total)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Your balance</dt>
                <dd className="flex items-center gap-1.5 font-bold">
                  <Coin />
                  {formatBC(b.balance)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <dt className="text-xs font-extrabold tracking-wider">YOUR COST</dt>
                <dd className="flex items-center gap-1.5 text-xl font-black text-gold" data-testid="battle-cost">
                  <Coin className="size-4" />
                  {formatBC(entry)}
                </dd>
              </div>
            </dl>

            <div>
              <button
                type="button"
                onClick={create}
                disabled={caseIds.length === 0 || tooExpensive}
                className={cn(primaryButton, "h-13 w-full py-3.5 text-sm")}
              >
                CREATE BATTLE
              </button>
              <p className={cn("mt-2 h-4 text-center text-[11px]", tooExpensive || error ? "text-destructive" : "text-muted-foreground")}>
                {hint}
              </p>
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}
