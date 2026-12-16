import React, { useCallback, useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Brand, money } from "./components.jsx";

const TOKEN = "admin_token";
async function api(path, { method = "GET", body, form } = {}) {
  const headers = { Authorization: `Bearer ${localStorage.getItem(TOKEN)}` };
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(`/api/admin${path}`, { method, headers, body: form || (body && JSON.stringify(body)) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") { localStorage.removeItem(TOKEN); window.location.href = "/admin"; }
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
const input = "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand";
const btn = "rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50";
const Field = ({ label, children }) => <label className="block text-xs font-medium text-gray-600">{label}<div className="mt-1">{children}</div></label>;

function Login() {
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault(); setErr("");
    try { const { token } = await api("/login", { method: "POST", body: f }); localStorage.setItem(TOKEN, token); nav("/admin/products"); }
    catch (x) { setErr(x.message); }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-peach px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
        <div className="text-center"><Brand /><p className="mt-2 text-sm text-gray-500">Admin sign in</p></div>
        {err && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        <Field label="Email"><input type="email" required autoFocus className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password"><input type="password" required className={input} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <button className={`${btn} w-full py-3`}>Sign in</button>
      </form>
    </div>
  );
}

function ImageField({ value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function pick(e) {
    const file = e.target.files[0]; if (!file) return;
    setBusy(true); setErr("");
    try { const form = new FormData(); form.append("image", file); onChange((await api("/upload", { method: "POST", form })).url); }
    catch (x) { setErr(x.message); } finally { setBusy(false); e.target.value = ""; }
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded border bg-cream text-2xl">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : "🖼"}
        </div>
        <div className="flex-1 space-y-2">
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} className="block w-full text-xs" />
          <input className={input} placeholder="…or paste an image URL" value={value || ""} onChange={(e) => onChange(e.target.value)} />
        </div>
      </div>
      {busy && <p className="text-xs text-gray-500">Uploading…</p>}
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4" onClick={onClose}>
      <div className="my-8 w-full max-w-lg rounded-lg bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex justify-between"><h2 className="text-lg font-semibold text-brand">{title}</h2><button onClick={onClose}>✕</button></div>
        {children}
      </div>
    </div>
  );
}

/* generic hook: load list, remember errors */
function useList(url) {
  const [rows, setRows] = useState(null);
  const load = useCallback(() => fetch(url).then((r) => r.json()).then((d) => setRows(d.products || d)), [url]);
  useEffect(() => { load(); }, [load]);
  return [rows, load];
}

function ProductForm({ initial, categories, onDone, onClose }) {
  const [f, setF] = useState(initial || { name: "", category: categories[0]?.name || "", price: "", unit: "pack", description: "", image: "", bestseller: false, inStock: true });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  async function save(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await api(initial ? `/products/${initial._id}` : "/products", { method: initial ? "PUT" : "POST", body: f }); onDone(); }
    catch (x) { setErr(x.message); setBusy(false); }
  }
  return (
    <Modal title={initial ? "Edit product" : "Add product"} onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        {err && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        <Field label="Name"><input required className={input} value={f.name} onChange={set("name")} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category"><select required className={input} value={f.category} onChange={set("category")}>{categories.map((c) => <option key={c._id}>{c.name}</option>)}</select></Field>
          <Field label="Price (₹)"><input required type="number" min="0" step="0.01" className={input} value={f.price} onChange={set("price")} /></Field>
        </div>
        <Field label="Pack / unit"><input className={input} value={f.unit} onChange={set("unit")} placeholder="e.g. 250g" /></Field>
        <Field label="Description"><textarea rows="4" className={input} value={f.description} onChange={set("description")} /></Field>
        <Field label="Image"><ImageField value={f.image} onChange={(image) => setF({ ...f, image })} /></Field>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.bestseller} onChange={set("bestseller")} /> Bestseller</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.inStock} onChange={set("inStock")} /> In stock</label>
        </div>
        <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={onClose} className="text-sm">Cancel</button><button disabled={busy} className={btn}>{busy ? "Saving…" : "Save"}</button></div>
      </form>
    </Modal>
  );
}

function Products() {
  const [rows, load] = useList("/api/collections/all?sort=name");
  const [cats] = useList("/api/categories");
  const [edit, setEdit] = useState(null); // null | "new" | product
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try { await api(`/products/${p._id}`, { method: "DELETE" }); load(); } catch (x) { setErr(x.message); }
  };
  const shown = rows?.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.category.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold text-brand">Products {rows && <span className="text-sm font-normal text-gray-400">({rows.length})</span>}</h1>
      <div className="flex gap-3">
        <input className={`${input} w-56`} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={btn} disabled={!cats?.length} onClick={() => setEdit("new")}>+ Add product</button>
      </div>
    </div>
    {cats && !cats.length && <p className="mb-3 text-sm text-amber-700">Create a category first.</p>}
    {err && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
    <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-cream text-xs uppercase text-gray-500"><tr><th className="p-3">Product</th><th>Category</th><th>Price</th><th>Status</th><th /></tr></thead>
        <tbody>
          {shown?.map((p) => (
            <tr key={p._id} className="border-b last:border-0">
              <td className="flex items-center gap-3 p-3">
                <span className="h-10 w-10 shrink-0 overflow-hidden rounded bg-cream">{p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}</span>{p.name}
              </td>
              <td>{p.category}</td><td>{money(p.price)}</td>
              <td className="text-xs">{p.bestseller && <span className="mr-1 rounded bg-peach px-2 py-0.5">Bestseller</span>}{!p.inStock && <span className="rounded bg-red-100 px-2 py-0.5">Sold out</span>}</td>
              <td className="space-x-3 pr-3 text-right"><button className="text-brand underline" onClick={() => setEdit(p)}>Edit</button><button className="text-red-600 underline" onClick={() => del(p)}>Delete</button></td>
            </tr>
          ))}
          {rows && !shown.length && <tr><td colSpan="5" className="p-6 text-center text-gray-400">No products</td></tr>}
        </tbody>
      </table>
    </div>
    {edit && <ProductForm initial={edit === "new" ? null : edit} categories={cats || []} onClose={() => setEdit(null)} onDone={() => { setEdit(null); load(); }} />}
  </>);
}

function CategoryForm({ initial, onDone, onClose }) {
  const [f, setF] = useState(initial || { name: "", slug: "", image: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await api(initial ? `/categories/${initial._id}` : "/categories", { method: initial ? "PUT" : "POST", body: f }); onDone(); }
    catch (x) { setErr(x.message); setBusy(false); }
  }
  return (
    <Modal title={initial ? "Edit category" : "Add category"} onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        {err && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        <Field label="Name"><input required className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="URL slug (optional – made from the name)"><input className={input} value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} placeholder="dry-fruits" /></Field>
        <Field label="Image"><ImageField value={f.image} onChange={(image) => setF({ ...f, image })} /></Field>
        <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={onClose} className="text-sm">Cancel</button><button disabled={busy} className={btn}>{busy ? "Saving…" : "Save"}</button></div>
      </form>
    </Modal>
  );
}

function Categories() {
  const [rows, load] = useList("/api/categories");
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState("");
  const del = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { setErr(""); await api(`/categories/${c._id}`, { method: "DELETE" }); load(); } catch (x) { setErr(x.message); }
  };
  return (<>
    <div className="mb-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-brand">Categories</h1>
      <button className={btn} onClick={() => setEdit("new")}>+ Add category</button>
    </div>
    {err && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {rows?.map((c) => (
        <div key={c._id} className="rounded-lg bg-white p-3 text-center shadow-sm">
          <div className="mx-auto aspect-square w-full overflow-hidden rounded-full bg-peach">{c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}</div>
          <p className="mt-2 text-sm font-semibold text-brand">{c.name}</p><p className="text-xs text-gray-400">/{c.slug}</p>
          <div className="mt-2 space-x-3 text-xs"><button className="text-brand underline" onClick={() => setEdit(c)}>Edit</button><button className="text-red-600 underline" onClick={() => del(c)}>Delete</button></div>
        </div>
      ))}
    </div>
    {edit && <CategoryForm initial={edit === "new" ? null : edit} onClose={() => setEdit(null)} onDone={() => { setEdit(null); load(); }} />}
  </>);
}

function Shell() {
  const nav = useNavigate();
  const tab = ({ isActive }) => `rounded-full px-4 py-1.5 text-sm ${isActive ? "bg-brand text-white" : "text-brand hover:bg-white/60"}`;
  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-peach">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-6"><Brand className="scale-75 origin-left" /><nav className="flex gap-2"><NavLink to="/admin/products" className={tab}>Products</NavLink><NavLink to="/admin/categories" className={tab}>Categories</NavLink></nav></div>
          <div className="flex gap-4 text-sm text-brand"><a href="/" target="_blank" rel="noreferrer">View shop ↗</a><button onClick={() => { localStorage.removeItem(TOKEN); nav("/admin", { replace: true }); }}>Log out</button></div>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-4 py-8">
        <Routes><Route path="products" element={<Products />} /><Route path="categories" element={<Categories />} /><Route path="*" element={<Navigate to="products" replace />} /></Routes>
      </main>
    </div>
  );
}

export default function Admin() {
  // Subscribing to the location makes this component re-render on every navigation.
  // Without it, `authed` stays stale after "Log out" and the old Shell keeps rendering.
  useLocation();
  const authed = !!localStorage.getItem(TOKEN);
  return (
    <Routes>
      <Route index element={authed ? <Navigate to="products" replace /> : <Login />} />
      <Route path="*" element={authed ? <Shell /> : <Navigate to="/admin" replace />} />
    </Routes>
  );
}
