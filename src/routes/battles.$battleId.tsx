import { Link, createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { BattleView } from "@/components/battles/BattleView";
import { battlesService } from "@/lib/battles/service";

export const Route = createFileRoute("/battles/$battleId")({
  loader: ({ params }) => {
    const id = Number(params.battleId);
    if (!Number.isInteger(id) || !battlesService.hasBattle(id)) throw notFound();
    return { id };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `Battle #${loaderData.id} | BESTCASE` : "Battle | BESTCASE";
    const description = "Follow this BESTCASE case battle round by round and see who takes the items.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: BattleRoute,
  notFoundComponent: () => (
    <Message title="Battle not found" text="This battle does not exist or is no longer available." />
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <Message title="This battle could not be loaded" text={error instanceof Error ? error.message : "Something went wrong. Please try again."} />
  ),
});

function BattleRoute() {
  const { id } = Route.useLoaderData();
  return <BattleView battleId={id} />;
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <main className="theme-battles grid min-h-screen place-items-center px-4 text-center">
      <div className="panel max-w-md p-8">
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
        <Link
          to="/battles"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-battle-gradient px-6 text-xs font-black tracking-[0.14em] text-background"
        >
          BACK TO BATTLES
        </Link>
      </div>
    </main>
  );
}
