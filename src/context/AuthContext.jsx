import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [receiptsByAccount, setReceiptsByAccount] = useState({});

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener("ts:unauthorized", onUnauthorized);
    return () => window.removeEventListener("ts:unauthorized", onUnauthorized);
  }, []);

  const login = useCallback((u) => { setUser(u); setReceiptsByAccount({}); }, []);
  const logout = useCallback(async () => { await api.logout(); setUser(null); }, []);
  const addAccount = useCallback((acct) => setUser((u) => ({ ...u, accounts: [...u.accounts, acct] })), []);

  return (
    <AuthContext.Provider value={{ user, login, logout, addAccount, receiptsByAccount, setReceiptsByAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
