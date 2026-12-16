import express from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User, Order } from "./models.js";

const { JWT_SECRET } = process.env;
const router = express.Router();
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ---- password hashing: scrypt with a per-user random salt (built into Node, no native deps) ---- */
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => (e ? no(e) : ok(k))));
async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt)).toString("hex")}`;
}
async function checkPassword(pw, stored) {
  const [s, k] = stored.split(":");
  const key = Buffer.from(k, "hex"), got = await scrypt(pw, Buffer.from(s, "hex"));
  return key.length === got.length && crypto.timingSafeEqual(key, got);
}
const DUMMY = await hashPassword("not-a-real-password"); // keeps login timing the same for unknown emails

/* ---- tokens ---- */
const sign = (u) => jwt.sign({ role: "customer", sub: u.id }, JWT_SECRET, { expiresIn: "7d" });
function readToken(req) {
  try {
    const p = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), JWT_SECRET);
    return p.role === "customer" ? p.sub : null;
  } catch { return null; }
}
export function optionalUser(req, _res, next) { req.userId = readToken(req) || undefined; next(); }
function requireUser(req, res, next) {
  req.userId = readToken(req);
  req.userId ? next() : res.status(401).json({ error: "Please log in" });
}

/* ---- tiny per-IP rate limit for register/login ---- */
const hits = new Map();
function limit(req, res, next) {
  const r = hits.get(req.ip) || { n: 0, t: Date.now() };
  if (Date.now() - r.t > 15 * 60e3) { r.n = 0; r.t = Date.now(); }
  if (++r.n > 20) return res.status(429).json({ error: "Too many attempts. Please try again in a few minutes." });
  hits.set(req.ip, r); next();
}

const pub = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, address: u.address });
const bad = (res, msg) => res.status(400).json({ error: msg });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, PHONE = /^[0-9+\-\s()]{7,20}$/;

router.post("/register", limit, h(async (req, res) => {
  const { name = "", email = "", phone = "", password = "" } = req.body || {};
  if (!name.trim() || name.length > 80) return bad(res, "Please enter your name");
  if (!EMAIL.test(email) || email.length > 120) return bad(res, "Please enter a valid email address");
  if (phone && !PHONE.test(phone)) return bad(res, "Please enter a valid phone number");
  if (typeof password !== "string" || password.length < 8) return bad(res, "Password must be at least 8 characters");
  if (password.length > 128) return bad(res, "Password is too long");
  try {
    const u = await User.create({ name: name.trim(), email, phone: phone.trim(), passwordHash: await hashPassword(password) });
    res.status(201).json({ token: sign(u), user: pub(u) });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: "An account with this email already exists. Try logging in." });
    throw e;
  }
}));

router.post("/login", limit, h(async (req, res) => {
  const { email = "", password = "" } = req.body || {};
  const u = typeof email === "string" ? await User.findOne({ email: email.toLowerCase().trim() }) : null;
  const ok = await checkPassword(String(password), u ? u.passwordHash : DUMMY);
  if (!u || !ok) return res.status(401).json({ error: "Invalid email or password" });
  res.json({ token: sign(u), user: pub(u) });
}));

router.get("/me", requireUser, h(async (req, res) => {
  const u = await User.findById(req.userId);
  u ? res.json(pub(u)) : res.status(401).json({ error: "Please log in" });
}));

router.put("/me", requireUser, h(async (req, res) => {
  const { name, phone = "", address = "" } = req.body || {};
  if (!name?.trim()) return bad(res, "Please enter your name");
  if (phone && !PHONE.test(phone)) return bad(res, "Please enter a valid phone number");
  const u = await User.findByIdAndUpdate(req.userId, { name: name.trim(), phone: phone.trim(), address: String(address).slice(0, 300) }, { new: true });
  res.json(pub(u));
}));

router.get("/orders", requireUser, h(async (req, res) => res.json(await Order.find({ user: req.userId }).sort("-createdAt"))));

export default router;
