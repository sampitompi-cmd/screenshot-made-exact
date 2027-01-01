// Fictional partner items only; never a second player inventory.
import { DEMO_TARGETS } from "@/lib/upgrader/demo-data";
export const DEMO_PARTNER_ITEMS = DEMO_TARGETS.filter((item) =>
  ["tgt-ak-FT", "tgt-m4a1s-MW", "tgt-glock-FN"].includes(item.id),
);
