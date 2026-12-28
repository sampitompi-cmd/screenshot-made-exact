import { createFileRoute } from "@tanstack/react-router";

import { BankPage } from "@/components/bank/BankPage";

const title = "Bank | BESTCASE";
const description =
  "Put your skins in the BESTCASE bank and earn BC every hour, with double earnings while you are online.";

export const Route = createFileRoute("/bank")({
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
  component: BankPage,
});
