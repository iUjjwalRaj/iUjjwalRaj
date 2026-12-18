import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
// Minimal D1 interface over local SQLite so tests exercise the same Worker.
export function openDB(file = ":memory:") {
  const db = new DatabaseSync(file);
  db.exec(
    readFileSync(
      new URL("../drizzle/0000_workspaces.sql", import.meta.url),
      "utf8",
    ),
  );
  return {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...params) {
          return {
            first: () => stmt.get(...params),
            all: () => ({ results: stmt.all(...params) }),
            run: () => ({ meta: stmt.run(...params) }),
          };
        },
      };
    },
    close: () => db.close(),
  };
}
