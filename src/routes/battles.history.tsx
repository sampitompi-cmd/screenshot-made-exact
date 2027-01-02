import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BattleHistoryPage } from "@/components/battles/BattleHistoryPage";

export const Route = createFileRoute("/battles/history")({
  validateSearch: z.object({ tab: z.string().optional(), q: z.string().optional(), sort: z.string().optional() }),
  head: () => ({ meta: [
    { title: "Battle History | BESTCASE" },
    { name: "description", content: "Explore BESTCASE demo battle history, player results, best drops and profit statistics." },
    { property: "og:title", content: "Battle History | BESTCASE" },
    { property: "og:description", content: "Completed demo battles, team results and best drops in BESTCASE." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: BattleHistoryPage,
});
