// Canvas chart helpers for HearthBudget — no libraries, no network, retina-crisp, with text summaries
// in aria-labels at the call sites.

function setup(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 640;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width, height };
}

const ink = '#26343a';
const grid = '#dde5e1';
const teal = '#147d6f';
const coral = '#d95f43';
const gold = '#e9a13b';

export function donut(canvas, rows, centerLabel) {
  const { ctx, width, height } = setup(canvas, 250);
  const cx = Math.min(width * 0.30, 145);
  const cy = height / 2;
  const r = Math.min(94, height / 2 - 12);
  const palette = ['#147d6f', '#d95f43', '#e9a13b', '#4a7fb5', '#7a5195', '#57a773', '#98a4ae', '#c94f7c', '#2a9d8f', '#bc6c25'];
  const total = rows.reduce((s, x) => s + x.value, 0) || 1;
  let a = -Math.PI / 2;
  rows.forEach((row, i) => {
    const sweep = (row.value / total) * Math.PI * 2;
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a, a + sweep); ctx.closePath(); ctx.fill();
    a += sweep;
  });
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(centerLabel, cx, cy + 4, r * 1.1);
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  let ly = cy - (rows.length * 18) / 2 + 6;
  const lx = cx + r + 20;
  rows.forEach((row, i) => {
    ctx.fillStyle = palette[i % palette.length];
    ctx.fillRect(lx, ly - 9, 11, 11);
    ctx.fillStyle = ink;
    ctx.fillText(row.label + ' — $' + Math.round(row.value).toLocaleString('en-US'), lx + 17, ly + 1, width - lx - 18);
    ly += 18;
  });
}

export function groupedBars(canvas, rows) {
  // rows: {label, income, spending, saved}
  const { ctx, width, height } = setup(canvas, 270);
  const pad = { l: 48, r: 10, t: 24, b: 28 };
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spending])) * 1.08;
  const groupW = (width - pad.l - pad.r) / rows.length;
  const Y = (v) => pad.t + ((height - pad.t - pad.b) * (max - v)) / max;
  ctx.strokeStyle = grid; ctx.fillStyle = ink; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const v = (max * g) / 4; const y = Y(v);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(width - pad.r, y); ctx.stroke();
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), pad.l - 6, y + 4);
  }
  rows.forEach((row, i) => {
    const x0 = pad.l + i * groupW + groupW * 0.16;
    const bw = groupW * 0.30;
    ctx.fillStyle = teal; ctx.fillRect(x0, Y(row.income), bw, Y(0) - Y(row.income));
    ctx.fillStyle = coral; ctx.fillRect(x0 + bw + 3, Y(row.spending), bw, Y(0) - Y(row.spending));
    ctx.fillStyle = ink; ctx.textAlign = 'center';
    ctx.fillText(row.label, x0 + bw, height - 10);
  });
  ctx.textAlign = 'left'; ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = teal; ctx.fillRect(pad.l, 4, 11, 11); ctx.fillStyle = ink; ctx.fillText('Income', pad.l + 16, 14);
  ctx.fillStyle = coral; ctx.fillRect(pad.l + 76, 4, 11, 11); ctx.fillStyle = ink; ctx.fillText('Spending (incl. savings transfers)', pad.l + 92, 14);
}

export function hbar(canvas, rows) {
  const { ctx, width, height } = setup(canvas, Math.max(160, rows.length * 29 + 22));
  const labelW = Math.min(190, width * 0.36);
  const max = Math.max(...rows.map((r) => r.value), 1);
  ctx.font = '12px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = 10 + i * 29;
    ctx.fillStyle = ink; ctx.textAlign = 'right';
    ctx.fillText(row.label, labelW - 8, y + 13, labelW - 10);
    const w = Math.max(2, ((width - labelW - 70) * row.value) / max);
    ctx.fillStyle = row.color || teal;
    ctx.beginPath(); ctx.roundRect(labelW, y, w, 16, 4); ctx.fill();
    ctx.fillStyle = ink; ctx.textAlign = 'left';
    ctx.fillText('$' + Math.round(row.value).toLocaleString('en-US'), labelW + w + 7, y + 13);
  });
}
