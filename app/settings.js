// settings.js — the settings view: household, members, and the data itself.
// One job: everything about the household and its backup, in one place.
import { escapeHtml } from './format.js';
import { loadState, saveState, sampleData, exportJSON, importJSON } from './store.js';

export function renderSettings(state) {
  const members = state.members.map((m) => '<li><span class="tx-icon">👤</span><b>' + escapeHtml(m.name) + '</b><button data-remove-member="' + escapeHtml(m.id) + '" class="danger">移除</button></li>').join('');
  return `
  <section class="page-head">
    <div><p class="eyebrow">设置</p><h2>这个家，怎么管</h2>
    <p class="lede">家庭名字、成员和每月收入目标都在这里改。数据只存在这台设备的浏览器里，导出备份是你自己的责任。</p></div>
  </section>
  <section class="grid-2">
    <article class="panel">
      <h3>家庭信息</h3>
      <form id="house-form">
        <label>家庭名字<input type="text" id="house-name" maxlength="20" value="${escapeHtml(state.householdName)}"></label>
        <label>每月收入目标（元）<input type="number" id="house-target" min="0" step="100" value="${state.monthlyIncomeTarget}"></label>
        <p class="form-actions"><button class="btn primary" type="submit">保存</button></p>
        <p class="form-hint" id="house-hint"></p>
      </form>
      <h3 class="sub">家庭成员</h3>
      <ul class="member-list">${members || '<li>还没有成员。</li>'}</ul>
      <form id="member-form" class="inline-form">
        <input type="text" id="member-name" maxlength="10" placeholder="新成员名字，比如：奶奶" required>
        <button class="btn" type="submit">加上这个人</button>
      </form>
    </article>
    <article class="panel">
      <h3>数据备份</h3>
      <p>现在账本里有 <b>${state.transactions.length}</b> 笔记录。导出就是一个 JSON 文件，存在你自己手里；换设备、换浏览器时再导回来。</p>
      <p class="form-actions"><button class="btn" id="export-btn">导出备份</button><label class="btn file-btn">导入备份<input type="file" id="import-file" accept=".json,application/json" hidden></label></p>
      <p class="form-hint" id="backup-hint"></p>
      <h3 class="sub">示例数据</h3>
      <p>想先看看这个站能干什么？载入一份 2026 年 11 月的示例家庭账本（陈家，31 笔），看完一键清空就是。</p>
      <p class="form-actions"><button class="btn" id="sample-btn">载入示例数据</button><button class="btn danger-btn" id="clear-btn">清空全部数据</button></p>
      <p class="form-hint" id="sample-hint"></p>
      <h3 class="sub">关于数据</h3>
      <p>家计本不联网、不注册、不上传：记账存在浏览器的 localStorage 里，清浏览器数据会一起清掉，记得先导出备份。</p>
    </article>
  </section>`;
}

export function bindSettings(state, rerender) {
  document.getElementById('house-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.householdName = document.getElementById('house-name').value.trim() || '我家';
    state.monthlyIncomeTarget = Math.max(0, Number(document.getElementById('house-target').value) || 0);
    saveState(state);
    document.getElementById('house-hint').textContent = '已保存。';
    rerender();
  });
  document.getElementById('member-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('member-name').value.trim();
    if (!name) return;
    state.members.push({ id: 'm' + Date.now().toString(36), name });
    saveState(state);
    rerender();
  });
  document.querySelectorAll('[data-remove-member]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.members = state.members.filter((m) => m.id !== btn.dataset.removeMember);
      saveState(state);
      rerender();
    });
  });
  document.getElementById('export-btn').addEventListener('click', () => {
    const blob = new Blob([exportJSON(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'jiaji-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    document.getElementById('backup-hint').textContent = '备份已下载。';
  });
  document.getElementById('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = importJSON(String(reader.result));
        saveState(next);
        document.getElementById('backup-hint').textContent = '已导入 ' + next.transactions.length + ' 笔记录。';
        rerender();
      } catch {
        document.getElementById('backup-hint').textContent = '这个文件导不进来：它不是家计本的备份。';
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('sample-btn').addEventListener('click', () => {
    if (state.transactions.length > 0 && !window.confirm('现在账本里已经有记录，载入示例会先替换掉它们，确定吗？')) return;
    saveState(sampleData());
    document.getElementById('sample-hint').textContent = '示例数据已载入，去首页看看吧。';
    rerender();
  });
  document.getElementById('clear-btn').addEventListener('click', () => {
    if (!window.confirm('确定清空全部记账、预算和成员吗？这个操作找不回来，先导出备份再清。')) return;
    localStorage.removeItem('jiaji.v1');
    const fresh = loadState();
    Object.assign(state, fresh);
    rerender();
  });
}
