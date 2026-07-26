import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, Wallet, Receipt, UserPlus, ShieldCheck, LogOut, X } from "lucide-react";
import theme from "../theme";
import { StampMark } from "./ui";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ counts, open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: "/app/dashboard", label: "Dashboard", icon: LayoutGrid },
    { to: "/app/accounts", label: "My Accounts", icon: Wallet, count: counts.accounts },
    { to: "/app/receipts", label: "Receipts", icon: Receipt, count: counts.receipts },
    { to: "/app/add-manager", label: "Add Manager", icon: UserPlus },
  ];
  if (user.role === "admin") links.push({ to: "/app/admin", label: "Admin", icon: ShieldCheck, count: counts.admin });

  const doLogout = async () => { await logout(); navigate("/login"); };

  return (
    <aside
      className={`ts-sidebar${open ? " open" : ""}`}
      style={{ background: theme.ink, color: theme.parchment, display: "flex", flexDirection: "column", padding: "22px 16px" }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "6px 4px 22px 10px", borderBottom: `1px solid ${theme.inkLine}`, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <StampMark size={32} color={theme.brassLight} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: theme.serif, fontSize: 16, color: theme.parchment }}>TaxScanner</div>
            <div style={{ fontFamily: theme.mono, fontSize: 9.5, color: theme.slateLight, textTransform: "uppercase" }}>KRA-ready records</div>
          </div>
        </div>
        <button
          className="ts-sidebar-close"
          aria-label="Close menu"
          onClick={onClose}
          style={{ background: "transparent", border: "none", color: theme.parchment, flexShrink: 0, alignItems: "center", justifyContent: "center", width: 30, height: 30 }}
        >
          <X size={18} />
        </button>
      </div>

      {links.map((l) => {
        const Icon = l.icon;
        return (
          <NavLink
            key={l.to}
            to={l.to}
            style={({ isActive }) => ({
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
              padding: "10px 12px", borderRadius: 5, fontSize: 13.5, fontWeight: 500,
              color: isActive ? theme.brassLight : "rgba(246,242,231,0.72)",
              background: isActive ? "rgba(180,136,74,0.16)" : "transparent",
              textDecoration: "none", marginBottom: 2,
            })}
          >
            {({ isActive }) => (
              <>
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon size={16} />{l.label}</span>
                {l.count !== undefined && (
                  <span style={{ fontFamily: theme.mono, fontSize: 10.5, background: isActive ? "rgba(180,136,74,0.28)" : "rgba(246,242,231,0.1)", padding: "1px 7px", borderRadius: 20 }}>{l.count}</span>
                )}
              </>
            )}
          </NavLink>
        );
      })}

      <div style={{ marginTop: "auto", paddingTop: 16, borderTop: `1px solid ${theme.inkLine}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px" }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: theme.brass, color: theme.ink, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, fontFamily: theme.mono, flexShrink: 0 }}>
            {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: 10.5, color: theme.slateLight, textTransform: "uppercase" }}>
              {user.role === "admin" ? "Admin" : user.role === "owner" ? "Owner" : "Account Manager"}
            </div>
          </div>
        </div>
        <a onClick={doLogout} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, padding: "8px 10px", fontSize: 12, color: "rgba(246,242,231,0.5)", cursor: "pointer" }}>
          <LogOut size={12} />Log out
        </a>
      </div>
    </aside>
  );
}
