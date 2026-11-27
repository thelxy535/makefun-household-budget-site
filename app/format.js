// format.js — money and date formatting, nothing else.
export function money(amount) {
  const n = Number(amount) || 0;
  return '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(amount) {
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 10000) return '¥' + (n / 10000).toFixed(1) + '万';
  return '¥' + Math.round(n).toLocaleString('zh-CN');
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

export function monthOf(dateISO) {
  return String(dateISO).slice(0, 7);
}

export function monthLabel(month) {
  const [y, m] = month.split('-');
  return Number(y) + '年' + Number(m) + '月';
}

export function dateLabel(dateISO) {
  const [y, m, d] = dateISO.split('-');
  return Number(m) + '月' + Number(d) + '日';
}

export function monthList(monthsBack, endMonth) {
  const out = [];
  const [y, m] = endMonth.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  for (let i = 0; i < monthsBack; i++) {
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    out.unshift(yy + '-' + mm);
    d.setMonth(d.getMonth() - 1);
  }
  return out;
}

export function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
