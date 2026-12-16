import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Banner, ProductCard, useCart, money } from "./components.jsx";

const HERO = "https://chhedadryfruits.com/cdn/shop/files/MAIN_BANNER.jpg?v=1718079644&width=3840";
const useFetch = (url) => {
  const [state, set] = useState({ data: null, loading: true, error: false });
  useEffect(() => {
    set({ data: null, loading: true, error: false });
    fetch(url).then((r) => (r.ok ? r.json() : Promise.reject())).then((data) => set({ data, loading: false, error: false }))
      .catch(() => set({ data: null, loading: false, error: true }));
  }, [url]);
  return state;
};
const Tile = ({ to, name, image }) => (
  <Link to={to} className="group text-center">
    <div className="flex aspect-square items-center justify-center overflow-hidden bg-white">
      {image && <img src={image} alt={name} className="h-full w-full object-contain transition group-hover:scale-105" />}
    </div>
    <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-gray-800">{name}</p>
  </Link>
);
const Wrap = ({ children }) => <main className="mx-auto max-w-[1170px] px-4 py-12">{children}</main>;
const NotFound = () => <Wrap><p>Nothing found. <Link to="/collections" className="text-brand underline">Browse collections</Link></p></Wrap>;

/* ---- Home ---- */
export function Home({ categories }) {
  const { data } = useFetch("/api/collections/bestseller");
  return (<>
    <section className="flex h-[60vh] min-h-[360px] items-end justify-center bg-gray-100 bg-cover bg-center pb-10" style={{ backgroundImage: `url(${HERO})` }}>
      <Link to="/collections" className="rounded-full bg-brand px-8 py-3 text-sm font-semibold text-white hover:opacity-90">Shop now</Link>
    </section>
    <Wrap>
      <h2 className="mb-6 text-2xl font-semibold text-brand">Shop by category</h2>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((c) => (
          <Link key={c.slug} to={`/collections/${c.slug}`} className="group text-center">
            <div className="aspect-square overflow-hidden rounded-full bg-peach"><img src={c.image} alt={c.name} className="h-full w-full object-cover transition group-hover:scale-105" /></div>
            <p className="mt-2 text-sm font-medium text-brand">{c.name}</p>
          </Link>
        ))}
      </div>
      <h2 className="mb-6 mt-14 text-2xl font-semibold text-brand">Bestsellers</h2>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">{data?.products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </Wrap>
  </>);
}

/* ---- /collections : all category tiles ---- */
export function Collections({ categories, ready }) {
  const { data } = useFetch("/api/collections/bestseller");
  const best = data?.products[0];
  const tiles = [...(best ? [{ name: "Bestseller", slug: "bestseller", image: best.image }] : []), ...categories]
    .sort((a, b) => a.name.localeCompare(b.name));
  return (<>
    <Banner trail={[["Collections"]]} />
    <Wrap>
      {ready && !tiles.length && (
        <p className="rounded bg-white p-6 text-sm text-gray-600">
          No categories yet. Make sure the API is running and the database is seeded, or add categories in <Link to="/admin" className="text-brand underline">/admin</Link>.
        </p>
      )}
      <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-4">
        {tiles.map((c) => <Tile key={c.slug} to={`/collections/${c.slug}`} name={c.name} image={c.image} />)}
      </div>
    </Wrap>
  </>);
}

/* ---- /collections/:slug : products filtered by category ---- */
export function Collection({ categories }) {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const sort = params.get("sort") || "name", q = params.get("q") || "";
  const { data, loading, error } = useFetch(`/api/collections/${slug}?sort=${sort}&q=${encodeURIComponent(q)}`);
  if (error) return <NotFound />;
  const setSort = (v) => { const n = new URLSearchParams(params); n.set("sort", v); setParams(n); };
  return (<>
    <Banner trail={[["Collections", "/collections"], [data?.name || "…"]]} />
    <Wrap>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <h3 className="mb-3 font-semibold text-brand">Categories</h3>
          <ul className="text-sm">
            {[{ name: "All products", slug: "all" }, { name: "Bestseller", slug: "bestseller" }, ...categories].map((c) => (
              <li key={c.slug} className="border-b border-dashed border-gray-300">
                <Link to={`/collections/${c.slug}`} className={`block py-2.5 hover:text-brand ${c.slug === slug ? "font-semibold text-brand" : ""}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </aside>
        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold text-brand">{data?.name}{q && <span className="text-base font-normal text-gray-500"> – results for “{q}”</span>}</h1>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded border bg-white px-3 py-2 text-sm">
              <option value="name">Name: A–Z</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
            </select>
          </div>
          {loading ? <p className="text-sm">Loading…</p> : data.products.length === 0 ? <p className="text-sm">No products in this collection.</p> : (
            <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">{data.products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
          )}
        </section>
      </div>
    </Wrap>
  </>);
}

/* ---- /products/:id ---- */
export function ProductPage({ categories }) {
  const { id } = useParams();
  const { data: p, loading, error } = useFetch(`/api/products/${id}`);
  const slug = categories.find((c) => c.name === p?.category)?.slug;
  const { data: rel } = useFetch(slug ? `/api/collections/${slug}` : "/api/collections/bestseller");
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  useEffect(() => { setQty(1); setImg(0); window.scrollTo(0, 0); }, [id]);
  if (error) return <NotFound />;
  if (loading) return <Wrap><p className="text-sm">Loading…</p></Wrap>;
  const gallery = p.images?.length ? p.images : [p.image].filter(Boolean);
  return (<>
    <Banner trail={[["Collections", "/collections"], [p.category, slug && `/collections/${slug}`], [p.name]]} />
    <Wrap>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded bg-white">
            {gallery[img] ? <img src={gallery[img]} alt={p.name} className="h-full w-full object-contain" /> : <span className="text-7xl">🥜</span>}
          </div>
          {gallery.length > 1 && <div className="mt-3 flex gap-3">{gallery.map((g, i) => (
            <button key={g} onClick={() => setImg(i)} className={`h-20 w-20 overflow-hidden rounded border-2 ${i === img ? "border-brand" : "border-transparent"}`}><img src={g} alt="" className="h-full w-full object-cover" /></button>
          ))}</div>}
        </div>
        <div>
          <Link to={slug ? `/collections/${slug}` : "/collections"} className="text-xs uppercase tracking-wide text-gray-400">{p.category}</Link>
          <h1 className="mt-1 text-3xl font-semibold text-brand">{p.name}</h1>
          <p className="mt-3 text-2xl">{money(p.price)}</p>
          <p className="mt-1 text-xs text-gray-400">Inclusive of all taxes.</p>
          <p className="mt-5 text-[15px] leading-7 text-gray-600">{p.description}</p>
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-full border bg-white">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-10 w-10 text-lg">−</button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="h-10 w-10 text-lg">+</button>
            </div>
            <button disabled={!p.inStock} onClick={() => add(p, qty)} className="rounded-full bg-brand px-8 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40">
              {p.inStock ? "Add to cart" : "Sold out"}
            </button>
          </div>
        </div>
      </div>
      {rel && (<>
        <h2 className="mb-6 mt-16 text-xl font-semibold text-brand">You may also like</h2>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">{rel.products.filter((x) => x._id !== p._id).slice(0, 4).map((x) => <ProductCard key={x._id} p={x} />)}</div>
      </>)}
    </Wrap>
  </>);
}
export { NotFound };
