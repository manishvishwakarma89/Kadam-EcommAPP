import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Product, Order, Category } from "./models.js";
import adminRouter from "./admin.js";
import accountRouter, { optionalUser } from "./account.js";

const app = express();
app.use(cors(), express.json());
app.use("/uploads", express.static("uploads", { maxAge: "7d" }));

app.get("/api/products", async (req, res) => {
  const { category, q } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (q) filter.name = new RegExp(q, "i");
  res.json(await Product.find(filter).sort("name"));
});
app.get("/api/categories", async (_, res) => res.json(await Category.find().sort("order")));
// Collection = one category, "bestseller", or "all". Supports ?q= and ?sort=price-asc|price-desc|name
app.get("/api/collections/:slug", async (req, res) => {
  const { slug } = req.params, { q, sort = "name" } = req.query;
  const filter = {};
  let name = "All products";
  if (slug === "bestseller") { filter.bestseller = true; name = "Bestseller"; }
  else if (slug !== "all") {
    const c = await Category.findOne({ slug });
    if (!c) return res.status(404).json({ error: "Collection not found" });
    filter.category = c.name; name = c.name;
  }
  if (q) filter.name = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const order = { "price-asc": "price", "price-desc": "-price", name: "name" }[sort] || "name";
  res.json({ name, slug, products: await Product.find(filter).sort(order) });
});
app.get("/api/products/:id", async (req, res) => {
  const p = await Product.findById(req.params.id).catch(() => null);
  p ? res.json(p) : res.status(404).json({ error: "Not found" });
});
// Price is recalculated on the server – never trust client totals
app.post("/api/orders", optionalUser, async (req, res) => {
  const { customer, items } = req.body;
  if (!customer?.name || !customer?.phone || !items?.length) return res.status(400).json({ error: "Missing fields" });
  const docs = await Product.find({ _id: { $in: items.map((i) => i.id) } });
  const lines = items.map((i) => {
    const p = docs.find((d) => d.id === i.id);
    return p && { product: p._id, name: p.name, price: p.price, qty: Math.max(1, +i.qty || 1) };
  }).filter(Boolean);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  res.status(201).json(await Order.create({ user: req.userId, customer, items: lines, total }));
});

app.use("/api/admin", adminRouter);
app.use("/api/account", accountRouter);
app.use((err, _req, res, _next) => {
  console.error(err);
  const bad = ["ValidationError", "CastError", "MulterError"].includes(err.name);
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : "Server error" });
});

mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .then(() => app.listen(process.env.PORT || 5000, () => console.log("API running, db:", mongoose.connection.name)))
  .catch((e) => { console.error("MongoDB connection failed:", e.message); process.exit(1); });
