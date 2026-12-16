import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "customer_token";
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export const authHeader = () => { const t = localStorage.getItem(KEY); return t ? { Authorization: `Bearer ${t}` } : {}; };

export async function call(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api/account${path}`, { method, headers: { "Content-Type": "application/json", ...authHeader() }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), { status: res.status });
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem(KEY)) return setReady(true);
    call("/me").then(setUser).catch((e) => { if (e.status === 401) localStorage.removeItem(KEY); }).finally(() => setReady(true));
  }, []);
  const finish = ({ token, user }) => { localStorage.setItem(KEY, token); setUser(user); return user; };
  const login = (b) => call("/login", { method: "POST", body: b }).then(finish);
  const register = (b) => call("/register", { method: "POST", body: b }).then(finish);
  const logout = () => { localStorage.removeItem(KEY); setUser(null); };
  return <Ctx.Provider value={{ user, setUser, ready, login, register, logout }}>{children}</Ctx.Provider>;
}
