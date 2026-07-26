import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronRight } from "lucide-react";
import theme from "../theme";
import { Card, Btn, Badge, StampMark } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as api from "../api/client";

export default function Accounts() {
  const { user, addAccount, receiptsByAccount } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [pinQuery, setPinQuery] = useState("");
  const [result, setResult] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newPin, setNewPin] = useState("");

  const search = async () => {
    if (!pinQuery.trim()) return toast("Enter a PIN to search");
    setBusy(true);
    const r = await api.lookupPin(pinQuery.trim().toUpperCase());
    setBusy(false);
    setResult(r || null);
  };

  const submitAdd = async () => {
    if (!newPin.trim()) return toast("Enter a PIN or National ID");
    toast("Verifying " + newPin.toUpperCase() + "…");
    const acct = await api.addAccount(newPin);
    addAccount(acct);
    setNewPin(""); setShowAdd(false);
    toast("✅ " + acct.kra_pin + " added to your accounts.");
  };

  return (
    <div>
      <Card style={{ padding: "24px 26px", marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
          <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: 0 }}>Look up a PIN</h3>
          <span style={{ fontSize: 12, color: theme.slateLight }}>see its owner &amp; every account manager</span>
        </div>
        <div className="ts-toolbar ts-stack-mobile">
          <input value={pinQuery} onChange={(e) => setPinQuery(e.target.value)} placeholder="e.g. P051876234K" style={{ flex: 1, padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4, fontSize: 14.5 }} />
          <Btn variant="primary" onClick={search} disabled={busy}><Search size={14} />Search</Btn>
        </div>
        {result !== undefined && (
          <div style={{ marginTop: 16 }}>
            {result ? (
              <Card style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontFamily: theme.mono, fontWeight: 700 }}>{pinQuery.toUpperCase()}</div>
                    <div style={{ fontSize: 12.5, color: theme.slate }}>{result.name} · {result.type}</div>
                  </div>
                  <Badge tone="owner">{result.status}</Badge>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${theme.parchment2}`, fontSize: 13 }}>
                  <span style={{ color: theme.slate }}>Owner</span><span style={{ fontWeight: 600 }}>{result.owner}</span>
                </div>
                {result.managers.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", fontSize: 13 }}>
                    <span style={{ color: theme.slate }}>Account Manager</span><span>{m}</span>
                  </div>
                ))}
              </Card>
            ) : (
              <div style={{ padding: 20, textAlign: "center", color: theme.slate, fontSize: 13.5 }}>No account found for <strong>{pinQuery}</strong>.</div>
            )}
          </div>
        )}
      </Card>

      <Card style={{ padding: "24px 26px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
          <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: 0 }}>Accounts you manage</h3>
          <Btn variant="brass" small onClick={() => setShowAdd((s) => !s)}>98 · Add Another PIN</Btn>
        </div>
        {showAdd && (
          <div style={{ marginBottom: 18, padding: 16, border: `1px dashed ${theme.line}`, borderRadius: 6 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>KRA PIN or National ID</label>
            <input value={newPin} onChange={(e) => setNewPin(e.target.value)} placeholder="Enter a PIN or National ID to verify" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4, marginBottom: 10 }} />
            <Btn variant="primary" small onClick={submitAdd}>Verify &amp; add</Btn>
          </div>
        )}
        {user.accounts.map((a) => (
          <div key={a.kra_pin} className="ts-account-card" style={{ padding: "18px 20px", marginBottom: 10, border: `1px solid ${theme.line}`, borderRadius: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <StampMark size={30} color={theme.forest}>{a.kra_pin.slice(0, 2)}</StampMark>
              <div><div style={{ fontFamily: theme.mono, fontWeight: 700, fontSize: 14 }}>{a.kra_pin}</div><div style={{ fontSize: 13, color: theme.slate, marginTop: 2 }}>{a.name}</div></div>
            </div>
            <div className="ts-account-card-right" style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Badge tone={a.role === "owner" ? "owner" : "manager"}>{a.role === "owner" ? "Owner" : "Account Manager"}</Badge>
              <span style={{ fontFamily: theme.mono, fontSize: 12, color: theme.slateLight }}>{(receiptsByAccount[a.kra_pin] || []).length} receipts</span>
              <Btn variant="ghost" small onClick={() => navigate("/app/receipts", { state: { pin: a.kra_pin } })}>View <ChevronRight size={13} /></Btn>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
