// main.js — router and wiring. Hash routes only, no page reloads:
//   #/            Dashboard
//   #/transaksi   Transactions (add / filter / delete)
//   #/anggaran    Budgets per category (editable)
//   #/rencana     Monthly planner (Nov / Dec 2026)
//   #/tabungan    Savings goals (add funds)
//   #/tagihan     Recurring bills (paid toggle)
//   #/laporan     6-month report
// Every control re-renders from the store, so the numbers always agree.

import {
  state, saveState, addTransaction, deleteTransaction, setBudget, addToGoal,
  toggleBill, setPlanSpending, setPlanIncome, resetState,
} from './store.js';
import {
  renderDashboard, renderTransactions, renderBudgets, renderPlanner,
  renderGoals, renderBills, renderReports,
} from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.nav-link')];

let txFilter = { category: 'semua', type: 'semua' };
let planMonth = '2026-11';

const ROUTES = {
  '/': renderDashboard,
  '/transaksi': () => renderTransactions(txFilter),
  '/anggaran': renderBudgets,
  '/rencana': () => renderPlanner(planMonth),
  '/tabungan': renderGoals,
  '/tagihan': renderBills,
  '/laporan': renderReports,
};

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  return ROUTES[path] ? path : '/';
}

function render() {
  const route = currentRoute();
  app.innerHTML = ROUTES[route]();
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + route);
    if (link.getAttribute('href') === '#' + route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

// Re-render after every state change, keeping the user's filters.
function refresh() {
  saveState();
  render();
}

function bindGlobalClicks(event) {
  const deleteButton = event.target.closest('[data-delete-tx]');
  if (deleteButton) {
    if (window.confirm('Hapus transaksi ini?')) {
      deleteTransaction(deleteButton.getAttribute('data-delete-tx'));
      refresh();
    }
    return;
  }
  const billButton = event.target.closest('[data-toggle-bill]');
  if (billButton) {
    toggleBill(billButton.getAttribute('data-toggle-bill'));
    refresh();
    return;
  }
  const monthButton = event.target.closest('[data-plan-month]');
  if (monthButton) {
    planMonth = monthButton.getAttribute('data-plan-month');
    render();
    return;
  }
  if (event.target.closest('#reset-budgets')) {
    if (window.confirm('Kembalikan semua anggaran ke angka awal?')) {
      resetState();
      refresh();
    }
  }
}

function bindChanges(event) {
  const budgetInput = event.target.closest('[data-budget-for]');
  if (budgetInput) {
    setBudget(budgetInput.getAttribute('data-budget-for'), budgetInput.value);
    refresh();
    return;
  }
  const planInput = event.target.closest('[data-plan-for]');
  if (planInput) {
    setPlanSpending(planMonth, planInput.getAttribute('data-plan-for'), planInput.value);
    refresh();
    return;
  }
  const incomeInput = event.target.closest('[data-plan-income]');
  if (incomeInput) {
    setPlanIncome(incomeInput.getAttribute('data-plan-income'), incomeInput.value);
    refresh();
    return;
  }
  if (event.target.id === 'filter-category') {
    txFilter.category = event.target.value;
    render();
    return;
  }
  if (event.target.id === 'filter-type') {
    txFilter.type = event.target.value;
    render();
  }
}

function bindSubmits(event) {
  const addForm = event.target.closest('#add-tx-form');
  if (addForm) {
    event.preventDefault();
    const form = new FormData(addForm);
    addTransaction({
      date: String(form.get('date') || '2026-11-26'),
      desc: String(form.get('desc') || '').trim(),
      category: String(form.get('category') || 'dapur'),
      type: String(form.get('type') || 'expense'),
      amount: Number(form.get('amount') || 0),
    });
    refresh();
    return;
  }
  const goalForm = event.target.closest('[data-goal-form]');
  if (goalForm) {
    event.preventDefault();
    const form = new FormData(goalForm);
    addToGoal(goalForm.getAttribute('data-goal-form'), Number(form.get('amount') || 0));
    refresh();
  }
}

document.addEventListener('click', bindGlobalClicks);
document.addEventListener('change', bindChanges);
document.addEventListener('submit', bindSubmits);
window.addEventListener('hashchange', render);

// Expose the live totals for quick checks in the browser console.
window.dapurDompet = {
  state,
  totals() {
    return {
      income: state.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      spending: state.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    };
  },
};

render();
