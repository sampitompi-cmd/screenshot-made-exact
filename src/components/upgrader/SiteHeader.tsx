import {
  ArrowLeftRight,
  Backpack,
  Bell,
  CalendarCheck,
  ChevronsUp,
  Dices,
  Gift,
  Headphones,
  Landmark,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Store,
  Swords,
  Target,
  Ticket,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { Link } from "@tanstack/react-router";

import { formatBC } from "@/lib/upgrader/engine";
import { cn } from "@/lib/utils";

type NavTarget = "/" | "/battles" | "/inventory" | "/bank" | "/trade";
export type NavLabel = "UPGRADER" | "BATTLES" | "INVENTORY" | "BANK" | "TRADE";

const NAV: { label: string; icon: LucideIcon; to?: NavTarget }[] = [
  { label: "CASES", icon: Package },
  { label: "UPGRADER", icon: ChevronsUp, to: "/" },
  { label: "BATTLES", icon: Swords, to: "/battles" },
  { label: "INVENTORY", icon: Backpack, to: "/inventory" },
  { label: "BANK", icon: Landmark, to: "/bank" },
  { label: "TRADE", icon: ArrowLeftRight, to: "/trade" },
  { label: "MARKET", icon: Store },
  { label: "RANKING", icon: Trophy },
  { label: "GIVEAWAYS", icon: Gift },
  { label: "CLAIM", icon: CalendarCheck },
  { label: "QUESTS", icon: Target },
  { label: "PASS", icon: Ticket },
  { label: "JACKPOT", icon: Dices },
];

export function BestcaseLogo() {
  return (
    <span className="flex shrink-0 items-center gap-2.5">
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden>
        <path
          d="M32 6 54 18.5v27L32 58 10 45.500v-27Z"
          fill="none"
          strokeWidth="3"
          strokeLinejoin="round"
          className="stroke-gold"
        />
        <path
          d="M32 6v52M10 18.500 32 31l22-12.500"
          fill="none"
          strokeWidth="1.800"
          className="stroke-gold/50"
        />
        <path
          d="m24 37 8-8 8 8M24 45l8-8 8 8"
          fill="none"
          strokeWidth="3.500"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-gold-bright"
        />
      </svg>
      <span className="text-[22px] font-black tracking-tight">
        BEST<span className="text-gold-gradient">CASE</span>
      </span>
    </span>
  );
}

export function SiteHeader({
  balance,
  active: activeLabel = "UPGRADER",
}: {
  balance: number;
  active?: NavLabel;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1760px] items-center gap-3 px-4 lg:px-6">
        <div className="hidden items-center gap-1 text-muted-foreground 2xl:flex">
          {[
            { label: "Menu", icon: Menu },
            { label: "Chat", icon: MessageSquare },
            { label: "Support", icon: Headphones },
          ].map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              className="grid size-9 place-items-center rounded-lg transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Icon className="size-5" />
            </button>
          ))}
        </div>

        <BestcaseLogo />

        <nav
          aria-label="Main"
          className="no-scrollbar min-w-0 flex-1 overflow-x-auto"
        >
          <div className="mx-auto flex w-max items-stretch">
          {NAV.map(({ label, icon: Icon, to }) => {
            const active = label === activeLabel;
            const className = cn(
              "group relative flex shrink-0 flex-col items-center gap-1 rounded-lg px-1.5 py-2 text-[10px] 2xl:px-2.5 font-bold tracking-wide transition-colors",
              active ? "text-gold" : "text-foreground/75 hover:text-foreground",
            );
            const content = (
              <>
                {active && (
                  <span className="animate-glow absolute inset-0 -z-10 rounded-lg bg-[radial-gradient(60%_80%_at_50%_100%,color-mix(in_oklab,var(--gold)_30%,transparent),transparent)]" />
                )}
                <Icon className="size-[18px] transition-transform group-hover:-translate-y-0.5" />
                {label}
                {active && (
                  <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gold-gradient" />
                )}
              </>
            );
            return to ? (
              <Link key={label} to={to} aria-current={active ? "page" : undefined} className={className}>
                {content}
              </Link>
            ) : (
              <button key={label} type="button" className={className}>
                {content}
              </button>
            );
          })}
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div className="flex h-11 items-center gap-2.5 rounded-full border border-border bg-secondary/60 pl-3.5 pr-1.5">
            <span className="size-4 rounded-full bg-gold-gradient ring-1 ring-amber/60" aria-hidden />
            <span className="text-base font-extrabold text-gold" data-testid="balance">
              {formatBC(balance)}
            </span>
            <span className="text-[10px] font-bold text-muted-foreground">BC</span>
            <button
              type="button"
              aria-label="Add balance"
              className="grid size-8 place-items-center rounded-full border border-border text-foreground/80 transition-colors hover:border-gold hover:text-gold"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Notifications"
            className="relative grid size-10 place-items-center rounded-full text-gold transition-colors hover:bg-secondary"
          >
            <Bell className="size-5" fill="currentColor" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive ring-2 ring-background" />
          </button>
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-full border-2 border-gold bg-secondary text-xs font-black text-gold">
              LO
            </span>
            <div className="hidden w-24 2xl:block">
              <div className="flex items-baseline justify-between text-[11px] font-extrabold">
                <span>LV 160</span>
                <span className="text-gold">98%</span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-[98%] rounded-full bg-gold-gradient" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
