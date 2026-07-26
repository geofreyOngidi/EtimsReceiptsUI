import React, { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import theme from "../theme";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";

const TAB_TITLES = {
  "/app/dashboard": ["Dashboard", "Overview"],
  "/app/accounts": ["Accounts", "My Accounts"],
  "/app/receipts": ["Receipts", "Receipts"],
  "/app/add-manager": ["Delegate access", "Add Account Manager"],
  "/app/admin": ["Platform", "Admin"],
};

export default function AppLayout() {
  const { user, receiptsByAccount } = useAuth();
  const location = useLocation();
  const [crumb, title] = TAB_TITLES[location.pathname] || ["", ""];
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the mobile drawer automatically whenever the route changes
  // (i.e. after tapping a nav link) so it doesn't stay open over the page.
  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  const counts = useMemo(() => {
    const receipts = user.accounts.reduce((s, a) => s + (receiptsByAccount[a.kra_pin]?.length || 0), 0);
    return { accounts: user.accounts.length, receipts, admin: 184 };
  }, [user, receiptsByAccount]);

  return (
    <div className="ts-app-shell" style={{ background: theme.parchment, fontFamily: theme.sans, color: theme.charcoal }}>
      <div className={`ts-sidebar-overlay${drawerOpen ? " open" : ""}`} onClick={() => setDrawerOpen(false)} />
      <Sidebar counts={counts} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <main className="ts-app-main">
        <div className="ts-topbar-inner" style={{ background: theme.white, borderBottom: `1px solid ${theme.line}`, position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
            <button
              className="ts-hamburger-btn"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              style={{ background: "transparent", border: `1px solid ${theme.line}`, borderRadius: 5, width: 36, height: 36, alignItems: "center", justifyContent: "center", flexShrink: 0 }}
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: theme.mono, fontSize: 11, color: theme.slateLight, textTransform: "uppercase", letterSpacing: ".08em" }}>{crumb}</div>
              <h1 style={{ fontFamily: theme.serif, fontSize: 21, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</h1>
            </div>
          </div>
        </div>
        <div className="ts-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
