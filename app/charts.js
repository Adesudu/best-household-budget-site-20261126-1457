// charts.js — small chart renderers, pure CSS bars and inline SVG.
// No chart library: the site's first load stays tiny, and every chart is
// built from the same numbers the tables show.

import { formatShort } from './store.js';

// A horizontal bar chart: one labelled row per item, the bar width scaled
// to the largest value. Returns an HTML string.
export function barChart(items, { valueLabel = true } = {}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const rows = items.map((item) => {
    const pct = Math.round((item.value / max) * 100);
    const label = valueLabel ? `<span class="bar-value">${formatShort(item.value)}</span>` : '';
    return `<div class="bar-row">
      <span class="bar-label">${item.label}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${pct}%;background:${item.color || '#2e7d4f'}"></span></span>
      ${label}
    </div>`;
  });
  return `<div class="bar-chart">${rows.join('')}</div>`;
}

// A progress ring (SVG circle) showing a percentage, e.g. the savings rate
// or a goal's progress. Returns an HTML string.
export function progressRing(percent, { size = 140, color = '#2e7d4f', center = '' } = {}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference * (1 - clamped / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 140 140" role="img" aria-label="${clamped}% tercapai">
    <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#e8e2d4" stroke-width="14" />
    <circle cx="70" cy="70" r="${radius}" fill="none" stroke="${color}" stroke-width="14"
      stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}"
      stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 70 70)" />
    <text x="70" y="66" text-anchor="middle" class="ring-number">${center || Math.round(clamped) + '%'}</text>
    <text x="70" y="86" text-anchor="middle" class="ring-caption">dari target</text>
  </svg>`;
}

// A thin progress bar (0-100%) used for budgets and savings goals.
export function progressBar(percent, color) {
  const clamped = Math.max(0, Math.min(100, percent));
  const over = percent > 100;
  return `<span class="progress-track"><span class="progress-fill${over ? ' over' : ''}" style="width:${clamped}%;background:${over ? '#b3372f' : color}"></span></span>`;
}

// Grouped two-series bar chart for the 6-month report: income vs spending.
// Bars are drawn with plain divs, scaled to the largest monthly figure.
export function groupedBarChart(months) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const groups = months.map((m) => {
    const incomePct = Math.round((m.income / max) * 100);
    const spendPct = Math.round((m.spending / max) * 100);
    return `<div class="month-group">
      <div class="month-bars">
        <span class="month-bar income" style="height:${incomePct}%" title="Pemasukan ${formatShort(m.income)}"></span>
        <span class="month-bar spending" style="height:${spendPct}%" title="Pengeluaran ${formatShort(m.spending)}"></span>
      </div>
      <span class="month-name">${m.month}</span>
    </div>`;
  });
  return `<div class="grouped-chart">${groups.join('')}</div>
  <p class="chart-legend"><span class="legend-dot income"></span> Pemasukan &nbsp; <span class="legend-dot spending"></span> Pengeluaran</p>`;
}
