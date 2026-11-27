// main.js — the entry point: routing, the month picker, and rendering.
// One job: decide which view to show, and show it.
import { loadState, saveState } from './store.js';
import { monthOf, todayISO, monthLabel } from './format.js';
import { renderDashboard } from './dashboard.js';
import { renderTransactions, bindTransactions } from './transactions.js';
import { renderBudgets, bindBudgets } from './budgets.js';
import { renderStats } from './stats.js';
import { renderSettings, bindSettings } from './settings.js';

let state = loadState();
let month = monthOf(todayISO());
let txFilter = { type: 'all', category: 'all', q: '' };

const app = document.getElementById('app');
const monthInput = document.getElementById('month-input');
const monthLabelEl = document.getElementById('month-label');

function route() {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/transactions')) return 'transactions';
  if (hash.startsWith('#/budgets')) return 'budgets';
  if (hash.startsWith('#/stats')) return 'stats';
  if (hash.startsWith('#/settings')) return 'settings';
  return 'dashboard';
}

function render(filter) {
  if (filter) txFilter = filter;
  monthInput.value = month;
  monthLabelEl.textContent = monthLabel(month);
  document.querySelectorAll('.nav a').forEach((a) => {
    const view = a.dataset.view;
    a.classList.toggle('active', view === route());
    a.setAttribute('aria-current', view === route() ? 'page' : 'false');
  });
  const view = route();
  if (view === 'transactions') {
    app.innerHTML = renderTransactions(state, month, txFilter);
    bindTransactions(state, month, render);
  } else if (view === 'budgets') {
    app.innerHTML = renderBudgets(state, month);
    bindBudgets(state, render);
  } else if (view === 'stats') {
    app.innerHTML = renderStats(state, month);
  } else if (view === 'settings') {
    app.innerHTML = renderSettings(state);
    bindSettings(state, render);
  } else {
    app.innerHTML = renderDashboard(state, month);
  }
  window.scrollTo(0, 0);
}

monthInput.addEventListener('change', () => {
  if (monthInput.value) month = monthInput.value;
  render();
});

document.getElementById('prev-month').addEventListener('click', () => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  month = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  render();
});

document.getElementById('next-month').addEventListener('click', () => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m, 1);
  month = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  render();
});

document.getElementById('this-month').addEventListener('click', () => {
  month = monthOf(todayISO());
  render();
});

window.addEventListener('hashchange', () => render());
saveState(state);
render();
