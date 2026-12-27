import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { InventoryPage } from "@/components/inventory/InventoryPage";

const title = "Inventory | BESTCASE";
const description =
  "Browse, search and sort every skin you own on BESTCASE, check your total value and sell items for BC.";

const searchSchema = z.object({
  q: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/inventory")({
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
  component: InventoryPage,
});
