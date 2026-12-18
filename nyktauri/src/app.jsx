import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Package,
  Layers3,
  LayoutDashboard,
  Bell,
  Settings2,
  Clock3,
  Table2,
  ShoppingBag,
  Users,
  Boxes,
  Plus,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Menu,
  Download,
  Upload,
  X,
  Trash2,
  Check,
  Building2,
  Search,
  TriangleAlert,
  WandSparkles,
  FileSpreadsheet,
  Activity,
  ClipboardList,
  Wallet,
  UserRound,
  Ellipsis,
  PenLine,
  CheckCheck,
  Info,
  Inbox,
  PanelLeft,
  Database,
  ShieldCheck,
  FileClock,
  CirclePlus,
  Workflow,
  Box,
  ChartColumn,
  BookOpen,
} from "lucide-react";
import Papa from "papaparse";
import { moduleOf, types, field } from "./planner.js";
import { samples, validateRow, alerts, below, uid } from "./core.js";
const fmt = (n) =>
  Number(n).toLocaleString("en-IN", { maximumFractionDigits: 4 });
const day = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const icons = new Map(
  Object.entries({
    Inventory: Boxes,
    Orders: ShoppingBag,
    Suppliers: Users,
    Jobs: ClipboardList,
    Customers: UserRound,
    Expenses: Wallet,
  }),
);
const iconOf = (m) => icons.get(m.label) || Table2;
const prompts = [
  [
    "Furniture",
    "We make furniture. Track wood inventory, orders and suppliers. Alert me below 50 units.",
  ],
  ["Repairs", "We repair electronics. Track jobs, customers and expenses."],
  [
    "Coffee",
    "We roast coffee. Track ingredients and suppliers. Warn me below 25 units.",
  ],
];
function blossom(size = 36) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      aria-hidden="true"
    >
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
        <path
          key={a}
          transform={"rotate(" + a + " 30 30)"}
          d="M30 4 Q15 17 30 30 Q45 17 30 4Z"
          stroke={i % 2 ? "#e7a755" : "#ffda90"}
          strokeWidth="2.5"
        />
      ))}
      <circle cx="30" cy="30" r="5" fill="#ffda90" />
    </svg>
  );
}
async function api(body) {
  let k = localStorage.getItem("nyk.key");
  if (!k) {
    k = (uid() + uid()).replaceAll("-", "");
    localStorage.setItem("nyk.key", k);
  }
  const r = await fetch("/api", {
    method: "POST",
    headers: { "X-Workspace-Key": k, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Could not save. Try again.");
  return data;
}
function saveCSV(name, data) {
  const csv = Papa.unparse(data, { escapeFormulae: true, quotes: true });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function Label({ children, title, hint }) {
  return (
    <label>
      <span>{title}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
function Blank({ children }) {
  return (
    <div className="blank">
      <Inbox size={25} />
      {children}
    </div>
  );
}
function Modal({ title, close, children, wide }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogframe">
        <div className="row heading">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Landscape() {
  return (
    <svg
      className="sky"
      viewBox="0 0 420 185"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dusk" x2="0" y2="1">
          <stop stopColor="#101f36" />
          <stop offset="1" stopColor="#466277" />
        </linearGradient>
      </defs>
      <rect width="420" height="185" fill="url(#dusk)" />
      {Array.from({ length: 65 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 83) % 420}
          cy={(i * i * 17) % 148}
          r={i % 5 ? 0.65 : 1.3}
          fill="#ffdfab"
          opacity={i % 3 ? 0.6 : 1}
        />
      ))}
      <circle cx="287" cy="79" r="40" fill="#ffcf80" />
      <circle cx="287" cy="79" r="54" fill="none" stroke="#fbd69655" />
      <path
        fill="#547687"
        d="M0 74L48 67L98 124L187 82L230 109L278 88L351 128L420 77V185H0Z"
      />
      <path
        fill="#254b60"
        d="M0 86L44 102L104 77L200 142L241 120L322 95L372 62L420 92V185H0Z"
      />
      <path
        fill="#162e45"
        d="M0 104L62 120L122 99L186 120L247 151L323 113L354 122L420 92V185H0Z"
      />
      <path
        fill="#0d2135"
        d="M0 121L68 141L109 133L222 168L332 150L420 118V185H0Z"
      />
      <path
        d="M38 66L78 41L114 53L144 20L165 47"
        fill="none"
        stroke="#ffdea377"
      />
      {[
        [38, 66],
        [78, 41],
        [114, 53],
        [144, 20],
        [165, 47],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.3" fill="#ffe3ab" />
      ))}
    </svg>
  );
}
const cell = (f, v) =>
  v == null
    ? "—"
    : f.type === "boolean"
      ? v
        ? "Yes"
        : "No"
      : f.type === "date"
        ? day(v)
        : f.type === "number"
          ? fmt(v)
          : v;
function Table({ w, m, rows, edit, compact = false }) {
  return rows.length ? (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {m.fields.map((f, i) => (
              <th key={i}>{f.label}</th>
            ))}
            <th aria-label="Edit" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} onClick={() => edit(m, r)}>
              {m.fields.map((f, i) => {
                const val = cell(f, r.values[i]);
                const low = below(w, m, r) && w.rule.index === i;
                return (
                  <td key={i}>
                    {i === 0 ? (
                      <button className="name">{val}</button>
                    ) : f.type === "select" ? (
                      <span
                        className={
                          "chip " +
                          ["amber", "blue", "purple", "green"][
                            f.options.indexOf(val) % 4
                          ]
                        }
                      >
                        {val}
                      </span>
                    ) : low ? (
                      <b className="amber chip">{val} · Low</b>
                    ) : (
                      val
                    )}
                  </td>
                );
              })}
              <td>
                <button className="icon" aria-label={"Edit " + r.values[0]}>
                  <PenLine size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Blank>
      {compact
        ? "No records yet. Open this table to add one."
        : "No records here. Add a record or import a CSV."}
    </Blank>
  );
}
function App() {
  const [w, setW] = useState(null),
    [list, setList] = useState([]),
    [view, setView] = useState("Overview"),
    [pop, show] = useState(null),
    [menu, toggle] = useState(false),
    [open, setOpen] = useState(false),
    [error, err] = useState(""),
    [note, toast] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const go = (v) => {
    setView(v);
    show(null);
    toggle(false);
    setOpen(false);
    err("");
    window.scrollTo(0, 0);
  };
  const run = async (fn) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    err("");
    try {
      await fn();
    } catch (e) {
      err(e.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const accept = (data) => {
    if (data.list) setList(data.list);
    if (data.w) {
      setW(data.w);
      localStorage.setItem("nyk.id", data.w.id);
    }
  };
  const load = async (id) => {
    const data = await api({ op: "load", id });
    accept(data);
    go("Overview");
  };
  useEffect(() => {
    run(async () => {
      try {
        await load(localStorage.getItem("nyk.id") || undefined);
      } catch (e) {
        if (e.message.startsWith("Workspace not found")) await load();
        else throw e;
      }
    });
  }, []);
  useEffect(() => {
    if (note) {
      const t = setTimeout(() => toast(""), 3400);
      return () => clearTimeout(t);
    }
  }, [note]);
  const close = () => {
    if (!busy) {
      show(null);
      err("");
    }
  };
  const issue = error && (
    <div className="error" role="alert">
      {error}
      <button className="icon" onClick={() => err("")}>
        <X />
      </button>
    </div>
  );
  if (!w)
    return (
      <div className="loading">
        {blossom(64)}
        <h2>Nyktauri</h2>
        {issue || "Opening your workspace…"}
        {error && <button onClick={() => location.reload()}>Retry</button>}
      </div>
    );
  const active = alerts(w),
    unread = active.filter((x) => !x.seen).length,
    table = w.modules.find((m) => m.id === view),
    target = w.modules.find((m) => m.id === w.rule?.module);
  const mutate = (body, msg, next) =>
    run(async () => {
      const data = await api({ id: w.id, rev: w.rev, ...body });
      accept(data);
      show(null);
      if (next) go(next === "last" ? data.w.modules.at(-1).id : next);
      toast(msg);
    });
  const edit = (m, r) => show({ type: "row", m, r });
  const nav = (icon, text, key = text, count = 0) => (
    <button
      key={key}
      className={"nav " + (view === key ? "active" : "")}
      onClick={() => go(key)}
    >
      {icon}
      <span>{text}</span>
      {count > 0 && <strong>{count}</strong>}
    </button>
  );
  const add = () => go("AI planner");
  const ctx = {
    w,
    active,
    unread,
    go,
    show,
    close,
    edit,
    busy,
    mutate,
    run,
    err,
    issue,
    add,
    accept,
    toast,
    load,
    target,
  };
  return (
    <div className="shell">
      {open && <div className="veil" onClick={() => setOpen(false)} />}
      <aside className={open ? "visible" : ""}>
        <div className="logo" onClick={() => go("Overview")}>
          {blossom(38)}Nyktauri
        </div>
        <button
          className="switch"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          <span className="square">
            <Building2 size={17} />
          </span>
          <span>{w.name}</span>
          <ChevronDown size={16} />
        </button>
        {menu && (
          <div className="picker">
            {list.map((a) => (
              <button key={a.id} onClick={() => run(() => load(a.id))}>
                {a.label}
                {w.id === a.id && <Check />}
              </button>
            ))}
            <button onClick={add}>
              <Plus />
              New workspace
            </button>
          </div>
        )}
        <nav>
          <h5>Workspace</h5>
          {nav(<LayoutDashboard />, "Overview")}
          {nav(<Bell />, "Alerts", "Alerts", unread)}
          {nav(<WandSparkles className="gold" />, "AI planner")}
          <h5>
            Tables
            <button
              className="icon"
              onClick={() => show({ type: "module" })}
              aria-label="Add table"
            >
              <Plus />
            </button>
          </h5>
          {w.modules.map((m) => {
            const Icon = iconOf(m);
            return nav(<Icon />, m.label, m.id);
          })}
        </nav>
        <div className="bottom">
          {nav(<Clock3 />, "Activity")}
          {nav(<Settings2 />, "Settings")}
          <div className="user">
            <span className="avatar">
              <UserRound />
            </span>
            <div>
              Demo owner<small>Browser workspace</small>
            </div>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <div className="crumb">
            <button
              onClick={() => setOpen(true)}
              className="icon mobile"
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <span>{w.name}</span>
            <ChevronRight size={15} />
            <b>{table?.label || view}</b>
          </div>
          <div className="actions">
            <button
              className="text help"
              onClick={() => show({ type: "guide" })}
            >
              <BookOpen />
              Quick guide
            </button>
            <button
              className="icon ring"
              aria-label="View alerts"
              onClick={() => go("Alerts")}
            >
              <Bell />
              {unread > 0 && <i />}
            </button>
            <button className="primary new" onClick={add}>
              <Plus />
              New workspace
            </button>
          </div>
        </header>
        <section className="canvas" key={view + w.id}>
          {!pop && issue}
          {view === "Overview" ? (
            <Overview {...ctx} />
          ) : table ? (
            <Records {...ctx} m={table} />
          ) : view === "AI planner" ? (
            <Planner {...ctx} />
          ) : view === "Alerts" ? (
            <Alerts {...ctx} />
          ) : view === "Settings" ? (
            <Settings {...ctx} />
          ) : (
            <History w={w} />
          )}
        </section>
      </main>
      {pop?.type === "row" && <Editor {...ctx} {...pop} />}
      {pop?.type === "field" && <AddField {...ctx} m={pop.m} />}
      {pop?.type === "module" && <AddModule {...ctx} />}
      {pop?.type === "import" && <ImportDialog {...ctx} m={pop.m} />}
      {pop?.type === "guide" && (
        <Modal title="Quick guide" close={close}>
          <div className="stack guide">
            <p>
              Use sample data only. Each browser has its own access key. Keep
              this browser’s site data to return to your records.
            </p>
            <h3>Explore the example</h3>
            <p>
              Open Inventory and increase Birch plywood to 60. The low-stock
              alert clears and the chart updates.
            </p>
            <h3>Try the AI planner</h3>
            <p>
              Choose New workspace, describe a business, then review the
              suggested tables. Nothing is created until you publish.
            </p>
            <h3>Bring in records</h3>
            <p>
              Import a CSV, check the mapping, then confirm. Use Add field to
              extend a table without losing its records.
            </p>
            <button className="primary" onClick={add}>
              Open AI planner
            </button>
          </div>
        </Modal>
      )}
      {note && (
        <div role="status" className="toast">
          <CheckCheck />
          {note}
        </div>
      )}
    </div>
  );
}
function Overview({ w, active, go, edit, show, target }) {
  const m =
    target ||
    w.modules.find((m) => m.fields.some((f) => f.type === "number")) ||
    w.modules[0];
  const i = target
    ? w.rule.index
    : m.fields.findIndex((f) => f.type === "number");
  const sum = m.rows.reduce((s, r) => s + Number(r.values[i] || 0), 0);
  const orders =
    w.modules.find((t) => t.label === "Orders") ||
    w.modules.find((t) => t !== m) ||
    m;
  const cards = [
    [Package, m.label + " records", m.rows.length, "teal", m.id],
    [
      Layers3,
      i >= 0 ? "Total " + m.fields[i].label.toLowerCase() : "Total records",
      i >= 0 ? fmt(sum) : w.modules.reduce((a, b) => a + b.rows.length, 0),
      "blue",
      m.id,
    ],
    [
      TriangleAlert,
      target ? "Below threshold" : "Active alerts",
      active.length,
      "amber",
      "Alerts",
    ],
  ];
  return (
    <>
      <div className="title">
        <div>
          <h1>Operations overview</h1>
          <p>
            {w.demo ? "Sample workspace · " : ""}
            {w.name} · {day(Date.now())}
          </p>
        </div>
        <button onClick={() => edit(m)}>
          <Plus />
          Add record
        </button>
      </div>
      <div className="metrics">
        {cards.map(([I, label, n, c, d]) => (
          <button key={label} className="card metric" onClick={() => go(d)}>
            <span>
              <small>{label}</small>
              <strong>{n}</strong>
            </span>
            <span className={"badge " + c}>
              <I />
            </span>
          </button>
        ))}
      </div>
      <div className="panels">
        <div className="card chart">
          <div className="row">
            <h2>{i >= 0 ? m.label + " levels" : "Records by table"}</h2>
            <button className="text" onClick={() => go(m.id)}>
              View table
            </button>
          </div>
          {i >= 0 ? (
            <Chart m={m} w={w} i={i} />
          ) : (
            w.modules.map((t) => (
              <button className="line" key={t.id} onClick={() => go(t.id)}>
                {t.label}
                <b>{t.rows.length}</b>
              </button>
            ))
          )}
        </div>
        <div className="card attention">
          <div className="row">
            <h2>Needs attention</h2>
            <span className="chip amber">{active.length}</span>
          </div>
          {target && (
            <p>
              {target.fields[w.rule.index].label} below {w.rule.limit}
            </p>
          )}
          {active.length ? (
            active.slice(0, 3).map((r) => (
              <button
                key={r.id}
                className="alertrow"
                onClick={() => edit(target, r)}
              >
                <span className="badge amber">
                  <Box />
                </span>
                <span>
                  {String(r.values[0] ?? "Record")}
                  <small>{fmt(r.values[w.rule.index])} on hand</small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))
          ) : (
            <Blank>
              {target
                ? "All clear. No records below the limit."
                : "Set a numeric alert in Settings."}
            </Blank>
          )}
          <button className="text all" onClick={() => go("Alerts")}>
            View all alerts
          </button>
        </div>
      </div>
      <div className="card records">
        <div className="row cardhead">
          <h2>Recent {orders.label.toLowerCase()}</h2>
          <button className="text" onClick={() => go(orders.id)}>
            View all
          </button>
        </div>
        <Table
          m={orders}
          w={w}
          rows={orders.rows.slice(0, 4)}
          edit={edit}
          compact
        />
      </div>
    </>
  );
}
function Chart({ m, w, i }) {
  const rows = m.rows.slice(0, 8),
    lim = w.rule?.limit;
  if (!rows.length)
    return <Blank>Add a record or import a CSV to see totals.</Blank>;
  const vals = rows.map((r) => r.values[i] ?? 0);
  const min = Math.min(0, ...vals),
    max = Math.ceil(Math.max(...vals, lim || 0, 4) / 4) * 4;
  const y = (n) => 170 - (145 * (n - min)) / (max - min);
  return (
    <>
      <div className="legend">
        <span>
          <i />
          {m.fields[i].label}
        </span>
        {lim != null && (
          <span>
            <i />
            Below {lim}
          </span>
        )}
      </div>
      <svg
        className="bars"
        viewBox="0 0 600 207"
        role="img"
        aria-label={m.label + " bar chart, first eight records"}
      >
        {[0, 1, 2, 3, 4].map((j) => {
          const n = min + ((max - min) * j) / 4;
          return (
            <g key={j}>
              <line
                x1="57"
                x2="597"
                y1={y(n)}
                y2={y(n)}
                stroke="#e4e8eb"
                strokeDasharray="4 4"
              />
              <text x="48" y={y(n) + 4} textAnchor="end">
                {Intl.NumberFormat("en", { notation: "compact" }).format(n)}
              </text>
            </g>
          );
        })}
        {rows.map((r, j) => {
          const x = 57 + ((j + 0.5) * 540) / rows.length,
            qty = vals[j],
            name = String(r.values[0] || "Item").split(" ")[0],
            width = Math.min(42, 320 / rows.length);
          return (
            <g key={r.id}>
              <title>
                {r.values[0]} · {qty}
              </title>
              <rect
                x={x - width / 2}
                y={Math.min(y(qty), y(0))}
                rx="5"
                width={width}
                height={Math.abs(y(qty) - y(0))}
                fill={below(w, m, r) ? "#efad54" : "#24877d"}
              />
              <text
                className="val"
                x={x}
                y={Math.min(y(qty), y(0)) - 7}
                textAnchor="middle"
              >
                {Intl.NumberFormat("en", { notation: "compact" }).format(qty)}
              </text>
              <text x={x} y="194" textAnchor="middle">
                {name.length > 8 ? name.slice(0, 7) + "…" : name}
              </text>
            </g>
          );
        })}
        {lim != null && (
          <line
            x1="59"
            x2="598"
            y1={y(lim)}
            y2={y(lim)}
            stroke="#ca862d"
            strokeDasharray="5 5"
          />
        )}
      </svg>
    </>
  );
}
function Records({ w, m, edit, show }) {
  const [q, search] = useState(""),
    [page, pg] = useState(0);
  const rows = m.rows.filter((r) =>
    r.values.some((x) =>
      String(x ?? "")
        .toLowerCase()
        .includes(q.toLowerCase()),
    ),
  );
  const p = Math.min(page, Math.max(0, Math.ceil(rows.length / 25) - 1));
  return (
    <>
      <div className="title">
        <div>
          <h1>{m.label}</h1>
          <p>
            {m.rows.length} records · {m.fields.length} fields
          </p>
        </div>
        <div className="actions">
          <button onClick={() => show({ type: "import", m })}>
            <Upload />
            Import CSV
          </button>
          <button
            onClick={() =>
              saveCSV(m.label, [
                m.fields.map((f) => f.label),
                ...m.rows.map((r) => r.values),
              ])
            }
          >
            <Download />
            Export
          </button>
          <button className="primary" onClick={() => edit(m)}>
            <Plus />
            Add record
          </button>
        </div>
      </div>
      <div className="card records">
        <div className="row cardhead">
          <div className="search">
            <Search />
            <input
              aria-label="Search records"
              placeholder="Search records…"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                pg(0);
              }}
            />
          </div>
          <button
            className="text"
            disabled={m.fields.length >= 12}
            onClick={() => show({ type: "field", m })}
          >
            <CirclePlus />
            Add field
          </button>
        </div>
        <Table m={m} w={w} rows={rows.slice(p * 25, p * 25 + 25)} edit={edit} />
        <div className="row foot">
          <small>
            {rows.length ? 1 + p * 25 : 0}–{Math.min(rows.length, p * 25 + 25)}{" "}
            of {rows.length}
          </small>
          <div className="actions">
            <button
              aria-label="Previous"
              disabled={!p}
              onClick={() => pg(p - 1)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next"
              disabled={(p + 1) * 25 >= rows.length}
              onClick={() => pg(p + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
      {w.rule?.module === m.id && (
        <p className="hint">
          <Bell />
          Alert when {m.fields[w.rule.index].label.toLowerCase()} falls below{" "}
          {w.rule.limit}.
        </p>
      )}
    </>
  );
}
function Editor({ m, r, mutate, close, issue, busy }) {
  const [values, set] = useState(m.fields.map((_, i) => r?.values[i] ?? "")),
    [ask, confirm] = useState(false);
  return (
    <Modal
      title={(r ? "Edit record" : "Add record") + " · " + m.label}
      close={close}
    >
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          mutate(
            { op: r ? "edit" : "add", module: m.id, row: r?.id, values },
            r ? "Record updated" : "Record added",
          );
        }}
      >
        {m.fields.map((f, i) => {
          const props = {
            value: values[i],
            required: f.required,
            onChange: (e) =>
              set(values.map((v, j) => (i === j ? e.target.value : v))),
          };
          return (
            <Label key={i} title={f.label + (f.required ? " *" : "")}>
              {["select", "boolean"].includes(f.type) ? (
                <select {...props}>
                  <option value="">Choose…</option>
                  {(f.type === "select" ? f.options : ["true", "false"]).map(
                    (o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ),
                  )}
                </select>
              ) : (
                <input {...props} type={f.type} step="any" maxLength="200" />
              )}
            </Label>
          );
        })}
        {issue}
        {ask ? (
          <div className="confirm">
            <p>Delete this record permanently?</p>
            <button type="button" onClick={() => confirm(false)}>
              Keep
            </button>{" "}
            <button
              type="button"
              disabled={busy}
              className="danger"
              onClick={() =>
                mutate(
                  { op: "delete", module: m.id, row: r.id },
                  "Record deleted",
                )
              }
            >
              Confirm delete
            </button>
          </div>
        ) : (
          <div className="end">
            {r && (
              <button
                className="danger left"
                type="button"
                onClick={() => confirm(true)}
              >
                <Trash2 />
                Delete
              </button>
            )}
            <button type="button" onClick={close}>
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              Save record
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}
function FieldInputs({ f, set }) {
  return (
    <div className="pair">
      <Label title="Field name">
        <input
          maxLength={40}
          value={f.label}
          onChange={(e) => set({ ...f, label: e.target.value })}
        />
      </Label>
      <Label title="Type">
        <select
          value={f.type}
          onChange={(e) => set({ ...f, type: e.target.value })}
        >
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Label>
      {f.type === "select" && (
        <Label title="Options (comma separated)">
          <input
            value={f.options.join(",")}
            onChange={(e) => set({ ...f, options: e.target.value.split(",") })}
          />
        </Label>
      )}
    </div>
  );
}
function AddField({ m, mutate, close, issue, busy, run }) {
  const [text, setText] = useState(""),
    [f, set] = useState(null);
  return (
    <Modal title={"Add a field · " + m.label} close={close}>
      <div className="stack">
        <Label title="What would you like to track?">
          <input
            value={text}
            placeholder="Add a delivery date"
            onChange={(e) => {
              setText(e.target.value);
              set(null);
            }}
          />
        </Label>
        <div className="actions">
          <button
            className="primary"
            disabled={busy || !text.trim()}
            onClick={() =>
              run(async () => set(await api({ op: "suggest", text })))
            }
          >
            <WandSparkles />
            Suggest field
          </button>
          <button onClick={() => set(field(""))}>Set manually</button>
        </div>
        {f && (
          <>
            <FieldInputs f={f} set={set} />
            <p>
              Optional for all {m.rows.length} existing records. Saved values
              stay intact.
            </p>
            <button
              className="primary"
              disabled={busy}
              onClick={() =>
                mutate(
                  { op: "field", module: m.id, field: f },
                  "Field published",
                )
              }
            >
              Publish field
            </button>
          </>
        )}
        {issue}
      </div>
    </Modal>
  );
}
function AddModule({ mutate, close, issue, busy }) {
  const [name, setName] = useState(""),
    [f, set] = useState(field("Name"));
  return (
    <Modal title="Create table" close={close}>
      <div className="stack">
        <Label title="Table name">
          <input
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Label>
        <p>Start with one required field. Add more fields from your table.</p>
        <FieldInputs f={f} set={set} />
        {issue}
        <button
          className="primary"
          disabled={busy}
          onClick={() =>
            mutate(
              {
                op: "module",
                schema: { label: name, fields: [{ ...f, required: true }] },
              },
              "Table published",
              "last",
            )
          }
        >
          Publish table
        </button>
      </div>
    </Modal>
  );
}
function Planner({ w, run, accept, busy, go, toast, err }) {
  const [name, setName] = useState(""),
    [text, set] = useState(""),
    [draft, preview] = useState(null);
  const mods = draft?.modules || [];
  const change = (modules) =>
    preview({
      ...draft,
      modules,
      threshold: modules.some((m) =>
        m.fields.some((f) => f.label === "Quantity"),
      )
        ? draft.threshold
        : null,
    });
  const publish = () =>
    run(async () => {
      const data = await api({
        op: "create",
        name,
        modules: mods,
        threshold: draft.threshold,
      });
      accept(data);
      go("Overview");
      toast("Workspace published");
    });
  return (
    <>
      <div className="title">
        <div>
          <h1>AI workspace planner</h1>
          <p>Describe your business, review the tables, then publish.</p>
        </div>
        <button onClick={() => go("Overview")}>Cancel</button>
      </div>
      <div className="planner">
        <div className="card pad stack">
          <h2>New workspace</h2>
          <Label title="Business name">
            <input
              value={name}
              placeholder="e.g. Cedar Studio"
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
            />
          </Label>
          <Label title="What do you need to manage?">
            <textarea
              rows={5}
              maxLength={2000}
              value={text}
              onChange={(e) => {
                set(e.target.value);
                preview(null);
              }}
              placeholder="Describe your materials, orders or jobs. Include a stock limit if needed."
            />
          </Label>
          <div className="examples">
            <small>Try an example</small>
            <div className="actions">
              {prompts.map(([label, v]) => (
                <button
                  className={text === v ? "picked" : ""}
                  key={label}
                  onClick={() => {
                    set(v);
                    preview(null);
                    err("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <button
            className="primary"
            disabled={busy || !text.trim()}
            onClick={() =>
              run(async () => preview(await api({ op: "plan", text })))
            }
          >
            <WandSparkles />
            Generate draft
          </button>
          <button
            className="text"
            onClick={() =>
              preview({
                modules: [moduleOf("Records")],
                threshold: null,
                warnings: [],
              })
            }
          >
            Start with a blank table
          </button>
          <p className="hint">
            <Info />A small text classifier matches your description to six
            supported table types. Use fictional business details.
          </p>
        </div>
        {!draft ? (
          <div className="card intro">
            <Landscape />
            <div className="stack pad">
              <h2>Make it yours</h2>
              <p>
                Combine Inventory, Orders, Suppliers, Jobs, Customers and
                Expenses. Your draft stays private to this browser until you
                approve it.
              </p>
              <div className="hint">
                <Database />
                Up to five tables per workspace
              </div>
              <div className="hint">
                <ShieldCheck />
                Existing workspaces stay unchanged
              </div>
            </div>
          </div>
        ) : (
          <div className="card pad stack">
            <div className="row">
              <h2>Review draft</h2>
              <span className="chip teal">{mods.length} tables</span>
            </div>
            {mods.map((m, i) => (
              <div key={i} className="proposal">
                <div className="row">
                  <input
                    aria-label={"Table name " + (i + 1)}
                    value={m.label}
                    maxLength={40}
                    onChange={(e) =>
                      change(
                        mods.map((v, j) =>
                          j === i ? { ...v, label: e.target.value } : v,
                        ),
                      )
                    }
                  />
                  <button
                    disabled={mods.length === 1}
                    className="icon"
                    aria-label={"Remove " + m.label}
                    onClick={() => change(mods.filter((_, j) => i !== j))}
                  >
                    <X />
                  </button>
                </div>
                <div className="tags">
                  {m.fields.map((f) => (
                    <span title={f.type} key={f.label}>
                      {f.label}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {draft.threshold != null && (
              <Label title="Alert when quantity falls below">
                <input
                  type="number"
                  min={0}
                  value={draft.threshold}
                  onChange={(e) =>
                    preview({ ...draft, threshold: e.target.value })
                  }
                  placeholder="Leave blank to disable"
                />
              </Label>
            )}
            {draft.warnings.map((x) => (
              <small className="warn" key={x}>
                {x}
              </small>
            ))}
            {!name.trim() && <small>Enter a business name to publish.</small>}
            <button
              className="primary"
              disabled={busy || !name.trim()}
              onClick={publish}
            >
              <Check />
              Publish workspace
            </button>
          </div>
        )}
      </div>
    </>
  );
}
function ImportDialog({ m, close, issue, err, mutate, busy }) {
  const [parsed, set] = useState(null),
    [map, assign] = useState([]);
  const sample = [
    ["Material", "Category", "Quantity", "Unit price", "Supplier"],
    ...samples,
  ];
  function parse(rows) {
    err("");
    const [head, ...rest] = rows;
    if (
      !head?.length ||
      head.length > 12 ||
      !rest.length ||
      rest.length > 500 ||
      rest.some((row) => row.length !== head.length) ||
      new Set(head.map((h) => h.trim().toLowerCase())).size !== head.length ||
      head.some((h) => !h.trim())
    ) {
      set(null);
      err("Use 1–12 unique headers and 1–500 rows with matching columns.");
      return;
    }
    set({ head, rest, key: uid() });
    assign(
      m.fields.map((f) =>
        head.findIndex((h) => h.trim().toLowerCase() === f.label.toLowerCase()),
      ),
    );
  }
  async function read(e) {
    const file = e.target.files[0];
    if (!file) return;
    set(null);
    try {
      if (file.size > 1048576) throw Error("Choose a CSV smaller than 1 MB.");
      const csv = Papa.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(
          await file.arrayBuffer(),
        ),
        { skipEmptyLines: "greedy", delimiter: "," },
      );
      if (csv.errors.length)
        throw Error("CSV format error. Check the quoted values.");
      parse(csv.data);
    } catch (e) {
      err(e.message);
    }
  }
  let errors = [];
  const rows = parsed?.rest.map((r, i) => {
    const v = map.map((n) => (n < 0 ? "" : r[n]));
    try {
      return validateRow(m, v);
    } catch (e) {
      errors.push("Row " + (i + 2) + " · " + e.message);
      return v;
    }
  });
  const wood = m.fields.some((f) => f.label === "Material");
  return (
    <Modal title={"Import CSV · " + m.label} close={close} wide>
      <div className="stack">
        <p>
          UTF-8 CSV · 1 MB · 500 rows max. Import adds new rows. Re-importing a
          file creates duplicates.
        </p>
        <input
          aria-label="Choose CSV"
          type="file"
          accept=".csv"
          onChange={read}
        />
        <div className="actions">
          {wood && (
            <button onClick={() => parse(sample)}>
              <FileSpreadsheet />
              Use sample CSV
            </button>
          )}
          <button
            className="text"
            onClick={() =>
              saveCSV(
                "template",
                wood ? sample : [m.fields.map((f) => f.label)],
              )
            }
          >
            <Download />
            {wood ? "Download sample" : "Download headers"}
          </button>
        </div>
        {parsed && (
          <>
            <h3>Match columns</h3>
            <div className="mapping">
              {m.fields.map((f, i) => (
                <Label key={i} title={f.label + (f.required ? " *" : "")}>
                  <select
                    value={map[i]}
                    onChange={(e) =>
                      assign(map.map((v, j) => (j === i ? +e.target.value : v)))
                    }
                  >
                    <option value={-1}>Ignore</option>
                    {parsed.head.map((h, j) => (
                      <option key={j} value={j}>
                        {h}
                      </option>
                    ))}
                  </select>
                </Label>
              ))}
            </div>
            <h3>Preview · {rows.length} rows</h3>
            <div className="scroll preview">
              <table>
                <thead>
                  <tr>
                    {m.fields.map((f) => (
                      <th key={f.label}>{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 4).map((r, i) => (
                    <tr key={i}>
                      {r.map((v, j) => (
                        <td key={j}>{String(v ?? "—")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {errors.length > 0 && (
              <div className="error">
                {errors.length} invalid · {errors.slice(0, 3).join(" ")}
              </div>
            )}
            <button
              className="primary"
              disabled={!!errors.length || busy}
              onClick={() =>
                mutate(
                  { op: "import", rows, key: parsed.key, module: m.id },
                  "Imported " + rows.length + " records",
                )
              }
            >
              Import {rows.length} records
            </button>
          </>
        )}
        {issue}
      </div>
    </Modal>
  );
}
function Alerts({ w, active, target, edit, go, mutate, busy, unread }) {
  return (
    <>
      <div className="title">
        <div>
          <h1>Alerts</h1>
          <p>
            {active.length} active · {unread} unread
          </p>
        </div>
        <button onClick={() => go("Settings")}>
          <Settings2 />
          Alert settings
        </button>
      </div>
      <div className="card pad">
        {active.length ? (
          active.map((r) => (
            <div key={r.id} className="line">
              <div className="actions">
                <span className="badge amber">
                  <TriangleAlert />
                </span>
                <div>
                  <h3>{String(r.values[0] || target.label)}</h3>
                  <p>
                    {target.fields[w.rule.index].label} is{" "}
                    {r.values[w.rule.index]} · Below {w.rule.limit}
                  </p>
                </div>
              </div>
              <div className="actions">
                {!r.seen ? (
                  <button
                    disabled={busy}
                    className="text"
                    onClick={() =>
                      mutate(
                        { op: "ack", module: target.id, row: r.id },
                        "Read. The alert stays until the value recovers.",
                      )
                    }
                  >
                    Mark read
                  </button>
                ) : (
                  <span className="chip">Read</span>
                )}
                <button onClick={() => edit(target, r)}>Edit record</button>
              </div>
            </div>
          ))
        ) : (
          <Blank>
            {target ? "No active alerts." : "Set up an alert in Settings."}
          </Blank>
        )}
      </div>
    </>
  );
}
function Settings({ w, target, run, load, mutate, busy }) {
  const opts = w.modules.flatMap((m) =>
    m.fields.flatMap((f, i) =>
      f.type === "number" ? [[m.id, i, m.label + " · " + f.label]] : [],
    ),
  );
  const [selected, pick] = useState(
      target
        ? opts.findIndex(([id, i]) => id === target.id && i === w.rule.index)
        : 0,
    ),
    [limit, set] = useState(w.rule?.limit ?? ""),
    [confirm, type] = useState("");
  return (
    <>
      <div className="title">
        <div>
          <h1>Settings</h1>
          <p>
            {w.name} · Version {w.version}
          </p>
        </div>
      </div>
      <div className="planner">
        <div className="card pad stack">
          <h2>Alert rule</h2>
          {opts.length ? (
            <>
              <Label title="Numeric field">
                <select
                  value={selected}
                  onChange={(e) => pick(+e.target.value)}
                >
                  {opts.map((o, i) => (
                    <option key={i} value={i}>
                      {o[2]}
                    </option>
                  ))}
                </select>
              </Label>
              <Label title="Alert below" hint="Leave empty to turn off alerts.">
                <input
                  type="number"
                  min={0}
                  value={limit}
                  onChange={(e) => set(e.target.value)}
                />
              </Label>
              <button
                className="primary"
                disabled={busy}
                onClick={() =>
                  mutate(
                    {
                      op: "rule",
                      module: opts[selected][0],
                      index: opts[selected][1],
                      limit,
                    },
                    "Rule updated",
                  )
                }
              >
                Save rule
              </button>
            </>
          ) : (
            <p>Add a numeric field first.</p>
          )}
        </div>
        <div className="card pad stack">
          <h2>Browser workspace</h2>
          <p>
            Data is stored on the server and linked to a key in this browser.
            Clearing site data removes access. Use sample records only.
          </p>
          <Label
            title={"Type “" + w.name + "” to permanently delete this workspace"}
          >
            <input value={confirm} onChange={(e) => type(e.target.value)} />
          </Label>
          <button
            disabled={busy || confirm !== w.name}
            className="danger"
            onClick={() =>
              run(async () => {
                const res = await api({
                  op: "remove",
                  id: w.id,
                  rev: w.rev,
                  confirm,
                });
                localStorage.removeItem("nyk.id");
                await load(res.list[0]?.id);
              })
            }
          >
            Delete workspace
          </button>
        </div>
      </div>
    </>
  );
}
function History({ w }) {
  return (
    <>
      <div className="title">
        <div>
          <h1>Activity</h1>
          <p>
            Recent changes to {w.name} · Version {w.version}
          </p>
        </div>
      </div>
      <div className="card pad">
        {w.events.map((e, i) => (
          <div className="line" key={i}>
            <div className="actions">
              <Activity />
              {e.event}
            </div>
            <small>{new Date(e.at).toLocaleString("en-GB")}</small>
          </div>
        ))}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
