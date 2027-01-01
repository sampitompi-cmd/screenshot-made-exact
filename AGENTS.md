<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Upgrader rules (chance, zone, stake limits) are pure functions in `src/lib/upgrader/engine.ts`, covered by `src/test/upgrader-engine.test.ts`. Why: a backend can mirror them and they stay testable.
- The UI reaches items, balance and roll results only through `upgraderService` in `src/lib/upgrader/service.ts`; sample data stays in `demo-data.ts`. Why: going live means swapping one implementation, not touching components.
- Colours, gradients and animations are tokens/utilities in `src/styles.css`; components use them, not hard-coded colours. Why: one place controls the look.
- Inventory follows the same split: rules in `src/lib/inventory/engine.ts` (tests in `src/test/inventory-engine.test.ts`), UI talks only to `inventoryService` in `src/lib/inventory/service.ts`. Why: same single swap point.
- Battles mirror the Upgrader split: rules in `src/lib/battles/engine.ts` (tests in `src/test/battles-engine.test.ts`), UI talks only to `battlesService` in `src/lib/battles/service.ts`, sample data in its `demo-data.ts`. Why: same single swap point when a backend arrives.
- Bank follows the same split: rules in `src/lib/bank/engine.ts` (tests in `src/test/bank-engine.test.ts`), UI talks only to `bankService` in `src/lib/bank/service.ts`, which moves skins and BC through `inventoryService` and holds no currency or item list of its own. Why: one balance and one inventory.

- Trade rules live in `src/lib/trade/engine.ts`; the UI uses `tradeService`, which reads the existing inventory and keeps demo offer history only, never transferring assets. Why: real trading requires an authenticated adapter, not a second inventory.
