// DEMO DATA ONLY. Fictional cases, players, battles and results used until a
// real backend is connected. Nothing here is a real item, price or account.
import cobra from "@/assets/battles/av-cobra.webp.asset.json";
import fox from "@/assets/battles/av-fox.webp.asset.json";
import owl from "@/assets/battles/av-owl.webp.asset.json";
import raven from "@/assets/battles/av-raven.webp.asset.json";
import tiger from "@/assets/battles/av-tiger.webp.asset.json";
import wolf from "@/assets/battles/av-wolf.webp.asset.json";
import apex from "@/assets/battles/case-apex.webp.asset.json";
import crimson from "@/assets/battles/case-crimson.webp.asset.json";
import ember from "@/assets/battles/case-ember.webp.asset.json";
import frost from "@/assets/battles/case-frost.webp.asset.json";
import nightfall from "@/assets/battles/case-nightfall.webp.asset.json";
import phantom from "@/assets/battles/case-phantom.webp.asset.json";
import royal from "@/assets/battles/case-royal.webp.asset.json";
import serpent from "@/assets/battles/case-serpent.webp.asset.json";
import { DEMO_TARGETS } from "@/lib/upgrader/demo-data";
import type { Skin } from "@/lib/upgrader/types";

import { entryCost, pickDrop } from "./engine";
import { seededRandom } from "./random";
import type {
  Battle,
  BattleCase,
  BattleMode,
  BattlePlayer,
  BattleStatus,
  CaseDrop,
  PlayerCount,
} from "./types";

/** Up to seven skins around the case price; cheaper ones drop far more often. */
function dropsFor(price: number): CaseDrop[] {
  const pool = DEMO_TARGETS.filter((s) => s.value >= price * 0.12 && s.value <= price * 14).sort(
    (a, b) => a.value - b.value,
  );
  const count = Math.min(7, pool.length);
  const picked: Skin[] = [];
  for (let i = 0; i < count; i++) {
    const skin = pool[Math.round((i * (pool.length - 1)) / Math.max(1, count - 1))];
    if (skin && !picked.includes(skin)) picked.push(skin);
  }
  return picked.map((skin) => ({ skin, weight: Math.pow(price / skin.value, 1.6) }));
}

function makeCase(id: string, name: string, price: number, image: string, tone: string): BattleCase {
  return { id, name, price, image, tone, drops: dropsFor(price) };
}

export const DEMO_CASES: BattleCase[] = [
  makeCase("nightfall", "Nightfall Case", 3500, nightfall.url, "rarity-milspec"),
  makeCase("ember", "Ember Vault", 6000, ember.url, "amber"),
  makeCase("frost", "Frostbite Case", 12000, frost.url, "battle-bright"),
  makeCase("phantom", "Phantom Case", 20000, phantom.url, "rarity-restricted"),
  makeCase("serpent", "Serpent Cache", 35000, serpent.url, "live"),
  makeCase("crimson", "Crimson Relic", 60000, crimson.url, "rarity-covert"),
  makeCase("royal", "Royal Gold Case", 120000, royal.url, "rarity-gold"),
  makeCase("apex", "Apex Platinum", 250000, apex.url, "steel"),
];

export const DEMO_USER: BattlePlayer = { id: "you", name: "You", level: 160 };

const P = {
  wolf: { id: "p-wolf", name: "FrostFang", level: 87, avatar: wolf.url },
  fox: { id: "p-fox", name: "EmberFox", level: 42, avatar: fox.url },
  raven: { id: "p-raven", name: "NightRaven", level: 131, avatar: raven.url },
  cobra: { id: "p-cobra", name: "Viper_GG", level: 64, avatar: cobra.url },
  tiger: { id: "p-tiger", name: "GoldStripe", level: 158, avatar: tiger.url },
  owl: { id: "p-owl", name: "RedOwl", level: 23, avatar: owl.url },
} satisfies Record<string, BattlePlayer>;

const BOT_NAMES = ["Bot Alpha", "Bot Bravo", "Bot Charlie"];
export function demoBot(index: number): BattlePlayer {
  return {
    id: `bot-${index}`,
    name: BOT_NAMES[index % BOT_NAMES.length] ?? "Bot",
    level: 1,
    isBot: true,
  };
}

export function demoEntry(caseIds: readonly string[]): number {
  return entryCost(caseIds.map((id) => DEMO_CASES.find((c) => c.id === id)?.price ?? 0));
}

/** Demo only: rolls every round up front. A real platform decides this on the server. */
export function rollDemoBattle(caseIds: readonly string[], playerCount: number, seed: number): Skin[][] {
  const rand = seededRandom(seed);
  return caseIds.map((caseId) => {
    const drops = DEMO_CASES.find((c) => c.id === caseId)?.drops ?? [];
    const round: Skin[] = [];
    for (let i = 0; i < playerCount; i++) {
      const drop = pickDrop(drops, rand());
      if (drop) round.push(drop.skin);
    }
    return round;
  });
}

function rep(id: string, times: number): string[] {
  return Array.from({ length: times }, () => id);
}

function demoBattle(
  id: number,
  mode: BattleMode,
  maxPlayers: PlayerCount,
  players: BattlePlayer[],
  caseIds: string[],
  status: BattleStatus,
  revealedRounds = 0,
): Battle {
  const started = status !== "waiting";
  return {
    id,
    mode,
    status,
    maxPlayers,
    players,
    caseIds,
    entry: demoEntry(caseIds),
    revealedRounds: status === "finished" ? caseIds.length : revealedRounds,
    results: started ? rollDemoBattle(caseIds, maxPlayers, id) : [],
  };
}

export const DEMO_BATTLES: Battle[] = [
  demoBattle(48231, "standard", 2, [P.wolf], ["frost", "frost", "phantom"], "waiting"),
  demoBattle(48230, "standard", 4, [P.tiger, P.raven, P.cobra, P.fox], ["royal", "crimson", "crimson", "serpent", "serpent", "phantom"], "live", 2),
  demoBattle(48229, "underdog", 3, [P.fox, P.owl], [...rep("nightfall", 3), ...rep("ember", 2)], "waiting"),
  demoBattle(48228, "standard", 2, [DEMO_USER], ["ember", "frost"], "waiting"),
  demoBattle(48227, "shared", 4, [P.cobra], ["serpent", "phantom", "frost", "ember"], "waiting"),
  demoBattle(48226, "standard", 2, [P.raven, P.tiger], ["apex", "royal"], "live", 1),
  demoBattle(48225, "underdog", 2, [P.owl, P.wolf], rep("crimson", 4), "live", 3),
  demoBattle(48224, "standard", 3, [P.tiger, P.raven], ["royal", "royal", "crimson"], "waiting"),
  demoBattle(48223, "standard", 3, [DEMO_USER, P.fox, P.cobra], ["phantom", "frost", "frost", "ember"], "finished"),
  demoBattle(48222, "standard", 2, [P.wolf, P.owl], ["serpent", "serpent", "phantom", "phantom", "frost"], "finished"),
  demoBattle(48221, "shared", 4, [P.tiger, P.fox, P.raven, P.cobra], ["crimson", "serpent", "phantom"], "finished"),
  demoBattle(48220, "underdog", 2, [P.cobra, P.raven], [...rep("frost", 3), ...rep("ember", 3)], "finished"),
  demoBattle(48219, "standard", 4, [P.wolf, P.fox], rep("nightfall", 6), "waiting"),
];
