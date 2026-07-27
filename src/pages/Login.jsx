import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import theme from "../theme";
import { Btn, StampMark } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as api from "../api/client";
import { DEMO_USERS } from "../mock/mockData";

export default function Login() {
  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const afterLogin = (user) => {
    login(user);
    navigate("/app/dashboard");
    toast("Welcome back, " + user.name.split(" ")[0] + ".");
  };

  const send = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9) return toast("Enter a valid 9-digit number after +254");
    setLoading(true);
    await api.sendOtp("254" + digits);
    setLoading(false);
    setStep("otp");
    toast("Code sent via WhatsApp");
  };

  const confirm = async () => {
    if (code.trim().length !== 6) return toast("Enter the 6-digit code");
    setLoading(true);
    const user = await api.verifyOtp("254" + phone.replace(/\D/g, ""), code);
    setLoading(false);
    afterLogin(user);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: `radial-gradient(ellipse at 20% -10%, rgba(180,136,74,0.10), transparent 55%), ${theme.ink}`, padding: 16, fontFamily: theme.sans }}>
      <div className="ts-login-card" style={{ background: theme.parchment, borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,0.4)" }}>
        <div style={{ margin: "0 auto 18px" }}><StampMark /></div>
        <h2 style={{ fontFamily: theme.serif, textAlign: "center", fontSize: 22, margin: "0 0 6px" }}>Log in to TaxScanner</h2>
        <p style={{ textAlign: "center", color: theme.slate, fontSize: 13, margin: "0 0 28px" }}>Use the WhatsApp number your account is registered with.</p>

        {step === "phone" ? (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>WhatsApp number</label>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ fontFamily: theme.mono, fontSize: 14, color: theme.slate, background: theme.parchment2, border: `1px solid ${theme.line}`, borderRadius: 4, padding: "0 12px", display: "flex", alignItems: "center" }}>+254</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={9} placeholder="7XX XXX XXX" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4, fontSize: 14.5 }} />
              </div>
            </div>
            <Btn variant="primary" full onClick={send} disabled={loading}>{loading ? "Sending…" : "Send code"}</Btn>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13, color: theme.slate, marginTop: -16, marginBottom: 16 }}>
              Enter the code sent to <span style={{ fontFamily: theme.mono, color: theme.charcoal, fontWeight: 600 }}>+254{phone.replace(/\D/g, "")}</span>
            </p>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: theme.slate, marginBottom: 6 }}>Verification code</label>
              <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} placeholder="••••••" style={{ width: "100%", padding: "11px 13px", border: `1px solid ${theme.line}`, borderRadius: 4, fontSize: 18, letterSpacing: 4, textAlign: "center", fontFamily: theme.mono }} />
            </div>
            <Btn variant="primary" full onClick={confirm} disabled={loading}>{loading ? "Verifying…" : "Continue"}</Btn>
            <div style={{ height: 8 }} />
            <Btn variant="ghost" full onClick={() => setStep("phone")}>Use a different number</Btn>
          </>
        )}

        {/* <div style={{ marginTop: 24, padding: 16, border: `1px dashed ${theme.line}`, borderRadius: 6, background: "rgba(180,136,74,0.05)" }}>
          <p style={{ margin: "0 0 10px", fontSize: 11.5, color: theme.slate, textTransform: "uppercase", letterSpacing: ".06em", fontFamily: theme.mono }}>Try the demo</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[["owner", "Owner", "Alena Kimutai", "254712●●●341"], ["manager", "Account Manager", "Brian Otieno", "254733●●●902"], ["admin", "Admin", "Platform Ops", "254700●●●001"]].map(([key, role, name, num]) => (
              <button key={key} onClick={() => afterLogin(DEMO_USERS[key])} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: theme.white, border: `1px solid ${theme.line}`, borderRadius: 4, fontSize: 12.5, textAlign: "left", cursor: "pointer", flexWrap: "wrap", gap: 4 }}>
                <span><span style={{ fontWeight: 700, color: theme.forest }}>{role}</span> · {name}</span>
                <span style={{ fontFamily: theme.mono, color: theme.slateLight }}>{num}</span>
              </button>
            ))}
          </div>
        </div> */}

        <a onClick={() => navigate("/")} style={{ display: "block", textAlign: "center", marginTop: 20, fontSize: 12.5, color: theme.slate, textDecoration: "none", cursor: "pointer" }}>
          <ArrowLeft size={12} style={{ display: "inline", marginRight: 4, verticalAlign: -2 }} />Back to site
        </a>
      </div>
    </div>
  );
}
