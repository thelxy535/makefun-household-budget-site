// dashboard.js — the home view: this month at a glance.
// One job: totals, the category donut, the six-month trend and recent records.
import { EXPENSE_CATEGORIES, categoryOf } from './categories.js';
import { money, moneyShort, monthLabel, monthList, dateLabel, escapeHtml } from './format.js';
import { monthTotals, categoryTotals, transactionsInMonth } from './store.js';
import { donutChart, barChart } from './charts.js';

export function renderDashboard(state, month) {
  const totals = monthTotals(state, month);
  const spent = categoryTotals(state, month, 'expense');
  const parts = EXPENSE_CATEGORIES
    .map((c) => ({ label: c.name, value: spent[c.id] || 0, color: c.color }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  const months = monthList(6, month);
  const bars = months.map((m) => {
    const t = monthTotals(state, m);
    return { label: m.slice(5) + '月', value: t.expense, valueText: money(t.expense), color: m === month ? '#2f6b4f' : '#c8b98a' };
  });
  const recent = transactionsInMonth(state, month).slice(0, 6);
  const topCategory = parts[0];
  const budgetTotal = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const budgetUsed = budgetTotal > 0 ? Math.round((totals.expense / budgetTotal) * 100) : 0;

  const legend = parts.map((p) => '<li><span class="dot" style="background:' + p.color + '"></span>' + escapeHtml(p.label) + '<b>' + money(p.value) + '</b></li>').join('');

  const rows = recent.length === 0
    ? '<p class="empty">这个月还没有记账，去<a href="#/transactions">记一笔</a>吧。</p>'
    : '<ul class="tx-list">' + recent.map((t) => {
      const c = categoryOf(t.type, t.category);
      return '<li><span class="tx-icon">' + c.icon + '</span><span class="tx-main"><b>' + escapeHtml(c.name) + '</b><small>' + dateLabel(t.date) + ' · ' + escapeHtml(t.note || '无备注') + '</small></span><span class="tx-amount ' + t.type + '">' + (t.type === 'income' ? '+' : '-') + money(t.amount) + '</span></li>';
    }).join('') + '</ul>';

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${escapeHtml(state.householdName)} · ${monthLabel(month)}</p>
      <h2>这个月，钱花得明明白白。</h2>
      <p class="lede">收入、支出、结余和每一类预算都在这里；所有数据只存在你自己的浏览器里，不上传、不联网。</p>
      <p class="hero-actions"><a class="btn primary" href="#/transactions">记一笔</a><a class="btn" href="#/budgets">看看预算</a></p>
    </div>
    <div class="hero-card">
      <p class="hero-label">本月预算用了</p>
      <p class="hero-big">${budgetUsed}%</p>
      <div class="meter"><span style="width:${Math.min(100, budgetUsed)}%"></span></div>
      <p class="hero-note">预算 ${money(budgetTotal)}，已花 ${money(totals.expense)}${topCategory ? '，花得最多的是' + escapeHtml(topCategory.label) : ''}。</p>
    </div>
  </section>

  <section class="cards">
    <article class="card"><p>本月收入</p><h3 class="income">+${money(totals.income)}</h3><small>目标 ${money(state.monthlyIncomeTarget)}</small></article>
    <article class="card"><p>本月支出</p><h3 class="expense">−${money(totals.expense)}</h3><small>共 ${transactionsInMonth(state, month).filter((t) => t.type === 'expense').length} 笔</small></article>
    <article class="card"><p>本月结余</p><h3 class="${totals.balance >= 0 ? 'income' : 'expense'}">${money(totals.balance)}</h3><small>${totals.balance >= 0 ? '存下来了，继续保持' : '超支了，看看哪类花多了'}</small></article>
  </section>

  <section class="grid-2">
    <article class="panel">
      <h3>支出都去哪了</h3>
      ${donutChart(parts)}
      <ul class="legend">${legend || '<li>这个月还没有支出记录。</li>'}</ul>
    </article>
    <article class="panel">
      <h3>近六个月支出趋势</h3>
      ${barChart(bars)}
      <p class="panel-note">最近六个月里，${monthLabel(month)}花了 ${moneyShort(totals.expense)}，是这半年里${bars.every((b) => b.value <= totals.expense) && totals.expense > 0 ? '花得最多' : '中等水平'}的一个月。</p>
      <h3 class="sub">最近记账</h3>
      ${rows}
      <p><a href="#/transactions">查看全部记账 →</a></p>
    </article>
  </section>`;
}
