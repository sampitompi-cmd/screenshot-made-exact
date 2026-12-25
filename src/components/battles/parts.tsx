import { Bot, Check, UserPlus } from "lucide-react";
import type { CSSProperties } from "react";

import backdrop from "@/assets/skins/vault-backdrop.jpg.asset.json";
import { MODE_LABEL } from "@/lib/battles/engine";
import type { BattleCase, BattleMode, BattlePlayer, BattleStatus } from "@/lib/battles/types";
import { cn } from "@/lib/utils";

export function toneStyle(tone: string): CSSProperties {
  return { "--tone": `var(--${tone})` } as CSSProperties;
}

/** Same vault backdrop as the Upgrader, cooled down with a blue wash. */
export function BattleBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center opacity-60"
        style={{ backgroundImage: `url(${backdrop.url})` }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(70%_50%_at_50%_0%,color-mix(in_oklab,var(--battle)_26%,transparent),transparent),linear-gradient(180deg,color-mix(in_oklab,var(--background)_45%,transparent),var(--background)_92%)]"
      />
    </>
  );
}

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-battle-gradient font-black tracking-[0.14em] text-background shadow-battle transition-all hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:bg-none disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none";

export const ghostButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary/70 font-extrabold tracking-[0.14em] text-foreground/90 transition-all hover:border-battle-bright/70 hover:text-battle-bright active:scale-[0.98]";

const AVATAR_SIZE = {
  sm: "size-8 text-[8px]",
  md: "size-10 text-[9px]",
  lg: "size-14 text-[11px]",
} as const;

export function PlayerAvatar({
  player,
  size = "md",
  className,
}: {
  player: BattlePlayer | undefined;
  size?: keyof typeof AVATAR_SIZE;
  className?: string;
}) {
  const base = cn("grid shrink-0 place-items-center overflow-hidden rounded-full", AVATAR_SIZE[size], className);
  if (!player) {
    return (
      <span
        aria-label="Open slot"
        role="img"
        className={cn(base, "border border-dashed border-battle-bright/40 bg-background/40 text-battle-bright/60")}
      >
        <UserPlus className="size-[45%]" />
      </span>
    );
  }
  if (player.avatar) {
    return (
      <img
        src={player.avatar}
        alt={player.name}
        title={player.name}
        loading="lazy"
        className={cn(base, "border border-border object-cover")}
      />
    );
  }
  if (player.isBot) {
    return (
      <span role="img" aria-label={player.name} title={player.name} className={cn(base, "border border-steel/50 bg-secondary text-steel")}>
        <Bot className="size-1/2" />
      </span>
    );
  }
  return (
    <span role="img" aria-label={player.name} title={player.name} className={cn(base, "border-2 border-gold bg-secondary font-black text-gold")}>
      {player.name.toUpperCase().slice(0, 3)}
    </span>
  );
}

const STATUS_STYLE: Record<BattleStatus, string> = {
  waiting: "border-battle-bright/50 bg-battle-bright/10 text-battle-bright",
  live: "border-live/50 bg-live/10 text-live",
  finished: "border-border bg-secondary/60 text-muted-foreground",
};

export function StatusBadge({ status }: { status: BattleStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold tracking-wider",
        STATUS_STYLE[status],
      )}
    >
      {status === "live" && <span className="animate-glow size-1.5 rounded-full bg-live" />}
      {status === "finished" && <Check className="size-3" strokeWidth={3} />}
      {status.toUpperCase()}
    </span>
  );
}

export function ModeBadge({ mode }: { mode: BattleMode }) {
  return (
    <span className="rounded-full border border-border bg-background/50 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-foreground/80">
      {MODE_LABEL[mode].toUpperCase()}
    </span>
  );
}

export function CaseThumb({
  battleCase,
  className,
  imgClassName,
}: {
  battleCase: BattleCase | undefined;
  className?: string;
  imgClassName?: string;
}) {
  if (!battleCase) return null;
  return (
    <span
      title={battleCase.name}
      style={toneStyle(battleCase.tone)}
      className={cn("case-tile grid size-12 shrink-0 place-items-center", className)}
    >
      <img
        src={battleCase.image}
        alt={battleCase.name}
        loading="lazy"
        className={cn("case-img size-[82%] object-contain", imgClassName)}
      />
    </span>
  );
}
