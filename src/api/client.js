import axios from "axios";
import { jsPDF } from "jspdf";
import { genReceipts, DEMO_USERS, PIN_DIRECTORY, ADMIN_STATS, seedFromStringExport } from "../mock/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false"; // default true until you flip it
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://etims-receiptsapi.midasdigi.com/api",
  withCredentials: true, // send the session/JWT cookie set by Spring Security
});

// Attach a bearer token if you're using stateless JWT auth instead of cookies.
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("ts_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Centralised 401 handling — bounce back to login on an expired session.
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("ts_token");
      window.dispatchEvent(new CustomEvent("ts:unauthorized"));
    }
    return Promise.reject(err);
  }
);

/* ============================================================
   AUTH
   Expected Spring Boot contract:
     POST /api/auth/otp/send      { phone }              -> 204
     POST /api/auth/otp/verify    { phone, code }         -> { token?, user }
     POST /api/auth/logout                                -> 204
   ============================================================ */
export async function sendOtp(phone) {
  if (USE_MOCK) { await wait(300); return { ok: true }; }
  const { data } = await http.post("/auth/otp/send", { phone });
  return data;
}

export async function verifyOtp(phone, code) {
  if (USE_MOCK) {
    await wait(400);
    const match = Object.values(DEMO_USERS).find((u) => u.phone === phone);
    return match ? { ...match } : { ...DEMO_USERS.owner, phone };
  }
  const { data } = await http.post("/auth/otp/verify", { phone, code });
  if (data.token) localStorage.setItem("ts_token", data.token);
  return data.user;
}

export async function logout() {
  localStorage.removeItem("ts_token");
  if (!USE_MOCK) await http.post("/auth/logout").catch(() => {});
}

/* ============================================================
   ACCOUNTS
     GET  /api/accounts                     -> Account[]  (accounts the caller manages)
     GET  /api/accounts/lookup?pin=XYZ      -> { name, type, status, owner, managers[] } | 404
     POST /api/accounts                     { pinOrId }   -> Account   (verify + link as owner)
     POST /api/accounts/{id}/invites        { phone, firstName, lastName, email, accountIds[] } -> 204
   ============================================================ */
export async function getAccounts() {
  if (USE_MOCK) throw new Error("getAccounts() should be called with the logged-in user's accounts from AuthContext in mock mode");
  const { data } = await http.get("/accounts");
  return data;
}

export async function lookupPin(pin) {
  if (USE_MOCK) { await wait(400); return PIN_DIRECTORY[pin] || null; }
  try {
    const { data } = await http.get("/accounts/lookup", { params: { pin } });
    return data;
  } catch (err) {
    if (err?.response?.status === 404) return null;
    throw err;
  }
}

export async function addAccount(pinOrId) {
  if (USE_MOCK) { await wait(600); return { id: Date.now(), kra_pin: pinOrId.toUpperCase(), name: "New Verified Taxpayer", role: "owner" }; }
  const { data } = await http.post("/accounts", { pinOrId });
  return data;
}

export async function sendInvite(payload) {
  if (USE_MOCK) { await wait(500); return { ok: true }; }
  const { data } = await http.post("/accounts/invites", payload);
  return data;
}

/* ============================================================
   RECEIPTS
     GET /api/receipts?accountId=&filter=7|30|60|90|365|all -> Receipt[]
     GET /api/receipts/export/csv?accountId=&filter=        -> file (blob)
     GET /api/receipts/export/pdf?accountId=&filter=        -> file (blob)
     GET /api/receipts/{id}/download?format=image|pdf       -> file (blob)
   ============================================================ */
export async function getReceipts(pin, filter) {
  if (USE_MOCK) {
    await wait(500);
    const all = genReceipts(pin, 4 + (seedFromStringExport(pin) % 9));
    const days = { 7: 7, 30: 30, 60: 60, 90: 90, 365: 365 }[filter];
    return days ? all.filter((r) => r.days_ago <= days) : all;
  }
  const { data } = await http.get("/receipts", { params: { pin, filter } });
  return data;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

export async function exportReceiptsCsv(pin, filter, rowsForMock = []) {
  if (USE_MOCK) {
    const headers = ["Invoice Number", "Supplier PIN", "Supplier Name", "Amount Excl. Tax", "Tax on Invoice", "Invoice Amount", "Date", "eTIMS Compliance"];
    const esc = (v) => { v = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const csv = [headers.join(","), ...rowsForMock.map((r) => [r.invoice_number, r.supplier_pin, r.supplier_name, r.total_excl_tax, r.tax_amount, r.invoice_amount, r.invoice_date, "Pending Verification"].map(esc).join(","))].join("\n");
    triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `receipts_${pin}_${filter}.csv`);
    return;
  }
  const res = await http.get("/receipts/export/csv", { params: { pin, filter }, responseType: "blob" });
  triggerDownload(res.data, `receipts_${pin}_${filter}.csv`);
}

const FILTER_LABELS = { 7: "Last 7 Days", 30: "Last 30 Days", 60: "Last 60 Days", 90: "Last 90 Days", 365: "Last 1 Year", all: "All Time" };

// Builds a paginated ledger-table PDF client-side — same columns/order as
// the CSV export and as the PHP backend's _build_table_pdf. This runs in
// mock mode so the export is genuinely functional during frontend dev;
// once /api/receipts/export/pdf exists server-side, flip VITE_USE_MOCK=false
// and this whole client-side branch is bypassed in favour of the real file.
export async function exportReceiptsPdf(pin, filter, rowsForMock = []) {
  if (USE_MOCK) {
    if (!rowsForMock.length) return;
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const margin = 30;
    const headers = ["Invoice #", "Supplier PIN", "Supplier", "Excl. Tax", "Tax", "Amount", "Date", "eTIMS"];
    const widths = [70, 80, 190, 70, 60, 70, 70, 100];
    let y = margin + 10;

    const drawHeader = () => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(13);
      doc.text("TaxScanner — Receipt Ledger", margin, margin);
      doc.setFontSize(9); doc.setTextColor(110);
      doc.text(`${pin}  ·  ${FILTER_LABELS[filter] || filter}  ·  ${rowsForMock.length} receipts`, margin, margin + 14);
      doc.setTextColor(0);
      y = margin + 34;
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      let x = margin;
      headers.forEach((h, i) => { doc.text(h, x, y); x += widths[i]; });
      y += 4; doc.setLineWidth(0.6); doc.line(margin, y, margin + widths.reduce((a, b) => a + b, 0), y);
      y += 14;
      doc.setFont("helvetica", "normal");
    };

    drawHeader();
    rowsForMock.forEach((r) => {
      if (y > 560) { doc.addPage(); drawHeader(); }
      let x = margin;
      const cells = [r.invoice_number, r.supplier_pin, r.supplier_name, r.total_excl_tax.toFixed(2), r.tax_amount.toFixed(2), r.invoice_amount.toFixed(2), r.invoice_date, "Pending Verification"];
      cells.forEach((c, i) => {
        let text = String(c);
        if (text.length > 30) text = text.slice(0, 27) + "...";
        doc.text(text, x, y); x += widths[i];
      });
      y += 15;
    });
    doc.save(`receipts_${pin}_${filter}.pdf`);
    return;
  }
  const res = await http.get("/receipts/export/pdf", { params: { pin, filter }, responseType: "blob" });
  triggerDownload(res.data, `receipts_${pin}_${filter}.pdf`);
}

// Single-receipt PDF — mirrors the PHP backend's one-page receipt layout.
export async function downloadReceipt(receiptId, format = "pdf", rowForMock = null) {
  if (USE_MOCK) {
    if (format !== "pdf" || !rowForMock) { await wait(250); return; }
    const r = rowForMock;
    const doc = new jsPDF({ unit: "pt", format: [320, 480] });
    let y = 40;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text("TaxScanner", 24, y);
    doc.setFontSize(8); doc.setTextColor(120); doc.text(`Ref #R${r.id}`, 24, y + 13); doc.setTextColor(0);
    y += 34; doc.setDrawColor(210); doc.line(24, y, 296, y); y += 22;
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text(r.supplier_name, 24, y); y += 22;
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
    const rows = [
      ["Supplier PIN", r.supplier_pin], ["Invoice #", r.invoice_number],
      ["Amount excl. tax", "KES " + r.total_excl_tax.toFixed(2)], ["Tax", "KES " + r.tax_amount.toFixed(2)],
      ["Date", r.invoice_date], ["Source", r.extraction_method === "ai_vision" ? "AI Vision" : "Manual Entry"],
      ["eTIMS Compliance", "Pending Verification"],
    ];
    rows.forEach(([k, v]) => { doc.setTextColor(120); doc.text(k, 24, y); doc.setTextColor(0); doc.text(String(v), 150, y); y += 20; });
    y += 6; doc.setLineWidth(1); doc.setDrawColor(20); doc.line(24, y, 296, y); y += 22;
    doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.text("Total", 24, y); doc.text("KES " + r.invoice_amount.toFixed(2), 150, y);
    doc.save(`receipt_R${r.id}.pdf`);
    return;
  }
  const res = await http.get(`/receipts/${receiptId}/download`, { params: { format }, responseType: "blob" });
  triggerDownload(res.data, `receipt_${receiptId}.${format === "pdf" ? "pdf" : "jpg"}`);
}

/* ============================================================
   ADMIN
     GET /api/admin/stats -> { pinsRegistered, activeOwners, accountManagers, receiptsPlatformWide, recentPins[], monthlyRegistrations }
   ============================================================ */
export async function getAdminStats() {
  if (USE_MOCK) { await wait(350); return ADMIN_STATS; }
  const { data } = await http.get("/admin/stats");
  return data;
}

export const isMock = USE_MOCK;
