import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Bot, Check, Crown, Hourglass, Trophy } from "lucide-react";
import { useEffect, useMemo } from "react";

import { SiteHeader } from "@/components/upgrader/SiteHeader";
import { Coin, rarityStyle } from "@/components/upgrader/SkinCard";
import { useBattles } from "@/hooks/use-battles";
import {
  MODE_HINT,
  battleOutcome,
  battleValue,
  isInBattle,
  isJoinable,
  openSlots,
} from "@/lib/battles/engine";
import { seededRandom } from "@/lib/battles/random";
import type { Battle, BattleCase, BattlePlayer, CaseDrop } from "@/lib/battles/types";
import { formatBC } from "@/lib/upgrader/engine";
import type { Skin } from "@/lib/upgrader/types";
import { cn } from "@/lib/utils";

import {
  BattleBackdrop,
  CaseThumb,
  ModeBadge,
  PlayerAvatar,
  StatusBadge,
  ghostButton,
  primaryButton,
} from "./parts";

/** One round on screen: the reel spins, lands, and the drop is held for a moment. */
const ROUND_MS = 4200;
const ROUND_MS_REDUCED = 1600;
const REEL_ITEM_PX = 110;
const REEL_LEAD_IN = 22;

const GRID_COLS = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-2 xl:grid-cols-4" } as const;
const ITEM_COLS = {
  2: "grid-cols-3 sm:grid-cols-4 2xl:grid-cols-6",
  3: "grid-cols-3 2xl:grid-cols-4",
  4: "grid-cols-3",
} as const;

function Reel({ battle, round, seat, drops }: { battle: Battle; round: number; seat: number; drops: CaseDrop[] }) {
  const result = battle.results[round]?.[seat];
  const { items, land } = useMemo(() => {
    const rand = seededRandom(battle.id * 131 + round * 17 + seat);
    const filler = (): Skin | undefined => drops[Math.floor(rand() * drops.length)]?.skin;
    const list: Skin[] = [];
    for (let i = 0; i < REEL_LEAD_IN; i++) {
      const skin = filler();
      if (skin) list.push(skin);
    }
    const landIndex = list.length;
    if (result) list.push(result);
    for (let i = 0; i < 2; i++) {
      const skin = filler();
      if (skin) list.push(skin);
    }
    return { items: list, land: landIndex };
  }, [battle.id, round, seat, drops, result]);

  return (
    <div className="reel-window" data-testid="reel">
      <div className="reel-mask">
        <div
          className="reel-strip"
          style={{ "--reel-end": `${20 - land * REEL_ITEM_PX}px` } as React.CSSProperties}
        >
          {items.map((skin, i) => (
            <div
              key={i}
              style={{ ...rarityStyle(skin.rarity), height: REEL_ITEM_PX }}
              className="grid place-items-center bg-[radial-gradient(45%_45%_at_50%_50%,color-mix(in_oklab,var(--rarity)_30%,transparent),transparent)]"
            >
              <img src={skin.image} alt="" className="max-h-[72px] max-w-[70%] object-contain drop-shadow-[0_10px_12px_oklch(0_0_0/0.55)]" />
            </div>
          ))}
        </div>
      </div>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-battle-bright/25" />
      <span aria-hidden className="absolute left-0 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-battle-bright" />
      <span aria-hidden className="absolute right-0 top-1/2 size-2.5 -translate-y-1/2 translate-x-1/2 rotate-45 bg-battle-bright" />
      {result && (
        <div
          style={rarityStyle(result.rarity)}
          className="reel-hit pointer-events-none absolute inset-x-3 top-5 flex h-[110px] items-end justify-center rounded-xl border border-(--rarity) pb-1.5 shadow-[0_0_28px_-6px_var(--rarity)]"
        >
          <span className="flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-[11px] font-black text-gold">
            <Coin className="size-2.5" />
            {formatBC(result.value)}
          </span>
        </div>
      )}
    </div>
  );
}

function StageMessage({ icon, title, note, tone }: { icon: React.ReactNode; title: string; note?: string; tone: string }) {
  return (
    <div className={cn("grid h-[150px] place-items-center rounded-xl border bg-background/40 text-center", tone)}>
      <div>
        <span className="mx-auto grid size-11 place-items-center rounded-full border border-current/40">{icon}</span>
        <p className="mt-2 text-xs font-black tracking-wider">{title}</p>
        {note && <p className="mt-0.5 flex items-center justify-center gap-1 text-[11px] font-bold text-foreground/80">{note}</p>}
      </div>
    </div>
  );
}

function PlayerColumn({
  battle,
  seat,
  player,
  total,
  winner,
  payout,
  drops,
}: {
  battle: Battle;
  seat: number;
  player: BattlePlayer | undefined;
  total: number;
  winner: boolean;
  payout: number;
  drops: CaseDrop[];
}) {
  const finished = battle.status === "finished";
  const live = battle.status === "live";
  const won = finished && winner;
  const lost = finished && !winner;
  const items = battle.results.slice(0, battle.revealedRounds).flatMap((round) => {
    const skin = round[seat];
    return skin ? [skin] : [];
  });

  return (
    <section
      aria-label={player ? `Player ${player.name}` : `Open slot ${seat + 1}`}
      className={cn(
        "panel flex min-w-0 flex-col gap-4 p-4 transition-all duration-700",
        won && "border-gold/70 shadow-gold",
        lost && "opacity-60 saturate-50",
      )}
    >
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <PlayerAvatar player={player} size="lg" className={cn(won && "ring-2 ring-gold ring-offset-2 ring-offset-background")} />
        <div className="min-w-0">
          <p className="truncate text-sm font-black">{player?.name ?? "Open slot"}</p>
          <p className="text-[11px] font-bold text-muted-foreground">
            {player ? (player.isBot ? "BOT" : `LV ${player.level}`) : "Waiting for a player"}
          </p>
          {live && winner && (
            <p className="text-[10px] font-extrabold tracking-wider text-battle-bright">LEADING</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-[10px] font-extrabold tracking-wider text-muted-foreground">TOTAL</p>
          <p className="flex items-center justify-end gap-1.5 text-lg font-black text-gold" data-testid={`total-${seat}`}>
            <Coin />
            {formatBC(total)}
          </p>
        </div>
      </header>

      {live ? (
        <Reel key={battle.revealedRounds} battle={battle} round={battle.revealedRounds} seat={seat} drops={drops} />
      ) : won ? (
        <div className="relative grid h-[150px] place-items-center overflow-hidden rounded-xl border border-gold/60 bg-gold/10 text-center">
          <div className="win-rays" />
          <div className="animate-pop relative">
            <Trophy className="mx-auto size-9 text-gold" />
            <p className="mt-1 text-sm font-black tracking-[0.2em] text-gold-gradient">
              {battle.mode === "shared" ? "SHARE" : "WINNER"}
            </p>
            <p className="flex items-center justify-center gap-1.5 text-base font-black">
              <Coin />+{formatBC(payout)}
            </p>
          </div>
        </div>
      ) : lost ? (
        <StageMessage icon={<Check className="size-5" />} title="DEFEATED" tone="border-border text-muted-foreground" />
      ) : player ? (
        <StageMessage icon={<Check className="size-5" />} title="READY" tone="border-live/40 text-live" />
      ) : (
        <StageMessage
          icon={<Hourglass className="size-5" />}
          title="WAITING FOR PLAYER"
          tone="border-dashed border-battle-bright/40 text-battle-bright/80"
        />
      )}

      {items.length === 0 ? (
        <p className="grid min-h-[92px] place-items-center rounded-xl border border-dashed border-border/70 bg-background/30 px-3 text-center text-[11px] font-bold tracking-wider text-muted-foreground/70">
          DROPS APPEAR HERE
        </p>
      ) : (
        <ul className={cn("grid gap-2", ITEM_COLS[battle.maxPlayers])} aria-label="Drops">
          {items.map((skin, round) => (
            <li
              key={round}
              style={rarityStyle(skin.rarity)}
              title={`${skin.weapon} | ${skin.name}`}
              className={cn("skin-card min-w-0 p-1.5 pb-2.5", round === items.length - 1 && !finished && "animate-pop")}
            >
              <span className="text-[9px] font-bold text-muted-foreground">R{round + 1}</span>
              <span className="grid h-11 place-items-center">
                <img src={skin.image} alt="" loading="lazy" className="skin-card-img max-h-10 max-w-full object-contain" />
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-bold">{skin.name}</span>
              <span className="flex items-center gap-1 text-[10px] font-bold text-gold">
                <Coin className="size-2" />
                {formatBC(skin.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-background/50 px-4 py-2 text-center">
      <dt className="text-[10px] font-bold tracking-wider text-muted-foreground">{label}</dt>
      <dd className="flex items-center justify-center gap-1.5 text-base font-black">{children}</dd>
    </div>
  );
}

export function BattleView({ battleId }: { battleId: number }) {
  const b = useBattles();
  const navigate = useNavigate();
  const battle = b.battles.find((x) => x.id === battleId);
  const caseById = useMemo(() => new Map<string, BattleCase>(b.cases.map((c) => [c.id, c])), [b.cases]);

  const status = battle?.status;
  const revealed = battle?.revealedRounds;
  const reveal = b.revealNextRound;
  useEffect(() => {
    if (status !== "live") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => reveal(battleId), reduced ? ROUND_MS_REDUCED : ROUND_MS);
    return () => clearTimeout(timer);
  }, [battleId, status, revealed, reveal]);

  if (!battle) {
    return (
      <div className="theme-battles relative min-h-screen">
        <BattleBackdrop />
        <SiteHeader balance={b.balance} active="BATTLES" />
        <main className="mx-auto grid max-w-xl place-items-center px-4 py-24 text-center">
          <h1 className="text-2xl font-black">Battle not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This battle is no longer available. Battles created in demo mode are lost when the page reloads.
          </p>
          <Link to="/battles" className={cn(primaryButton, "mt-6 h-11 px-6 text-xs")}>
            BACK TO BATTLES
          </Link>
        </main>
      </div>
    );
  }

  const rounds = battle.caseIds.length;
  const finished = battle.status === "finished";
  const outcome = battleOutcome(battle);
  const seats = Array.from({ length: battle.maxPlayers }, (_, i) => battle.players[i]);
  const free = openSlots(battle);
  const joinable = isJoinable(battle, b.user.id);
  const mine = isInBattle(battle, b.user.id);
  const canPay = battle.entry <= b.balance;
  const currentRound = battle.status === "waiting" ? 0 : Math.min(rounds, battle.revealedRounds + 1);
  const currentDrops = caseById.get(battle.caseIds[battle.revealedRounds] ?? "")?.drops ?? [];
  const winnerNames = outcome.winners.flatMap((i) => {
    const name = battle.players[i]?.name;
    return name ? [name] : [];
  });
  const youWon = finished && outcome.winners.some((i) => battle.players[i]?.id === b.user.id);

  return (
    <div className="theme-battles relative min-h-screen overflow-x-clip">
      <BattleBackdrop />
      <SiteHeader balance={b.balance} active="BATTLES" />

      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              to="/battles"
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-muted-foreground transition-colors hover:text-battle-bright"
            >
              <ArrowLeft className="size-3.5" /> ALL BATTLES
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight">
                BATTLE <span className="text-battle-gradient">#{battle.id}</span>
              </h1>
              <StatusBadge status={battle.status} />
              <ModeBadge mode={battle.mode} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {MODE_HINT[battle.mode]}
              {b.isDemo && " Sample data only."}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-2">
            <Stat label="ROUND">
              <span data-testid="round">
                <span className="text-battle-bright">{currentRound}</span> / {rounds}
              </span>
            </Stat>
            <Stat label="ENTRY">
              <Coin />
              {formatBC(battle.entry)}
            </Stat>
            <Stat label="BATTLE VALUE">
              <Coin />
              <span className="text-gold">{formatBC(battleValue(battle.entry, battle.maxPlayers))}</span>
            </Stat>
          </dl>
        </div>

        <section aria-label="Rounds" className="panel thin-scroll mt-5 flex items-center gap-2 overflow-x-auto p-3">
          {battle.caseIds.map((id, i) => {
            const done = i < battle.revealedRounds;
            const current = battle.status === "live" && i === battle.revealedRounds;
            return (
              <div
                key={`${id}-${i}`}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "relative shrink-0 rounded-xl p-1 transition-all duration-500",
                  current && "bg-battle-bright/15 ring-1 ring-battle-bright shadow-battle",
                  done && "opacity-45",
                )}
              >
                <CaseThumb battleCase={caseById.get(id)} className="size-14" />
                <span className="absolute left-1.5 top-1.5 rounded bg-background/80 px-1 text-[9px] font-black">{i + 1}</span>
                {done && (
                  <span className="absolute bottom-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-live text-background">
                    <Check className="size-2.5" strokeWidth={4} />
                  </span>
                )}
              </div>
            );
          })}
          <p className="ml-auto shrink-0 pl-4 pr-2 text-right text-[11px] font-bold text-muted-foreground">
            {battle.status === "live" && caseById.get(battle.caseIds[battle.revealedRounds] ?? "") && (
              <>
                NOW OPENING
                <br />
                <span className="text-sm font-black text-foreground">
                  {caseById.get(battle.caseIds[battle.revealedRounds] ?? "")?.name}
                </span>
              </>
            )}
            {battle.status === "waiting" && `${rounds} ${rounds === 1 ? "ROUND" : "ROUNDS"} · STARTS WHEN FULL`}
            {finished && "ALL ROUNDS OPENED"}
          </p>
        </section>

        {battle.status === "waiting" && (
          <section aria-label="Lobby" className="panel animate-rise mt-5 flex flex-wrap items-center justify-between gap-4 border-battle-bright/35 p-5">
            <div className="min-w-0">
              <p className="text-base font-black">
                Waiting for {free} more {free === 1 ? "player" : "players"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {mine
                  ? b.isDemo
                    ? "Nobody else joins in demo mode. Call bots to fill the free slots and start the battle."
                    : "The battle starts as soon as every slot is taken."
                  : `Joining costs ${formatBC(battle.entry)} BC. The battle starts as soon as every slot is taken.`}
              </p>
            </div>
            {mine ? (
              <button type="button" onClick={() => b.fillWithBots(battle.id)} className={cn(primaryButton, "h-12 px-6 text-sm")}>
                <Bot className="size-4" /> CALL BOTS
              </button>
            ) : joinable ? (
              <div className="text-right">
                <button
                  type="button"
                  disabled={!canPay}
                  onClick={() => b.joinBattle(battle.id)}
                  className={cn(primaryButton, "h-12 px-6 text-sm")}
                >
                  JOIN BATTLE
                </button>
                {!canPay && <p className="mt-1 text-[11px] font-bold text-destructive">Not enough BC</p>}
              </div>
            ) : null}
          </section>
        )}

        {finished && (
          <section
            aria-label="Battle result"
            className="panel animate-rise relative mt-5 flex flex-wrap items-center justify-between gap-4 overflow-hidden border-gold/50 p-5"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_120%_at_0%_50%,color-mix(in_oklab,var(--gold)_18%,transparent),transparent)]" />
            <div className="relative flex min-w-0 items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gold-gradient text-primary-foreground shadow-gold">
                <Crown className="size-7" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-gold">
                  {battle.mode === "shared" ? "SHARED BATTLE" : winnerNames.length > 1 ? "TIE" : "WINNER"}
                </p>
                <p className="truncate text-2xl font-black" data-testid="winner">
                  {battle.mode === "shared" ? "Everyone takes a share" : winnerNames.join(" & ")}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm font-bold text-muted-foreground">
                  {winnerNames.length > 1 ? "Each takes" : "Takes"}
                  <span className="flex items-center gap-1.5 text-gold">
                    <Coin />
                    {formatBC(outcome.payout)} BC
                  </span>
                  {youWon && <span className="text-foreground">· You won this battle</span>}
                </p>
              </div>
            </div>
            <div className="relative flex gap-2">
              <Link to="/battles" className={cn(ghostButton, "h-11 px-5 text-xs")}>
                ALL BATTLES
              </Link>
              <button
                type="button"
                onClick={() => void navigate({ to: "/battles" })}
                className="sr-only"
                tabIndex={-1}
                aria-hidden
              />
            </div>
          </section>
        )}

        <div className={cn("mt-5 grid gap-5", GRID_COLS[battle.maxPlayers])}>
          {seats.map((player, seat) => (
            <PlayerColumn
              key={player?.id ?? `seat-${seat}`}
              battle={battle}
              seat={seat}
              player={player}
              total={outcome.totals[seat] ?? 0}
              winner={outcome.winners.includes(seat)}
              payout={outcome.payout}
              drops={currentDrops}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
