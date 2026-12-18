import { types, moduleOf } from "./planner.js";
export const uid = () => crypto.randomUUID();
export const samples = [
  ["Birch plywood", "Panels", 35, 950, "Eastern Timber"],
  ["Teak boards", "Hardwood", 82, 2100, "Sona Woods"],
  ["Oak planks", "Hardwood", 64, 1850, "Eastern Timber"],
  ["Walnut veneer", "Veneer", 18, 780, "Valley Ply"],
  ["MDF sheets", "Panels", 108, 590, "Valley Ply"],
  ["Pine beams", "Softwood", 72, 640, "Sona Woods"],
  ["Maple boards", "Hardwood", 56, 1340, "Eastern Timber"],
  ["Cedar planks", "Softwood", 92, 890, "Sona Woods"],
];
export function check(condition, msg = "Invalid request.") {
  if (!condition) throw Error(msg);
}
export function label(s) {
  check(
    typeof s === "string" &&
      s.trim().length > 0 &&
      s.trim().length <= 40 &&
      !/[\x00-\x1f]/.test(s),
    "Use a label of 1 to 40 characters.",
  );
  return s.trim();
}
function unique(labels) {
  check(
    new Set(labels.map((s) => s.toLowerCase())).size === labels.length,
    "Labels must be unique.",
  );
}
function validateField(f) {
  check(f && types.includes(f.type), "Unsupported field type.");
  let options = [];
  if (f.type === "select") {
    check(
      Array.isArray(f.options) &&
        f.options.length >= 2 &&
        f.options.length <= 12,
      "Use 2 to 12 choices.",
    );
    options = f.options.map(label);
    unique(options);
  }
  return {
    label: label(f.label),
    type: f.type,
    required: !!f.required,
    options,
  };
}
function validateModule(m) {
  check(
    m &&
      Array.isArray(m.fields) &&
      m.fields.length >= 1 &&
      m.fields.length <= 12,
    "Use 1 to 12 fields per table.",
  );
  const fields = m.fields.map(validateField);
  unique(fields.map((f) => f.label));
  return { id: uid(), label: label(m.label), fields, rows: [] };
}
function validRule(x) {
  if (x == null || x === "") return null;
  const n = Number(x);
  check(
    Number.isFinite(n) && n >= 0 && n <= 1e9,
    "Enter a threshold between 0 and one billion.",
  );
  return n;
}
export function validateRow(m, values) {
  check(
    Array.isArray(values) && values.length <= m.fields.length,
    "Unknown columns.",
  );
  const row = m.fields.map((f, i) => {
    const raw = values[i] ?? "";
    let v = String(raw).trim();
    if (!v) {
      check(!f.required, f.label + " is required.");
      return null;
    }
    check(
      ["string", "number", "boolean"].includes(typeof raw) && v.length <= 200,
      f.label + " must be under 201 characters.",
    );
    if (f.type === "number") {
      check(
        /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v) && Math.abs(Number(v)) <= 1e12,
        f.label + " must be a valid number.",
      );
      if (/^(quantity|amount|unit price)$/i.test(f.label))
        check(+v >= 0, f.label + " cannot be negative.");
      return +v;
    }
    if (f.type === "date")
      check(
        /^\d{4}-\d\d-\d\d$/.test(v) &&
          Number.isFinite(Date.parse(v)) &&
          new Date(v).toISOString().slice(0, 10) === v,
        f.label + " must be a valid YYYY-MM-DD date.",
      );
    if (f.type === "select")
      check(
        f.options.includes(v),
        f.label + " must be one of " + f.options.join(", ") + ".",
      );
    if (f.type === "boolean") {
      check(
        /^(true|false|yes|no|0|1)$/i.test(v),
        f.label + " must be yes or no.",
      );
      return /^(true|yes|1)$/i.test(v);
    }
    return v;
  });
  check(
    row.some((v) => v !== null),
    "Fill in at least one field.",
  );
  return row;
}
export const below = (w, m, r) =>
  m.id === w.rule?.module &&
  r.values[w.rule.index] != null &&
  r.values[w.rule.index] < w.rule.limit;
export const alerts = (w) =>
  w.modules.flatMap((m) => m.rows.filter((r) => below(w, m, r)));
function remember(w) {
  w.version++;
  w.versions.unshift({
    version: w.version,
    at: Date.now(),
    schema: w.modules.map(({ id, label, fields }) => ({
      id,
      label,
      fields: structuredClone(fields),
    })),
    rule: w.rule,
  });
  w.versions = w.versions.slice(0, 12);
}
function log(w, event, target) {
  w.events.unshift({ event, target, at: Date.now() });
  w.events = w.events.slice(0, 80);
}
function newRow(m, values) {
  return { id: uid(), values: validateRow(m, values), seen: false };
}
export function create({ name, modules, threshold }, demo = false) {
  check(
    Array.isArray(modules) && modules.length >= 1 && modules.length <= 5,
    "Use one to five tables.",
  );
  const w = {
    id: uid(),
    name: label(name),
    modules: modules.map(validateModule),
    version: 0,
    rev: 1,
    events: [],
    imports: [],
    versions: [],
    rule: null,
    demo,
  };
  unique(w.modules.map((m) => m.label));
  const inv = w.modules.find((m) =>
    m.fields.some((f) => f.type === "number" && /^quantity$/i.test(f.label)),
  );
  const limit = validRule(threshold);
  if (limit !== null) {
    check(inv, "An alert needs a Quantity field of type number.");
    w.rule = {
      module: inv.id,
      index: inv.fields.findIndex(
        (f) => /^quantity$/i.test(f.label) && f.type === "number",
      ),
      limit,
    };
  }
  remember(w);
  log(w, "Published workspace", w.id);
  return w;
}
export function example() {
  const w = create(
    {
      name: "Kaveri Works",
      modules: ["Inventory", "Orders", "Suppliers"].map(moduleOf),
      threshold: 50,
    },
    true,
  );
  const sets = [
    samples,
    [
      ["Oak & Olive", "KW-1048", 48600, "2026-12-20", "In progress"],
      ["Studio Haldi", "KW-1047", 32900, "2026-12-22", "Pending"],
      ["North House", "KW-1046", 71500, "2026-12-19", "Shipped"],
      ["Leela Home", "KW-1045", 28250, "2026-12-18", "Delivered"],
      ["Mira Studio", "KW-1044", 15690, "2026-12-17", "Delivered"],
    ],
    [
      ["Eastern Timber", "Dev", "", "dev@example.com"],
      ["Valley Ply", "Riya", "", "riya@example.com"],
      ["Sona Woods", "Aman", "", "aman@example.com"],
    ],
  ];
  w.modules.forEach((m, i) => (m.rows = sets[i].map((v) => newRow(m, v))));
  log(w, "Loaded sample records", w.id);
  return w;
}
export function apply(w, p) {
  check(w.rev === p.rev, "This workspace has changed. Refresh before saving.");
  const m = w.modules.find((x) => x.id === p.module);
  if (p.op !== "module") check(m, "Table not found.");
  const r = m?.rows.find((v) => v.id === p.row);
  let event,
    target = m?.id;
  switch (p.op) {
    case "add":
      m.rows.unshift(newRow(m, p.values));
      event = "Added record";
      target = m.rows[0].id;
      break;
    case "edit": {
      check(r, "Record not found.");
      const was = below(w, m, r);
      r.values = validateRow(m, p.values);
      if (!was || !below(w, m, r)) r.seen = false;
      target = r.id;
      event = "Updated record";
      break;
    }
    case "delete":
      check(r, "Record not found.");
      m.rows = m.rows.filter((x) => x.id !== r.id);
      target = r.id;
      event = "Deleted record";
      break;
    case "ack":
      check(r && below(w, m, r), "Alert is no longer active.");
      r.seen = true;
      target = r.id;
      event = "Read alert";
      break;
    case "import": {
      check(
        typeof p.key === "string" &&
          /^[a-f0-9-]{36}$/.test(p.key) &&
          !w.imports.includes(p.key),
        "Batch already processed or invalid.",
      );
      check(
        Array.isArray(p.rows) && p.rows.length > 0 && p.rows.length <= 500,
        "Import 1–500 rows.",
      );
      const batch = p.rows.map((v) => newRow(m, v));
      m.rows.unshift(...batch);
      w.imports.unshift(p.key);
      w.imports = w.imports.slice(0, 100);
      event = "Imported " + batch.length + " records";
      break;
    }
    case "field": {
      check(m.fields.length < 12, "Maximum of twelve fields.");
      const f = validateField(p.field);
      f.required = false;
      unique([...m.fields.map((x) => x.label), f.label]);
      m.fields.push(f);
      remember(w);
      event = "Added " + f.label;
      break;
    }
    case "module": {
      check(w.modules.length < 5, "Maximum of five tables.");
      const mod = validateModule(p.schema);
      unique([...w.modules.map((x) => x.label), mod.label]);
      w.modules.push(mod);
      target = mod.id;
      remember(w);
      event = "Created table";
      break;
    }
    case "rule": {
      const limit = validRule(p.limit);
      check(
        Number.isInteger(p.index) && m.fields[p.index]?.type === "number",
        "Choose a numeric field.",
      );
      const previous = alerts(w);
      w.rule = limit === null ? null : { module: m.id, index: p.index, limit };
      for (const t of w.modules)
        for (const x of t.rows)
          if (!below(w, t, x) || !previous.includes(x)) x.seen = false;
      remember(w);
      event = "Updated alert rule";
      break;
    }
    default:
      throw Error("Unsupported operation.");
  }
  check(
    w.modules.reduce((a, t) => a + t.rows.length, 0) <= 1000,
    "The workspace limit is 1,000 records.",
  );
  log(w, event + (m ? " · " + m.label : ""), target);
  w.rev++;
  return w;
}

// Older rows can be shorter than the active field list after an additive change.
export function exportMatrix(module) {
  return [
    module.fields.map((f) => f.label),
    ...module.rows.map((r) => module.fields.map((_, i) => r.values[i] ?? "")),
  ];
}
