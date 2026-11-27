// transactions.js — the ledger view: list, filter, add, edit and delete records.
// One job: every change a household makes to its books happens here.
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryOf } from './categories.js';
import { money, todayISO, dateLabel, escapeHtml } from './format.js';
import { addTransaction, updateTransaction, deleteTransaction, transactionsInMonth } from './store.js';

function categoryOptions(type) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('');
}

export function renderTransactions(state, month, filter) {
  const all = transactionsInMonth(state, month);
  const filtered = all.filter((t) => {
    if (filter.type !== 'all' && t.type !== filter.type) return false;
    if (filter.category !== 'all' && t.category !== filter.category) return false;
    if (filter.q && !(t.note || '').includes(filter.q) && !categoryOf(t.type, t.category).name.includes(filter.q)) return false;
    return true;
  });
  const memberOptions = state.members.map((m) => '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(m.name) + '</option>').join('');

  const rows = filtered.length === 0
    ? '<p class="empty">没有符合条件的记录。换个筛选条件，或者记第一笔吧。</p>'
    : '<ul class="tx-list tx-list-full">' + filtered.map((t) => {
      const c = categoryOf(t.type, t.category);
      const member = state.members.find((m) => m.id === t.member);
      return '<li><span class="tx-icon">' + c.icon + '</span>' +
        '<span class="tx-main"><b>' + escapeHtml(c.name) + '</b><small>' + dateLabel(t.date) + ' · ' + escapeHtml(member ? member.name : '全家') + ' · ' + escapeHtml(t.method || '') + '</small><small class="tx-note">' + escapeHtml(t.note || '无备注') + '</small></span>' +
        '<span class="tx-amount ' + t.type + '">' + (t.type === 'income' ? '+' : '-') + money(t.amount) + '</span>' +
        '<span class="tx-actions"><button data-edit="' + t.id + '">编辑</button><button data-del="' + t.id + '" class="danger">删除</button></span></li>';
    }).join('') + '</ul>';

  return `
  <section class="page-head">
    <div><p class="eyebrow">记账本</p><h2>每一笔钱都有去处</h2><p class="lede">本月共 ${filtered.length} 笔记录，点编辑可以改金额、分类和备注，删掉的记录找不回来，删之前想一想。</p></div>
  </section>

  <section class="panel form-panel">
    <h3 id="form-title">记一笔</h3>
    <form id="tx-form">
      <input type="hidden" id="tx-id" value="">
      <label>日期<input type="date" id="tx-date" value="${todayISO()}" required></label>
      <label>类型<select id="tx-type"><option value="expense">支出</option><option value="income">收入</option></select></label>
      <label>分类<select id="tx-category">${categoryOptions('expense')}</select></label>
      <label>金额（元）<input type="number" id="tx-amount" min="0" step="0.01" placeholder="0.00" required></label>
      <label>记账人<select id="tx-member"><option value="">全家</option>${memberOptions}</select></label>
      <label>方式<select id="tx-method"><option>微信</option><option>支付宝</option><option>银行卡</option><option>现金</option><option>医保卡</option></select></label>
      <label class="wide">备注<input type="text" id="tx-note" maxlength="60" placeholder="比如：周末买菜"></label>
      <p class="form-actions"><button class="btn primary" type="submit">保存这笔</button><button class="btn" type="button" id="tx-reset">清空表单</button></p>
      <p class="form-hint" id="tx-hint"></p>
    </form>
  </section>

  <section class="panel">
    <h3>筛选</h3>
    <div class="filters">
      <label>类型<select id="f-type"><option value="all">全部</option><option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>支出</option><option value="income" ${filter.type === 'income' ? 'selected' : ''}>收入</option></select></label>
      <label>分类<select id="f-category"><option value="all">全部分类</option>${[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => '<option value="' + c.id + '" ' + (filter.category === c.id ? 'selected' : '') + '>' + c.name + '</option>').join('')}</select></label>
      <label>搜索<input type="search" id="f-q" value="${escapeHtml(filter.q)}" placeholder="搜备注或分类"></label>
    </div>
    ${rows}
  </section>`;
}

export function bindTransactions(state, month, rerender) {
  const form = document.getElementById('tx-form');
  const typeSel = document.getElementById('tx-type');
  const catSel = document.getElementById('tx-category');
  const hint = document.getElementById('tx-hint');
  typeSel.addEventListener('change', () => {
    const list = typeSel.value === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    catSel.innerHTML = list.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('');
  });
  document.getElementById('tx-reset').addEventListener('click', () => {
    form.reset();
    document.getElementById('tx-id').value = '';
    document.getElementById('tx-title').textContent = '记一笔';
    document.getElementById('tx-date').value = todayISO();
    hint.textContent = '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('tx-amount').value);
    if (!(amount > 0)) { hint.textContent = '金额要大于 0 才能保存。'; return; }
    const data = {
      date: document.getElementById('tx-date').value,
      type: typeSel.value,
      category: catSel.value,
      amount,
      member: document.getElementById('tx-member').value,
      method: document.getElementById('tx-method').value,
      note: document.getElementById('tx-note').value.trim(),
    };
    const id = document.getElementById('tx-id').value;
    if (id) { updateTransaction(state, id, data); hint.textContent = '已保存修改。'; }
    else { addTransaction(state, data); hint.textContent = '已记一笔。'; }
    rerender();
  });
  document.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find((t) => t.id === btn.dataset.edit);
      if (!tx) return;
      document.getElementById('tx-id').value = tx.id;
      document.getElementById('form-title').textContent = '编辑这笔';
      document.getElementById('tx-date').value = tx.date;
      typeSel.value = tx.type;
      typeSel.dispatchEvent(new Event('change'));
      catSel.value = tx.category;
      document.getElementById('tx-amount').value = tx.amount;
      document.getElementById('tx-member').value = tx.member || '';
      document.getElementById('tx-method').value = tx.method || '微信';
      document.getElementById('tx-note').value = tx.note || '';
      document.getElementById('tx-form').scrollIntoView({ behavior: 'smooth' });
    });
  });
  document.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!window.confirm('确定删掉这笔记录吗？删掉就找不回来了。')) return;
      deleteTransaction(state, btn.dataset.del);
      rerender();
    });
  });
  const applyFilter = () => {
    const f = {
      type: document.getElementById('f-type').value,
      category: document.getElementById('f-category').value,
      q: document.getElementById('f-q').value.trim(),
    };
    rerender(f);
  };
  document.getElementById('f-type').addEventListener('change', applyFilter);
  document.getElementById('f-category').addEventListener('change', applyFilter);
  document.getElementById('f-q').addEventListener('input', applyFilter);
}
