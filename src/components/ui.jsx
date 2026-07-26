import React from "react";
import theme from "../theme";

export function Btn({ children, variant = "ghost", onClick, style, disabled, full, small, type = "button" }) {
  const base = { display: "inline-flex", alignItems: "center", gap: 8, padding: small ? "8px 14px" : "12px 22px", borderRadius: 3, fontSize: small ? 12.5 : 14, fontWeight: 600, border: "1px solid transparent", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, width: full ? "100%" : "auto", justifyContent: full ? "center" : "flex-start", fontFamily: "inherit" };
  const variants = {
    primary: { background: theme.forest, color: theme.parchment, borderColor: theme.forest },
    brass: { background: theme.brass, color: theme.ink, borderColor: theme.brass },
    ghost: { background: "transparent", color: theme.charcoal, borderColor: theme.line },
    ghostDark: { background: "transparent", color: theme.parchment, borderColor: "rgba(246,242,231,0.35)" },
  };
  return (
    <button type={type} onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

export function Card({ children, style }) {
  return <div style={{ background: theme.white, border: `1px solid ${theme.line}`, borderRadius: 6, ...style }}>{children}</div>;
}

export function Badge({ children, tone = "pending" }) {
  const tones = {
    owner: { background: "rgba(31,75,63,0.1)", color: theme.forest },
    manager: { background: "rgba(180,136,74,0.16)", color: "#8a6428" },
    pending: { background: "rgba(107,99,87,0.12)", color: theme.slate },
    ai: { background: "rgba(31,75,63,0.08)", color: theme.forest, fontFamily: theme.mono },
    manual: { background: "rgba(107,99,87,0.1)", color: theme.slate, fontFamily: theme.mono },
  };
  return <span style={{ fontFamily: theme.mono, fontSize: 11, padding: "3px 8px", borderRadius: 20, fontWeight: 600, display: "inline-block", ...tones[tone] }}>{children}</span>;
}

export function StampMark({ size = 38, color = theme.forest, children = "TS" }) {
  return (
    <div style={{ width: size, height: size, border: `1.5px solid ${color}`, color, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.serif, fontWeight: 700, fontSize: size * 0.4, flexShrink: 0 }}>
      {children}
    </div>
  );
}

export function BarChart({ counts, labels }) {
  const max = Math.max(1, ...counts);
  return (
    <div className="ts-bar-chart" style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 150, padding: "0 6px" }}>
      {counts.map((c, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%", justifyContent: "flex-end" }}>
          <div style={{ width: "100%", maxWidth: 34, height: Math.max(6, Math.round((c / max) * 118)), background: `linear-gradient(180deg,${theme.brassLight},${theme.brass})`, borderRadius: "3px 3px 0 0", transition: "height .6s" }} />
          <div style={{ fontFamily: theme.mono, fontSize: 10.5, color: theme.slate }}>{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}

export const money = (n) => "KES " + Number(n).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
