import { getRouteApi } from "@tanstack/react-router";
import { ArrowLeftRight, Backpack, History, Search, Send, ShieldCheck, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SiteHeader } from "@/components/upgrader/SiteHeader";
import { Coin, SkinCard, rarityStyle } from "@/components/upgrader/SkinCard";
import { useInventory } from "@/hooks/use-inventory";
import { matchesQuery } from "@/lib/inventory/engine";
import { canRespond, offerDifference, offerValue } from "@/lib/trade/engine";
import { tradeService } from "@/lib/trade/service";
import { RARITY_LABEL, formatBC } from "@/lib/upgrader/engine";
import type { Skin } from "@/lib/upgrader/types";
import { cn } from "@/lib/utils";

const route = getRouteApi("/trade");
const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-secondary/70 px-4 py-2 text-xs font-extrabold tracking-wider transition-colors hover:border-gold/60 hover:text-gold disabled:pointer-events-none disabled:opacity-40";

function OfferItem({ item, remove }: { item: Skin; remove?: () => void }) {
  return (
    <div
      style={rarityStyle(item.rarity)}
      className="flex min-w-0 items-center gap-3 rounded-xl border border-(--rarity)/25 bg-(--rarity)/5 p-3"
    >
      <img
        src={item.image}
        alt=""
        width={80}
        height={60}
        className="h-15 w-20 shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">
          {item.weapon} · {item.wear}
        </p>
        <p className="break-words text-sm font-bold">{item.name}</p>
        <p className="mt-1 text-[10px] font-bold text-(--rarity)">{RARITY_LABEL[item.rarity]}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-gold">
          <Coin />
          {formatBC(item.value)}
        </p>
      </div>
      {remove && (
        <button
          className="shrink-0 rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-gold"
          aria-label={`Remove ${item.weapon} ${item.name} ${item.wear}`}
          onClick={remove}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
function Total({ label, items }: { label: string; items: Skin[] }) {
  return (
    <div className="mt-auto border-t border-border pt-4">
      <p className="text-[10px] font-bold tracking-widest text-muted-foreground">{label}</p>
      <p
        className="mt-1 flex items-center gap-2 text-2xl font-black text-gold"
        data-testid={label === "YOUR OFFER VALUE" ? "your-offer-value" : "partner-offer-value"}
      >
        <Coin className="size-4" />
        {formatBC(offerValue(items))}
        <span className="text-xs text-muted-foreground">BC</span>
      </p>
    </div>
  );
}
export function TradePage() {
  const inv = useInventory();
  const offers = useSyncExternalStore(
    tradeService.subscribe,
    tradeService.getState,
    tradeService.getInitialState,
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const update = (patch: { q?: string; sort?: string; rarity?: string }) =>
    void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, ...patch }) });
  const selected = inv.items.filter((item) => selectedIds.includes(item.id));
  const rarities = Object.keys(RARITY_LABEL).filter((r) =>
    inv.items.some((item) => item.rarity === r),
  );
  const rarity = rarities.includes(search.rarity ?? "") ? search.rarity : "";
  const visible = inv.items
    .filter((item) => matchesQuery(item, search.q ?? "") && (!rarity || item.rarity === rarity))
    .sort((a, b) => (search.sort === "ascending" ? a.value - b.value : b.value - a.value));
  const difference = offerDifference(selected, tradeService.partnerItems);
  const toggle = (item: Skin) =>
    setSelectedIds((prev) =>
      prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id],
    );
  const send = () => {
    const error = tradeService.send(selectedIds);
    setNotice(
      error ?? "Demo offer created with Pending status. Nothing was sent to another player.",
    );
    if (!error) setSelectedIds([]);
  };
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader balance={inv.balance} active="TRADE" />
      <main className="mx-auto max-w-[1760px] px-4 pb-12 pt-6 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
            <ArrowLeftRight className="size-6" />
          </span>
          <div>
            <h1 className="text-3xl font-black tracking-tight">TRADE</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Build your offer. Compare both sides. Find your next skin.
            </p>
          </div>
          <span className="ml-auto rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-gold">
            DEMO MODE
          </span>
        </div>
        <div className="panel mt-5 flex items-start gap-3 p-4 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="size-5 shrink-0 text-gold" />
          <p>
            <strong className="text-foreground">Trade preview — no real exchanges.</strong> Partner
            items and values are sample data. Sending and responding only changes this session’s
            demo history; your skins and BC never move. History resets on refresh. Player accounts
            and a trading connection are required for real trades.
          </p>
        </div>
        <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <section aria-label="MY ITEMS" className="panel flex min-w-0 flex-col p-4">
            <div className="flex items-center gap-2">
              <Backpack className="size-5 text-gold" />
              <h2 className="text-sm font-black tracking-wider">MY ITEMS</h2>
              <span className="ml-auto text-xs text-muted-foreground">{visible.length} items</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Select skins from your existing inventory.
            </p>
            <label className="mt-4 flex h-10 items-center gap-2 rounded-xl border border-border bg-background/60 px-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                aria-label="Search trade items"
                style={{ minWidth: 0 }}
                placeholder="Search weapon, skin or wear"
                value={search.q ?? ""}
                onChange={(e) => update({ q: e.target.value })}
                className="min-w-0 flex-1 bg-transparent text-xs outline-hidden"
              />
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Select
                value={search.sort === "ascending" ? "ascending" : "descending"}
                onValueChange={(sort) => update({ sort })}
              >
                <SelectTrigger aria-label="Sort trade items" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="descending">Price: high to low</SelectItem>
                  <SelectItem value="ascending">Price: low to high</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={rarity || "all"}
                onValueChange={(value) => update({ rarity: value === "all" ? "" : value })}
              >
                <SelectTrigger aria-label="Filter trade rarity" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All rarities</SelectItem>
                  {rarities.map((r) => (
                    <SelectItem key={r} value={r}>
                      {RARITY_LABEL[r as Skin["rarity"]]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-muted-foreground">
              <span>{selected.length} selected</span>
              <button
                onClick={() => update({ q: "", rarity: "", sort: "" })}
                className="hover:text-gold"
              >
                RESET FILTERS
              </button>
            </div>
            <div className="thin-scroll mt-3 max-h-[630px] overflow-y-auto p-1">
              {visible.length ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(138px,1fr))] gap-3">
                  {visible.map((item) => (
                    <div key={item.id} className="min-w-0">
                      <SkinCard
                        skin={item}
                        selected={selectedIds.includes(item.id)}
                        disabled={false}
                        actionLabel="Add to offer"
                        onSelect={toggle}
                      />
                      <p
                        style={rarityStyle(item.rarity)}
                        className="mt-1 text-center text-[10px] font-bold text-(--rarity)"
                      >
                        {RARITY_LABEL[item.rarity]}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-20 text-center text-sm text-muted-foreground">
                  {inv.items.length
                    ? "No skins match your search and filters."
                    : "Your inventory is empty."}
                </p>
              )}
            </div>
          </section>
          <section aria-label="OFFER" className="panel flex min-w-0 flex-col p-4">
            <div className="flex items-center gap-2">
              <Send className="size-5 text-gold" />
              <h2 className="text-sm font-black tracking-wider">OFFER</h2>
              <span className="ml-auto text-xs text-muted-foreground">{selected.length} items</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Your side of the exchange.</p>
            <div className="thin-scroll my-4 max-h-[620px] min-h-[220px] space-y-2 overflow-y-auto">
              {selected.length ? (
                selected.map((item) => (
                  <OfferItem key={item.id} item={item} remove={() => toggle(item)} />
                ))
              ) : (
                <div className="grid min-h-[220px] place-items-center rounded-xl border border-dashed border-border p-6 text-center">
                  <div>
                    <ArrowLeftRight className="mx-auto size-9 text-gold/40" />
                    <p className="mt-3 text-sm font-bold">Your offer starts here</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Choose skins from MY ITEMS.
                    </p>
                  </div>
                </div>
              )}
            </div>
            <Total label="YOUR OFFER VALUE" items={selected} />
            <button
              onClick={send}
              disabled={!selected.length}
              className={cn(
                button,
                "mt-4 border-gold/50 bg-gold-gradient text-primary-foreground hover:text-primary-foreground",
              )}
            >
              <Send className="size-4" />
              SEND TRADE OFFER
            </button>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              Demo only · no items are transferred
            </p>
          </section>
          <section aria-label="PARTNER OFFER" className="panel flex min-w-0 flex-col p-4">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="size-5 text-gold" />
              <h2 className="text-sm font-black tracking-wider">PARTNER OFFER</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Demo partner · illustrative offer</p>
            <div className="my-4 space-y-2">
              {tradeService.partnerItems.map((item) => (
                <OfferItem key={item.id} item={item} />
              ))}
            </div>
            <Total label="PARTNER OFFER VALUE" items={tradeService.partnerItems} />
            <div className="mt-4 rounded-xl border border-border bg-background/50 p-3">
              <p className="text-[10px] font-bold tracking-wider text-muted-foreground">
                VALUE DIFFERENCE · PARTNER − YOU
              </p>
              <p className="mt-1 text-lg font-black text-gold" data-testid="trade-difference">
                {difference > 0 ? "+" : ""}
                {formatBC(difference)} BC
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {difference === 0
                  ? "Both offers have equal value."
                  : difference > 0
                    ? "Partner offer has the higher value."
                    : "Your offer has the higher value."}
              </p>
            </div>
          </section>
        </div>
        {notice && (
          <p role="status" className="panel mt-4 p-4 text-sm text-gold">
            {notice}
          </p>
        )}
        <section aria-label="TRADE HISTORY" className="panel mt-4 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <History className="size-5 text-gold" />
            <h2 className="text-sm font-black tracking-wider">TRADE HISTORY</h2>
            <span className="text-xs text-muted-foreground">{offers.length} demo offers</span>
            <button
              className={cn(button, "ml-auto")}
              onClick={() =>
                setNotice(
                  tradeService.previewIncoming() ??
                    "Incoming demo offer ready. Review the requested items below.",
                )
              }
            >
              PREVIEW INCOMING OFFER
            </button>
          </div>
          {!offers.length && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No trades yet. Create an offer or preview an incoming demo offer.
            </p>
          )}
          <div className="mt-4 space-y-3">
            {offers.map((offer) => (
              <article
                key={offer.id}
                aria-label={`${offer.direction} trade ${offer.id}`}
                className="rounded-xl border border-border bg-background/40 p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-extrabold tracking-wider">
                    {offer.direction === "incoming" ? "INCOMING" : "OUTGOING"} · {offer.partner}
                  </span>
                  <time className="text-[10px] text-muted-foreground">
                    {new Date(offer.createdAt).toLocaleString("en-GB")}
                  </time>
                  <span
                    className={cn(
                      "ml-auto rounded-full border px-3 py-1 text-[11px] font-bold",
                      offer.status === "Pending"
                        ? "border-gold/40 bg-gold/10 text-gold"
                        : "border-border bg-secondary text-muted-foreground",
                    )}
                  >
                    {offer.status}
                  </span>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[10px] font-bold tracking-wider text-muted-foreground">
                      YOU OFFER · {formatBC(offerValue(offer.yours))} BC
                    </p>
                    <div className="space-y-2">
                      {offer.yours.map((item) => (
                        <OfferItem key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-[10px] font-bold tracking-wider text-muted-foreground">
                      PARTNER OFFERS · {formatBC(offerValue(offer.theirs))} BC
                    </p>
                    <div className="space-y-2">
                      {offer.theirs.map((item) => (
                        <OfferItem key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                </div>
                {canRespond(offer.direction, offer.status) && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(["Accepted", "Declined"] as const).map((status) => (
                      <button
                        key={status}
                        className={button}
                        onClick={() =>
                          setNotice(
                            tradeService.respond(offer.id, status) ??
                              `Demo offer ${status.toLowerCase()}. No items or BC were transferred.`,
                          )
                        }
                      >
                        {status === "Accepted" ? "ACCEPT OFFER" : "DECLINE OFFER"}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
