import "./compile.mjs";
import { createServer } from "node:http";
import { openDB } from "./database.mjs";
import { mkdirSync } from "node:fs";
const { default: worker } = await import("../dist/server/index.js");
mkdirSync(".data", { recursive: true });
const DB = openDB(".data/dev.sqlite");
const opt = (k) =>
  process.argv.includes(k)
    ? process.argv[process.argv.indexOf(k) + 1]
    : undefined;
const port = Number(opt("--port") || process.env.PORT || 5173);
createServer(async (req, res) => {
  try {
    const body = [];
    for await (const buf of req) body.push(buf);
    const input = new Request("http://localhost" + req.url, {
      method: req.method,
      headers: req.headers,
      body: body.length ? Buffer.concat(body) : undefined,
    });
    const answer = await worker.fetch(input, { DB });
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    res.end(new Uint8Array(await answer.arrayBuffer()));
  } catch {
    res.writeHead(500);
    res.end("Request failed");
  }
}).listen(port, opt("--host") || process.env.HOST || "127.0.0.1", () =>
  console.log("Nyktauri on http://localhost:" + port),
);
