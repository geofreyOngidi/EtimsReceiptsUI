export const SUPPLIERS = [
  ["Naivas Supermarket Ltd", "P051876234K"], ["Java House Kenya Ltd", "P004512987J"],
  ["Total Energies Kenya", "P009887654T"], ["Quickmart Ltd", "P002234561Q"],
  ["Artcaffe Coffee Roasters", "P006677891A"], ["Carrefour Kenya", "P001122334C"],
  ["Safaricom PLC", "P051000123S"], ["Bata Shoe Company (K) Ltd", "P004433221B"],
  ["Kenya Power & Lighting Co.", "P000998877K"], ["Uber Kenya Ltd", "P007766554U"],
];

function seedFromString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function genReceipts(pin, count) {
  const rnd = mulberry32(seedFromString(pin));
  const today = new Date("2026-07-26");
  const out = [];
  for (let i = 0; i < count; i++) {
    const s = SUPPLIERS[Math.floor(rnd() * SUPPLIERS.length)];
    const daysAgo = Math.floor(rnd() * 400);
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    const excl = Math.round((200 + rnd() * 9000) * 100) / 100;
    const tax = Math.round(excl * 0.16 * 100) / 100;
    out.push({
      id: 40000 + Math.floor(rnd() * 9000),
      supplier_name: s[0],
      supplier_pin: s[1],
      invoice_number: "INV-" + (80000 + Math.floor(rnd() * 9000)),
      total_excl_tax: excl,
      tax_amount: tax,
      invoice_amount: Math.round((excl + tax) * 100) / 100,
      invoice_date: d.toISOString().slice(0, 10),
      extraction_method: rnd() > 0.22 ? "ai_vision" : "manual",
      // Matches backend: verification_status is always 'not_verified' until
      // KRA eTIMS integration ships — do not invent a "verified" state here.
      verification_status: "not_verified",
      days_ago: daysAgo,
    });
  }
  return out.sort((a, b) => a.days_ago - b.days_ago);
}

export const DEMO_USERS = {
  owner: {
    name: "Alena Kimutai", phone: "254712345341", role: "owner",
    accounts: [
      { id: 1, kra_pin: "P051234567X", name: "Alena Kimutai Consultancy Ltd", role: "owner" },
      { id: 2, kra_pin: "A009876543Z", name: "Riverside Traders Ltd", role: "owner" },
      { id: 3, kra_pin: "P004455667Y", name: "Coastline Imports Ltd", role: "manager" },
    ],
  },
  manager: {
    name: "Brian Otieno", phone: "254733456902", role: "manager",
    accounts: [
      { id: 2, kra_pin: "A009876543Z", name: "Riverside Traders Ltd", role: "manager" },
      { id: 4, kra_pin: "P007712345M", name: "Otieno & Sons Hardware", role: "manager" },
    ],
  },
  admin: {
    name: "Platform Ops", phone: "254700000001", role: "admin",
    accounts: [
      { id: 1, kra_pin: "P051234567X", name: "Alena Kimutai Consultancy Ltd", role: "owner" },
    ],
  },
};

export const PIN_DIRECTORY = {
  P051234567X: { name: "Alena Kimutai Consultancy Ltd", type: "Individual", status: "Active", owner: "Alena Kimutai (254712●●●341)", managers: ["Brian Otieno — delegated 12 May 2026"] },
  A009876543Z: { name: "Riverside Traders Ltd", type: "Company", status: "Active", owner: "Alena Kimutai (254712●●●341)", managers: ["Brian Otieno — delegated 03 Jun 2026"] },
  P004455667Y: { name: "Coastline Imports Ltd", type: "Company", status: "Active", owner: "Daniel Mwangi (254722●●●118)", managers: ["Alena Kimutai — delegated 21 Feb 2026"] },
  P007712345M: { name: "Otieno & Sons Hardware", type: "Individual", status: "Active", owner: "Brian Otieno's client (254701●●●556)", managers: ["Brian Otieno — delegated 09 Jul 2026"] },
};

export const ADMIN_STATS = {
  pinsRegistered: 184, pinsRegisteredDelta: 9,
  activeOwners: 151, accountManagers: 63, receiptsPlatformWide: 2946,
  recentPins: [
    ["P051987654L", "Individual", "254712●●●341", "25 Jul 2026"],
    ["A008812234C", "Company", "254798●●●210", "24 Jul 2026"],
    ["P006654321Q", "Individual", "254701●●●873", "22 Jul 2026"],
    ["A002298871B", "Company", "254733●●●902", "19 Jul 2026"],
    ["P009911223D", "Individual", "254711●●●045", "15 Jul 2026"],
  ],
  monthlyRegistrations: { counts: [11, 14, 9, 18, 22, 9], labels: ["Feb", "Mar", "Apr", "May", "Jun", "Jul"] },
};

export const seedFromStringExport = seedFromString;
