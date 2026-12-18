# Nyktauri

**A configurable workspace for small manufacturers** · Ujjwal Raj · Assignment 8

[Open the application](https://nyktauri.samars-8255.chatgpt.site/) · [Developer portfolio](https://ujjwalraj.online/)

![Workshop stock overview with a threshold of 50](docs/overview.png)

## The problem

A small furniture workshop may keep stock counts, delivery dates and supplier contacts in three files. A healthy total can hide a shortage of a single material. A new order might need 50 sheets of birch plywood when only 35 remain. Someone has to notice in time.

Nyktauri lets an owner describe their operation, review suggested tables, and publish a workspace. A shared interface renders the approved fields. Changes to inventory update alerts immediately. This prototype does not link orders to a stock ledger or trigger real purchases.

## Try it in two minutes

1. In **Kaveri Works**, open **Birch plywood**. Change 35 to 60 and save. Total quantity moves from 527 to 552. The walnut alert remains.
2. Click **New workspace**, enter **Cedar Studio**, choose **Furniture**, then **Generate draft**. Compare the Coffee example. Choose Furniture again and regenerate.
3. Rename Inventory to Materials. Publish. Open Materials, then **Import CSV → Use sample CSV**. Ignore Quantity to demonstrate validation. Map it back, then import eight rows.
4. Select **Add field**, type “Add a delivery date field”, review the suggestion, and publish. Edit a row. Reload, search, export and check Activity. A copy of the sample lives in [docs/materials.csv](docs/materials.csv).
5. To try a different workflow, choose Repairs. The draft includes Jobs, Customers and Expenses. Each browser has three workspace slots, including the example. You can remove a workspace in Settings by typing its exact name.

Use fictional data. Records are accessible from the same browser profile. Anyone with that profile or its key can access them. Clearing site storage loses access. A fresh browser creates its own example.

## Research and original contribution

**Dated funding reference.** [Harmoni's September 9, 2026 announcement](https://www.prnewswire.com/news-releases/harmoni-raises-10-million-series-a-led-by-bessemer-venture-partners-and-unveils-hal-ai-built-for-the-front-lines-of-manufacturing-302873736.html) reports a $10 million Series A led by Bessemer Venture Partners and the introduction of HAL. The date falls within the six months preceding December 19, 2026. Harmoni sells factory orchestration software to manufacturers. Its approach brings information to the operator where a decision is made. The corresponding decision here is which material to replenish. Its specific contract prices are not assumed.

**Product inspiration.** [Plyxl on Y Combinator](https://www.ycombinator.com/companies/plyxl) describes building tailored ERP systems around the data and workflows of small manufacturers. [Plyxl](https://www.plyxl.com/manufacturing) informed the focus on spreadsheets and business terminology. Its YC batch is not used as evidence of a funding date. No claims about its proprietary model, revenue or hosting are needed.

**Open-source study.** [Frappe Framework](https://github.com/frappe/frappe) is [MIT licensed](https://docs.frappe.io/legal/others/license-and-trademark). Its [DocType](https://docs.frappe.io/framework/user/en/basics/doctypes) describes a data model and its views. Nyktauri independently implements a smaller metadata renderer and a custom intent classifier. No Frappe code or ERPNext source is embedded.

**Difference and business hypothesis.** This is a self-service, approval-first workflow with a limited vocabulary and a visible editable draft. The system never runs generated code. A monthly subscription per workshop is a hypothesis. Interviews and paid pilots should measure setup time, weekly usage and retention before billing is implemented.

## How it works

![Reviewing a classified workspace before publishing](docs/planner.png)

- **React** renders one shared set of controls for text, numbers, dates, booleans and choices. Table identifiers are stable and field positions are append-only. New fields are optional. Search and 25-row pages operate on the bounded workspace snapshot.
- **AI planner** uses a supervised, instance-based text classifier in [src/planner.js](src/planner.js). It fits a TF-IDF vocabulary to labeled example phrases when the module loads. Words common to several examples contribute less. Each clause is compared with examples using cosine similarity. The five nearest examples vote by squared similarity. Multiple clauses can yield multiple table types. A separate classifier suggests an optional field type. Numbers in phrases like “below 50” are parsed by explicit rules. Template schemas and thresholds are editable suggestions.
- **Limits of the model.** Six table types, English examples, a small training corpus and no general reasoning. Unseen vocabulary, negation, or mixed intents can fail. No accuracy percentage is claimed. Check the draft or start with a blank table. No Gemini key, hosted LLM or per-token fee is needed.
- **Cloudflare Worker** implements a same-origin JSON API in [worker/index.js](worker/index.js). Client input is untrusted. The server revalidates types, field counts, choice sets, batches and revisions. The browser key is hashed on the server. Every read and write is scoped to that hash. No credentials are committed.
- **Cloudflare D1** stores one versioned JSON document per workspace, bounded to 1.5 MB. A single conditional update uses the previous revision to reject stale writes. A batch is validated in memory, then saved once. The local adapter uses Node SQLite with the same SQL. The last 12 configurations and 80 activity entries are kept.
- **Alerts** use a strict less-than comparison. An acknowledged alert remains active until resolved. A fresh breach is unread. Dashboard counts, sums, status and exports are deterministic. The chart shows at most the first eight records. Totals cover the whole selected table.
- **CSV** uses Papa Parse. One megabyte, up to 500 rows per batch, 12 fields per table, 1,000 records across at most five tables. Reusing one import request is rejected. Selecting a file again is a new insert. Formula-like text is escaped for export.

![Import review and field mapping](docs/mapping.png)

## Development

Install Node.js 24 and npm. From this directory run the following commands.

```sh
npm ci
npm run build
npm run validate
npm test
npm start
```

Open [localhost on port 5173](http://127.0.0.1:5173). Local data lives in the ignored `.data/dev.sqlite`. The dev server rebuilds once on startup. Restart after edits. Tests use a fresh in-memory SQLite database.

To deploy to your own Cloudflare account with Wrangler installed, create a D1 database, copy the returned database ID into a local copy of [wrangler.example.jsonc](wrangler.example.jsonc) named `wrangler.jsonc`, build, apply the migration to that database and deploy. No private production configuration is required to run locally.

```sh
wrangler d1 create nyktauri
cp wrangler.example.jsonc wrangler.jsonc
# Edit the database_id value in wrangler.jsonc first.
npm run build
wrangler d1 execute nyktauri --remote --file=drizzle/0000_workspaces.sql
wrangler deploy
```

## Validation and limits

Nine integration and unit tests cover workspace isolation, planning, alert transitions, invalid batches, duplicate imports, stale writes, schema evolution, typed validation, CSV round trips, record actions and workspace limits. A browser walkthrough covers draft approval, import, restocking, a date field, ordering, refresh and export. The screenshots show the local build using synthetic data.

This academic demo substitutes a browser capability for email accounts, D1 for Supabase and a trained classifier for a hosted generative model. It is unsuitable for sensitive or production data. A determined visitor could create additional browser keys. Before a pilot add authenticated accounts, access recovery, server-side rate limiting, normalized records, backups, staff permissions and retention controls. Benchmark the classifier with independent workshop descriptions and test willingness to pay.

Implementation and demo production used AI assistance. The video uses a synthetic narrator. The source, controls, business data and application logic are inspectable. Dependency notices are in [docs/NOTICE.txt](docs/NOTICE.txt).
