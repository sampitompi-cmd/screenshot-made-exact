// DEMO DATA ONLY. Fictional skins, values and balance used until a real
// backend is connected. Nothing here is a real item, price or account.
import ak from "@/assets/skins/ak47-amber.webp.asset.json";
import awp from "@/assets/skins/awp-serpent.webp.asset.json";
import bayonet from "@/assets/skins/bayonet-sapphire.webp.asset.json";
import butterfly from "@/assets/skins/butterfly-obsidian.webp.asset.json";
import revolver from "@/assets/skins/deagle-ivory.webp.asset.json";
import glock from "@/assets/skins/glock-jade.webp.asset.json";
import gloves from "@/assets/skins/gloves-crimson.webp.asset.json";
import karambit from "@/assets/skins/karambit-ember.webp.asset.json";
import m4a1s from "@/assets/skins/m4a1s-frost.webp.asset.json";
import m4a4 from "@/assets/skins/m4a4-circuit.webp.asset.json";
import p90 from "@/assets/skins/p90-tiger.webp.asset.json";
import usp from "@/assets/skins/usp-carbon.webp.asset.json";

import type { Rarity, Skin } from "./types";

interface BaseSkin {
  key: string;
  weapon: string;
  name: string;
  rarity: Rarity;
  /** Factory New value in BC. */
  value: number;
  image: string;
}

const BASE: BaseSkin[] = [
  { key: "glock", weapon: "Glock-18", name: "Jade Bloom", rarity: "milspec", value: 4200, image: glock.url },
  { key: "p90", weapon: "P90", name: "Sand Tiger", rarity: "milspec", value: 6800, image: p90.url },
  { key: "usp", weapon: "USP-S", name: "Carbon Tide", rarity: "restricted", value: 14500, image: usp.url },
  { key: "m4a1s", weapon: "M4A1-S", name: "Frostline", rarity: "restricted", value: 22000, image: m4a1s.url },
  { key: "r8", weapon: "R8 Revolver", name: "Ivory Crest", rarity: "classified", value: 38000, image: revolver.url },
  { key: "m4a4", weapon: "M4A4", name: "Cobalt Circuit", rarity: "classified", value: 61000, image: m4a4.url },
  { key: "ak", weapon: "AK-47", name: "Amber Vein", rarity: "covert", value: 128000, image: ak.url },
  { key: "awp", weapon: "AWP", name: "Gilded Serpent", rarity: "covert", value: 245000, image: awp.url },
  { key: "gloves", weapon: "★ Sport Gloves", name: "Crimson Weave", rarity: "gold", value: 520000, image: gloves.url },
  { key: "bayonet", weapon: "★ M9 Bayonet", name: "Sapphire Vein", rarity: "gold", value: 780000, image: bayonet.url },
  { key: "karambit", weapon: "★ Karambit", name: "Ember Fade", rarity: "gold", value: 1350000, image: karambit.url },
  { key: "butterfly", weapon: "★ Butterfly Knife", name: "Obsidian Gold", rarity: "gold", value: 2100000, image: butterfly.url },
];

const WEAR_FACTOR: Record<string, number> = { FN: 1, MW: 0.72, FT: 0.5, WW: 0.36, BS: 0.27 };

function make(key: string, wear: string, prefix: string): Skin {
  const base = BASE.find((b) => b.key === key);
  if (!base) throw new Error(`Unknown demo skin ${key}`);
  return {
    id: `${prefix}-${key}-${wear}`,
    weapon: base.weapon,
    name: base.name,
    rarity: base.rarity,
    wear,
    value: Math.round(base.value * (WEAR_FACTOR[wear] ?? 1)),
    image: base.image,
  };
}

export const DEMO_BALANCE = 185400;

export const DEMO_INVENTORY: Skin[] = [
  make("ak", "BS", "inv"),
  make("m4a4", "BS", "inv"),
  make("r8", "WW", "inv"),
  make("m4a1s", "FT", "inv"),
  make("usp", "FT", "inv"),
  make("usp", "WW", "inv"),
  make("p90", "FT", "inv"),
  make("glock", "MW", "inv"),
  make("glock", "FT", "inv"),
  make("p90", "BS", "inv"),
];

export const DEMO_TARGETS: Skin[] = BASE.flatMap((b) =>
  ["FN", "MW", "FT"].map((wear) => make(b.key, wear, "tgt")),
).sort((a, b) => b.value - a.value);
