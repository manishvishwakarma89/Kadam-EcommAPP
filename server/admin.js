import express from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Product, Category } from "./models.js";

const { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !JWT_SECRET) throw new Error("Set ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET in .env");

const router = express.Router();
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const RESERVED = ["all", "bestseller"];

/* ---- login (with a simple per-IP attempt limit) ---- */
const attempts = new Map();
router.post("/login", (req, res) => {
  const rec = attempts.get(req.ip) || { n: 0, t: Date.now() };
  if (Date.now() - rec.t > 15 * 60e3) { rec.n = 0; rec.t = Date.now(); }
  if (rec.n >= 10) return res.status(429).json({ error: "Too many attempts. Try again later." });
  const { email = "", password = "" } = req.body || {};
  if (!(same(email.toLowerCase(), ADMIN_EMAIL.toLowerCase()) & same(password, ADMIN_PASSWORD))) {
    attempts.set(req.ip, { ...rec, n: rec.n + 1 });
    return res.status(401).json({ error: "Invalid email or password" });
  }
  attempts.delete(req.ip);
  res.json({ token: jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "12h" }) });
});

/* ---- everything below requires a valid token ---- */
router.use((req, res, next) => {
  try {
    const p = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), JWT_SECRET);
    if (p.role !== "admin") throw new Error("not admin");
    next();
  }
  catch { res.status(401).json({ error: "Unauthorized" }); }
});

/* ---- image upload ---- */
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
fs.mkdirSync("uploads", { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads",
    filename: (_r, f, cb) => cb(null, crypto.randomBytes(10).toString("hex") + EXT[f.mimetype]),
  }),
  fileFilter: (_r, f, cb) => cb(EXT[f.mimetype] ? null : Object.assign(new Error("Only JPG, PNG, WEBP or GIF images"), { name: "ValidationError" }), !!EXT[f.mimetype]),
  limits: { fileSize: 5 * 1024 * 1024 },
});
router.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

/* ---- products ---- */
async function productData(b) {
  const price = Number(b.price);
  if (!b.name?.trim()) throw Object.assign(new Error("Name is required"), { name: "ValidationError" });
  if (!(price >= 0)) throw Object.assign(new Error("Enter a valid price"), { name: "ValidationError" });
  if (!(await Category.exists({ name: b.category }))) throw Object.assign(new Error("Choose a valid category"), { name: "ValidationError" });
  return {
    name: b.name.trim(), category: b.category, price, unit: b.unit || "pack", description: b.description || "",
    image: b.image || "", images: b.image ? [b.image] : [], bestseller: !!b.bestseller, inStock: b.inStock !== false,
  };
}
router.post("/products", h(async (req, res) => res.status(201).json(await Product.create(await productData(req.body)))));
router.put("/products/:id", h(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, await productData(req.body), { new: true });
  p ? res.json(p) : res.status(404).json({ error: "Not found" });
}));
router.delete("/products/:id", h(async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  p ? res.json({ ok: true }) : res.status(404).json({ error: "Not found" });
}));

/* ---- categories ---- */
router.post("/categories", h(async (req, res) => {
  const name = req.body.name?.trim();
  const slug = slugify(req.body.slug || name || "");
  if (!name || !slug) return res.status(400).json({ error: "Name is required" });
  if (RESERVED.includes(slug)) return res.status(400).json({ error: `"${slug}" is reserved` });
  if (await Category.exists({ $or: [{ name }, { slug }] })) return res.status(409).json({ error: "Category already exists" });
  const last = await Category.findOne().sort("-order");
  res.status(201).json(await Category.create({ name, slug, image: req.body.image || "", order: (last?.order ?? -1) + 1 }));
}));
router.put("/categories/:id", h(async (req, res) => {
  const c = await Category.findById(req.params.id);
  if (!c) return res.status(404).json({ error: "Not found" });
  const name = req.body.name?.trim() || c.name;
  const slug = slugify(req.body.slug || c.slug);
  if (RESERVED.includes(slug)) return res.status(400).json({ error: `"${slug}" is reserved` });
  if (await Category.exists({ _id: { $ne: c._id }, $or: [{ name }, { slug }] })) return res.status(409).json({ error: "Another category uses that name or slug" });
  if (name !== c.name) await Product.updateMany({ category: c.name }, { category: name }); // keep products attached
  Object.assign(c, { name, slug, image: req.body.image ?? c.image });
  res.json(await c.save());
}));
router.delete("/categories/:id", h(async (req, res) => {
  const c = await Category.findById(req.params.id);
  if (!c) return res.status(404).json({ error: "Not found" });
  const n = await Product.countDocuments({ category: c.name });
  if (n) return res.status(409).json({ error: `Move or delete its ${n} product(s) first` });
  await c.deleteOne();
  res.json({ ok: true });
}));

export default router;
