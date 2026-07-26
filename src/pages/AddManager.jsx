import React, { useState } from "react";
import { MessageCircle } from "lucide-react";
import theme from "../theme";
import { Card, Btn } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as api from "../api/client";

export default function AddManager() {
  const { user } = useAuth();
  const toast = useToast();
  const owned = user.accounts.filter((a) => a.role === "owner");

  const [phone, setPhone] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState([]);
  const [invites, setInvites] = useState([]);

  const toggle = (pin) => setChecked((c) => (c.includes(pin) ? c.filter((x) => x !== pin) : [...c, pin]));

  const submit = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9) return toast("Enter a valid WhatsApp number");
    if (!first.trim()) return toast("Enter the colleague's first name");
    if (!checked.length) return toast("Choose at least one account to delegate");
    await api.sendInvite({ phone: "254" + digits, firstName: first, lastName: last, email, accountIds: checked });
    setInvites((inv) => [{ name: first + " " + last, phone: "254" + digits, accounts: checked }, ...inv]);
    setPhone(""); setFirst(""); setLast(""); setEmail(""); setChecked([]);
    toast("✅ Invite sent to " + first + " via WhatsApp");
  };

  return (
    <div className="ts-two-col">
      <Card style={{ padding: "24px 26px" }}>
        <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>Invite an Account Manager</h3>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>Colleague's WhatsApp number</label>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <span style={{ fontFamily: theme.mono, fontSize: 14, color: theme.slate, background: theme.parchment2, border: `1px solid ${theme.line}`, borderRadius: 4, padding: "0 12px", display: "flex", alignItems: "center" }}>+254</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={9} placeholder="7XX XXX XXX" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4 }} />
        </div>
        <div className="ts-form-grid-2" style={{ marginBottom: 16 }}>
          <div><label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>First name</label><input value={first} onChange={(e) => setFirst(e.target.value)} placeholder="Brian" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4 }} /></div>
          <div><label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>Last name</label><input value={last} onChange={(e) => setLast(e.target.value)} placeholder="Otieno" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4 }} /></div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>Email (optional)</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="brian@example.com" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4 }} />
        </div>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>Which accounts should they manage?</label>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          {owned.length ? owned.map((a) => (
            <label key={a.kra_pin} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: `1px solid ${theme.line}`, borderRadius: 4, fontSize: 13 }}>
              <input type="checkbox" checked={checked.includes(a.kra_pin)} onChange={() => toggle(a.kra_pin)} />
              <span><strong style={{ fontFamily: theme.mono }}>{a.kra_pin}</strong> — {a.name}</span>
            </label>
          )) : (
            <div style={{ padding: 18, textAlign: "center", color: theme.slate, fontSize: 13 }}>You don't own any accounts yet — add a PIN first under My Accounts.</div>
          )}
        </div>
        <Btn variant="primary" full onClick={submit}>Send invite</Btn>
        <p style={{ fontSize: 11.5, color: theme.slateLight, marginTop: 12, lineHeight: 1.5 }}>
          <MessageCircle size={12} style={{ display: "inline", marginRight: 4, verticalAlign: -2 }} />
          Your colleague gets a WhatsApp message immediately — no registration needed on their end.
        </p>
      </Card>
      <Card style={{ padding: "24px 26px" }}>
        <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>Recently invited</h3>
        {invites.length ? invites.map((inv, i) => (
          <div key={i} style={{ padding: "12px 0", borderBottom: i < invites.length - 1 ? `1px solid ${theme.parchment2}` : "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <strong>{inv.name}</strong>
              <span style={{ fontFamily: theme.mono, fontSize: 11.5, color: theme.slateLight }}>+{inv.phone}</span>
            </div>
            <div style={{ fontSize: 12, color: theme.slate, marginTop: 4 }}>Manages: {inv.accounts.join(", ")}</div>
          </div>
        )) : (
          <p style={{ fontSize: 13, color: theme.slate, textAlign: "center", padding: "24px 10px" }}>Invitations you send will appear here.</p>
        )}
      </Card>
    </div>
  );
}
