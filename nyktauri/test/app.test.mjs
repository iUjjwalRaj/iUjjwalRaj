import test from "node:test";
import assert from "node:assert/strict";
import { openDB } from "../scripts/database.mjs";
import worker from "../dist/server/index.js";
import { alerts, validateRow, uid, example } from "../src/core.js";
import { plan, proposeField } from "../src/planner.js";
const DB = openDB();
async function send(body, key = "a".repeat(64), expected = 200) {
  const request = new Request("https://local.test/api", {
    method: "POST",
    headers: { "X-Workspace-Key": key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const res = await worker.fetch(request, { DB });
  const value = await res.json();
  assert.equal(res.status, expected, value.error);
  return value;
}
let w, first;
const load = () => send({ op: "load", id: w?.id });
const change = (op, extra = {}, status) =>
  send(
    { op, id: w.id, rev: w.rev, module: first, ...extra },
    undefined,
    status,
  );
test("Worker boots with sample data and rejects cross-device access", async () => {
  w = (await load()).w;
  first = w.modules[0].id;
  assert.equal(alerts(w).length, 2);
  await send({ op: "load", id: w.id }, "x", 401);
  await send({ op: "load", id: w.id }, "b".repeat(64), 404);
  await send(
    {
      op: "delete",
      id: w.id,
      rev: w.rev,
      module: first,
      row: w.modules[0].rows[0].id,
    },
    "b".repeat(64),
    404,
  );
});
test("Different briefs select different tables with editable drafts", async () => {
  const a = await send({
    op: "plan",
    text: "We sell planks. Track inventory, orders and suppliers. Alert below 50.",
  });
  const b = plan("Manage repairs, expenses and clients");
  assert.deepEqual(
    a.modules.map((x) => x.label),
    ["Inventory", "Orders", "Suppliers"],
  );
  assert.equal(a.threshold, 50);
  assert.deepEqual(
    b.modules.map((x) => x.label),
    ["Jobs", "Customers", "Expenses"],
  );
  assert.equal((await load()).list.length, 1);
  assert.equal(proposeField("Add a delivery date field").type, "date");
  assert.equal(proposeField("Track weight").type, "number");
  assert.throws(() => plan("Zzz qqq qqq"));
});
test("Acknowledgement, persistent breach, threshold equality and new breach", async () => {
  const row = w.modules[0].rows[0].id;
  w = (await change("ack", { row })).w;
  assert.equal(alerts(w)[0].seen, true);
  for (const [n, count, read] of [
    [40, 2, true],
    [50, 1, false],
    [60, 1, false],
    [30, 2, false],
  ]) {
    w = (await change("edit", { row, values: ["Birch plywood", "Panels", n] }))
      .w;
    assert.equal(alerts(w).length, count);
    assert.equal(alerts(w)[0].seen, read);
  }
  assert.equal((await load()).w.rev, w.rev);
});
test("Atomic import, duplicate key prevention and stale writes", async () => {
  const key = uid(),
    rows = [
      ["Valid", "Panels", 25],
      ["Invalid", "", -1],
    ];
  await change("import", { rows, key }, 400);
  assert.equal((await load()).w.modules[0].rows.length, 8);
  rows[1][2] = 70;
  const old = w.rev;
  w = (await change("import", { rows, key })).w;
  assert.equal(w.modules[0].rows.length, 10);
  await change("import", { rows, key }, 400);
  await change("add", { rev: old, values: rows[0] }, 409);
});
test("Additive schema holds old values and rejects unknown field types", async () => {
  const before = w.modules[0].rows;
  w = (
    await change("field", {
      field: { label: "Bin", type: "text", required: true },
    })
  ).w;
  assert.equal(w.version, 2);
  assert.equal(w.modules[0].fields.at(-1).required, false);
  assert.deepEqual(w.modules[0].rows, before);
  await change("field", { field: { label: "Bad", type: "code" } }, 400);
  await change("field", { field: { label: "bin", type: "boolean" } }, 400);
});
test("CRUD, replace rule and remove record", async () => {
  w = (await change("add", { values: ["Test", "", 100] })).w;
  const row = w.modules[0].rows[0].id;
  w = (await change("rule", { limit: 101, index: 2 })).w;
  assert.ok(alerts(w).some((x) => x.id === row));
  w = (await change("delete", { row })).w;
  assert.ok(!alerts(w).some((x) => x.id === row));
  assert.equal(w.events[0].target, row);
});
test("Dates, required fields, extra columns and select options", () => {
  const m = example().modules[1];
  for (const r of [
    ["", "", 1, "", "Pending"],
    ["A", "", 1, "2026-02-29", "Pending"],
    ["A", "", 1, "", "Fake"],
    ["A", "", 1, "", "Pending", 1],
  ])
    assert.throws(() => validateRow(m, r));
});
test("Creation limit and workspace removal are owner scoped", async () => {
  const p = { op: "create", name: "Test", ...plan("Track supplies") };
  const a = await send(p);
  await send(p);
  await send(p, undefined, 409);
  await send({ op: "remove", id: a.w.id, rev: 1, confirm: "Test" });
  assert.equal((await load()).list.length, 2);
});

import { exportMatrix } from "../src/core.js";
import Papa from "papaparse";
test("CSV re-import preserves column count after schema additions", () => {
  const table = example().modules[0];
  table.fields.push({ label: "Delivery date", type: "date", required: false });
  table.rows[0].values.push("2026-12-28");
  table.rows[1].values[0] = "=1+1";
  const csv = Papa.unparse(exportMatrix(table), {
    escapeFormulae: true,
    quotes: true,
  });
  const [header, ...rows] = Papa.parse(csv).data;
  assert.ok(rows.every((r) => r.length === header.length));
  assert.equal(rows[1][0], "'=1+1");
  assert.equal(validateRow(table, rows[1]).at(-1), null);
  assert.equal(validateRow(table, rows[0]).at(-1), "2026-12-28");
});
