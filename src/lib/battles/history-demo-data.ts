// Fictional completed histories ONLY. Historic prices/drop values intentionally
// differ from the live demo catalogue; these never enter battle results or balances.
import cobra from "@/assets/battles/av-cobra.webp.asset.json";
import fox from "@/assets/battles/av-fox.webp.asset.json";
import owl from "@/assets/battles/av-owl.webp.asset.json";
import raven from "@/assets/battles/av-raven.webp.asset.json";
import tiger from "@/assets/battles/av-tiger.webp.asset.json";
import wolf from "@/assets/battles/av-wolf.webp.asset.json";
import { DEMO_TARGETS } from "@/lib/upgrader/demo-data";
import type { BattleHistory, HistoryFormat } from "./history-types";

const avatars = [wolf.url, fox.url, raven.url, cobra.url, tiger.url, owl.url];
const names = ["FrostFang", "EmberFox", "NightRaven", "Viper_GG", "GoldStripe", "RedOwl", "Astra", "ZeroCool", "Nova", "Cipher", "Blaze", "Onyx"];
interface Fixture {
  id: number; format: HistoryFormat; win: boolean; cost: number; pulls: number[];
  cases: [string, number][]; best: string; bestValue: number; mode?: "TERMINAL"; returned?: number;
}
const fixtures: Fixture[] = [
  { id: 49128, format: "1V1", win: true, cost: 72000, pulls: [245000, 61000], cases: [["frost", 6]], best: "Gilded Serpent", bestValue: 245000 },
  { id: 49117, format: "1V1", win: false, cost: 430e6, pulls: [190e6, 680e6], cases: [["crimson", 12], ["royal", 3]], best: "Ember Fade", bestValue: 520e6 },
  { id: 49096, format: "1V1", win: true, cost: 210e6, pulls: [1.24e9, 280e6], cases: [["apex", 5], ["royal", 7]], best: "Obsidian Gold", bestValue: 1.08e9 },
  { id: 49081, format: "1V1V1V1", win: true, cost: 125e6, pulls: [320e6, 140e6, 96e6, 84e6], cases: [["phantom", 8], ["serpent", 4]], best: "Sapphire Vein", bestValue: 210e6 },
  { id: 49062, format: "1V1V1V1", win: false, cost: 78e6, pulls: [46e6, 92e6, 225e6, 60e6], cases: [["ember", 10], ["frost", 5]], best: "Crimson Weave", bestValue: 180e6 },
  // Terminal sample includes a partial return; not a claim about STANDARD rules.
  { id: 49043, format: "1V1V1V1", win: false, cost: 430e6, pulls: [418e6, 435e6, 448e6, 422e6], cases: [["nightfall", 12], ["phantom", 6]], best: "Amber Vein", bestValue: 260e6, mode: "TERMINAL", returned: 418e6 },
  { id: 49025, format: "2V2", win: true, cost: 160e6, pulls: [260e6, 220e6, 130e6, 110e6], cases: [["royal", 6], ["crimson", 3]], best: "Ember Fade", bestValue: 205e6 },
  { id: 49008, format: "2V2", win: false, cost: 95e6, pulls: [70e6, 60e6, 165e6, 145e6], cases: [["serpent", 7], ["ember", 4]], best: "Gilded Serpent", bestValue: 130e6 },
  { id: 48989, format: "2V2", win: true, cost: 320e6, pulls: [1.4e9, 610e6, 220e6, 170e6], cases: [["apex", 12], ["royal", 3]], best: "Obsidian Gold", bestValue: 1.25e9 },
  { id: 48971, format: "3V3", win: true, cost: 230e6, pulls: [460e6, 320e6, 280e6, 140e6, 210e6, 150e6], cases: [["crimson", 8], ["frost", 4]], best: "Sapphire Vein", bestValue: 350e6 },
  { id: 48954, format: "3V3", win: false, cost: 185e6, pulls: [125e6, 160e6, 140e6, 340e6, 220e6, 270e6], cases: [["phantom", 9], ["nightfall", 6]], best: "Crimson Weave", bestValue: 295e6 },
  { id: 48936, format: "3V3", win: true, cost: 540e6, pulls: [2.4e9, 1.5e9, 900e6, 420e6, 480e6, 600e6], cases: [["apex", 10], ["serpent", 5], ["royal", 3]], best: "Ember Fade", bestValue: 2.1e9 },
];
export const DEMO_BATTLE_HISTORY: BattleHistory[] = fixtures.map((f, index) => {
  const teamSize = f.format === "2V2" ? 2 : f.format === "3V3" ? 3 : 1;
  const best = DEMO_TARGETS.find((s) => s.name === f.best);
  if (!best) throw new Error(`Missing history demo skin: ${f.best}`);
  const winnerTeam = f.win ? 0 : teamSize > 1 ? 1 : f.pulls.indexOf(Math.max(...f.pulls));
  return {
    id: f.id, format: f.format, mode: f.mode ?? "STANDARD",
    playedAt: new Date(Date.UTC(2027, 0, 1, 23 - index * 2, 42 - index)).toISOString(),
    cases: f.cases.map(([id, quantity]) => ({ id, quantity })), cost: f.cost,
    total: f.returned ?? (f.win ? f.pulls.reduce((a, b) => a + b, 0) / teamSize : 0),
    bestDrop: { ...best, id: `history-${f.id}-best`, value: f.bestValue },
    players: f.pulls.map((pulled, i) => ({
      id: i === 0 ? "you" : `history-${f.id}-${i}`, name: i === 0 ? "You" : names[(index + i) % names.length] ?? "Player",
      level: i === 0 ? 160 : 25 + ((index * 17 + i * 23) % 145),
      avatar: avatars[(index + i) % avatars.length] ?? wolf.url,
      team: Math.floor(i / teamSize), pulled, winner: Math.floor(i / teamSize) === winnerTeam,
    })),
  };
});
