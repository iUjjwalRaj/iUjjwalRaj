import { create, example, apply, check } from "../src/core.js";
import { plan, proposeField } from "../src/planner.js";
import { html, js, css, font } from "nyktauri:assets";
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const ownerKey = async (key) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
    ),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
const bytes = (t) => new TextEncoder().encode(t).length;
const files = {
  "/": [html, "text/html; charset=utf-8"],
  "/app.js": [js, "text/javascript; charset=utf-8"],
  "/app.css": [css, "text/css; charset=utf-8"],
  "/inter.woff2": [font, "font/woff2"],
};
async function fetch(request, env) {
  const url = new URL(request.url);
  if (request.method === "GET" && Object.hasOwn(files, url.pathname)) {
    const [data, type] = files[url.pathname];
    return new Response(data, {
      headers: {
        "Content-Type": type,
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-cache",
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'",
      },
    });
  }
  if (url.pathname !== "/api" || request.method !== "POST")
    return reply({ error: "Not found" }, 404);
  const key = request.headers.get("X-Workspace-Key") || "";
  if (!/^[a-f0-9]{64}$/.test(key))
    return reply({ error: "Missing device key." }, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply({ error: "JSON required." }, 415);
  const owner = await ownerKey(key);
  const q = (sql, ...params) => env.DB.prepare(sql).bind(...params);
  try {
    if (Number(request.headers.get("content-length")) > 1200000)
      return reply({ error: "Request too large." }, 413);
    const text = await request.text();
    check(bytes(text) <= 1200000, "Request too large.");
    const p = JSON.parse(text);
    check(p && typeof p.op === "string");
    if (p.op === "plan" || p.op === "suggest") {
      check(
        typeof p.text === "string" &&
          p.text.trim().length > 2 &&
          p.text.length <= 2000,
        "Describe what you need in 3 to 2,000 characters.",
      );
      return reply(p.op === "plan" ? plan(p.text) : proposeField(p.text));
    }
    let w;
    const list = async () =>
      (
        await q(
          "SELECT id,label FROM workspaces WHERE owner=? ORDER BY updated DESC",
          owner,
        ).all()
      ).results;
    if (p.op === "load" || p.op === "create") {
      const items = await list();
      if (p.op === "create" || (!items.length && !p.id)) {
        w = p.op === "create" ? create(p) : example();
        const limit = p.op === "create" ? 3 : 1;
        const write = await q(
          "INSERT INTO workspaces(owner,id,label,rev,body,updated) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM workspaces WHERE owner=?) < ?",
          owner,
          w.id,
          w.name,
          w.rev,
          JSON.stringify(w),
          Date.now(),
          owner,
          limit,
        ).run();
        if (!write.meta.changes) {
          if (p.op === "create")
            return reply(
              {
                error:
                  "Three workspaces per browser. Open a workspace and remove it in Settings to free a slot.",
              },
              409,
            );
          return reply({ error: "Reload to open the sample." }, 409);
        }
        return reply({ w, list: await list() });
      }
      p.id ??= items[0]?.id;
    }
    check(
      typeof p.id === "string" && p.id.length === 36,
      "Choose a workspace.",
    );
    const found = await q(
      "SELECT body FROM workspaces WHERE owner=? AND id=?",
      owner,
      p.id,
    ).first();
    if (!found)
      return reply({ error: "Workspace not found on this device." }, 404);
    w = JSON.parse(found.body);
    if (p.op === "load") return reply({ w, list: await list() });
    if (p.op === "remove") {
      check(
        p.rev === w.rev && p.confirm === w.name,
        "Enter the exact workspace name to confirm.",
      );
      const removed = await q(
        "DELETE FROM workspaces WHERE owner=? AND id=? AND rev=?",
        owner,
        w.id,
        w.rev,
      ).run();
      check(removed.meta.changes, "This workspace has changed. Refresh first.");
      return reply({ list: await list() });
    }
    apply(w, p);
    const body = JSON.stringify(w);
    check(
      bytes(body) < 1500000,
      "Workspace storage limit reached. Try a smaller batch.",
    );
    const result = await q(
      "UPDATE workspaces SET body=?, rev=?, updated=? WHERE owner=? AND id=? AND rev=?",
      body,
      w.rev,
      Date.now(),
      owner,
      w.id,
      p.rev,
    ).run();
    if (!result.meta.changes)
      return reply(
        { error: "Another tab saved first. Refresh before editing." },
        409,
      );
    return reply({ w });
  } catch (e) {
    if (/D1_|SQLite|database|SQLITE/i.test(e.message))
      return reply({ error: "Storage unavailable. Please retry." }, 503);
    return reply(
      {
        error:
          e instanceof TypeError || e instanceof SyntaxError
            ? "Check the supplied fields."
            : e.message,
      },
      e.message.includes("workspace has changed") ? 409 : 400,
    );
  }
}
export default { fetch };
