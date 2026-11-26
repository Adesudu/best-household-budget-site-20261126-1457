// data.js — the household's figures for November 2026.
// ONE source of truth: every page computes its numbers from these tables,
// so the dashboard, transactions, budgets, planner, savings, bills and
// reports can never disagree with each other.
// Household: Keluarga Santoso, Jakarta. All amounts in Indonesian rupiah.
// Income Rp 12.500.000, spending Rp 9.850.000, balance Rp 2.650.000.

export const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  city: 'Jakarta',
  month: 'November 2026',
  monthKey: '2026-11',
  members: 'Andi, Sari & Naya (8 thn)',
  currency: 'IDR',
};

// Monthly budget per category (editable on the Anggaran page; edits are
// stored in localStorage and override these defaults).
export const CATEGORIES = [
  { id: 'dapur', name: 'Belanja Dapur & Pasar', budget: 2400000, color: '#2e7d4f', icon: '🥬' },
  { id: 'makan', name: 'Makan di Luar', budget: 800000, color: '#c2703d', icon: '🍜' },
  { id: 'listrik', name: 'Listrik & Air', budget: 650000, color: '#e0a800', icon: '💡' },
  { id: 'internet', name: 'Internet & Pulsa', budget: 450000, color: '#4a7fb5', icon: '📶' },
  { id: 'transport', name: 'Transportasi', budget: 900000, color: '#7a5fb5', icon: '🛵' },
  { id: 'pendidikan', name: 'Pendidikan Anak', budget: 1500000, color: '#b54a7f', icon: '📚' },
  { id: 'kesehatan', name: 'Kesehatan', budget: 500000, color: '#3d9b8f', icon: '💊' },
  { id: 'hiburan', name: 'Hiburan & Langganan', budget: 400000, color: '#c25e5e', icon: '🎬' },
  { id: 'pakaian', name: 'Pakaian & Rumah Tangga', budget: 700000, color: '#8a6d4b', icon: '👕' },
  { id: 'cicilan', name: 'Cicilan & Lain-lain', budget: 2000000, color: '#5b6b7a', icon: '🧾' },
];

// Transactions for November 2026. Expense totals per category add up exactly
// to the category actuals shown on the Anggaran page:
// dapur 2.320.000, makan 740.000, listrik 615.000, internet 425.000,
// transport 880.000, pendidikan 1.500.000, kesehatan 390.000,
// hiburan 360.000, pakaian 655.000, cicilan 1.965.000 = 9.850.000.
// Income: gaji 10.000.000 + usaha sampingan 2.500.000 = 12.500.000.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Gaji bulanan — Andi Santoso', category: 'gaji', type: 'income', amount: 10000000 },
  { id: 't02', date: '2026-11-02', desc: 'Belanja pasar Minggu', category: 'dapur', type: 'expense', amount: 850000 },
  { id: 't03', date: '2026-11-03', desc: 'Makan malam keluarga', category: 'makan', type: 'expense', amount: 185000 },
  { id: 't04', date: '2026-11-04', desc: 'Bensin motor', category: 'transport', type: 'expense', amount: 350000 },
  { id: 't05', date: '2026-11-05', desc: 'WiFi rumah', category: 'internet', type: 'expense', amount: 300000 },
  { id: 't06', date: '2026-11-06', desc: 'SPP sekolah Naya', category: 'pendidikan', type: 'expense', amount: 1200000 },
  { id: 't07', date: '2026-11-07', desc: 'Usaha sampingan — kue & katering', category: 'usaha', type: 'income', amount: 2500000 },
  { id: 't08', date: '2026-11-08', desc: 'Langganan streaming', category: 'hiburan', type: 'expense', amount: 150000 },
  { id: 't09', date: '2026-11-09', desc: 'Belanja supermarket', category: 'dapur', type: 'expense', amount: 920000 },
  { id: 't10', date: '2026-11-10', desc: 'Tagihan listrik PLN', category: 'listrik', type: 'expense', amount: 385000 },
  { id: 't11', date: '2026-11-11', desc: 'Ayam geprek & bakso', category: 'makan', type: 'expense', amount: 240000 },
  { id: 't12', date: '2026-11-12', desc: 'Tagihan air PDAM', category: 'listrik', type: 'expense', amount: 230000 },
  { id: 't13', date: '2026-11-13', desc: 'Les matematika Naya', category: 'pendidikan', type: 'expense', amount: 300000 },
  { id: 't14', date: '2026-11-14', desc: 'Pulsa & paket data', category: 'internet', type: 'expense', amount: 125000 },
  { id: 't15', date: '2026-11-15', desc: 'Cicilan motor', category: 'cicilan', type: 'expense', amount: 1450000 },
  { id: 't16', date: '2026-11-15', desc: 'Apotek & vitamin', category: 'kesehatan', type: 'expense', amount: 210000 },
  { id: 't17', date: '2026-11-16', desc: 'Belanja pasar & sayur', category: 'dapur', type: 'expense', amount: 550000 },
  { id: 't18', date: '2026-11-17', desc: 'Bensin & parkir', category: 'transport', type: 'expense', amount: 280000 },
  { id: 't19', date: '2026-11-18', desc: 'Seragam & baju anak', category: 'pakaian', type: 'expense', amount: 420000 },
  { id: 't20', date: '2026-11-19', desc: 'Periksa dokter gigi', category: 'kesehatan', type: 'expense', amount: 180000 },
  { id: 't21', date: '2026-11-20', desc: 'Servis motor & iuran RT', category: 'cicilan', type: 'expense', amount: 515000 },
  { id: 't22', date: '2026-11-21', desc: 'Makan di luar akhir pekan', category: 'makan', type: 'expense', amount: 315000 },
  { id: 't23', date: '2026-11-22', desc: 'Nonton bioskop keluarga', category: 'hiburan', type: 'expense', amount: 210000 },
  { id: 't24', date: '2026-11-23', desc: 'Ojek online & tol', category: 'transport', type: 'expense', amount: 250000 },
  { id: 't25', date: '2026-11-24', desc: 'Peralatan rumah tangga', category: 'pakaian', type: 'expense', amount: 235000 },
];

// Savings goals. "Add funds" on the Tabungan page moves real money here
// and updates the totals everywhere.
export const GOALS = [
  { id: 'g1', name: 'Dana Darurat', note: 'Cadangan 3 bulan pengeluaran', target: 10000000, saved: 6250000, color: '#2e7d4f' },
  { id: 'g2', name: 'Liburan Keluarga', note: 'Liburan ke Yogyakarta, Juni 2027', target: 5000000, saved: 2100000, color: '#4a7fb5' },
  { id: 'g3', name: 'Renovasi Dapur', note: 'Ganti kompor & rak dapur', target: 8000000, saved: 1450000, color: '#c2703d' },
];

// Recurring bills for November 2026. Toggling paid/unpaid updates the
// "upcoming bills" list on the Dashboard.
export const BILLS = [
  { id: 'b1', name: 'WiFi Rumah', amount: 300000, due: '2026-11-05', paid: true },
  { id: 'b2', name: 'Listrik PLN', amount: 385000, due: '2026-11-10', paid: true },
  { id: 'b3', name: 'Air PDAM', amount: 230000, due: '2026-11-12', paid: true },
  { id: 'b4', name: 'Cicilan Motor', amount: 1450000, due: '2026-11-15', paid: true },
  { id: 'b5', name: 'SPP Sekolah Naya', amount: 1200000, due: '2026-11-20', paid: true },
  { id: 'b6', name: 'BPJS Kesehatan', amount: 250000, due: '2026-11-25', paid: false },
  { id: 'b7', name: 'Langganan Streaming', amount: 150000, due: '2026-11-28', paid: false },
  { id: 'b8', name: 'Iuran RT & Keamanan', amount: 150000, due: '2026-11-30', paid: false },
];

// Six months of income vs spending, for the Laporan page. November matches
// the transactions above exactly.
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 12200000, spending: 9410000 },
  { month: 'Jul 2026', income: 12500000, spending: 9620000 },
  { month: 'Agu 2026', income: 12500000, spending: 10150000 },
  { month: 'Sep 2026', income: 12800000, spending: 9730000 },
  { month: 'Okt 2026', income: 12500000, spending: 9540000 },
  { month: 'Nov 2026', income: 12500000, spending: 9850000 },
];

// Monthly planner defaults: planned income and planned spending per category
// for November and December 2026. December plans a Rp 500.000 year-end bonus.
export const PLANS = {
  '2026-11': { income: 12500000, spending: { dapur: 2400000, makan: 800000, listrik: 650000, internet: 450000, transport: 900000, pendidikan: 1500000, kesehatan: 500000, hiburan: 400000, pakaian: 700000, cicilan: 2000000 } },
  '2026-12': { income: 13000000, spending: { dapur: 2600000, makan: 1200000, listrik: 700000, internet: 450000, transport: 1000000, pendidikan: 1500000, kesehatan: 600000, hiburan: 800000, pakaian: 1200000, cicilan: 2000000 } },
};

export const PLAN_MONTHS = [
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-12', label: 'Desember 2026' },
];
