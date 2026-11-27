// charts.js — small SVG charts, drawn by hand, no library.
// One job: turn numbers into a donut and a bar chart the site can embed.
export function donutChart(parts, size = 200) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 26;
  if (total <= 0) {
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="chart" role="img" aria-label="暂无数据"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e8e2d5" stroke-width="26"/><text x="' + cx + '" y="' + cy + '" text-anchor="middle" class="chart-empty">暂无支出</text></svg>';
  }
  let angle = -Math.PI / 2;
  const slices = parts.map((p) => {
    const frac = p.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    if (frac >= 0.999) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((r + inner) / 2) + '" fill="none" stroke="' + p.color + '" stroke-width="' + (r - inner) + '"/>';
    }
    return '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) + ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) + ' Z" fill="' + p.color + '"><title>' + p.label + ' ' + Math.round(frac * 100) + '%</title></path>';
  }).join('');
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="chart" role="img" aria-label="支出分类占比">' + slices +
    '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="chart-center-num">' + parts.length + ' 类</text>' +
    '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="chart-center-label">支出分类</text></svg>';
}

export function barChart(bars, height = 180) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const w = 560;
  const h = height;
  const padBottom = 28;
  const padTop = 12;
  const gap = 10;
  const bw = (w - gap * (bars.length + 1)) / bars.length;
  const rects = bars.map((b, i) => {
    const bh = Math.max(2, ((h - padTop - padBottom) * b.value) / max);
    const x = gap + i * (bw + gap);
    const y = h - padBottom - bh;
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + b.color + '"><title>' + b.label + ' ' + b.valueText + '</title></rect>' +
      '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" class="chart-axis">' + b.label + '</text>';
  }).join('');
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart chart-wide" role="img" aria-label="柱状图">' + rects + '</svg>';
}
