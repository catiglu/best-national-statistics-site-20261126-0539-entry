// Tiny SVG chart helpers — hand-rolled, no libraries, all offline.
// Every function returns an SVG string sized to a viewBox that scales responsively.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const fmtInt = (n) => n.toLocaleString('en-US');

// Line chart for a {year, value} series.
export function lineChart(series, { width = 640, height = 260, color = '#2563eb', fill = 'rgba(37,99,235,.12)', unit = '' } = {}) {
  const pad = { t: 16, r: 16, b: 34, l: 56 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const xs = series.map((d) => d.year);
  const ys = series.map((d) => d.value);
  const xmin = Math.min(...xs), xmax = Math.max(...xs);
  const ymin = Math.min(...ys), ymax = Math.max(...ys);
  const sx = (x) => pad.l + ((x - xmin) / (xmax - xmin || 1)) * w;
  const sy = (y) => pad.t + h - ((y - ymin) / (ymax - ymin || 1)) * h;

  const pts = series.map((d) => [sx(d.year), sy(d.value)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${(pad.t + h).toFixed(1)} L${pts[0][0].toFixed(1)},${(pad.t + h).toFixed(1)} Z`;

  const yTicks = 4;
  let grid = '';
  for (let i = 0; i <= yTicks; i++) {
    const val = ymin + ((ymax - ymin) * i) / yTicks;
    const y = sy(val);
    grid += `<line class="gridline" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${pad.l + w}" y2="${y.toFixed(1)}"/>`;
    grid += `<text x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${esc(fmtInt(Math.round(val)))}</text>`;
  }
  const xlabels = series.map((d) => `<text x="${sx(d.year).toFixed(1)}" y="${height - 10}" text-anchor="middle">${d.year}</text>`).join('');
  const dots = pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#fff" stroke="${color}" stroke-width="2.5"><title>${series[i].year}: ${esc(fmtInt(series[i].value))}${esc(unit)}</title></circle>`).join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="line chart">
    <g class="axis">${grid}<line x1="${pad.l}" y1="${pad.t + h}" x2="${pad.l + w}" y2="${pad.t + h}"/></g>
    <path d="${area}" fill="${fill}"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    <g class="axis">${xlabels}</g>
  </svg>`;
}

// Vertical bar chart for a {year, value} series.
export function barChart(series, { width = 640, height = 260, color = '#7c3aed', unit = '' } = {}) {
  const pad = { t: 16, r: 16, b: 34, l: 56 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const ys = series.map((d) => d.value);
  const ymax = Math.max(...ys) * 1.08;
  const ymin = 0;
  const sy = (y) => pad.t + h - ((y - ymin) / (ymax - ymin || 1)) * h;
  const bw = (w / series.length) * 0.56;
  const step = w / series.length;

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const val = ymin + ((ymax - ymin) * i) / 4;
    const y = sy(val);
    grid += `<line class="gridline" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${pad.l + w}" y2="${y.toFixed(1)}"/>`;
    grid += `<text x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${esc(val.toFixed(val < 10 ? 1 : 0))}</text>`;
  }
  const bars = series.map((d, i) => {
    const x = pad.l + step * i + (step - bw) / 2;
    const y = sy(d.value);
    const bh = pad.t + h - y;
    return `<rect class="bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="${color}"><title>${d.year}: ${esc(d.value)}${esc(unit)}</title></rect>
      <text x="${(x + bw / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle">${d.year}</text>`;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="bar chart">
    <g class="axis">${grid}<line x1="${pad.l}" y1="${pad.t + h}" x2="${pad.l + w}" y2="${pad.t + h}"/></g>
    ${bars}
  </svg>`;
}

// Horizontal bar list (for counties / partners), with name + value.
export function hBars(rows, { max, color = '#2563eb', unit = '' } = {}) {
  const m = max || Math.max(...rows.map((r) => r.value));
  return rows.map((r) => {
    const pct = Math.max(2, (r.value / m) * 100);
    return `<div class="bar-row">
      <span class="bar-name">${esc(r.label)}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${pct.toFixed(1)}%;background:${color}"></span></span>
      <span class="bar-val">${esc(fmtInt(r.value))}${esc(unit)}</span>
    </div>`;
  }).join('');
}

// Donut chart for {name, share, color} slices.
export function donut(slices, { size = 220, thickness = 34 } = {}) {
  const r = (size - thickness) / 2;
  const c = size / 2;
  const total = slices.reduce((s, d) => s + d.share, 0) || 1;
  let acc = -Math.PI / 2;
  const arcs = slices.map((s) => {
    const ang = (s.share / total) * Math.PI * 2;
    const x1 = c + r * Math.cos(acc), y1 = c + r * Math.sin(acc);
    const x2 = c + r * Math.cos(acc + ang), y2 = c + r * Math.sin(acc + ang);
    const large = ang > Math.PI ? 1 : 0;
    const path = `<path d="M${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)}" fill="none" stroke="${s.color}" stroke-width="${thickness}"><title>${esc(s.name)}: ${s.share}%</title></path>`;
    acc += ang;
    return path;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="donut chart">${arcs}
    <text x="${c}" y="${c - 2}" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a">100%</text>
    <text x="${c}" y="${c + 18}" text-anchor="middle" font-size="12" fill="#5b6478">of GDP</text>
  </svg>`;
}