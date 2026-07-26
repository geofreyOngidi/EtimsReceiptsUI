import React, { useEffect, useState } from "react";
import theme from "../theme";
import { Card, BarChart } from "../components/ui";
import * as api from "../api/client";

export default function Admin() {
  const [stats, setStats] = useState(null);

  useEffect(() => { api.getAdminStats().then(setStats); }, []);

  if (!stats) return <div style={{ padding: 40, textAlign: "center", color: theme.slate }}>Loading platform stats…</div>;

  return (
    <div>
      <div className="ts-stat-grid" style={{ marginBottom: 26 }}>
        {[
          ["PINs registered", stats.pinsRegistered, `+${stats.pinsRegisteredDelta} in the last 30 days`, theme.brass],
          ["Active owners", stats.activeOwners, "Hold at least one PIN", theme.forest],
          ["Account managers", stats.accountManagers, "Delegated across all accounts", theme.brass],
          ["Receipts, platform-wide", stats.receiptsPlatformWide.toLocaleString(), "All-time, all accounts", theme.stamp],
        ].map(([label, val, sub, color], i) => (
          <Card key={i} style={{ padding: "20px 20px 18px", borderTop: `3px solid ${color}` }}>
            <div style={{ fontSize: 11.5, color: theme.slate, textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 10, fontFamily: theme.mono }}>{label}</div>
            <div style={{ fontFamily: theme.serif, fontSize: 28, fontWeight: 700 }}>{val}</div>
            <div style={{ fontSize: 12, color: theme.slateLight, marginTop: 6 }}>{sub}</div>
          </Card>
        ))}
      </div>
      <div className="ts-admin-grid">
        <Card style={{ padding: "24px 26px" }}>
          <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>Recently registered PINs</h3>
          <div className="ts-table-scroll">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                {["KRA PIN", "Type", "Owner phone", "Registered"].map((h) => (
                  <th key={h} style={{ textAlign: "left", fontFamily: theme.mono, fontSize: 10.5, textTransform: "uppercase", color: theme.slate, padding: "0 10px 10px", borderBottom: `1px solid ${theme.charcoal}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentPins.map((r) => (
                <tr key={r[0]}>
                  {r.map((c, i) => (
                    <td key={i} style={{ padding: "12px 10px", borderBottom: `1px solid ${theme.parchment2}`, fontFamily: i === 0 ? theme.mono : "inherit", fontSize: i === 2 ? 12 : 13 }}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Card>
        <Card style={{ padding: "24px 26px" }}>
          <h3 style={{ fontFamily: theme.serif, fontSize: 17, margin: "0 0 18px" }}>Registrations — last 6 months</h3>
          <BarChart counts={stats.monthlyRegistrations.counts} labels={stats.monthlyRegistrations.labels} />
        </Card>
      </div>
    </div>
  );
}
