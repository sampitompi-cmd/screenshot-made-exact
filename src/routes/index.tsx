import { createFileRoute } from "@tanstack/react-router";

import { UpgraderPage } from "@/components/upgrader/UpgraderPage";

const title = "Upgrader | BESTCASE";
const description =
  "Stake your skins and BC coins, pick a target and spin the BESTCASE upgrader wheel for a chance at a better skin.";

export const Route = createFileRoute("/")({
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
  component: UpgraderPage,
});
