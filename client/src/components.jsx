import React, { createContext, useContext, useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { authHeader, useAuth } from "./auth.jsx";

export const Brand = ({ className = "" }) => (
  <span className={`inline-block leading-none text-brand ${className}`}>
    <span className="block text-[40px] font-bold tracking-wide">KADAM</span>
    <span className="block text-right text-[15px] font-medium tracking-[0.45em]">STORE</span>
  </span>
);
export const money = (n) => `₹${n.toLocaleString("en-IN")}`;

/* ---------- cart ---------- */
const CartCtx = createContext();
export const useCart = () => useContext(CartCtx);
export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("cart") || "[]"));
  const [open, setOpen] = useState(false);
  useEffect(() => localStorage.setItem("cart", JSON.stringify(cart)), [cart]);
  const add = (p, qty = 1) => {
    setCart((c) => c.find((i) => i._id === p._id) ? c.map((i) => (i._id === p._id ? { ...i, qty: i.qty + qty } : i)) : [...c, { ...p, qty }]);
    setOpen(true);
  };
  const change = (id, d) => setCart((c) => c.map((i) => (i._id === id ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0));
  const count = cart.reduce((s, i) => s + i.qty, 0);
  return <CartCtx.Provider value={{ cart, setCart, add, change, count, open, setOpen }}>{children}</CartCtx.Provider>;
}

export function CartDrawer() {
  const { cart, setCart, change, open, setOpen } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (user) setForm((f) => ({ name: f.name || user.name, phone: f.phone || user.phone, email: f.email || user.email, address: f.address || user.address }));
  }, [user]);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  async function checkout(e) {
    e.preventDefault();
    const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify({ customer: form, items: cart.map((i) => ({ id: i._id, qty: i.qty })) }) });
    if (res.ok) { setCart([]); setMsg("Order placed! We will contact you shortly."); } else setMsg("Something went wrong.");
  }
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setOpen(false)}>
      <aside className="h-full w-full max-w-md overflow-y-auto bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex justify-between"><h2 className="text-lg font-semibold text-brand">Your cart</h2><button onClick={() => setOpen(false)}>✕</button></div>
        {msg && <p className="mb-3 rounded bg-green-50 p-2 text-sm text-green-700">{msg}</p>}
        {!user && cart.length > 0 && <p className="mb-3 text-xs text-gray-500"><Link to="/account/login" onClick={() => setOpen(false)} className="text-brand underline">Log in</Link> or <Link to="/account/register" onClick={() => setOpen(false)} className="text-brand underline">register</Link> to save your details and track orders.</p>}
        {cart.length === 0 ? <p className="text-sm">Cart is empty.</p> : (<>
          {cart.map((i) => (
            <div key={i._id} className="flex items-center justify-between border-b border-dashed py-3 text-sm">
              <span>{i.name}<br /><span className="text-gray-400">{money(i.price)}</span></span>
              <span className="flex items-center gap-2">
                <button onClick={() => change(i._id, -1)} className="h-6 w-6 rounded-full bg-peach">−</button>{i.qty}
                <button onClick={() => change(i._id, 1)} className="h-6 w-6 rounded-full bg-peach">+</button>
              </span>
            </div>
          ))}
          <p className="mt-4 text-right font-semibold">Total: {money(total)}</p>
          <form onSubmit={checkout} className="mt-4 space-y-3">
            {["name", "phone", "email", "address"].map((f) => (
              <input key={f} required={f !== "email"} placeholder={f[0].toUpperCase() + f.slice(1)} value={form[f]}
                onChange={(e) => setForm({ ...form, [f]: e.target.value })} className="w-full rounded border px-3 py-2 text-sm" />
            ))}
            <button className="w-full rounded-full bg-brand py-3 text-sm font-semibold text-white">Place order</button>
          </form>
        </>)}
      </aside>
    </div>
  );
}

/* ---------- layout bits ---------- */
export function Header({ categories }) {
  const { count, setOpen } = useCart();
  const { user, logout } = useAuth();
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const link = ({ isActive }) => (isActive ? "opacity-70" : "");
  return (
    <header className="bg-peach">
      <div className="mx-auto max-w-[1170px] px-4">
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <Link to="/" aria-label="Kadam Store"><Brand /></Link>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/collections/all?q=${encodeURIComponent(q)}`); }}
            className="flex w-full max-w-[390px] items-center overflow-hidden rounded-full bg-white pl-4">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search our store" className="w-full py-3 text-sm outline-none" />
            <button className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">🔍</button>
          </form>
          <div className="flex items-center gap-6 text-xs font-semibold text-brand">
            <div>
              ACCOUNT
              {user ? (
                <div className="font-normal"><Link to="/account" className="font-semibold">Hi, {user.name.split(" ")[0]}</Link> | <button onClick={logout}>Logout</button></div>
              ) : (
                <div className="font-normal"><Link to="/account/register">Register</Link> | <Link to="/account/login">Login</Link></div>
              )}
            </div>
            <button onClick={() => setOpen(true)} className="relative text-2xl" aria-label="Cart">
              🛍<span className="absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] text-white">{count}</span>
            </button>
          </div>
        </div>
        <nav className="flex gap-6 border-t border-white/60 py-4 text-sm font-semibold text-brand">
          <NavLink to="/" end className={link}>Home</NavLink>
          <div className="group relative">
            <Link to="/collections">Products{categories.length > 0 && " ▾"}</Link>
            {categories.length > 0 && <ul className="absolute left-0 top-full z-20 hidden w-56 bg-white py-2 shadow group-hover:block">
              {categories.map((c) => (
                <li key={c.slug}><Link to={`/collections/${c.slug}`} className="block px-5 py-2 font-normal hover:bg-peach">{c.name}</Link></li>
              ))}
            </ul>}
          </div>
          <a href="#faq">FAQ</a>
        </nav>
      </div>
    </header>
  );
}

export const Banner = ({ trail }) => (
  <div className="bg-brand py-5 text-center text-sm font-medium text-white">
    <Link to="/">Home</Link>
    {trail.map(([label, to]) => (
      <span key={label}> &nbsp;/&nbsp; {to ? <Link to={to}>{label}</Link> : label}</span>
    ))}
  </div>
);

export function ProductCard({ p }) {
  const { add } = useCart();
  return (
    <div className="group rounded-lg bg-white p-4 shadow-sm transition hover:shadow-md">
      <Link to={`/products/${p._id}`}>
        <div className="flex h-44 items-center justify-center overflow-hidden rounded bg-cream">
          {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" /> : <span className="text-5xl">🥜</span>}
        </div>
        <p className="mt-3 text-xs text-gray-400">{p.category}</p>
        <h3 className="font-semibold text-brand">{p.name}</h3>
      </Link>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm font-medium">{money(p.price)}</span>
        <button onClick={() => add(p)} className="rounded-full bg-brand px-4 py-1.5 text-xs text-white hover:opacity-90">Add</button>
      </div>
    </div>
  );
}
