// store.js — state, persistence and all calculations.
// State lives in localStorage under one key, so edits survive a reload and
// a fresh visit starts from the figures in data.js. Every total on every
// page is computed here from the stored transactions, budgets, goals and
// bills — nothing is hard-coded twice.

import { CATEGORIES, TRANSACTIONS, GOALS, BILLS, PLANS } from './data.js';

const STORAGE_KEY = 'dapur-dompet-v1';

function defaultState() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
    plans: JSON.parse(JSON.stringify(PLANS)),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

export const state = loadState();

export function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = defaultState();
  state.transactions = fresh.transactions;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  state.plans = fresh.plans;
  saveState();
}

// ---- formatting helpers ----

export function formatRupiah(amount) {
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

export function formatShort(amount) {
  if (amount >= 1000000) return 'Rp ' + (amount / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (amount >= 1000) return 'Rp ' + Math.round(amount / 1000) + ' rb';
  return formatRupiah(amount);
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ---- totals, computed from the transactions ----

export function totalIncome() {
  return state.transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpending() {
  return state.transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
}

export function balanceLeft() {
  return totalIncome() - totalSpending();
}

export function savingsRate() {
  const income = totalIncome();
  if (income <= 0) return 0;
  return Math.round((balanceLeft() / income) * 1000) / 10;
}

export function categoryActual(categoryId) {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.category === categoryId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function categoryBudget(categoryId) {
  return state.budgets[categoryId] ?? 0;
}

export function totalBudget() {
  return CATEGORIES.reduce((sum, c) => sum + categoryBudget(c.id), 0);
}

export function categoryById(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) || { id: categoryId, name: categoryId, color: '#5b6b7a', icon: '•' };
}

// ---- transactions ----

export function addTransaction({ date, desc, category, type, amount }) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.push({ id, date, desc, category, type, amount: Number(amount) });
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function recentTransactions(count) {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, count);
}

export function biggestExpenses(count) {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, count);
}

// ---- budgets, goals, bills, plans ----

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Number(amount) || 0);
  saveState();
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.max(0, goal.saved + Number(amount));
  saveState();
}

export function totalSaved() {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function toggleBill(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return;
  bill.paid = !bill.paid;
  saveState();
}

export function unpaidBills() {
  return state.bills.filter((b) => !b.paid);
}

export function unpaidBillsTotal() {
  return unpaidBills().reduce((sum, b) => sum + b.amount, 0);
}

export function setPlanSpending(monthKey, categoryId, amount) {
  if (!state.plans[monthKey]) return;
  state.plans[monthKey].spending[categoryId] = Math.max(0, Number(amount) || 0);
  saveState();
}

export function setPlanIncome(monthKey, amount) {
  if (!state.plans[monthKey]) return;
  state.plans[monthKey].income = Math.max(0, Number(amount) || 0);
  saveState();
}

export function planTotals(monthKey) {
  const plan = state.plans[monthKey];
  if (!plan) return { income: 0, spending: 0, projected: 0 };
  const spending = Object.values(plan.spending).reduce((sum, v) => sum + v, 0);
  return { income: plan.income, spending, projected: plan.income - spending };
}
