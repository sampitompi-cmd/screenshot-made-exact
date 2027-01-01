import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { TradePage } from "@/components/trade/TradePage";
const title = "Trade | BESTCASE";
const description =
  "Prepare skin offers, compare values and preview trade history in the BESTCASE trade interface.";
export const Route = createFileRoute("/trade")({
  validateSearch: z.object({
    q: z.string().optional(),
    sort: z.string().optional(),
    rarity: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TradePage,
});
