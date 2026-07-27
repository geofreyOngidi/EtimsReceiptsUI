import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import theme from "../theme";
import { Btn, StampMark } from "../components/ui";

function ScanCard() {
  const fields = [
    ["Supplier PIN", "P051876234K"], ["Invoice #", "INV-88213"],
    ["Amount excl. tax", "KES 4,310.00"], ["Tax (16%)", "KES 689.60"], ["Date", "24 Jul 2026"],
  ];
  return (
    <div className="ts-scan-card-wrap" style={{ position: "relative" }}>
      <div style={{ background: theme.white, border: `1px solid ${theme.line}`, borderRadius: 2, boxShadow: "0 24px 60px rgba(16,31,26,0.14), 0 4px 14px rgba(16,31,26,0.08)", padding: "26px 26px 22px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 64, background: "linear-gradient(180deg, rgba(180,136,74,0) 0%, rgba(180,136,74,0.14) 45%, rgba(180,136,74,0.28) 50%, rgba(180,136,74,0.14) 55%, rgba(180,136,74,0) 100%)", animation: "scanMove 3.2s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: theme.mono, fontSize: 11, color: theme.slateLight }}>REF #R48213</div>
            <div style={{ fontFamily: theme.serif, fontWeight: 700, fontSize: 15, marginTop: 2 }}>Naivas Supermarket Ltd</div>
          </div>
          <span style={{ fontFamily: theme.mono, fontSize: 10, letterSpacing: ".08em", color: theme.forest, background: "rgba(31,75,63,0.08)", padding: "4px 8px", borderRadius: 3, height: "fit-content" }}>AI VISION</span>
        </div>
        {fields.map(([k, v], i) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "9px 0", borderBottom: `1px dashed ${theme.line}`, opacity: 0, animation: "fieldIn .5s ease forwards", animationDelay: `${0.1 + i * 0.25}s` }}>
            <span style={{ fontSize: 11.5, color: theme.slate, textTransform: "uppercase", letterSpacing: ".05em", fontFamily: theme.mono }}>{k}</span>
            <span style={{ fontFamily: theme.mono, fontSize: 13.5, fontWeight: 600 }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: `2px solid ${theme.charcoal}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: ".05em", color: theme.slate, fontFamily: theme.mono }}>Total</span>
          <span style={{ fontFamily: theme.serif, fontSize: 24, fontWeight: 700 }}>KES 4,999.60</span>
        </div>
      </div>
      <div style={{ textAlign: "center", marginTop: 10, fontFamily: theme.mono, fontSize: 11, color: theme.slate }}>read, confirmed, and saved — no typing required</div>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const goLogin = () => navigate("/login");
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const features = [
    { t: "WhatsApp capture", d: "Send a photo/PDF of any receipt to the number you already message. It's logged the instant it arrives." },
    { t: "AI vision extraction", d: "Supplier, PIN, amount, tax and date are read automatically — you always confirm before it saves." },
    { t: "Multi-PIN accounts", d: "Hold a company PIN and a personal PIN side by side, and switch without switching logins." },
    { t: "Delegated access", d: "Invite a colleague as an Account Manager on exactly the PINs you own — never all of them." },
    { t: "CSV & PDF exports", d: "Download a single receipt, or every receipt in a date range, as a ledger CSV or PDF report." },
    { t: "eTIMS-ready", d: "Every record is structured to slot into KRA's eTIMS the moment that integration goes live." },
  ];
  const audience = [
    { n: "Owner", t: "Business & individual taxpayers", d: "Hold every KRA PIN you run in one place, and see your position at a glance.", items: ["Register a PIN straight from WhatsApp", "Hold multiple PINs under one login", "Delegate filing without handing over the PIN"] },
    { n: "Account Manager", t: "Accountants & bookkeepers", d: "Get delegated access to exactly the PINs you manage, and export a clean ledger.", items: ["Work across every client PIN you're delegated to", "No registration step — start the moment invited", "Export to CSV or PDF, filtered by date"] },
    { n: "Finance Team", t: "Companies with more than one PIN", d: "Owners hold the PIN, managers do the filing, and the record shows who did what.", items: ["Invite colleagues onto specific accounts only", "Full audit trail — AI-scanned vs manual", "One dashboard across every PIN the business runs"] },
  ];
  const steps = [
        [
      "01",
      'Say "Hi" on WhatsApp',
      <>
        Message{" "}
        <a
          href="https://wa.me/14155238886?text=Hi"
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-600 underline"
        >
          +1 (415) 523-8886
        </a>{" "}
        to register. Enter your KRA PIN or National ID as an individual—verified automatically in under a minute.
      </>
    ],
    ["02", "Send a photo of the receipt", "Choose the account it belongs to, then attach the photo like any other chat."],
    ["03", "Confirm what was read", "Supplier, PIN, amount, tax and date come back for review. Nothing saves without your say-so."],
    ["04", "Find it later on the web", "Search by PIN, filter by date, export the whole ledger, or hand it to your accountant."],
  ];

  return (
    <div style={{ background: theme.parchment, color: theme.charcoal, fontFamily: theme.sans }}>
      <header style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(246,242,231,0.92)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${theme.line}` }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "16px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <StampMark size={38} />
            <div>
              <div style={{ fontFamily: theme.serif, fontWeight: 700, fontSize: 19 }}>TaxScanner</div>
              <div style={{ fontFamily: theme.mono, fontSize: 9.5, letterSpacing: ".12em", color: theme.slate, textTransform: "uppercase", marginTop: -2 }}>KRA-ready records</div>
            </div>
          </div>
          <nav className="ts-nav-links">
            <a href="#features" style={{ color: theme.charcoal, textDecoration: "none", opacity: 0.8 }}>Features</a>
            <a href="#audience" style={{ color: theme.charcoal, textDecoration: "none", opacity: 0.8 }}>Who it's for</a>
            <a href="#how" style={{ color: theme.charcoal, textDecoration: "none", opacity: 0.8 }}>How it works</a>
          </nav>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              className="ts-nav-hamburger"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((o) => !o)}
              style={{ background: "transparent", border: `1px solid ${theme.line}`, borderRadius: 5, width: 36, height: 36, alignItems: "center", justifyContent: "center" }}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="ts-nav-cta" style={{ gap: 10 }}>
              <Btn variant="ghost" small onClick={goLogin}>Log in</Btn>
              <a
              
              href="https://wa.me/+14155238886?text=Hi"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Btn variant="brass" small>
                Get started
              </Btn>
            </a>
            </div>
          </div>
        </div>
        <div className={`ts-mobile-nav${menuOpen ? " open" : ""}`}>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#audience" onClick={closeMenu}>Who it's for</a>
          <a href="#how" onClick={closeMenu}>How it works</a>
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <Btn variant="ghost" small full onClick={() => { closeMenu(); goLogin(); }}>Log in</Btn>
            <Btn variant="brass" small full onClick={() => { closeMenu(); goLogin(); }}>Get started</Btn>
          </div>
        </div>
      </header>

      <section className="ts-hero" style={{ maxWidth: 1180, margin: "0 auto", padding: "76px 28px 40px" }}>
        <div>
          <span style={{ fontFamily: theme.mono, fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: theme.brass, fontWeight: 600 }}>WhatsApp receipt capture for Kenyan taxpayers</span>
          <h1 style={{ fontFamily: theme.serif, fontWeight: 700, fontSize: "clamp(34px,4.6vw,54px)", lineHeight: 1.06, letterSpacing: "-0.5px", margin: "16px 0 20px" }}>
            Every receipt, <em style={{ color: theme.forest, fontStyle: "italic" }}>ledgered</em> the moment you send it.
          </h1>
          <p style={{ fontSize: 16.5, lineHeight: 1.65, color: theme.slate, maxWidth: 480, margin: "0 0 30px" }}>
            Photograph a receipt on WhatsApp and TaxScanner reads the supplier, PIN, amount and tax in seconds — you confirm it, and it's filed against the right account.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Btn variant="primary" onClick={goLogin}>Log in to your account</Btn>
            <Btn variant="ghost" onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>See how scanning works</Btn>
          </div>
          <div style={{ marginTop: 22, fontSize: 12.5, color: theme.slateLight, fontFamily: theme.mono }}>NO CARD REQUIRED · MULTI-PIN SUPPORT · CSV &amp; PDF EXPORTS</div>
        </div>
        <ScanCard />
      </section>

      <section id="audience" style={{ maxWidth: 1180, margin: "0 auto", padding: "88px 28px" }}>
        <div style={{ maxWidth: 620, marginBottom: 44 }}>
          <span style={{ fontFamily: theme.mono, fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: theme.brass, fontWeight: 600 }}>Who it's for</span>
          <h2 style={{ fontFamily: theme.serif, fontSize: "clamp(26px,3vw,36px)", margin: "12px 0" }}>Built for how Kenyan accounts actually get managed.</h2>
          <p style={{ color: theme.slate, fontSize: 15, lineHeight: 1.6 }}>A KRA PIN is rarely handled by one person alone. TaxScanner mirrors that.</p>
        </div>
        <div className="ts-grid-3" style={{ gap: 1, background: theme.line, border: `1px solid ${theme.line}`, borderRadius: 8, overflow: "hidden" }}>
          {audience.map((a, i) => (
            <div key={i} style={{ background: theme.white, padding: "34px 30px" }}>
              <span style={{ fontFamily: theme.mono, fontSize: 11, color: theme.brass, letterSpacing: ".1em", display: "block", marginBottom: 16 }}>{a.n}</span>
              <h3 style={{ fontFamily: theme.serif, fontSize: 20, margin: "0 0 12px" }}>{a.t}</h3>
              <p style={{ color: theme.slate, fontSize: 14, lineHeight: 1.6, margin: "0 0 16px" }}>{a.d}</p>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {a.items.map((it, j) => (
                  <li key={j} style={{ fontSize: 13, padding: "6px 0", borderTop: j ? `1px solid ${theme.parchment2}` : "none", display: "flex", gap: 8 }}>
                    <span style={{ color: theme.brass }}>—</span>{it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="features" style={{ background: theme.ink, color: theme.parchment, padding: "88px 28px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ maxWidth: 620, marginBottom: 44 }}>
            <span style={{ fontFamily: theme.mono, fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: theme.brassLight, fontWeight: 600 }}>Features</span>
            <h2 style={{ fontFamily: theme.serif, fontSize: "clamp(26px,3vw,36px)", margin: "12px 0" }}>Everything a receipt needs on its way into your records.</h2>
          </div>
          <div className="ts-feature-grid">
            {features.map((f, i) => (
              <div key={i} style={{ borderTop: `1px solid ${theme.inkLine}`, paddingTop: 20 }}>
                <h4 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 8px" }}>{f.t}</h4>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "rgba(246,242,231,0.6)", margin: 0 }}>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" style={{ maxWidth: 1180, margin: "0 auto", padding: "88px 28px" }}>
        <div style={{ maxWidth: 620, marginBottom: 44 }}>
          <span style={{ fontFamily: theme.mono, fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: theme.brass, fontWeight: 600 }}>How it works</span>
          <h2 style={{ fontFamily: theme.serif, fontSize: "clamp(26px,3vw,36px)", margin: "12px 0" }}>Four steps, entirely inside your WhatsApp thread.</h2>
        </div>
        {steps.map(([idx, t, d], i) => (
          <div key={idx} style={{ display: "grid", gridTemplateColumns: "70px 1fr", gap: 26, padding: "26px 0", borderTop: `1px solid ${theme.line}`, borderBottom: i === steps.length - 1 ? `1px solid ${theme.line}` : "none" }}>
            <div style={{ fontFamily: theme.mono, fontSize: 13, color: theme.brass, fontWeight: 700 }}>{idx}</div>
            <div><h4 style={{ fontFamily: theme.serif, fontSize: 18, margin: "0 0 6px" }}>{t}</h4><p style={{ margin: 0, color: theme.slate, fontSize: 14, lineHeight: 1.6, maxWidth: 560 }}>{d}</p></div>
          </div>
        ))}
      </section>

      <section style={{ maxWidth: 1180, margin: "0 auto", padding: "0 28px 88px" }}>
        <div className="ts-cta-band" style={{ background: theme.forest, color: theme.parchment, borderRadius: 10, padding: "56px 50px" }}>
          <div>
            <h3 style={{ fontFamily: theme.serif, fontSize: 28, margin: "0 0 6px", maxWidth: 420 }}>Your receipts are already piling up.</h3>
            <p style={{ margin: 0, color: "rgba(246,242,231,0.7)", fontSize: 14 }}>Start ledgering them properly — registration takes under a minute, on WhatsApp.</p>
          </div>
          <Btn variant="brass" onClick={goLogin}>Log in to your account</Btn>
        </div>
      </section>

      <footer style={{ borderTop: `1px solid ${theme.line}`, padding: "40px 28px 32px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
          <p style={{ fontSize: 12, color: theme.slateLight, maxWidth: 520, lineHeight: 1.6 }}>

              Developed by <strong>Technova Solutions </strong>. For support,{" "}
              <a
                href="https://wa.me/254748974489?text=Hi"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: theme.gold, textDecoration: "none" }}
              >
                chat with us on WhatsApp: +254 748 974 489
              </a>.
            </p>
          <div style={{ display: "flex", gap: 20, fontSize: 13 }}>
            <a href="#features" style={{ color: theme.slate, textDecoration: "none" }}>Features</a>
            <a href="#audience" style={{ color: theme.slate, textDecoration: "none" }}>Who it's for</a>
            <a onClick={goLogin} style={{ color: theme.slate, textDecoration: "none", cursor: "pointer" }}>Log in</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
