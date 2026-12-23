import { Backpack, Crosshair, History, Layers, Target, X, Zap } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import backdrop from "@/assets/skins/vault-backdrop.jpg.asset.json";
import { useUpgrader, type Upgrader } from "@/hooks/use-upgrader";
import {
  MAX_STAKE_ITEMS,
  MULTIPLIERS,
  RARITY_LABEL,
  chanceForMultiplier,
  computeChance,
  formatBC,
  formatChance,
} from "@/lib/upgrader/engine";
import { cn } from "@/lib/utils";

import { ItemBrowser } from "./ItemBrowser";
import { SiteHeader } from "./SiteHeader";
import { Coin, rarityStyle } from "./SkinCard";
import { UpgradeWheel } from "./UpgradeWheel";

function PanelTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl border border-border bg-secondary text-gold">
        {icon}
      </span>
      <h2 className="text-sm font-extrabold tracking-wider">{children}</h2>
    </div>
  );
}

const chip =
  "h-10 rounded-lg border border-border bg-secondary/70 px-2 text-xs font-extrabold tracking-wide transition-all hover:border-gold/70 hover:text-gold active:scale-95 disabled:pointer-events-none disabled:opacity-40";

function StakePanel({ u }: { u: Upgrader }) {
  const busy = u.phase !== "idle";
  const emptySlots = Array.from({ length: MAX_STAKE_ITEMS - u.stakeItems.length }, (_, i) => i);
  return (
    <section className="panel flex min-h-[480px] min-w-0 flex-col p-5" aria-label="Your stake">
      <div className="flex items-center justify-between">
        <PanelTitle icon={<Layers className="size-5" />}>YOUR STAKE</PanelTitle>
        <span className="flex items-center gap-1.5 text-sm font-extrabold text-gold" data-testid="stake-value">
          <Coin />
          {formatBC(u.stakeValue)}
        </span>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-3 gap-2.5">
        {u.stakeItems.map((skin) => (
          <div
            key={skin.id}
            style={rarityStyle(skin.rarity)}
            className="skin-card animate-pop min-h-[112px] p-2 pb-3"
          >
            <button
              type="button"
              aria-label={`Remove ${skin.weapon} ${skin.name} ${skin.wear}`}
              disabled={busy}
              onClick={() => u.toggleStakeItem(skin.id)}
              className="absolute right-1.5 top-1.5 z-10 grid size-6 place-items-center rounded-full bg-background/80 text-muted-foreground transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-40"
            >
              <X className="size-3.5" />
            </button>
            <span className="grid h-14 place-items-center">
              <img src={skin.image} alt="" className="skin-card-img max-h-12 max-w-full object-contain" />
            </span>
            <span className="mt-1 block truncate text-[11px] font-bold">{skin.name}</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-gold">
              <Coin className="size-2.5" />
              {formatBC(skin.value)}
            </span>
          </div>
        ))}
        {emptySlots.map((i) => (
          <div
            key={`empty-${i}`}
            className="grid min-h-[112px] place-items-center rounded-xl border border-dashed border-border/80 bg-background/30 px-2 text-center text-[10px] font-bold tracking-wider text-muted-foreground/60"
          >
            {u.stakeItems.length === 0 && i === 1 ? "PICK FROM MY ITEMS" : "EMPTY"}
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        <label className="col-span-4 flex h-10 items-center gap-2 rounded-full border border-border bg-background/60 px-3.5 text-sm font-bold focus-within:border-gold/70">
          <Coin />
          <input
            inputMode="numeric"
            aria-label="Add coins"
            placeholder="ADD COINS"
            disabled={busy}
            value={u.coins === 0 ? "" : formatBC(u.coins)}
            onChange={(e) => u.setCoins(Number(e.target.value.replace(/[^\d]/g, "")))}
            className="w-full min-w-0 bg-transparent outline-hidden placeholder:text-xs placeholder:tracking-wider placeholder:text-muted-foreground"
          />
        </label>
        {[10, 25, 50].map((p) => (
          <button key={p} type="button" className={chip} disabled={busy} onClick={() => u.addCoinsPercent(p)}>
            +{p}%
          </button>
        ))}
        <button type="button" className={cn(chip, "text-gold")} disabled={busy} onClick={u.maxCoins}>
          MAX
        </button>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        {u.target
          ? "Percent buttons add that share of the target's value in coins."
          : "Percent buttons add that share of your balance in coins."}
      </p>

      <div className="mt-3 grid h-11 place-items-center rounded-full border border-border bg-background/60 text-sm font-extrabold tracking-wider">
        <span>
          <span className="text-gold">{u.stakeItems.length}</span> / {MAX_STAKE_ITEMS} ITEMS
        </span>
      </div>
    </section>
  );
}

function CenterPanel({ u }: { u: Upgrader }) {
  const busy = u.phase !== "idle";
  const toggle = (on: boolean) =>
    cn(
      "flex h-8 items-center justify-center gap-1 rounded-full border px-1 text-[10px] font-extrabold tracking-wide whitespace-nowrap transition-all disabled:opacity-50",
      on
        ? "border-gold bg-gold/15 text-gold shadow-gold"
        : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground",
    );
  const hint = !u.target
    ? "Select a target to start"
    : u.stakeValue <= 0
      ? "Add items or coins to your stake"
      : null;

  return (
    <section
      className="panel relative flex min-h-[480px] min-w-0 flex-col overflow-hidden p-5"
      aria-label="Upgrade"
    >
      <div className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-2/3 bg-[radial-gradient(50%_55%_at_50%_45%,color-mix(in_oklab,var(--amber)_22%,transparent),transparent)]" />
      <div className="grid grid-cols-6 gap-1.5 rounded-xl border border-border bg-background/50 p-1.5">
        {MULTIPLIERS.map((m) => {
          const on = u.multiplier === m;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={on}
              aria-label={`${m}x multiplier`}
              disabled={busy}
              onClick={() => u.selectMultiplier(m)}
              className={cn(
                "rounded-lg border py-1.5 text-center transition-all duration-300 disabled:opacity-50",
                on
                  ? "border-gold bg-gold/15 shadow-gold"
                  : "border-transparent bg-secondary/70 hover:border-gold/50",
              )}
            >
              <span className={cn("block text-sm font-black", on && "text-gold")}>{m}x</span>
              <span className="block text-[10px] font-bold text-muted-foreground">
                {chanceForMultiplier(m).toFixed(0)}%
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 items-center py-5">
        <UpgradeWheel
          chance={u.chance}
          zoneStart={u.zoneStart}
          mode={u.mode}
          phase={u.phase}
          spin={u.spin}
        />
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        <button type="button" aria-pressed={u.mode === "indicator"} disabled={busy} className={toggle(u.mode === "indicator")} onClick={() => u.setMode("indicator")}>
          <Crosshair className="size-3" /> INDICATOR
        </button>
        <button type="button" aria-pressed={u.mode === "zone"} disabled={busy} className={toggle(u.mode === "zone")} onClick={() => u.setMode("zone")}>
          <Target className="size-3" /> ZONE
        </button>
        <button type="button" aria-pressed={u.speed === 1} disabled={busy} className={toggle(u.speed === 1)} onClick={() => u.setSpeed(1)}>
          <Zap className="size-3" /> SPEED 1X
        </button>
        <button type="button" aria-pressed={u.speed === 2} disabled={busy} className={toggle(u.speed === 2)} onClick={() => u.setSpeed(2)}>
          <Zap className="size-3" /> SPEED 2X
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-[10px] font-extrabold tracking-wider text-muted-foreground">ZONE</span>
        <Slider
          aria-label="Zone position"
          min={0}
          max={Math.max(0.01, 100 - u.chance)}
          step={0.5}
          value={[u.zoneStart]}
          disabled={busy || u.chance <= 0}
          onValueChange={(v) => u.setZoneStart(v[0] ?? 0)}
          className="[&_[role=slider]]:size-5 [&_[role=slider]]:border-gold [&_[role=slider]]:bg-gold-bright data-[disabled]:opacity-40"
        />
      </div>

      <button
        type="button"
        onClick={() => void u.start()}
        disabled={!u.canStart}
        className="mt-4 h-13 rounded-xl bg-gold-gradient py-3.5 text-base font-black tracking-[0.2em] text-primary-foreground shadow-gold transition-all hover:brightness-110 active:scale-[0.99] disabled:bg-none disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none"
      >
        {u.phase === "spinning" ? "UPGRADING" : "UPGRADE"}
      </button>
      <p className="mt-2 h-4 text-center text-[11px] text-muted-foreground">{busy ? "" : hint}</p>
    </section>
  );
}

function TargetPanel({ u }: { u: Upgrader }) {
  const shown = u.wonSkin ?? u.target;
  const won = u.phase === "success";
  const ratio = shown && u.stakeValue > 0 ? shown.value / u.stakeValue : null;
  return (
    <section className="panel flex min-h-[480px] min-w-0 flex-col p-5" aria-label="Target">
      <div className="flex items-center justify-between">
        <PanelTitle icon={<Target className="size-5" />}>TARGET</PanelTitle>
        {u.target && u.phase === "idle" && (
          <button
            type="button"
            onClick={() => u.selectTarget(null)}
            className="text-[11px] font-bold tracking-wider text-muted-foreground transition-colors hover:text-gold"
          >
            CLEAR
          </button>
        )}
      </div>

      {shown ? (
        <div
          key={shown.id}
          style={rarityStyle(shown.rarity)}
          className="animate-rise flex flex-1 flex-col"
        >
          <div
            className={cn(
              "relative mt-4 grid flex-1 place-items-center rounded-2xl border border-(--rarity)/30 bg-[radial-gradient(70%_60%_at_50%_50%,color-mix(in_oklab,var(--rarity)_26%,transparent),transparent)] transition-opacity duration-700",
              u.phase === "fail" && "opacity-40 grayscale",
            )}
          >
            {won && <div className="win-rays" />}
            <img
              src={shown.image}
              alt={`${shown.weapon} ${shown.name}`}
              className={cn(
                "relative max-h-[170px] w-4/5 object-contain drop-shadow-[0_18px_24px_oklch(0_0_0/0.6)]",
                won && "animate-win",
              )}
            />
            {won && (
              <span className="animate-pop absolute bottom-3 rounded-full bg-gold-gradient px-3 py-1 text-[11px] font-black tracking-wider text-primary-foreground">
                ADDED TO MY ITEMS
              </span>
            )}
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-muted-foreground">{shown.weapon}</p>
              <p className="truncate text-lg font-black">{shown.name}</p>
              <p className="mt-1 flex items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full border border-(--rarity)/60 bg-(--rarity)/15 px-2 py-0.5 text-foreground">
                  {RARITY_LABEL[shown.rarity]}
                </span>
                <span className="text-muted-foreground">{shown.wear}</span>
              </p>
            </div>
            <p className="flex shrink-0 items-center gap-1.5 text-lg font-black text-gold">
              <Coin className="size-4" />
              {formatBC(shown.value)}
            </p>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-border bg-background/50 py-2">
              <dt className="text-[10px] font-bold tracking-wider text-muted-foreground">SUCCESS CHANCE</dt>
              <dd className="text-base font-black text-gold">{formatChance(u.chance)}</dd>
            </div>
            <div className="rounded-xl border border-border bg-background/50 py-2">
              <dt className="text-[10px] font-bold tracking-wider text-muted-foreground">MULTIPLIER</dt>
              <dd className="text-base font-black">{ratio ? `${ratio.toFixed(2)}x` : "-"}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="grid flex-1 place-items-center text-center">
          <div>
            <span className="mx-auto grid size-16 place-items-center rounded-full border border-dashed border-border text-muted-foreground">
              <Target className="size-7" />
            </span>
            <p className="mt-4 text-sm font-semibold text-muted-foreground">
              Select a target from the list below
              <br />
              or pick a multiplier
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function HistoryDialog({ u }: { u: Upgrader }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex h-10 items-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 text-xs font-extrabold tracking-wider transition-colors hover:border-gold/70 hover:text-gold"
        >
          <History className="size-4" /> UPGRADER HISTORY
        </button>
      </DialogTrigger>
      <DialogContent className="border-border bg-popover">
        <DialogHeader>
          <DialogTitle>Upgrader history</DialogTitle>
          <DialogDescription>Upgrades from this demo session.</DialogDescription>
        </DialogHeader>
        {u.history.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No upgrades yet.</p>
        ) : (
          <ul className="thin-scroll max-h-80 space-y-2 overflow-y-auto pr-1">
            {u.history.map((h) => (
              <li
                key={h.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-background/50 px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold">{h.targetName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBC(h.stakeValue)} BC staked, {formatChance(h.chance)} chance, rolled{" "}
                    {h.roll.toFixed(2)}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-black tracking-wider",
                    h.success ? "bg-gold/15 text-gold" : "bg-destructive/15 text-destructive",
                  )}
                >
                  {h.success ? "SUCCESS" : "FAILED"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function UpgraderPage() {
  const u = useUpgrader();
  const busy = u.phase !== "idle";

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
      <SiteHeader balance={u.balance} />

      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight">UPGRADER</h1>
              {u.isDemo && (
                <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-gold">
                  DEMO MODE
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Stake skins and coins for a chance to win a better one.
              {u.isDemo && " Items, coins and results here are sample data only."}
            </p>
          </div>
          <HistoryDialog u={u} />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)_minmax(0,1fr)]">
          <StakePanel u={u} />
          <CenterPanel u={u} />
          <TargetPanel u={u} />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <ItemBrowser
            title="MY ITEMS"
            hint="Click a skin to add it to your stake"
            icon={<Backpack className="size-5" />}
            items={u.inventory}
            selectedIds={u.stakeIds}
            locked={busy || u.stakeIds.length >= MAX_STAKE_ITEMS}
            actionLabel="Stake"
            emptyText="Your inventory is empty. Open some cases first."
            onSelect={(skin) => u.toggleStakeItem(skin.id)}
          />
          <ItemBrowser
            title="SELECT TARGET"
            hint="Click a skin to set it as your target"
            icon={<Target className="size-5" />}
            items={u.targets}
            selectedIds={u.target ? [u.target.id] : []}
            locked={busy}
            actionLabel="Target"
            emptyText="No targets available."
            badgeFor={(skin) =>
              u.stakeValue > 0 ? `${computeChance(u.stakeValue, skin.value).toFixed(1)}%` : undefined
            }
            onSelect={(skin) => u.selectTarget(u.target?.id === skin.id ? null : skin)}
          />
        </div>
      </main>
    </div>
  );
}
