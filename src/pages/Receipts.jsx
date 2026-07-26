import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Download } from "lucide-react";
import theme from "../theme";
import { Card, Btn, Badge, StampMark, money, fmtDate } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as api from "../api/client";

const FILTER_LABELS = { 7: "Last 7 Days", 30: "Last 30 Days", 60: "Last 60 Days", 90: "Last 90 Days", 365: "Last 1 Year", all: "All Time" };

export default function Receipts() {
  const { user, setReceiptsByAccount } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [selected, setSelected] = useState(location.state?.pin || "");
  const [typedPin, setTypedPin] = useState("");
  const [filter, setFilter] = useState("7");
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReceipts = useCallback(async (pinOverride, filterOverride) => {
    const pin = pinOverride || typedPin.trim().toUpperCase() || selected;
    if (!pin) return toast("Choose an account or type a KRA PIN");
    setLoading(true);
    const f = filterOverride || filter;
    const data = await api.getReceipts(pin, f);
    setReceiptsByAccount((prev) => ({ ...prev, [pin]: data }));
    setRows({ pin, data });
    setLoading(false);
    toast("Fetched receipts for " + pin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typedPin, selected, filter, toast, setReceiptsByAccount]);

  // Arriving here from "My Accounts → View" pre-selects that PIN and fetches immediately.
  useEffect(() => {
    if (location.state?.pin) fetchReceipts(location.state.pin, "7");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state?.pin]);

  const changeFilter = async (f) => { setFilter(f); if (rows) await fetchReceipts(rows.pin, f); };

  return (
    <div>
      <Card style={{ padding: "24px 26px", marginBottom: 22 }}>
        <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>Fetch receipts</h3>
        <div className="ts-toolbar ts-stack-mobile">
          <select value={selected} onChange={(e) => setSelected(e.target.value)} style={{ flex: 1, minWidth: 220, padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4 }}>
            <option value="">Select an account…</option>
            {user.accounts.map((a) => <option key={a.kra_pin} value={a.kra_pin}>{a.kra_pin} — {a.name}</option>)}
          </select>
          <input value={typedPin} onChange={(e) => setTypedPin(e.target.value)} placeholder="…or type a KRA PIN" style={{ maxWidth: 220, padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4 }} />
          <Btn variant="primary" onClick={() => fetchReceipts()} disabled={loading}>{loading ? "Fetching…" : "Fetch Receipts"}</Btn>
        </div>
      </Card>

      {rows ? (
        <Card style={{ padding: "24px 26px" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {Object.entries(FILTER_LABELS).map(([f, label]) => (
              <button key={f} onClick={() => changeFilter(f)} style={{ padding: "7px 14px", borderRadius: 20, border: `1px solid ${theme.line}`, fontSize: 12.5, background: filter === f ? theme.forest : theme.white, color: filter === f ? theme.parchment : theme.charcoal, fontWeight: filter === f ? 600 : 400, cursor: "pointer" }}>{label}</button>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
            <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: 0 }}>{rows.pin} — {FILTER_LABELS[filter]} ({rows.data.length})</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Btn variant="ghost" small onClick={() => api.exportReceiptsCsv(rows.pin, filter, rows.data).then(() => toast("CSV downloaded — " + rows.data.length + " receipts"))}><Download size={13} />Excel/CSV</Btn>
              <Btn variant="brass" small onClick={() => api.exportReceiptsPdf(rows.pin, filter, rows.data).then(() => toast("PDF downloaded — " + rows.data.length + " receipts"))}><Download size={13} />PDF</Btn>
            </div>
          </div>
          <div className="ts-table-scroll">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                {["Date", "Supplier", "PIN", "Excl. Tax", "Tax", "Amount", "Source", "eTIMS", ""].map((h) => (
                  <th key={h} style={{ textAlign: ["Excl. Tax", "Tax", "Amount"].includes(h) ? "right" : "left", fontFamily: theme.mono, fontSize: 10.5, textTransform: "uppercase", color: theme.slate, padding: "0 10px 10px", borderBottom: `1px solid ${theme.charcoal}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.data.length ? rows.data.map((r) => (
                <tr key={r.id}>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}>{fmtDate(r.invoice_date)}</td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}>{r.supplier_name}</td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, fontFamily: theme.mono, fontSize: 12 }}>{r.supplier_pin}</td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, textAlign: "right", fontFamily: theme.mono }}>{money(r.total_excl_tax)}</td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, textAlign: "right", fontFamily: theme.mono }}>{money(r.tax_amount)}</td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, textAlign: "right", fontFamily: theme.mono, fontWeight: 700 }}>{money(r.invoice_amount)}</td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}><Badge tone={r.extraction_method === "ai_vision" ? "ai" : "manual"}>{r.extraction_method === "ai_vision" ? "AI Scanned" : "Manual"}</Badge></td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}` }}><Badge tone="pending">Pending</Badge></td>
                  <td style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, textAlign: "right" }}>
                    <Btn variant="ghost" small onClick={() => api.downloadReceipt(r.id, "pdf", r).then(() => toast("Receipt R" + r.id + " downloaded"))}><Download size={12} />PDF</Btn>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={9} style={{ padding: 24, textAlign: "center", color: theme.slate }}>No receipts found for {FILTER_LABELS[filter]}.</td></tr>
              )}
            </tbody>
          </table>
          </div>
        </Card>
      ) : (
        <Card style={{ padding: "44px 20px", textAlign: "center", color: theme.slate }}>
          <div style={{ margin: "0 auto 14px" }}><StampMark color={theme.line} /></div>
          <p style={{ fontSize: 13.5, margin: 0 }}>Select an account above and fetch to see its receipts here.</p>
        </Card>
      )}
    </div>
  );
}
