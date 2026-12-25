import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { BattlesPage } from "@/components/battles/BattlesPage";

const title = "Battles | BESTCASE";
const description =
  "Open the same cases against other players in BESTCASE case battles. Join an open battle, watch one live or create your own.";

const searchSchema = z.object({
  tab: z.string().optional(),
  q: z.string().optional(),
  sort: z.string().optional(),
  mode: z.string().optional(),
  status: z.string().optional(),
});

export const Route = createFileRoute("/battles/")({
  validateSearch: searchSchema,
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
  component: BattlesPage,
});
