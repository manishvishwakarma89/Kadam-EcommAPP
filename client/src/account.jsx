import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Banner, money } from "./components.jsx";
import { call, useAuth } from "./auth.jsx";

const input = "w-full rounded border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";
const btn = "w-full rounded-full bg-brand py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50";
const Field = ({ label, children }) => <label className="block text-xs font-medium text-gray-600">{label}<div className="mt-1">{children}</div></label>;
const Err = ({ msg }) => msg ? <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{msg}</p> : null;
const Card = ({ title, children }) => (
  <main className="mx-auto max-w-md px-4 py-12">
    <div className="space-y-4 rounded-lg bg-white p-8 shadow-sm"><h1 className="text-xl font-semibold text-brand">{title}</h1>{children}</div>
  </main>
);

export function Register() {
  const { user, ready, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (ready && user) return <Navigate to="/account" replace />;
  async function submit(e) {
    e.preventDefault(); setErr("");
    if (f.password.length < 8) return setErr("Password must be at least 8 characters");
    if (f.password !== f.confirm) return setErr("Passwords do not match");
    setBusy(true);
    try { await register({ name: f.name, email: f.email, phone: f.phone, password: f.password }); nav("/account"); }
    catch (x) { setErr(x.message); setBusy(false); }
  }
  return (<>
    <Banner trail={[["Register"]]} />
    <Card title="Create your account">
      <form onSubmit={submit} className="space-y-3">
        <Err msg={err} />
        <Field label="Full name"><input required autoComplete="name" className={input} value={f.name} onChange={set("name")} /></Field>
        <Field label="Email"><input required type="email" autoComplete="email" className={input} value={f.email} onChange={set("email")} /></Field>
        <Field label="Phone (optional)"><input type="tel" autoComplete="tel" className={input} value={f.phone} onChange={set("phone")} /></Field>
        <Field label="Password (min. 8 characters)"><input required type="password" autoComplete="new-password" minLength={8} className={input} value={f.password} onChange={set("password")} /></Field>
        <Field label="Confirm password"><input required type="password" autoComplete="new-password" className={input} value={f.confirm} onChange={set("confirm")} /></Field>
        <button disabled={busy} className={btn}>{busy ? "Creating account…" : "Register"}</button>
      </form>
      <p className="text-center text-sm">Already have an account? <Link to="/account/login" className="text-brand underline">Log in</Link></p>
    </Card>
  </>);
}

export function Login() {
  const { user, ready, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (ready && user) return <Navigate to="/account" replace />;
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await login(f); nav("/account"); } catch (x) { setErr(x.message); setBusy(false); }
  }
  return (<>
    <Banner trail={[["Login"]]} />
    <Card title="Log in">
      <form onSubmit={submit} className="space-y-3">
        <Err msg={err} />
        <Field label="Email"><input required type="email" autoComplete="email" className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password"><input required type="password" autoComplete="current-password" className={input} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <button disabled={busy} className={btn}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <p className="text-center text-sm">New here? <Link to="/account/register" className="text-brand underline">Create an account</Link></p>
    </Card>
  </>);
}

export function Account() {
  const { user, ready, setUser, logout } = useAuth();
  const [f, setF] = useState(null);
  const [orders, setOrders] = useState(null);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => { if (user) { setF({ name: user.name, phone: user.phone, address: user.address }); call("/orders").then(setOrders).catch(() => setOrders([])); } }, [user]);
  if (!ready) return <p className="p-12 text-center text-sm">Loading…</p>;
  if (!user) return <Navigate to="/account/login" replace />;
  async function save(e) {
    e.preventDefault(); setMsg(""); setErr("");
    try { setUser(await call("/me", { method: "PUT", body: f })); setMsg("Saved."); } catch (x) { setErr(x.message); }
  }
  return (<>
    <Banner trail={[["My account"]]} />
    <main className="mx-auto grid max-w-[1000px] gap-8 px-4 py-12 md:grid-cols-[320px_1fr]">
      <form onSubmit={save} className="h-fit space-y-3 rounded-lg bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-brand">Your details</h2>
        <Err msg={err} />{msg && <p className="rounded bg-green-50 p-2 text-sm text-green-700">{msg}</p>}
        <Field label="Email"><input disabled className={`${input} bg-gray-100`} value={user.email} /></Field>
        <Field label="Full name"><input required className={input} value={f?.name || ""} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Phone"><input type="tel" className={input} value={f?.phone || ""} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Delivery address"><textarea rows="3" className={input} value={f?.address || ""} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
        <button className={btn}>Save changes</button>
        <button type="button" onClick={logout} className="w-full text-center text-sm text-gray-500 underline">Log out</button>
      </form>
      <section>
        <h2 className="mb-4 font-semibold text-brand">Your orders</h2>
        {orders === null ? <p className="text-sm">Loading…</p> : orders.length === 0 ? (
          <p className="rounded bg-white p-6 text-sm text-gray-600">No orders yet. <Link to="/collections" className="text-brand underline">Start shopping</Link></p>
        ) : orders.map((o) => (
          <div key={o._id} className="mb-4 rounded-lg bg-white p-5 shadow-sm">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-gray-500">{new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              <span className="rounded-full bg-peach px-3 py-0.5 text-xs capitalize text-brand">{o.status}</span>
            </div>
            <ul className="mt-3 text-sm">{o.items.map((i, k) => <li key={k} className="flex justify-between border-b border-dashed py-1.5"><span>{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
            <p className="mt-3 text-right font-semibold">Total: {money(o.total)}</p>
          </div>
        ))}
      </section>
    </main>
  </>);
}
