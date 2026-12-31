// ============================================================
// Wainganga Grains — backend (server)
// ------------------------------------------------------------
// What this file does:
//   1. Serves the website (index.html, css, js, images).
//   2. Receives orders from the checkout and saves them
//      permanently in a file called orders.json (same folder).
//   3. Lets ONLY you (with the admin password) see all orders
//      and update them — open http://localhost:3000/admin.html
//
// How to run:
//   npm install
//   npm start
//   Then open http://localhost:3000 in your browser.
//
// Admin password:
//   Default password is "wainganga123" — PLEASE CHANGE IT.
//   To change it, start the server like this:
//     ADMIN_PASSWORD=myownpassword npm start
//   (On Windows PowerShell:  $env:ADMIN_PASSWORD="myownpassword"; npm start)
// ============================================================

const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "wainganga123";
const ORDERS_FILE = path.join(__dirname, "orders.json");

app.use(express.json({ limit: "1mb" }));

// ---------- orders.json helpers ----------
function readOrders() {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const raw = fs.readFileSync(ORDERS_FILE, "utf8").trim();
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Could not read orders.json:", e.message);
    return [];
  }
}

function saveOrders(orders) {
  const tmp = ORDERS_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2));
  fs.renameSync(tmp, ORDERS_FILE);
}

if (!fs.existsSync(ORDERS_FILE)) saveOrders([]);

// ---------- admin password check ----------
function requireAdmin(req, res, next) {
  const given = req.headers["x-admin-password"] || req.query.password || "";
  if (given !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: "Wrong admin password" });
  }
  next();
}

// ---------- API ----------
app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "Wainganga Grains backend" });
});

app.post("/api/orders", (req, res) => {
  const body = req.body || {};
  if (!body.code || !Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ ok: false, error: "Order is missing code or items" });
  }
  const orders = readOrders();
  const order = {
    code: String(body.code),
    name: body.name || "",
    phone: body.phone || "",
    address: body.address || "",
    city: body.city || "",
    pin: body.pin || "",
    items: body.items,
    totals: body.totals || {},
    coupon: body.coupon || "",
    payment: body.payment || "cod",
    paymentStatus:
      body.paymentStatus ||
      (body.payment === "upi" ? "pending_verification" : "cod"),
    status: body.status || "new",
    placedAt: body.placedAt || new Date().toISOString(),
    receivedAt: new Date().toISOString(),
  };
  orders.push(order);
  saveOrders(orders);
  console.log(
    "New order:", order.code,
    "| total Rs." + (order.totals.total ?? "?"),
    "|", order.payment, "|", order.name, order.phone
  );
  res.json({ ok: true, code: order.code });
});

app.get("/api/orders", requireAdmin, (req, res) => {
  res.json(readOrders());
});

app.patch("/api/orders/:code", requireAdmin, (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.code === req.params.code);
  if (!order) return res.status(404).json({ ok: false, error: "Order not found" });
  const allowed = ["paymentStatus", "status"];
  for (const key of allowed) {
    if (req.body && typeof req.body[key] === "string") order[key] = req.body[key];
  }
  order.updatedAt = new Date().toISOString();
  saveOrders(orders);
  res.json({ ok: true, order });
});

// ---------- serve the website ----------
// Never serve orders.json to the public — it has customer details.
app.use((req, res, next) => {
  if (req.path === "/orders.json" || req.path === "/orders.json.tmp") {
    return res.status(404).send("Not found");
  }
  next();
});
app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log("Wainganga Grains website running:");
  console.log("  Website : http://localhost:" + PORT);
  console.log("  Admin   : http://localhost:" + PORT + "/admin.html");
  console.log("  Orders are saved in orders.json (same folder)");
  if (ADMIN_PASSWORD === "wainganga123") {
    console.log("  WARNING: admin password is still the default. Please change it (see README).");
  }
});
