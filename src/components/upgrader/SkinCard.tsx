import { Check } from "lucide-react";
import type { CSSProperties } from "react";

import { formatBC } from "@/lib/upgrader/engine";
import type { Rarity, Skin } from "@/lib/upgrader/types";
import { cn } from "@/lib/utils";

export function rarityStyle(rarity: Rarity): CSSProperties {
  return { "--rarity": `var(--rarity-${rarity})` } as CSSProperties;
}

export function Coin({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-3.5 shrink-0 rounded-full bg-gold-gradient ring-1 ring-amber/60",
        className,
      )}
    />
  );
}

interface SkinCardProps {
  skin: Skin;
  selected: boolean;
  disabled: boolean;
  actionLabel: string;
  badge?: string;
  /** "lg" is the roomier card used where cards fill a whole page. */
  size?: "md" | "lg";
  onSelect: (skin: Skin) => void;
}

export function SkinCard({ skin, selected, disabled, actionLabel, badge, size = "md", onSelect }: SkinCardProps) {
  const lg = size === "lg";
  return (
    <button
      type="button"
      className={cn("skin-card animate-rise", lg ? "p-3.5 pb-4" : "p-2.5 pb-3.5", selected && "is-selected")}
      style={rarityStyle(skin.rarity)}
      aria-pressed={selected}
      aria-label={`${actionLabel}: ${skin.weapon} ${skin.name} ${skin.wear}`}
      disabled={disabled && !selected}
      onClick={() => onSelect(skin)}
    >
      <span className="flex items-center justify-between text-[10px] font-bold tracking-wide">
        <span className="rounded bg-background/70 px-1.5 py-0.5 text-foreground/80">{skin.wear}</span>
        {selected ? (
          <span className="grid size-5 place-items-center rounded-full bg-gold-gradient text-primary-foreground">
            <Check className="size-3" strokeWidth={3.5} />
          </span>
        ) : badge ? (
          <span className="rounded bg-background/70 px-1.5 py-0.5 text-gold">{badge}</span>
        ) : null}
      </span>
      <span className={cn("grid place-items-center px-1", lg ? "h-[132px]" : "h-[84px]")}>
        <img
          src={skin.image}
          alt=""
          loading="lazy"
          className={cn("skin-card-img w-auto max-w-full object-contain", lg ? "max-h-[120px]" : "max-h-[76px]")}
        />
      </span>
      <span className={cn("mt-1 block truncate font-medium text-muted-foreground", lg ? "text-xs" : "text-[11px]")}>
        {skin.weapon}
      </span>
      <span className={cn("block truncate font-bold text-foreground", lg ? "text-[15px]" : "text-[13px]")}>{skin.name}</span>
      <span className={cn("mt-1.5 flex items-center gap-1.5 font-bold text-gold", lg ? "text-[15px]" : "text-[13px]")}>
        <Coin />
        {formatBC(skin.value)}
      </span>
    </button>
  );
}
