// stats.js — the statistics view: monthly bars, category ranking and biggest spends.
// One job: turn the books into answers — where the money went, and when.
import { EXPENSE_CATEGORIES, categoryOf } from './categories.js';
import { money, moneyShort, monthLabel, monthList, dateLabel, escapeHtml } from './format.js';
import { monthTotals, categoryTotals, transactionsInMonth } from './store.js';
import { barChart, donutChart } from './charts.js';

export function renderStats(state, month) {
  const months = monthList(6, month);
  const incomeBars = months.map((m) => {
    const t = monthTotals(state, m);
    return { label: m.slice(5) + '月', value: t.income, valueText: money(t.income), color: '#2f6b4f' };
  });
  const expenseBars = months.map((m) => {
    const t = monthTotals(state, m);
    return { label: m.slice(5) + '月', value: t.expense, valueText: money(t.expense), color: '#c25e7a' };
  });
  const spent = categoryTotals(state, month, 'expense');
  const ranked = EXPENSE_CATEGORIES
    .map((c) => ({ ...c, value: spent[c.id] || 0 }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = ranked.reduce((s, c) => s + c.value, 0);
  const parts = ranked.map((c) => ({ label: c.name, value: c.value, color: c.color }));
  const biggest = transactionsInMonth(state, month)
    .filter((t) => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const monthsWithData = months.filter((m) => monthTotals(state, m).expense > 0);
  const avg = monthsWithData.length ? Math.round(monthsWithData.reduce((s, m) => s + monthTotals(state, m).expense, 0) / monthsWithData.length) : 0;
  const thisMonth = monthTotals(state, month);

  const rankRows = ranked.length === 0
    ? '<p class="empty">这个月还没有支出。</p>'
    : '<ol class="rank-list">' + ranked.map((c, i) => {
      const pct = total > 0 ? Math.round((c.value / total) * 100) : 0;
      return '<li><span class="rank-no">' + (i + 1) + '</span><span class="tx-icon">' + c.icon + '</span><span class="rank-main"><b>' + c.name + '</b><span class="meter"><span style="width:' + pct + '%"></span></span></span><span class="rank-amount">' + money(c.value) + ' · ' + pct + '%</span></li>';
    }).join('') + '</ol>';

  const bigRows = biggest.length === 0
    ? '<p class="empty">没有大额支出。</p>'
    : '<ul class="tx-list">' + biggest.map((t) => {
      const c = categoryOf(t.type, t.category);
      return '<li><span class="tx-icon">' + c.icon + '</span><span class="tx-main"><b>' + escapeHtml(c.name) + '</b><small>' + dateLabel(t.date) + ' · ' + escapeHtml(t.note || '无备注') + '</small></span><span class="tx-amount expense">' + money(t.amount) + '</span></li>';
    }).join('') + '</ul>';

  return `
  <section class="page-head">
    <div><p class="eyebrow">统计</p><h2>钱都去哪了，一目了然</h2>
    <p class="lede">${monthLabel(month)}收入 ${money(thisMonth.income)}，支出 ${money(thisMonth.expense)}，结余 ${money(thisMonth.balance)}。近六个月里有 ${monthsWithData.length} 个月有支出记录，有记录的月份平均每月花 ${money(avg)}。</p></div>
  </section>
  <section class="grid-2">
    <article class="panel"><h3>近六个月收入</h3>${barChart(incomeBars)}<p class="panel-note">绿色是每个月的收入。</p></article>
    <article class="panel"><h3>近六个月支出</h3>${barChart(expenseBars)}<p class="panel-note">红色是每个月的支出；${monthLabel(month)}花了 ${moneyShort(thisMonth.expense)}。</p></article>
  </section>
  <section class="grid-2">
    <article class="panel"><h3>本月支出分类占比</h3>${donutChart(parts)}<p class="panel-note">花得最多的三类占了 ${total > 0 ? Math.round(ranked.slice(0, 3).reduce((s, c) => s + c.value, 0) / total * 100) : 0}%。</p></article>
    <article class="panel"><h3>支出排行榜</h3>${rankRows}</article>
  </section>
  <section class="panel"><h3>本月最大五笔支出</h3>${bigRows}</section>`;
}
