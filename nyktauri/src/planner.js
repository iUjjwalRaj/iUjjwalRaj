// Labeled phrases, written for this planner. Multiple intents can occur in one brief.
const corpus = {
  Inventory: [
    "monitor raw materials available in our warehouse and replenish them",
    "stock inventory quantity items stockroom products units reorder low supplies",
    "we store timber plywood wood boards planks hardware furniture parts",
    "ingredients coffee bakery flour sugar beans batches fabrics garments textiles",
    "keep count of tools components spare parts warehouse materials",
    "alert if supplies run low below minimum stock threshold",
    "catalog products with quantity and unit price in the shop",
    "how many boxes do we have on hand in our store",
  ],
  Orders: [
    "sales orders sales fulfillment dispatch delivery deadline",
    "buy products sales purchases deliver dates shipping",
    "sale order payment amount price shipments package ordered orders",
    "ship tables to recipients and track delivery status",
    "booking reservations due dates invoices bills revenue",
  ],
  Suppliers: [
    "supplier contacts vendors contact number phone directory email",
    "purchase from wholesalers sourcing procurement supplier directory",
    "keep track of suppliers and vendors we get supplies from",
    "manufacturer contact details raw material vendor list",
  ],
  Jobs: [
    "workshop jobs production tasks fabrication job cards",
    "assign team tasks projects deadlines project management",
    "repair electronics service tickets technicians production schedule jobs",
    "work orders maintenance owner priority team repairs",
  ],
  Customers: [
    "customer directory clients contacts email phone number address",
    "customer profiles leads CRM prospects pipeline contacts people",
    "clients contact details mailing list relationships accounts",
  ],
  Expenses: [
    "record expenses business spending bills payments overhead",
    "monthly rent travel costs expenses money spent",
    "outgoing payments budget and expenditure categories",
  ],
};
function words(t) {
  return (t.toLowerCase().match(/[a-z0-9]+/g) || [])
    .map((w) => (w.length > 4 ? w.replace(/s$/, "") : w))
    .filter(
      (w) =>
        !" a an we our i track use the and date status for in each with more this by to all of business on is my if from as an have amount list ".includes(
          " " + w + " ",
        ),
    );
}
function train(samples) {
  const docs = Object.entries(samples).flatMap(([label, phrases]) =>
    phrases.map((t) => ({ label, tokens: words(t) })),
  );
  const df = new Map();
  for (const d of docs)
    for (const w of new Set(d.tokens)) df.set(w, (df.get(w) || 0) + 1);
  function encode(tokens) {
    const vector = new Map();
    for (const w of tokens)
      if (df.has(w))
        vector.set(
          w,
          (vector.get(w) || 0) +
            Math.log((docs.length + 1) / (1 + df.get(w))) +
            1,
        );
    const norm = Math.hypot(...vector.values()) || 1;
    for (const [w, x] of vector) vector.set(w, x / norm);
    return vector;
  }
  const model = docs.map(({ label, tokens }) => ({ label, x: encode(tokens) }));
  return (text) => {
    const v = encode(words(text));
    const neighbors = model
      .map(({ label, x }) => {
        let score = 0;
        for (const [w, a] of x) score += a * (v.get(w) || 0);
        return { label, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    const votes = new Map();
    for (const { label, score } of neighbors)
      votes.set(label, (votes.get(label) || 0) + score * score);
    return [...votes].sort((a, b) => b[1] - a[1]);
  };
}
const rank = train(corpus);
const fieldRank = train({
  date: [
    "delivery date received on expires expiry day deadline birthday",
    "start finish due renewal appointment date shipped received",
    "date",
    "delivery date",
    "due date",
  ],
  number: [
    "weight unit price cost rate stock count quantity amount balance discount tax gst total hours units money",
    "size volume width capacity distance length mass height days price",
  ],
  boolean: [
    "paid verified approved yes no boolean",
    "completed enabled active confirmed shipped true false",
  ],
  text: [
    "name field tag code notes material address supplier reference",
    "warehouse location batch number serial number rack bin colour color phone email city sku description",
  ],
});
export const types = ["text", "number", "date", "select", "boolean"];
export function field(label, type = "text", required = false, options = []) {
  return { label, type, required, options };
}
const sel = (label, ...opts) => field(label, "select", true, opts);
export function moduleOf(label) {
  const name = (t) => field(t, "text", true),
    num = (t) => field(t, "number", true),
    date = (t) => field(t, "date");
  const catalog = {
    Inventory: [
      name("Material"),
      field("Category"),
      num("Quantity"),
      field("Unit price", "number"),
      field("Supplier"),
    ],
    Orders: [
      name("Customer"),
      field("Order ID"),
      num("Amount"),
      date("Due date"),
      sel("Status", "Pending", "In progress", "Shipped", "Delivered"),
    ],
    Suppliers: [
      name("Supplier"),
      field("Contact"),
      field("Phone"),
      field("Email"),
    ],
    Jobs: [
      name("Task"),
      field("Owner"),
      date("Due date"),
      sel("Status", "Pending", "In progress", "Done"),
    ],
    Customers: [
      name("Customer"),
      field("Phone"),
      field("Email"),
      field("City"),
    ],
    Expenses: [name("Expense"), num("Amount"), field("Category"), date("Date")],
  };
  return {
    label,
    fields: Object.hasOwn(catalog, label) ? catalog[label] : [name("Name")],
  };
}
export function plan(text) {
  const names = new Set();
  for (const part of text
    .toLowerCase()
    .split(/[,.;&\n]|\b(?:and|plus|also|with)\b/)) {
    const [[label, score], second] = rank(part);
    if (score < 0.012) continue;
    names.add(label);
    if (second && second[1] > score * 0.5 && second[1] > 0.025)
      names.add(second[0]);
  }
  if (!names.size)
    throw Error(
      "I could not match this request. Try materials, deliveries, suppliers, customers, expenses or jobs. You can also build a table manually.",
    );
  const modules = Object.keys(corpus)
    .filter((k) => names.has(k))
    .slice(0, 5)
    .map(moduleOf);
  const threshold = text.match(
    /(?:below|under|less than|<|minimum(?: of)?|fewer than)\s*(\d+(?:\.\d+)?)/i,
  )?.[1];
  const warnings = [];
  if (names.size > 5) warnings.push("Only the first five tables are included.");
  if (
    /\b(?:send|emails?|whatsapp|sms|payroll|integrate|accounting|sync|invoice|invoices|automatic purchases)\b/i.test(
      text,
    )
  )
    warnings.push(
      "Only in-app alerts and record keeping are supported. Messaging, invoicing and integrations are excluded.",
    );
  if (!names.has("Inventory") && threshold)
    warnings.push("Add an inventory table to use the quantity alert.");
  return {
    modules,
    threshold: names.has("Inventory") ? Number(threshold ?? 20) : null,
    warnings,
  };
}
export function proposeField(text) {
  const clean = text
    .replace(/[.?!]+$/, "")
    .replace(
      /^(?:please )?(?:add|track|include|create|record|store)\s+(?:(?:an?|the|optional|new|a new|another)\s+)*/i,
      "",
    )
    .replace(/\s+(?:to|in|for|on|as)\s+.+$/i, "")
    .replace(
      /\b(?:optional|numeric|boolean|text|number type|field|column|called)\b/gi,
      " ",
    )
    .replace(/["“”]/g, "")
    .trim()
    .replace(/\s+/g, " ");
  if (
    !clean ||
    clean.length > 40 ||
    /^(remove|delete|change|drop|rename)\b/i.test(clean)
  )
    throw Error(
      "Try “Add a delivery date field”. Existing fields cannot be removed.",
    );
  const [[best, score]] = fieldRank(clean);
  const type = /\b(?:numeric|as a number)\b/i.test(text)
    ? "number"
    : /\bboolean\b/i.test(text)
      ? "boolean"
      : score > 0
        ? best
        : "text";
  return field(clean[0].toUpperCase() + clean.slice(1), type);
}
