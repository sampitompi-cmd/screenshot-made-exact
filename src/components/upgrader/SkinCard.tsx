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
  onSelect: (skin: Skin) => void;
}

export function SkinCard({ skin, selected, disabled, actionLabel, badge, onSelect }: SkinCardProps) {
  return (
    <button
      type="button"
      className={cn("skin-card animate-rise p-2.5 pb-3.5", selected && "is-selected")}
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
      <span className="grid h-[84px] place-items-center px-1">
        <img
          src={skin.image}
          alt=""
          loading="lazy"
          className="skin-card-img max-h-[76px] w-auto max-w-full object-contain"
        />
      </span>
      <span className="mt-1 block truncate text-[11px] font-medium text-muted-foreground">
        {skin.weapon}
      </span>
      <span className="block truncate text-[13px] font-bold text-foreground">{skin.name}</span>
      <span className="mt-1.5 flex items-center gap-1.5 text-[13px] font-bold text-gold">
        <Coin />
        {formatBC(skin.value)}
      </span>
    </button>
  );
}
