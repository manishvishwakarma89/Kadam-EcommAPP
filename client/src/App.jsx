import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Footer from "./Footer.jsx";
import Admin from "./admin.jsx";
import { AuthProvider } from "./auth.jsx";
import { Account, Login, Register } from "./account.jsx";
import { CartDrawer, CartProvider, Header } from "./components.jsx";
import { Collection, Collections, Home, NotFound, ProductPage } from "./pages.jsx";

function Shop() {
  const [categories, setCategories] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fetch("/api/categories").then((r) => (r.ok ? r.json() : [])).then(setCategories).catch(() => {}).finally(() => setReady(true));
  }, []);
  return (
    <AuthProvider>
    <CartProvider>
      <Header categories={categories} />
      <Routes>
        <Route path="/" element={<Home categories={categories} />} />
        <Route path="/collections" element={<Collections categories={categories} ready={ready} />} />
        <Route path="/collections/:slug" element={<Collection categories={categories} />} />
        <Route path="/products/:id" element={<ProductPage categories={categories} />} />
        <Route path="/account" element={<Account />} />
        <Route path="/account/login" element={<Login />} />
        <Route path="/account/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <CartDrawer />
    </CartProvider>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<Shop />} />
    </Routes>
  );
}
