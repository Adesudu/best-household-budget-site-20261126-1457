// views.js — one renderer per page. Each renderer returns an HTML string
// built from the store's computed totals, so every page agrees with the
// dashboard. All buttons and forms are wired by main.js after render.

import { CATEGORIES, HOUSEHOLD, MONTHLY_HISTORY, PLAN_MONTHS } from './data.js';
import {
  state, formatRupiah, formatShort, formatDate, totalIncome, totalSpending,
  balanceLeft, savingsRate, categoryActual, categoryBudget, totalBudget,
  categoryById, recentTransactions, biggestExpenses, totalSaved,
  unpaidBills, unpaidBillsTotal, planTotals,
} from './store.js';
import { barChart, progressRing, progressBar, groupedBarChart } from './charts.js';

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function statCard(label, value, note, tone) {
  return `<div class="stat-card${tone ? ' ' + tone : ''}">
    <span class="stat-label">${label}</span>
    <span class="stat-value">${value}</span>
    <span class="stat-note">${note}</span>
  </div>`;
}

function transactionRows(list) {
  return list.map((t) => {
    const cat = t.type === 'income'
      ? { name: t.category === 'gaji' ? 'Gaji' : 'Usaha Sampingan', icon: t.category === 'gaji' ? '💼' : '🧁' }
      : categoryById(t.category);
    const sign = t.type === 'income' ? '+' : '−';
    return `<tr>
      <td>${formatDate(t.date)}</td>
      <td>${cat.icon} ${escapeHtml(t.desc)}</td>
      <td>${cat.name}</td>
      <td class="amount ${t.type}">${sign} ${formatRupiah(t.amount)}</td>
      <td><button class="btn-small danger" data-delete-tx="${t.id}" type="button">Hapus</button></td>
    </tr>`;
  }).join('');
}

// ---- Dashboard ----

export function renderDashboard() {
  const income = totalIncome();
  const spending = totalSpending();
  const balance = balanceLeft();
  const rate = savingsRate();
  const byCategory = CATEGORIES.map((c) => ({
    label: c.name, value: categoryActual(c.id), color: c.color,
  })).sort((a, b) => b.value - a.value);
  const upcoming = unpaidBills();
  const recent = recentTransactions(5);
  const budgetUsed = Math.round((spending / Math.max(totalBudget(), 1)) * 100);

  return `<section class="page-head">
    <h1>Dashboard — ${HOUSEHOLD.month}</h1>
    <p class="lead">Ringkasan keuangan ${HOUSEHOLD.name} (${HOUSEHOLD.members}) di ${HOUSEHOLD.city}.
    Semua angka dihitung dari transaksi bulan ini, jadi selalu konsisten.</p>
  </section>

  <div class="stat-grid">
    ${statCard('Pemasukan', formatRupiah(income), 'Gaji Rp 10.000.000 + usaha Rp 2.500.000', 'good')}
    ${statCard('Pengeluaran', formatRupiah(spending), 'Dari total anggaran ' + formatRupiah(totalBudget()), 'warn')}
    ${statCard('Sisa Saldo', formatRupiah(balance), 'Uang yang belum terpakai bulan ini', 'good')}
    ${statCard('Tingkat Menabung', rate + '%', 'Sisa saldo ÷ pemasukan', 'good')}
  </div>

  <div class="two-col">
    <div class="card">
      <h2>Pengeluaran per Kategori</h2>
      <p class="muted">Belanja dapur paling besar — hampir seperempat dari semua pengeluaran.</p>
      ${barChart(byCategory)}
    </div>
    <div class="card">
      <h2>Kesehatan Anggaran</h2>
      <div class="ring-wrap">
        ${progressRing(budgetUsed, { color: budgetUsed > 100 ? '#b3372f' : '#2e7d4f', center: budgetUsed + '%' })}
        <p><strong>${budgetUsed}% anggaran terpakai.</strong><br>
        Pengeluaran ${formatRupiah(spending)} dari anggaran ${formatRupiah(totalBudget())}.
        Sisa anggaran ${formatRupiah(Math.max(totalBudget() - spending, 0))} masih bisa dipakai
        sampai akhir bulan — atau ditabung.</p>
      </div>
      <h3>Tabungan Terkumpul</h3>
      <p class="big-number">${formatRupiah(totalSaved())}</p>
      <p class="muted">Di tiga tujuan tabungan keluarga. <a href="#/tabungan">Lihat tabungan →</a></p>
    </div>
  </div>

  <div class="two-col">
    <div class="card">
      <h2>Tagihan Berikutnya</h2>
      ${upcoming.length === 0
        ? '<p class="muted">Semua tagihan bulan ini sudah lunas. 🎉</p>'
        : `<ul class="bill-list">${upcoming.map((b) => `<li><span>${escapeHtml(b.name)}</span><span>${formatRupiah(b.amount)} · jatuh tempo ${formatDate(b.due)}</span></li>`).join('')}</ul>
           <p class="muted">Total belum dibayar: <strong>${formatRupiah(unpaidBillsTotal())}</strong>. <a href="#/tagihan">Kelola tagihan →</a></p>`}
    </div>
    <div class="card">
      <h2>Transaksi Terakhir</h2>
      <div class="table-wrap"><table class="tx-table">
        <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead>
        <tbody>${transactionRows(recent)}</tbody>
      </table></div>
      <p><a href="#/transaksi">Lihat semua transaksi →</a></p>
    </div>
  </div>

  <div class="card tip">
    <h2>Tips bulan ini</h2>
    <p>Dengan tingkat menabung ${rate}%, keluarga ini menyisihkan ${formatRupiah(balance)} dari
    ${formatRupiah(income)}. Kategori paling hemat: Kesehatan, baru ${formatRupiah(categoryActual('kesehatan'))}
    dari anggaran ${formatRupiah(categoryBudget('kesehatan'))}. Kalau makan di luar dikurangi
    ${formatRupiah(100000)}, tabungan Dana Darurat bisa penuh dua bulan lebih cepat.</p>
  </div>`;
}

// ---- Transactions ----

export function renderTransactions(filter = {}) {
  const { category = 'semua', type = 'semua' } = filter;
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (category !== 'semua') list = list.filter((t) => t.category === category);
  if (type !== 'semua') list = list.filter((t) => t.type === type);
  const shownExpense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const categoryOptions = ['semua', ...CATEGORIES.map((c) => c.id), 'gaji', 'usaha']
    .map((id) => {
      const name = id === 'semua' ? 'Semua kategori'
        : id === 'gaji' ? 'Gaji' : id === 'usaha' ? 'Usaha Sampingan' : categoryById(id).name;
      return `<option value="${id}"${id === category ? ' selected' : ''}>${name}</option>`;
    }).join('');

  return `<section class="page-head">
    <h1>Transaksi</h1>
    <p class="lead">Semua pemasukan dan pengeluaran ${HOUSEHOLD.month} — ${state.transactions.length} transaksi.
    Tambah, saring, atau hapus; semua total di situs ini langsung ikut berubah.</p>
  </section>

  <div class="card">
    <h2>Tambah Transaksi</h2>
    <form id="add-tx-form" class="form-grid">
      <label>Tanggal <input type="date" name="date" value="2026-11-26" required></label>
      <label>Keterangan <input type="text" name="desc" placeholder="cth. Belanja sayur" required maxlength="80"></label>
      <label>Kategori <select name="category">
        ${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}
        <option value="gaji">Gaji</option><option value="usaha">Usaha Sampingan</option>
      </select></label>
      <label>Jenis <select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label>
      <label>Jumlah (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="100000" required></label>
      <button class="btn" type="submit">Tambah Transaksi</button>
    </form>
  </div>

  <div class="card">
    <h2>Daftar Transaksi</h2>
    <div class="filter-row">
      <label>Saring kategori <select id="filter-category">${categoryOptions}</select></label>
      <label>Saring jenis <select id="filter-type">
        <option value="semua"${type === 'semua' ? ' selected' : ''}>Semua</option>
        <option value="income"${type === 'income' ? ' selected' : ''}>Pemasukan</option>
        <option value="expense"${type === 'expense' ? ' selected' : ''}>Pengeluaran</option>
      </select></label>
      <span class="filter-total">Menampilkan ${list.length} transaksi · pemasukan ${formatRupiah(shownIncome)} · pengeluaran ${formatRupiah(shownExpense)}</span>
    </div>
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead>
      <tbody>${transactionRows(list)}</tbody>
    </table></div>
  </div>`;
}

// ---- Budgets / Categories ----

export function renderBudgets() {
  const rows = CATEGORIES.map((c) => {
    const actual = categoryActual(c.id);
    const budget = categoryBudget(c.id);
    const pct = budget > 0 ? Math.round((actual / budget) * 100) : 0;
    const diff = budget - actual;
    const status = diff >= 0 ? `Hemat ${formatRupiah(diff)}` : `Lewat ${formatRupiah(-diff)}`;
    return `<div class="budget-row">
      <div class="budget-head"><span class="budget-name">${c.icon} ${c.name}</span>
      <span class="budget-figures">${formatRupiah(actual)} / ${formatRupiah(budget)}</span></div>
      ${progressBar(pct, c.color)}
      <div class="budget-foot"><span>${pct}% terpakai</span><span class="${diff >= 0 ? 'good-text' : 'bad-text'}">${status}</span>
      <label class="budget-edit">Ubah anggaran Rp <input type="number" min="0" step="50000" value="${budget}" data-budget-for="${c.id}"></label></div>
    </div>`;
  }).join('');

  return `<section class="page-head">
    <h1>Anggaran per Kategori</h1>
    <p class="lead">Anggaran bulan ini ${formatRupiah(totalBudget())}, terpakai ${formatRupiah(totalSpending())}.
    Ubah angka anggaran di bawah — bilah dan total langsung menyesuaikan.</p>
  </section>
  <div class="card">
    <div class="stat-grid small">
      ${statCard('Total Anggaran', formatRupiah(totalBudget()), 'Untuk 10 kategori', '')}
      ${statCard('Terpakai', formatRupiah(totalSpending()), Math.round((totalSpending() / totalBudget()) * 100) + '% dari anggaran', 'warn')}
      ${statCard('Sisa Anggaran', formatRupiah(Math.max(totalBudget() - totalSpending(), 0)), 'Masih tersedia sampai 30 November', 'good')}
    </div>
    ${rows}
    <p class="muted">Catatan: mengubah anggaran hanya mengubah rencana, bukan pengeluaran yang sudah terjadi.
    <button class="btn-small" id="reset-budgets" type="button">Kembalikan ke anggaran awal</button></p>
  </div>`;
}

// ---- Planner ----

export function renderPlanner(monthKey = '2026-11') {
  const plan = state.plans[monthKey] || state.plans['2026-11'];
  const totals = planTotals(monthKey);
  const monthLabel = (PLAN_MONTHS.find((m) => m.key === monthKey) || PLAN_MONTHS[0]).label;
  const isCurrent = monthKey === '2026-11';
  const actual = isCurrent ? totalSpending() : null;

  const rows = CATEGORIES.map((c) => {
    const planned = plan.spending[c.id] || 0;
    const actualCell = isCurrent ? `<td>${formatRupiah(categoryActual(c.id))}</td>` : '<td class="muted">—</td>';
    return `<tr><td>${c.icon} ${c.name}</td>
      <td><input type="number" min="0" step="50000" value="${planned}" data-plan-for="${c.id}" aria-label="Rencana ${c.name}"></td>
      ${actualCell}</tr>`;
  }).join('');

  return `<section class="page-head">
    <h1>Perencana Bulanan</h1>
    <p class="lead">Susun rencana sebelum bulan berjalan. Ubah angka rencana — proyeksi saldo di bawah langsung berubah.</p>
  </section>

  <div class="card">
    <div class="month-picker" role="group" aria-label="Pilih bulan">
      ${PLAN_MONTHS.map((m) => `<button type="button" class="btn${m.key === monthKey ? ' active' : ''}" data-plan-month="${m.key}">${m.label}</button>`).join('')}
    </div>
    <h2>Rencana ${monthLabel}</h2>
    <div class="stat-grid">
      ${statCard('Rencana Pemasukan', formatRupiah(totals.income), 'Ubah di bawah', 'good')}
      ${statCard('Rencana Pengeluaran', formatRupiah(totals.spending), 'Jumlah semua kategori', 'warn')}
      ${statCard('Proyeksi Saldo', formatRupiah(totals.projected), 'Pemasukan − pengeluaran rencana', totals.projected >= 0 ? 'good' : 'bad')}
    </div>
    <label class="plan-income">Pemasukan rencana (Rp)
      <input type="number" min="0" step="50000" value="${plan.income}" data-plan-income="${monthKey}">
    </label>
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Kategori</th><th>Rencana (Rp)</th><th>${isCurrent ? 'Realisasi November' : 'Realisasi'}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    ${isCurrent
      ? `<p class="muted">Realisasi November sejauh ini ${formatRupiah(actual)} dari rencana ${formatRupiah(totals.spending)} — selisih ${formatRupiah(totals.spending - actual)} masih tersisa.</p>`
      : `<p class="muted">Desember merencanakan bonus akhir tahun Rp 500.000, belanja dapur naik untuk persiapan libur, dan anggaran hiburan naik untuk liburan keluarga.</p>`}
  </div>`;
}

// ---- Savings goals ----

export function renderGoals() {
  const cards = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const remaining = Math.max(g.target - g.saved, 0);
    return `<div class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="muted">${escapeHtml(g.note)}</p>
      <div class="ring-wrap">${progressRing(pct, { color: g.color, center: pct + '%' })}</div>
      <p class="big-number">${formatRupiah(g.saved)}</p>
      <p class="muted">dari target ${formatRupiah(g.target)} · kurang ${formatRupiah(remaining)}</p>
      ${progressBar(pct, g.color)}
      <form class="add-funds" data-goal-form="${g.id}">
        <label>Tambah dana (Rp) <input type="number" name="amount" min="1000" step="10000" placeholder="100000" required></label>
        <button class="btn" type="submit">Tambah ke ${escapeHtml(g.name)}</button>
      </form>
    </div>`;
  }).join('');

  return `<section class="page-head">
    <h1>Tabungan & Tujuan</h1>
    <p class="lead">Tiga tujuan keluarga: ${formatRupiah(totalSaved())} sudah terkumpul dari total target ${formatRupiah(state.goals.reduce((s, g) => s + g.target, 0))}.
    Tambah dana dan lihat progresnya bergerak.</p>
  </section>
  <div class="goal-grid">${cards}</div>
  <div class="card tip">
    <h2>Cara keluarga ini menabung</h2>
    <p>Setiap gajian, Rp 500.000 langsung dipindah ke Dana Darurat sebelum belanja apa pun —
    “bayar diri sendiri dulu”. Dana darurat ditargetkan cukup untuk 3 bulan pengeluaran
    (${formatRupiah(9850000 * 3)}), jadi masih kurang ${formatRupiah(10000000 - state.goals[0].saved)} lagi.</p>
  </div>`;
}

// ---- Bills ----

export function renderBills() {
  const rows = state.bills.map((b) => `<tr>
    <td>${escapeHtml(b.name)}</td>
    <td>${formatRupiah(b.amount)}</td>
    <td>${formatDate(b.due)}</td>
    <td><span class="pill ${b.paid ? 'paid' : 'unpaid'}">${b.paid ? 'Lunas' : 'Belum dibayar'}</span></td>
    <td><button class="btn-small" data-toggle-bill="${b.id}" type="button">${b.paid ? 'Tandai belum dibayar' : 'Tandai lunas'}</button></td>
  </tr>`).join('');

  return `<section class="page-head">
    <h1>Tagihan Rutin</h1>
    <p class="lead">Tagihan yang datang setiap bulan. ${unpaidBills().length} tagihan belum dibayar,
    total ${formatRupiah(unpaidBillsTotal())}. Ketuk tombolnya untuk menandai lunas — daftar di dashboard ikut berubah.</p>
  </section>
  <div class="card">
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Tagihan</th><th>Jumlah</th><th>Jatuh Tempo</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="muted">Tips: bayar tagihan tetap (listrik, air, internet, cicilan) di minggu pertama setelah gajian,
    supaya uangnya tidak terpakai untuk hal lain.</p>
  </div>`;
}

// ---- Reports ----

export function renderReports() {
  const history = MONTHLY_HISTORY;
  const avgSpending = Math.round(history.reduce((s, m) => s + m.spending, 0) / history.length);
  const avgIncome = Math.round(history.reduce((s, m) => s + m.income, 0) / history.length);
  const bestMonth = [...history].sort((a, b) => (b.income - b.spending) - (a.income - a.spending))[0];
  const worstMonth = [...history].sort((a, b) => (a.income - a.spending) - (b.income - b.spending))[0];
  const biggest = biggestExpenses(5);
  const byCategory = CATEGORIES.map((c) => ({ label: c.name, value: categoryActual(c.id), color: c.color }))
    .sort((a, b) => b.value - a.value);
  const topCat = byCategory[0];

  return `<section class="page-head">
    <h1>Laporan 6 Bulan</h1>
    <p class="lead">Juni – November 2026: pemasukan rata-rata ${formatRupiah(avgIncome)} per bulan,
    pengeluaran rata-rata ${formatRupiah(avgSpending)} per bulan.</p>
  </section>

  <div class="card">
    <h2>Pemasukan vs Pengeluaran</h2>
    ${groupedBarChart(history)}
    <p class="muted">Agustus jadi bulan paling boros (${formatRupiah(10150000)}) karena ada perbaikan atap.
    Sejak itu pengeluaran kembali turun di bawah ${formatRupiah(10000000)}.</p>
  </div>

  <div class="two-col">
    <div class="card">
      <h2>Pengeluaran November per Kategori</h2>
      ${barChart(byCategory)}
    </div>
    <div class="card">
      <h2>Pengeluaran Terbesar</h2>
      <ol class="big-list">${biggest.map((t) => `<li><span>${escapeHtml(t.desc)}</span><span>${formatRupiah(t.amount)}</span></li>`).join('')}</ol>
      <h3>Wawasan dari data</h3>
      <ul class="insight-list">
        <li><strong>Bulan paling hemat: ${bestMonth.month}</strong> — sisa ${formatRupiah(bestMonth.income - bestMonth.spending)}.</li>
        <li><strong>Bulan paling boros: ${worstMonth.month}</strong> — sisa hanya ${formatRupiah(worstMonth.income - worstMonth.spending)}.</li>
        <li><strong>Kategori terbesar: ${topCat.label}</strong> — ${formatRupiah(topCat.value)}, ${Math.round((topCat.value / totalSpending()) * 100)}% dari semua pengeluaran November.</li>
        <li><strong>Tingkat menabung 6 bulan:</strong> rata-rata ${Math.round(((avgIncome - avgSpending) / avgIncome) * 100)}% per bulan.</li>
        <li><strong>Belanja dapur</strong> naik-turun mengikuti harga pasar; memasak di rumah 5 hari seminggu menghemat sekitar ${formatRupiah(600000)} sebulan dibanding makan di luar setiap hari.</li>
      </ul>
    </div>
  </div>`;
}
