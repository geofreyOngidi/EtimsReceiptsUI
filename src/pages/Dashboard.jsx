import React, { useEffect, useMemo, useState } from "react";
import theme from "../theme";
import { Card, Badge, BarChart, money, fmtDate } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/client";

export default function Dashboard() {
  const { user, receiptsByAccount, setReceiptsByAccount } = useAuth();
  const [loading, setLoading] = useState(true);

  // Pull receipts for every account this user manages so the dashboard has
  // real totals. In a live backend this could instead be a single
  // GET /api/dashboard/summary call — swap this effect for that once it exists.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const entries = await Promise.all(
        user.accounts.map(async (a) => [a.kra_pin, receiptsByAccount[a.kra_pin] || (await api.getReceipts(a.kra_pin, "all"))])
      );
      if (!cancelled) {
        setReceiptsByAccount((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const all = useMemo(
    () => user.accounts.flatMap((a) => (receiptsByAccount[a.kra_pin] || []).map((r) => ({ ...r, account: a }))),
    [user, receiptsByAccount]
  );
  const totalAmount = all.reduce((s, r) => s + r.invoice_amount, 0);
  const totalTax = all.reduce((s, r) => s + r.tax_amount, 0);

  const base = new Date("2026-07-26");
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(base); d.setMonth(d.getMonth() - (5 - i)); return d; });
  const counts = months.map((m) => all.filter((r) => { const rd = new Date(r.invoice_date); return rd.getFullYear() === m.getFullYear() && rd.getMonth() === m.getMonth(); }).length);
  const labels = months.map((m) => m.toLocaleDateString("en-GB", { month: "short" }));
  const recent = [...all].sort((a, b) => a.days_ago - b.days_ago).slice(0, 6);

  if (loading) return <div style={{ padding: 40, textAlign: "center", color: theme.slate }}>Loading your dashboard…</div>;

  return (
    <div>
      <div className="ts-stat-grid" style={{ marginBottom: 26 }}>
        {[
          ["Total receipts", all.length, "Across all accounts you manage", theme.brass],
          ["Total invoice value", money(totalAmount), "All-time, this login", theme.forest],
          ["Total tax captured", money(totalTax), "Sum of tax_amount on saved receipts", theme.brass],
          ["Accounts managed", user.accounts.length, user.accounts.filter((a) => a.role === "owner").length + " owned · " + user.accounts.filter((a) => a.role !== "owner").length + " delegated", theme.stamp],
        ].map(([label, val, sub, color], i) => (
          <Card key={i} style={{ padding: "20px 20px 18px", borderTop: `3px solid ${color}` }}>
            <div style={{ fontSize: 11.5, color: theme.slate, textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 10, fontFamily: theme.mono }}>{label}</div>
            <div style={{ fontFamily: theme.serif, fontSize: 28, fontWeight: 700 }}>{val}</div>
            <div style={{ fontSize: 12, color: theme.slateLight, marginTop: 6 }}>{sub}</div>
          </Card>
        ))}
      </div>

      <div className="ts-two-col" style={{ marginBottom: 22 }}>
        <Card style={{ padding: "24px 26px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 8 }}>
            <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: 0 }}>Receipts filed — last 6 months</h3>
            <span style={{ fontSize: 12, color: theme.slateLight }}>across every account</span>
          </div>
          <BarChart counts={counts} labels={labels} />
        </Card>
        <Card style={{ padding: "24px 26px" }}>
          <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>eTIMS compliance</h3>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${theme.parchment2}` }}>
            <Badge tone="pending">Pending Verification</Badge>
            <span style={{ fontFamily: theme.mono, fontWeight: 700 }}>{all.length}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0" }}>
            <Badge tone="owner">Verified</Badge>
            <span style={{ fontFamily: theme.mono, fontWeight: 700, color: theme.slateLight }}>0</span>
          </div>
          <p style={{ fontSize: 11.5, color: theme.slateLight, marginTop: 6, lineHeight: 1.5 }}>eTIMS integration is not yet live — every record is queued for verification.</p>
        </Card>
      </div>

      <Card style={{ padding: "24px 26px" }}>
        <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>Recent activity</h3>
        <div className="ts-table-scroll">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr>
              {["Date", "Supplier", "Account (PIN)", "Amount", "Source", "eTIMS"].map((h) => (
                <th key={h} style={{ textAlign: h === "Amount" ? "right" : "left", fontFamily: theme.mono, fontSize: 10.5, textTransform: "uppercase", color: theme.slate, padding: "0 10px 10px", borderBottom: `1px solid ${theme.charcoal}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recent.length ? recent.map((r) => (
              <tr key={r.id}>
                <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}>{fmtDate(r.invoice_date)}</td>
                <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}>{r.supplier_name}</td>
                <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, fontFamily: theme.mono, fontSize: 12 }}>{r.account.kra_pin}</td>
                <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, textAlign: "right", fontFamily: theme.mono }}>{money(r.invoice_amount)}</td>
                <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}><Badge tone={r.extraction_method === "ai_vision" ? "ai" : "manual"}>{r.extraction_method === "ai_vision" ? "AI Scanned" : "Manual"}</Badge></td>
                <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}><Badge tone="pending">Pending</Badge></td>
              </tr>
            )) : (
              <tr><td colSpan={6} style={{ padding: 24, textAlign: "center", color: theme.slate }}>No receipts yet.</td></tr>
            )}
          </tbody>
        </table>
        </div>
      </Card>
    </div>
  );
}
