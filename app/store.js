// store.js — the data layer: load, save, and every change to the household's books.
// All data lives in localStorage under one key, so the site works fully offline.
import { todayISO } from './format.js';

const KEY = 'jiaji.v1';

function blankState() {
  return {
    householdName: '我家',
    members: [{ id: 'm1', name: '爸爸' }, { id: 'm2', name: '妈妈' }],
    monthlyIncomeTarget: 15000,
    transactions: [],
    budgets: { food: 2500, housing: 3000, utilities: 500, transport: 800, shopping: 1200, daily: 600, education: 1500, health: 500, entertainment: 600, phone: 300, clothing: 500, other: 400 },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blankState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return blankState();
    return { ...blankState(), ...parsed, budgets: { ...blankState().budgets, ...(parsed.budgets || {}) } };
  } catch {
    return blankState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function newId() {
  return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function addTransaction(state, tx) {
  const record = { id: newId(), date: todayISO(), type: 'expense', category: 'food', amount: 0, note: '', member: '', method: '微信', ...tx };
  state.transactions.push(record);
  saveState(state);
  return record;
}

export function updateTransaction(state, id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  Object.assign(tx, patch);
  saveState(state);
  return true;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, category, amount) {
  state.budgets[category] = Math.max(0, Number(amount) || 0);
  saveState(state);
}

export function transactionsInMonth(state, month) {
  return state.transactions
    .filter((t) => String(t.date).slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, month) {
  let income = 0;
  let expense = 0;
  for (const t of state.transactions) {
    if (String(t.date).slice(0, 7) !== month) continue;
    if (t.type === 'income') income += Number(t.amount) || 0;
    else expense += Number(t.amount) || 0;
  }
  return { income, expense, balance: income - expense };
}

export function categoryTotals(state, month, type) {
  const totals = {};
  for (const t of state.transactions) {
    if (t.type !== type || String(t.date).slice(0, 7) !== month) continue;
    totals[t.category] = (totals[t.category] || 0) + (Number(t.amount) || 0);
  }
  return totals;
}

export function exportJSON(state) {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.transactions)) throw new Error('文件里没有可用的记账数据');
  return { ...blankState(), ...parsed, budgets: { ...blankState().budgets, ...(parsed.budgets || {}) } };
}

// sampleData — clearly labelled demo books for one household, November 2026.
// Loaded only when the user taps "载入示例数据", and removable with one tap.
export function sampleData() {
  const s = blankState();
  s.householdName = '陈家';
  s.members = [
    { id: 'm1', name: '爸爸' },
    { id: 'm2', name: '妈妈' },
    { id: 'm3', name: '小宝' },
  ];
  s.monthlyIncomeTarget = 18000;
  const rows = [
    ['2026-11-01', 'income', 'salary', 9800, '爸爸 10 月工资', 'm1', '银行卡'],
    ['2026-11-01', 'income', 'salary', 7200, '妈妈 10 月工资', 'm2', '银行卡'],
    ['2026-11-01', 'expense', 'housing', 2800, '11 月房租', 'm1', '银行卡'],
    ['2026-11-02', 'expense', 'food', 86.5, '菜市场买菜', 'm2', '微信'],
    ['2026-11-02', 'expense', 'transport', 42, '地铁月卡充值', 'm1', '支付宝'],
    ['2026-11-03', 'expense', 'food', 128, '周末火锅', 'm1', '微信'],
    ['2026-11-04', 'expense', 'education', 680, '小宝英语课', 'm2', '微信'],
    ['2026-11-05', 'expense', 'utilities', 186.2, '10 月电费', 'm1', '支付宝'],
    ['2026-11-06', 'expense', 'food', 64.8, '超市采购', 'm2', '微信'],
    ['2026-11-07', 'expense', 'daily', 92, '纸巾洗衣液', 'm2', '支付宝'],
    ['2026-11-08', 'expense', 'entertainment', 158, '电影票两张', 'm1', '微信'],
    ['2026-11-09', 'expense', 'food', 210, '请爸妈吃饭', 'm1', '微信'],
    ['2026-11-10', 'expense', 'transport', 36, '打车去医院', 'm2', '支付宝'],
    ['2026-11-11', 'expense', 'shopping', 459, '双十一囤纸尿裤', 'm2', '支付宝'],
    ['2026-11-12', 'expense', 'food', 58.5, '早餐一周', 'm2', '微信'],
    ['2026-11-13', 'expense', 'health', 126, '小宝感冒药', 'm2', '医保卡'],
    ['2026-11-14', 'expense', 'clothing', 329, '妈妈冬装外套', 'm2', '支付宝'],
    ['2026-11-15', 'expense', 'food', 96.4, '周末买菜', 'm1', '微信'],
    ['2026-11-16', 'expense', 'phone', 98, '爸爸话费', 'm1', '支付宝'],
    ['2026-11-17', 'expense', 'phone', 98, '妈妈话费', 'm2', '支付宝'],
    ['2026-11-18', 'expense', 'food', 74.2, '水果', 'm2', '微信'],
    ['2026-11-19', 'expense', 'education', 240, '小宝画画课', 'm2', '微信'],
    ['2026-11-20', 'income', 'side', 850, '爸爸周末兼职', 'm1', '微信'],
    ['2026-11-20', 'expense', 'utilities', 142.6, '水费燃气费', 'm1', '支付宝'],
    ['2026-11-21', 'expense', 'food', 188, '家庭聚餐', 'm1', '微信'],
    ['2026-11-22', 'expense', 'transport', 28, '公交充值', 'm1', '支付宝'],
    ['2026-11-23', 'expense', 'daily', 76.5, '洗发水沐浴露', 'm2', '支付宝'],
    ['2026-11-24', 'expense', 'food', 52.8, '买菜', 'm2', '微信'],
    ['2026-11-25', 'expense', 'shopping', 218, '小宝冬鞋', 'm2', '微信'],
    ['2026-11-26', 'expense', 'food', 88.6, '超市采购', 'm1', '微信'],
    ['2026-11-27', 'income', 'invest', 132.4, '理财收益', 'm1', '银行卡'],
  ];
  s.transactions = rows.map(([date, type, category, amount, note, member, method], i) => ({
    id: 'sample' + (i + 1),
    date, type, category, amount, note, member, method,
  }));
  return s;
}
