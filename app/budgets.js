// budgets.js — the budget view: set a monthly cap per category and watch it.
// One job: budget vs actual, with a clear over-budget warning.
import { EXPENSE_CATEGORIES } from './categories.js';
import { money, monthLabel } from './format.js';
import { categoryTotals, setBudget } from './store.js';

export function renderBudgets(state, month) {
  const spent = categoryTotals(state, month, 'expense');
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  const rows = EXPENSE_CATEGORIES.map((c) => {
    const cap = state.budgets[c.id] || 0;
    const used = spent[c.id] || 0;
    const pct = cap > 0 ? Math.round((used / cap) * 100) : (used > 0 ? 100 : 0);
    const over = cap > 0 && used > cap;
    return '<li class="budget-row">' +
      '<span class="tx-icon">' + c.icon + '</span>' +
      '<span class="budget-main"><b>' + c.name + '</b><small>' + money(used) + ' / 预算 ' + money(cap) + '</small>' +
      '<span class="meter"><span class="' + (over ? 'over' : '') + '" style="width:' + Math.min(100, pct) + '%"></span></span></span>' +
      '<span class="budget-pct ' + (over ? 'over' : '') + '">' + pct + '%</span>' +
      '<label class="budget-edit">预算 <input type="number" min="0" step="10" value="' + cap + '" data-budget="' + c.id + '"> 元</label>' +
      (over ? '<span class="budget-warn">超了 ' + money(used - cap) + '</span>' : '') +
      '</li>';
  }).join('');

  return `
  <section class="page-head">
    <div><p class="eyebrow">预算</p><h2>${monthLabel(month)}的预算</h2>
    <p class="lede">给每一类开销定个上限，改完数字就自动保存。这个月预算一共 ${money(totalBudget)}，已经花了 ${money(totalSpent)}，还剩 ${money(Math.max(0, totalBudget - totalSpent))}。</p></div>
  </section>
  <section class="panel">
    <ul class="budget-list">${rows}</ul>
    <p class="panel-note">小建议：先按上个月的实际花销定预算，再每个月微调一次；定得太低坚持不下去，定得太高等于没定。</p>
  </section>`;
}

export function bindBudgets(state, rerender) {
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      setBudget(state, input.dataset.budget, input.value);
      rerender();
    });
  });
}
